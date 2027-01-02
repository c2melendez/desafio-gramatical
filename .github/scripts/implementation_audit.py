#!/usr/bin/env python3
"""Auditoría de implementación STEM — independiente de lo que reporte el agente.

Cuenta, para una ventana [INICIO, FIN) en UTC, solo lo que GitHub registra:
  - commits nuevos (committer.date dentro de la ventana) en cualquier rama
  - runs de Actions creados en la ventana (excluye esta auditoría y los cron)
  - PR integrados (merged_at dentro de la ventana)
  - comentarios publicados en issues/PR (trazabilidad, no cuenta como trabajo)

Y calcula un veredicto mecánico. No modifica código, ramas ni PR.

Variables de entorno:
  GITHUB_REPOSITORY  owner/repo (lo pone Actions)
  AUDIT_SINCE/AUDIT_UNTIL  ISO-8601 UTC opcionales; si faltan, se usa la
                     última ventana cerrada de 60 min que termina en :55
  AUDIT_POST         "1" para comentar en el issue de auditoría
  GITHUB_STEP_SUMMARY  ruta del resumen del job (lo pone Actions)
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

REPO = os.environ["GITHUB_REPOSITORY"]
SELF_WORKFLOW = ".github/workflows/stem-audit.yml"
ISSUE_TITLE = "Auditoría STEM horaria"
BOT_LOGINS = {"github-actions[bot]"}
TGU = timezone(timedelta(hours=-6))
PASS = "✅ EJECUCIÓN TÉCNICA VERIFICABLE"
FAILED = "🔴 BLOQUEADO: CI fallido o interrumpido"
PENDING = "🟠 CAMBIO CON VALIDACIÓN PENDIENTE"
UNVERIFIED = "🟠 REVIEW: actividad sin CI satisfactorio verificable"
OLD_RUNS = "🟡 SOLO RUNS SOBRE SHA PREVIOS (no cuenta como avance)"
TRACE = "⚠️ SOLO TRAZABILIDAD: comentarios sin commits, runs ni integraciones"
IDLE = "⚪ SIN ACTIVIDAD"
FAILED_CONCLUSIONS = {"failure", "cancelled", "timed_out", "action_required",
                      "startup_failure", "stale"}


def gh_output(*args):
    out = subprocess.run(["gh", "api", *args], capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(f"gh api {' '.join(args)}: {out.stderr.strip()}")
    return out.stdout.strip()


def gh(*args):
    return json.loads(gh_output(*args))


def collection(path, key=None, *, count_key=None, identity="id", older_than=None):
    """Follow GitHub's next links and verify reported totals when available."""
    separator = "&" if "?" in path else "?"
    endpoint = f"{path}{separator}per_page=100"
    rows, totals = [], set()
    seen = set()
    while endpoint:
        if endpoint in seen:
            raise ValueError(f"Paginación circular para {path}")
        seen.add(endpoint)
        headers, separator, body = gh_output("--include", endpoint).partition("\n\n")
        if not separator:
            raise ValueError(f"Respuesta sin cabeceras y cuerpo para {path}")
        page = json.loads(body)
        items = page if key is None else page[key]
        if not isinstance(items, list):
            raise ValueError(f"Página inválida para {path}")
        rows.extend(items)
        if count_key is not None:
            totals.add(page[count_key])
        if older_than is not None and items and older_than(items[-1]):
            break
        link = next((line for line in headers.splitlines() if line.lower().startswith("link:")), "")
        target = re.search(r'<([^>]+)>;\s*rel="next"', link)
        if not target:
            break
        next_url = urlsplit(target[1])
        if (next_url.scheme, next_url.netloc) != ("https", "api.github.com"):
            raise ValueError(f"Enlace de paginación inesperado para {path}")
        endpoint = next_url.path.lstrip("/") + ("?" + next_url.query if next_url.query else "")
    if len({row[identity] for row in rows}) != len(rows) or (
        count_key is not None and totals != {len(rows)}
    ):
        raise ValueError(f"Inventario incompleto o duplicado para {path}")
    return rows


def iso(dt):
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def parse(s):
    return datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)


def window():
    s, u = os.environ.get("AUDIT_SINCE"), os.environ.get("AUDIT_UNTIL")
    if bool(s) != bool(u):
        raise ValueError("AUDIT_SINCE y AUDIT_UNTIL deben proporcionarse juntos")
    if s and u:
        start, end = parse(s), parse(u)
        if start >= end:
            raise ValueError("La ventana debe tener inicio anterior al fin")
        return start, end
    now = datetime.now(timezone.utc)
    end = now.replace(minute=55, second=0, microsecond=0)
    if end > now:
        end -= timedelta(hours=1)
    return end - timedelta(hours=1), end


ZERO = "0" * 40


def activity_timestamp(activity):
    return activity.get("timestamp") or activity["pushed_at"]


def pushes(start, end):
    """Empujes a ramas registrados por GitHub en la ventana (API de actividad, tiempo real)."""
    out = []
    for a in collection(f"repos/{REPO}/activity?direction=desc",
                        older_than=lambda row: parse(activity_timestamp(row)) < start):
        t = parse(activity_timestamp(a))
        if start <= t < end and a["activity_type"] in ("push", "branch_creation", "force_push") \
                and a["ref"].startswith("refs/heads/") and a["after"] != ZERO:
            out.append(a)
    return out


def inside(value, start, end):
    return start <= parse(value) < end


def comments_in_window(start, end):
    comments = []
    for endpoint in ("issues/comments", "pulls/comments"):
        comments.extend(
            c for c in collection(f"repos/{REPO}/{endpoint}?since={iso(start)}")
            if inside(c["created_at"], start, end) and c["user"]["login"] not in BOT_LOGINS
        )
    return comments


def ci_state(run, end):
    if run["run_attempt"] > 1:
        original = gh(f"repos/{REPO}/actions/runs/{run['id']}/attempts/1")
        expected = {key: run[key] for key in ("id", "head_sha", "created_at")}
        expected["run_attempt"] = 1
        mismatches = [key for key, value in expected.items() if original.get(key) != value]
        if mismatches:
            raise ValueError(
                f"Identidad del primer intento inconsistente: run {run['id']} "
                f"(campos: {', '.join(mismatches)})"
            )
        run = original
    if run["status"] != "completed" or parse(run["updated_at"]) > end:
        return "pending"
    if run["conclusion"] in FAILED_CONCLUSIONS:
        return "failed"
    if run["conclusion"] != "success":
        return "unverified"
    jobs = collection(
        f"repos/{REPO}/actions/runs/{run['id']}/attempts/1/jobs",
        "jobs", count_key="total_count",
    )
    if any(j["run_id"] != run["id"] or j["run_attempt"] != 1 for j in jobs):
        raise ValueError(f"Jobs de otro run o intento: run {run['id']}")
    if any(j.get("head_sha") != run["head_sha"] for j in jobs):
        raise ValueError(f"SHA de job incompatible con el run {run['id']}")
    completed = [
        j for j in jobs if j["status"] == "completed"
        and j.get("started_at") and j.get("completed_at")
        and parse(run["created_at"]) <= parse(j["started_at"]) <= parse(j["completed_at"]) <= parse(run["updated_at"]) <= end
    ]
    if any(j["conclusion"] in FAILED_CONCLUSIONS for j in completed):
        return "failed"
    if any(j["conclusion"] == "success" for j in completed):
        return "success"
    return "unverified"


def window_verdict(shas, runs, comments, end):
    if not shas:
        return OLD_RUNS if runs else TRACE if comments else IDLE
    checked = {sha: [] for sha in shas}
    for run in runs:
        if run["head_sha"] in checked:
            checked[run["head_sha"]].append(ci_state(run, end))
    if any("failed" in states for states in checked.values()):
        return FAILED
    if any("pending" in states for states in checked.values()):
        return PENDING
    if all("success" in states for states in checked.values()):
        return PASS
    return UNVERIFIED



RECEIPT_RUN_RE = re.compile(
    r"https://github\.com/([^/\s]+)/([^/\s]+)/actions/runs/(\d+)/job/(\d+)"
)
RECEIPT_ARTIFACT_RE = re.compile(
    r"https://github\.com/([^/\s]+)/([^/\s]+)/actions/runs/(\d+)/artifacts/(\d+)"
)
RECEIPT_SHA_RE = re.compile(r"SHA-256\s+\W*([0-9a-f]{64})", re.IGNORECASE)
LOCAL_E1_IDS = ("01", "02", "04", "05")
STEM_RECEIPT_IDS = ("01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15")

STEM_AUDIT_SCOPE_NOTES = {
    "01": (
        "STEM-01: esta auditoría comprueba identidad de run/job/artefacto y compara "
        "las huellas E2 declaradas con el checkout E1 asociado. No reconstruye por sí "
        "sola el grafo transitivo, la autoridad del consumidor ni la causalidad de "
        "cambios pertinentes/ajenos; no concede PASS, REUSE ni aceptación de producto. "
        "Consultar la ficha STEM-01 y el registro transversal para el dictamen independiente."
    ),
    "02": (
        "STEM-02: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "la revisión de continuidad, el esquema del plan, la política de lote, el rol del oráculo "
        "(reconstrucción desde el estímulo, clave almacenada o importación del generador) y las "
        "huellas SHA-256 fijadas por el planificador. No ejecuta la suite del oráculo, no cierra "
        "el grafo transitivo y no concede PASS, REUSE ni aceptación de producto. Verificar metadatos "
        "de un recibo histórico no descarta estas discrepancias."
    ),
    "03": (
        "STEM-03: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "el observador de solapamiento de comandos M0, el consumidor del índice de identidad, su "
        "integración en CI y la vinculación STEM-03 del planificador 7.11. No ejecuta los comandos "
        "duplicados, no mide tiempos reales de CI, no detecta por sí sola solapamientos entre "
        "workflows distintos ni duplicados en bancos no exportados, y no concede PASS, REUSE ni "
        "aceptación de producto. Verificar metadatos de un recibo histórico no descarta estas "
        "discrepancias."
    ),
    "04": (
        "STEM-04: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "el runner M0 parcial, el verificador independiente de 31 obligaciones, la invocación "
        "única en CI, la reutilización solo dentro del mismo run con fallback, el vínculo "
        "STEM-04 en el planificador 7.11 y el desfase de esquema. No ejecuta M0, no mide "
        "tiempos reales, no atribuye ahorro, no observa solapamiento entre workflows y no "
        "concede PASS, REUSE ni aceptación de producto. Verificar metadatos de un recibo "
        "histórico no descarta estas discrepancias."
    ),
    "05": (
        "STEM-05: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "el índice incremental por ID y hash, la vinculación per-criterio a bytes de fuente, "
        "el consumidor de la cola de trabajo, la invocación en CI del índice y el vínculo "
        "STEM-05 en el planificador 7.11. No ejecuta el índice, no revalida criterios "
        "individualmente, no completa el grafo de dependencias y no concede PASS, REUSE ni "
        "aceptación de producto. Verificar metadatos de un recibo histórico no descarta "
        "estas discrepancias."
    ),
    "06": (
        "STEM-06: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "la lectura compartida, la publicación CAS, la reclamación explícita del escritor, "
        "el intento con momentos M1/M2, el checkpoint y la invocación en CI. No ejecuta "
        "CAS real, no abre lease de producción, no mide concurrencia real y no concede "
        "PASS, REUSE ni aceptación de producto. Verificar metadatos de un recibo histórico "
        "no descarta estas discrepancias."
    ),
    "07": (
        "STEM-07: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "la proyección del proveedor de Cell, el archivo cell-provider.json, la invocación "
        "en CI, el alcance de enlaces guiados y el vínculo STEM-07 en el planificador 7.11. "
        "No ejecuta el consumidor PAA, no acredita reutilización cross-repo, no concede "
        "PASS, REUSE ni aceptación de producto. Verificar metadatos de un recibo histórico "
        "no descarta estas discrepancias."
    ),
    "08": (
        "STEM-08: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "el sentinel de restricciones heredadas, la vista de productividad, la invocación "
        "en CI, las pruebas nativas y el vínculo STEM-08 en el planificador 7.11. No "
        "mide tiempos reales, no atribuye ahorro, no concede PASS, REUSE ni aceptación "
        "de producto. Verificar metadatos de un recibo histórico no descarta estas "
        "discrepancias."
    ),
    "09": (
        "STEM-09: cuando el checkout incluye los archivos nativos, esta auditoría contrasta "
        "el runner de reutilización M0, las pruebas nativas, la invocación en CI, el límite "
        "de reutilización y el vínculo STEM-09 en el planificador 7.11. No demuestra "
        "consumo real entre productor y consumidor, no concede PASS, REUSE ni aceptación "
        "de producto. Verificar metadatos de un recibo histórico no descarta estas "
        "discrepancias."
    ),
    "11": (
        "STEM-11: contrasta lotes, índice por ID/hash, continuidad M1/M2, CAS, "
        "planificador 7.11 y pruebas nativas. La observación es estática: no demuestra "
        "consumo real, adjudicación de cada ID, lease vivo ni ahorro. No concede PASS, "
        "REUSE ni aceptación de producto."
    ),
    "12": (
        "STEM-12: contrasta aislamiento de navegadores M4, concurrencia acotada, agregador "
        "fail-closed, detección de partición faltante, frentes paralelos con Promise.allSettled, "
        "pruebas nativas e invocación en CI. La observación es estática: no ejecuta navegadores, "
        "no mide tiempo de pared ni coste, no verifica estabilidad. No concede PASS, REUSE "
        "ni aceptación de producto."
    ),
    "13": (
        "STEM-13: contrasta selección de controles por alcance y contenido, linaje exacto "
        "base/head/primer padre, rechazo de cambios ajenos, restricciones de confianza y "
        "publicación, pruebas nativas y ausencia de compuertas por nombre de rama histórico. "
        "La observación es estática: no ejecuta workflows. No concede PASS, REUSE ni "
        "aceptación de producto."
    ),
    "15": (
        "STEM-15: contrasta la medición de rendimiento y la aplicación efectiva de SAC en ADM. "
        "La observación es estática: no mide tiempos reales, no atribuye ahorro, no concede "
        "PASS, REUSE ni aceptación de producto. Verificar metadatos de un recibo histórico "
        "no descarta estas discrepancias."
    ),
}

def stem_audit_scope_notes(stem_ids):
    """Expose explicit scope limits for mechanisms covered by this receipt auditor."""
    return [STEM_AUDIT_SCOPE_NOTES[sid] for sid in sorted(set(stem_ids))
            if sid in STEM_AUDIT_SCOPE_NOTES]


def parse_stem_receipt_line(line, stem_id):
    """Parse one ficha line only when run/job and artifact belong together."""
    run_match = RECEIPT_RUN_RE.search(line)
    artifact_match = RECEIPT_ARTIFACT_RE.search(line)
    if not run_match or not artifact_match:
        return None
    run_repo = f"{run_match.group(1)}/{run_match.group(2)}"
    artifact_repo = f"{artifact_match.group(1)}/{artifact_match.group(2)}"
    run_id, job_id = int(run_match.group(3)), int(run_match.group(4))
    artifact_run_id, artifact_id = int(artifact_match.group(3)), int(artifact_match.group(4))
    if run_repo != artifact_repo or run_id != artifact_run_id:
        return None
    label = re.search(r"\[([^\]]+)\]\(https://github\.com/", line)
    digest = RECEIPT_SHA_RE.search(line)
    return {
        "stem_id": stem_id,
        "label": label.group(1) if label else "receipt",
        "repository": run_repo,
        "run_id": run_id,
        "job_id": job_id,
        "artifact_id": artifact_id,
        "declared_sha256": digest.group(1).lower() if digest else None,
    }


def assess_stem_receipt(record, run, jobs, artifacts):
    """Assess receipt identity and GitHub execution metadata, never product PASS."""
    errors = []
    if run.get("id") != record["run_id"]:
        errors.append("run ID mismatch")
    if run.get("status") != "completed" or run.get("conclusion") != "success":
        errors.append(f"run not successful ({run.get('status')}/{run.get('conclusion')})")
    job = next((j for j in jobs if j.get("id") == record["job_id"]), None)
    if job is None:
        errors.append("job not found in latest run attempt")
    else:
        if job.get("run_id") != record["run_id"] or job.get("run_attempt") != run.get("run_attempt", 1):
            errors.append("job run/attempt mismatch")
        if job.get("status") != "completed" or job.get("conclusion") != "success":
            errors.append(f"job not successful ({job.get('status')}/{job.get('conclusion')})")
        if not run.get("head_sha") or job.get("head_sha") != run.get("head_sha"):
            errors.append("job checkout SHA differs from run")
    artifact = next((a for a in artifacts if a.get("id") == record["artifact_id"]), None)
    if artifact is None:
        errors.append("artifact not attached to referenced run")
    else:
        if artifact.get("expired"):
            errors.append("artifact expired")
        api_digest = artifact.get("digest")
        # Local E1 metadata cannot inherit another consumer's authority.
        if record.get("stem_id") == "04" and (
                artifact.get("name") != "m0-auditoria" or run.get("event") != "push"
                or run.get("head_branch") != "main" or (job or {}).get("name") != "verificar"):
            errors.append("STEM-04: incorrect M0 producer")
        if record.get("stem_id") in LOCAL_E1_IDS:
            repo = run.get("repository") or {}
            origin = artifact.get("workflow_run") or {}
            if record["repository"] != REPO or repo.get("full_name") != REPO:
                errors.append(f"STEM-{record['stem_id']}: incompatible consumer")
            if (not repo.get("id") or origin.get("repository_id") != repo["id"]
                    or origin.get("id") != run.get("id")
                    or origin.get("head_sha") != run.get("head_sha")):
                errors.append(f"STEM-{record['stem_id']}: artifact repository/run/checkout mismatch")
            if not (re.fullmatch(r"[0-9a-f]{64}", record.get("declared_sha256") or "")
                    and re.fullmatch(r"sha256:[0-9a-fA-F]{64}", api_digest or "")):
                errors.append(f"STEM-{record['stem_id']}: missing or invalid artifact digest")
        if api_digest and record.get("declared_sha256"):
            normalized = api_digest.removeprefix("sha256:").lower()
            if normalized != record["declared_sha256"]:
                errors.append("declared SHA-256 differs from GitHub artifact digest")
    return {
        **record,
        "status": "VERIFIED_METADATA" if not errors else "REVIEW",
        "errors": errors,
        "head_sha": run.get("head_sha"),
        "head_branch": run.get("head_branch"),
        "event": run.get("event"),
        "run_url": run.get("html_url"),
        "artifact_name": artifact.get("name") if artifact else None,
        "api_digest_available": bool(artifact and artifact.get("digest")),
    }



STEM_SOURCE_RE = re.compile(r"^\|\s*`([^`]+)`\s*\|\s*`?([0-9a-f]{40})`?\s*\|", re.IGNORECASE)


def parse_stem_source_line(line, stem_id):
    """Parse a native E2 path/blob row from a STEM ficha."""
    match = STEM_SOURCE_RE.match(line.strip())
    if not match:
        return None
    record = {"stem_id": stem_id, "path": match.group(1), "declared_blob_sha": match.group(2).lower()}
    tail = line.strip()[match.end():].strip()
    if stem_id in LOCAL_E1_IDS and re.search(r"\bE1\s*=", tail, re.I):
        binding = re.fullmatch(r"E1=([1-9][0-9]{0,19})\s*\|", tail)
        record["e1_artifact"] = int(binding[1]) if binding else None
    return record


def source_checkout(source, results):
    """Legacy local rows require a unique verified checkout. E1=<artifact> pins one receipt."""
    local = source["stem_id"] in LOCAL_E1_IDS
    candidates = [r for r in results if r["stem_id"] == source["stem_id"]
                  and r["repository"] == REPO]
    if not local:
        return candidates[0].get("head_sha") if candidates else None
    if "e1_artifact" in source:
        candidates = [r for r in candidates if r["artifact_id"] == source["e1_artifact"]]
    heads = {r.get("head_sha") for r in candidates if r["status"] == "VERIFIED_METADATA"}
    if len(heads) == 1:
        head = heads.pop()
        if re.fullmatch(r"[a-f0-9]{40}", head or ""):
            return head
    return None


def assess_stem_source(record, payload=None, error=None):
    """Compare a ficha's Git blob SHA with the same path at the E1 checkout."""
    actual = payload.get("sha") if payload else None
    errors = []
    if error:
        errors.append(f"source unavailable at E1 checkout: {error}")
    elif not actual:
        errors.append("GitHub contents response has no blob SHA")
    elif actual.lower() != record["declared_blob_sha"]:
        errors.append("declared blob SHA differs from E1 checkout")
    return {**record, "actual_blob_sha": actual,
            "status": "VERIFIED_SOURCE" if not errors else "REVIEW", "errors": errors}



def classify_oracle_text(name, text):
    """Classify an oracle source. Comments that mention a generator are not imports."""
    if re.search(r"""(?m)^import\s+.+\bgenerat|\bfrom\s+['\"][^'\"]*generat""", text):
        return "IMPORTS_GENERATOR"
    if "no certifican veracidad semántica" in text:
        return "STRUCTURAL_STORED_KEY"
    if re.search(r"Independent oracle|No generator inputs|visible stimulus|Does not import the generator", text, re.I):
        return "INDEPENDENT_FROM_STIMULUS"
    return "UNCLASSIFIED"


def assess_stem02_observation(obs):
    """Diagnostic STEM-02 contrast. Never grants product acceptance."""
    findings = []
    continuity = obs.get("continuity_revision")
    schema = obs.get("plan_schema_version")
    batch = obs.get("batch_policy_revision")
    if continuity and schema and schema != continuity:
        findings.append({
            "id": "PLAN_SCHEMA_LAG",
            "detail": f"continuidad {continuity} y plan.schema {schema} no son la misma revisión",
        })
    if continuity and batch and batch != continuity:
        findings.append({
            "id": "BATCH_POLICY_REVISION_LAG",
            "detail": f"batch_policy.criteria_revision {batch} difiere de la continuidad {continuity}",
        })
    for role in obs.get("oracle_roles") or []:
        kind = role.get("role")
        if kind == "STRUCTURAL_STORED_KEY":
            findings.append({
                "id": "STORED_KEY_NOT_INDEPENDENT",
                "detail": f"{role.get('name')} valida la clave almacenada y no reconstruye la respuesta",
            })
        elif kind == "IMPORTS_GENERATOR":
            findings.append({
                "id": "ORACLE_IMPORTS_GENERATOR",
                "detail": f"{role.get('name')} importa un generador",
            })
    for pin in obs.get("dependency_pins") or []:
        if pin.get("status") == "DRIFT":
            findings.append({
                "id": "DEPENDENCY_FINGERPRINT_DRIFT",
                "detail": f"{pin.get('path')} no coincide con la huella fijada ni con una equivalencia declarada",
            })
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-02; la ausencia de hallazgo no los descarta",
        })
    independent = any((r.get("role") == "INDEPENDENT_FROM_STIMULUS") for r in (obs.get("oracle_roles") or []))
    return {
        "mechanism": "STEM-02",
        "implementation_observed": True if independent else False if obs.get("oracle_roles") else None,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def _sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _pin_block(text, start, end):
    i = text.find(start)
    if i < 0:
        return ""
    j = text.find(end, i + len(start))
    return text[i:j if j > i else None]


def observe_play_stem02(root):
    """Read the native Play planner, continuity and oracle sources. No network."""
    root = Path(root)
    needed = [
        "qa/certification/batch-state.json",
        "qa/certification/rdg/plan.schema.json",
        "qa/certification/rdg/criterion-impact.mjs",
        "qa/certification/spanish-oracles.mjs",
        "qa/certification/rdg/visible-operation-oracle.mjs",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_stem02_observation({"checkout_incomplete": True, "oracle_roles": []})
    batch = json.loads((root / "qa/certification/batch-state.json").read_text())
    checkpoint = batch.get("rdg_continuity", {}).get("current_checkpoint")
    continuity_revision = None
    if checkpoint and (root / checkpoint).is_file():
        continuity_revision = json.loads((root / checkpoint).read_text()).get("criteria_revision")
    schema_match = re.search(r'"const"\s*:\s*"([^"]+)"', (root / "qa/certification/rdg/plan.schema.json").read_text())
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_text()
    graph = _pin_block(planner, "const operationsOracleGraph", "const operationsExecutionInputs")
    inputs = _pin_block(planner, "const operationsExecutionInputs", "export function reviewedNodeManifestPair")
    pins = []
    for path, digest in re.findall(r"'([^']+)'\s*:\s*\{\s*sha256\s*:\s*'([0-9a-f]{64})'", graph):
        pins.append((path, digest))
    for path, digest in re.findall(r"'([^']+)'\s*:\s*'([0-9a-f]{64})'", inputs):
        pins.append((path, digest))
    dependency_pins = []
    for path, digest in pins:
        target = root / path
        if not target.is_file():
            dependency_pins.append({"path": path, "status": "ABSENT"})
            continue
        actual = _sha256(target)
        if actual == digest:
            status = "MATCH"
        elif actual in planner:
            status = "EQUIVALENCE_DECLARED"
        else:
            status = "DRIFT"
        dependency_pins.append({"path": path, "status": status})
    roles = []
    for rel in ("qa/certification/rdg/visible-operation-oracle.mjs", "qa/certification/spanish-oracles.mjs"):
        roles.append({"name": rel, "role": classify_oracle_text(rel, (root / rel).read_text())})
    return assess_stem02_observation({
        "continuity_revision": continuity_revision,
        "plan_schema_version": schema_match.group(1) if schema_match else None,
        "batch_policy_revision": (batch.get("batch_policy") or {}).get("criteria_revision"),
        "oracle_roles": roles,
        "dependency_pins": dependency_pins,
        "historical_e1_only": True,
    })


def format_stem02_observation(obs):
    lines = [
        "### Observación local STEM-02",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-02 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines



STEM03_PAIR = [('ci', 'push', 'verificar', 'Instalar dependencias'), ('pages-docente', 'workflow_run', 'build', 'Run bun install --frozen-lockfile')]


def stem03_overlap(runs, checkout, fetch=collection):
    """Bounded, read-only contrast of two actual steps on the audited SHA."""
    if not re.fullmatch("[a-f0-9]{40}", checkout or ""):
        return "REVIEW · checkout"
    evidence = []
    for workflow, event, job, title in STEM03_PAIR:
        candidates = [r for r in runs if r.get("head_sha") == checkout
                      and r.get("head_branch") == "main" and r.get("event") == event
                      and r.get("path") == f".github/workflows/{workflow}.yml"
                      and r.get("run_attempt") == 1 and r.get("id")]
        if not candidates:
            return "REVIEW · sin pareja completa en ventana"
        run = max(candidates, key=lambda r: r["id"])["id"]
        jobs = fetch(f"repos/{REPO}/actions/runs/{run}/attempts/1/jobs",
                     "jobs", count_key="total_count")
        matches = [(j, step) for j in jobs if j.get("name") == job
                   and j.get("head_sha") == checkout and j.get("run_id") == run
                   and j.get("run_attempt") == 1 for step in j.get("steps", [])
                   if step.get("name") == title]
        if len(matches) != 1 or matches[0][1].get("conclusion") != "success":
            return f"REVIEW · {run}/{job}"
        j, step = matches[0]
        evidence.append(f"{workflow} {run}/{j['id']} paso {step['number']} success")
    return f"{checkout} · bun install --frozen-lockfile · " + " / ".join(evidence) + " · KEEP_DISTINCT_OBLIGATIONS · sin REUSE"


def assess_stem03_observation(obs):
    """Diagnostic STEM-03 contrast. Never grants product acceptance or reuse."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-03; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("observer_present", "OVERLAP_OBSERVER_MISSING", "no existe el observador nativo de solapamiento de comandos M0"),
            ("observer_in_ci", "OVERLAP_OBSERVER_NOT_IN_CI", "ci.yml no invoca audit_stem_m0_overlap.py o no adjunta m0-stem-overlap.json"),
            ("overlap_reuse_disabled", "OVERLAP_REUSE_NOT_DISABLED", "el observador no fija reuse_authorized=false y saved_seconds=0"),
            ("identity_consumer", "IDENTITY_CONSUMER_MISSING", "el consumidor no publica identity_screen desde identityIndex"),
            ("planner_binds_stem03", "PLANNER_NO_STEM03_BINDING", "criterion-impact 7.11 no vincula evidencia STEM-03"),
            ("cross_workflow_observer", "CROSS_WORKFLOW_OVERLAP_UNOBSERVED", "ningún instrumento nativo mide solapamiento entre workflows distintos"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
    observed = bool(obs.get("observer_present") and obs.get("identity_consumer"))
    return {
        "mechanism": "STEM-03",
        "implementation_observed": True if observed else (None if obs.get("checkout_incomplete") else False),
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def observe_play_stem03(root):
    """Read the native Play overlap observer, identity consumer and planner. No network."""
    root = Path(root)
    needed = [
        "scripts/audit_stem_m0_overlap.py",
        "scripts/qa_m0.py",
        "scripts/phuma-pair-operations-index.mjs",
        "scripts/phuma-pair-identity.mjs",
        ".github/workflows/ci.yml",
        "qa/certification/rdg/criterion-impact.mjs",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_stem03_observation({"checkout_incomplete": True})
    overlap = (root / "scripts/audit_stem_m0_overlap.py").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    operations = (root / "scripts/phuma-pair-operations-index.mjs").read_text(encoding="utf-8")
    identity = (root / "scripts/phuma-pair-identity.mjs").read_text(encoding="utf-8")
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_text(encoding="utf-8")
    # Check the reviewed dependencies, not filenames or comments.
    import hashlib
    source = root / "qa/certification/rdg/incremental-index.mjs"
    bound = source.is_file() and "stem03:planStem03Overlap(" in source.read_text()
    expected = {
        ".github/workflows/ci.yml": "89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087",
        ".github/workflows/pages-docente.yml": "93d9e91185686cfba77f607d1d79d8904d0d1c8a07f47f76e304116286c3de2f",
        "scripts/phuma-pair-identity.mjs": "2635d602c8201d6b2b55eca0fa6c3bad5f4a503495e03e7cbe37ef0b3a0aea95",
        "scripts/phuma-pair-operations-index.mjs": "ac10fba257cd60bc93ad3cff738ffe4d8a3ab01a5bacd52cb3c20794f2abef27",
        "scripts/audit_stem_m0_overlap.py": "55ea32ebbc4d852dd279c2c49a18a55e70915a1e8cc43c238a8c806044f9ce58"
    }
    observed = all((root / p).is_file() and
                   hashlib.sha256((root / p).read_bytes()).hexdigest() == digest and
                   f'"{p}": "{digest}"' in planner for p, digest in expected.items())
    return assess_stem03_observation({
        "observer_present": "def inspect" in overlap and "M0-nested-commands" in overlap,
        "observer_in_ci": "audit_stem_m0_overlap.py" in ci and "m0-stem-overlap.json" in ci,
        "overlap_reuse_disabled": "'reuse_authorized': False" in overlap and "'saved_seconds': 0" in overlap,
        "identity_consumer": ("identityIndex" in operations and "identity_screen" in operations
                              and "export function identityIndex" in identity),
        "planner_binds_stem03": bound and "export function planStem03Overlap(" in planner,
        "cross_workflow_observer": observed and bound,
    })


def format_stem03_observation(obs):
    lines = [
        "### Observación local STEM-03",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-03 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_play_stem04_observation(obs):
    """Diagnostic STEM-04 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-04; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("runner", "M0_RUNNER_MISSING", "scripts/qa_m0.py no contiene el runner M0 con etapas requeridas"),
            ("independent_verifier", "INDEPENDENT_VERIFIER_MISSING", "scripts/verify_m0_report.py no verifica las 31 obligaciones y las referencias compartidas"),
            ("ci_invocation", "NATIVE_RUNNER_NOT_IN_CI", "ci.yml no invoca qa_m0.py una vez ni ejecuta las pruebas del verificador"),
            ("same_run_reuse_guard", "SAME_RUN_REUSE_GUARD_MISSING", "ci.yml no limita la reutilización al mismo run ni conserva fallback"),
            ("single_full_regression", "SHARED_EXECUTION_NOT_SINGLE", "el runner no define los pares de regresión y mutación con una sola ejecución"),
            ("obligations_31", "M0_OBLIGATION_COUNT_MISMATCH", f"el verificador declara {obs.get('required_count')} obligaciones y no 31"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem04") is False:
            findings.append({
                "id": "PLANNER_NO_STEM04_BINDING",
                "detail": "criterion-impact 7.11 no vincula evidencia STEM-04",
            })
        if obs.get("schema_lag"):
            findings.append({
                "id": "PLAN_SCHEMA_LAG",
                "detail": f"continuidad {obs.get('continuity_revision')} y plan.schema {obs.get('schema_revision')} no son la misma revisión",
            })
    required = ("runner", "independent_verifier", "ci_invocation", "same_run_reuse_guard",
                "single_full_regression", "obligations_31")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-04",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def stem05_binding(planner, producer):
    return ("export function planStem05Review(" in planner
            and "cache.get(p)===h" in planner
            and "REVIEW_FULL_NATIVE_SCOPE" in planner
            and "stem05:planStem05Review(inventory.sha,result)" in producer)


def stem04_binding(planner, producer):
    return ("export function observeNativeM0(checkout," in planner
            and "read('m0-evidence.json')" in planner
            and "REVIEW_FULL_NATIVE_SCOPE" in planner
            and "stem04:observeNativeM0(inventory.sha)" in producer)


def observe_play_stem04(root):
    """Read the native Play M0 runner, verifier, CI, continuity and planner. No network."""
    import ast
    root = Path(root)
    needed = [
        "qa/certification/rdg/incremental-index.mjs",
        "scripts/qa_m0.py",
        "scripts/verify_m0_report.py",
        "scripts/m0-checked-inputs.mjs",
        ".github/workflows/ci.yml",
        "qa/certification/rdg/criterion-impact.mjs",
        "qa/certification/rdg/continuity-v242.json",
        "qa/certification/rdg/plan.schema.json",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_play_stem04_observation({"checkout_incomplete": True})
    runner = (root / "scripts/qa_m0.py").read_text(encoding="utf-8")
    verifier = (root / "scripts/verify_m0_report.py").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_text(encoding="utf-8")
    continuity = json.loads((root / "qa/certification/rdg/continuity-v242.json").read_text(encoding="utf-8"))
    schema = json.loads((root / "qa/certification/rdg/plan.schema.json").read_text(encoding="utf-8"))
    required_count = None
    try:
        tree = ast.parse(verifier)
        for node in tree.body:
            if isinstance(node, ast.Assign) and any(
                isinstance(target, ast.Name) and target.id == "REQUIRED" for target in node.targets
            ):
                value = ast.literal_eval(node.value)
                required_count = len(value) if isinstance(value, (set, list, tuple, dict)) else None
    except Exception:
        required_count = None
    continuity_revision = continuity.get("criteria_revision")
    schema_revision = schema.get("properties", {}).get("schema_version", {}).get("const")
    return assess_play_stem04_observation({
        "runner": all(token in runner for token in (
            "def run_stage", "run_regression_pair", "run_mutation_pair", '"version":3', "timeout = 420")),
        "independent_verifier": all(token in verifier for token in (
            "def inspect", "REQUIRED", "shared_execution_from", "--require-closure")),
        "ci_invocation": (ci.count("scripts/qa_m0.py --output m0-evidence.json") == 1
                          and "test_verify_m0_report.py" in ci),
        "same_run_reuse_guard": all(token in ci for token in (
            "M0_REPORT_REUSE", "M0_REPORT_FALLBACK", "scripts/m0-checked-inputs.mjs")),
        "single_full_regression": all(token in runner for token in (
            "run_regression_pair", "run_mutation_pair", "shared_execution_from")),
        "obligations_31": required_count == 31,
        "required_count": required_count,
        "planner_binds_stem04": stem04_binding(planner, (root / "qa/certification/rdg/incremental-index.mjs").read_text(encoding="utf-8")),
        "schema_lag": (continuity_revision, schema_revision) != ("7.11", "7.8"),
        "continuity_revision": continuity_revision,
        "schema_revision": schema_revision,
    })


def format_stem04_observation(obs):
    lines = [
        "### Observación local STEM-04",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-04 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_play_stem05_observation(obs):
    """Diagnostic STEM-05 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-05; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("incremental_index", "INCREMENTAL_INDEX_MISSING", "incremental-index.mjs no exporta el índice incremental por ID y hash ni la cola de trabajo"),
            ("source_binding_tests", "SOURCE_BINDING_TESTS_MISSING", "test-criterion-source-binding.mjs no contiene pruebas STEM-05 de bytes por criterio"),
            ("ci_invocation", "INCREMENTAL_RUNNER_NOT_IN_CI", "ci.yml no invoca incremental-index.mjs ni publica la cola de trabajo"),
            ("no_pass_guard", "STEM05_PASS_GUARD_MISSING", "el índice no conserva new_pass:0 ni publication_authorized:false"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem05") is False:
            findings.append({
                "id": "PLANNER_NO_STEM05_BINDING",
                "detail": "criterion-impact 7.11 no vincula evidencia incremental STEM-05",
            })
    required = ("incremental_index", "source_binding_tests", "ci_invocation", "no_pass_guard")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-05",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def observe_play_stem05(root):
    """Read the native Play incremental index, source-binding tests, CI and planner. No network."""
    root = Path(root)
    needed = [
        "qa/certification/rdg/incremental-index.mjs",
        "qa/certification/rdg/test-criterion-source-binding.mjs",
        "qa/certification/rdg/criterion-impact.mjs",
        ".github/workflows/ci.yml",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_play_stem05_observation({"checkout_incomplete": True})
    index = (root / "qa/certification/rdg/incremental-index.mjs").read_text(encoding="utf-8")
    source_tests = (root / "qa/certification/rdg/test-criterion-source-binding.mjs").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_text(encoding="utf-8")
    return assess_play_stem05_observation({
        "incremental_index": all(token in index for token in (
            "export function indexEvidence", "evidence_fingerprint", "dependency_hashes",
            "export function prioritizePending", "export function productionDispatch")),
        "source_binding_tests": ("STEM-05" in source_tests),
        "ci_invocation": (ci.count("incremental-index.mjs") >= 1
                          and "phuma-rdg-incremental-work-queue" in ci),
        "no_pass_guard": ("new_pass:0" in index or "publication_authorized:false" in index),
        "planner_binds_stem05": stem05_binding(planner, index),
    })


def format_stem05_observation(obs):
    lines = [
        "### Observación local STEM-05",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-05 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_play_stem06_observation(obs):
    """Diagnostic STEM-06 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-06; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("continuity_cas", "CONTINUITY_CAS_MISSING", "continuity-cas.mjs no implementa lectura compartida, publicación CAS ni reclamación"),
            ("production_batches", "PRODUCTION_BATCHES_MISSING", "production-batches.mjs no conserva el intento, los momentos M1/M2 ni claimWriter"),
            ("incremental_checkpoint", "INCREMENTAL_CHECKPOINT_MISSING", "incremental-index.mjs no expone el checkpoint vigente"),
            ("native_tests", "STEM06_NATIVE_TESTS_MISSING", "test-incremental-index.mjs no contiene pruebas STEM-06 de CAS"),
            ("ci_invocation", "STEM06_RUNNER_NOT_IN_CI", "ci.yml no invoca test-incremental-index.mjs"),
            ("no_pass_guard", "STEM06_PASS_GUARD_MISSING", "el mecanismo no conserva CONTINUITY_ATTEMPT_ONLY_NO_PASS ni CAS_REJECTED"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("checkpoint_binding") is False:
            findings.append({
                "id": "CHECKPOINT_NOT_BOUND",
                "detail": "batch-state.json no apunta a continuity-v242.json",
            })
    required = ("continuity_cas", "production_batches", "incremental_checkpoint", "native_tests", "ci_invocation", "no_pass_guard", "checkpoint_binding")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-06",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def observe_play_stem06(root):
    """Read the native Play continuity, CAS, checkpoint and CI. No network."""
    root = Path(root)
    needed = [
        "qa/certification/rdg/continuity-cas.mjs",
        "qa/certification/rdg/production-batches.mjs",
        "qa/certification/rdg/incremental-index.mjs",
        "qa/certification/rdg/test-incremental-index.mjs",
        "qa/certification/rdg/continuity-v242.json",
        "qa/certification/batch-state.json",
        ".github/workflows/ci.yml",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_play_stem06_observation({"checkout_incomplete": True})
    cas = (root / "qa/certification/rdg/continuity-cas.mjs").read_text(encoding="utf-8")
    batches = (root / "qa/certification/rdg/production-batches.mjs").read_text(encoding="utf-8")
    index = (root / "qa/certification/rdg/incremental-index.mjs").read_text(encoding="utf-8")
    tests = (root / "qa/certification/rdg/test-incremental-index.mjs").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    try:
        batch_state = json.loads((root / "qa/certification/batch-state.json").read_text(encoding="utf-8"))
        checkpoint = batch_state.get("rdg_continuity", {}).get("current_checkpoint")
        checkpoint_binding = checkpoint == "qa/certification/rdg/continuity-v242.json"
        if checkpoint_binding:
            doc = json.loads((root / checkpoint).read_text(encoding="utf-8"))
            checkpoint_binding = (isinstance(doc, dict) and doc.get("criteria_revision") == "7.11"
                                  and isinstance(doc.get("fronts"), list) and bool(doc["fronts"]))
    except (OSError, ValueError, TypeError):
        checkpoint_binding = False
    return assess_play_stem06_observation({
        "continuity_cas": all(token in cas for token in (
            "readSharedAttempt", "publishCas", "casClaimWriter", "claimRdgWriter", "CAS_REJECTED", "expectHead")),
        "production_batches": all(token in batches for token in (
            "validAttempt", "createContinuityAttempt", "observeContinuity", "recordMoment", "claimWriter", "M1", "M2")),
        "incremental_checkpoint": ("const checkpoint=currentCheckpoint();" in index
                                   and "validAttempt(attempt)" in index),
        "native_tests": ("STEM-06" in tests),
        "ci_invocation": (any("test-incremental-index.mjs" in line and "--test " in line and "--test-name-pattern" not in line for line in ci.splitlines())),
        "no_pass_guard": ("CONTINUITY_ATTEMPT_ONLY_NO_PASS" in batches and "CAS_REJECTED" in cas),
        "checkpoint_binding": checkpoint_binding,
    })


def format_stem06_observation(obs):
    lines = [
        "### Observación local STEM-06",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-06 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


# Aggregate routing metadata is outside academic reuse. Reopen this
# exclusion if the reviewed conservative 7.11 planner changes.
STEM07_PLANNER = "d1087b066c21389b4a565d08295eb9ae290493cb17cb37c7e20b380e39ee06ee"
STEM07_PROVIDER = "9a18e20a0c23dd097394be6953e261698349f3eeff10dd3aa31b49078ea7982f"


def stem07_exclusion(raw):
    import hashlib
    return (hashlib.sha256(raw).hexdigest() == STEM07_PLANNER
            and b"REVIEW_FULL_NATIVE_SCOPE" in raw and b"reuse_authorized:false" in raw)


def stem07_provider_matches(raw):
    return hashlib.sha256(raw).hexdigest() == STEM07_PROVIDER


def assess_play_stem07_observation(obs):
    """Diagnostic STEM-07 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-07; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("incremental_index", "INCREMENTAL_INDEX_MISSING", "incremental-index.mjs no exporta cellProviderProjection"),
            ("cell_provider", "CELL_PROVIDER_MISSING", "La huella del proveedor no coincide con la proyección v3 revisada"),
            ("native_tests", "STEM07_NATIVE_TESTS_MISSING", "test-incremental-index.mjs no contiene pruebas STEM-07 del proveedor de Cell"),
            ("ci_invocation", "STEM07_RUNNER_NOT_IN_CI", "ci.yml no invoca incremental-index.mjs ni publica la cola de trabajo"),
            ("no_pass_guard", "STEM07_PASS_GUARD_MISSING", "el mecanismo no conserva publication_authorized:false ni el alcance de enlaces guiados"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem07") is False and not obs.get("reviewed_exclusion"):
            findings.append({
                "id": "PLANNER_NO_STEM07_BINDING",
                "detail": "Cambió el planificador 7.11. Revisar la exclusión de los metadatos STEM-07 antes de reutilizar evidencia.",
            })
    required = ("incremental_index", "cell_provider", "native_tests", "ci_invocation", "no_pass_guard")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-07",
        "academic_reuse_excluded": obs.get("reviewed_exclusion") is True,
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def observe_play_stem07(root):
    """Read the native Play cell provider projection, JSON, CI and planner. No network."""
    root = Path(root)
    needed = [
        "qa/certification/rdg/incremental-index.mjs",
        "qa/stem/cell-provider.json",
        "qa/certification/rdg/test-incremental-index.mjs",
        ".github/workflows/ci.yml",
        "qa/certification/rdg/criterion-impact.mjs",
    ]
    if any(not (root / rel).is_file() for rel in needed):
        return assess_play_stem07_observation({"checkout_incomplete": True})
    index = (root / "qa/certification/rdg/incremental-index.mjs").read_text(encoding="utf-8")
    provider = (root / "qa/stem/cell-provider.json").read_bytes()
    tests = (root / "qa/certification/rdg/test-incremental-index.mjs").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_bytes()
    provider_ok = stem07_provider_matches(provider)
    return assess_play_stem07_observation({
        "incremental_index": ("export function cellProviderProjection" in index),
        "cell_provider": provider_ok,
        "native_tests": ("assert.deepEqual(cellProviderProjection(plan,pool)" in tests and "qa/stem/cell-provider.json" in tests),
        "ci_invocation": ("test-incremental-index.mjs" in ci and "test-validate.mjs" in ci
                          and "phuma-rdg-incremental-work-queue" in ci),
        "no_pass_guard": ("publication_authorized:false" in index),
        "planner_binds_stem07": False,
        "reviewed_exclusion": stem07_exclusion(planner),
    })


def format_stem07_observation(obs):
    lines = [
        "### Observación local STEM-07",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-07 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


STEM08_CALLS = (
    'const productivity=productivityReview(checkpoint.productivity_observations);',
    "productivity.cell_games=cellGamesPace(cell,proof,matrix.cells.find(c=>c.mechanism==='STEM-08')?.receipts?.cell_games_pages);",
    'continuity.sac=productivity.cell_games;',
)


def stem08_binding(producer):
    """A definition or comment alone is not a native SAC consumer."""
    lines = [line.strip() for line in producer.splitlines()]
    if any(lines.count(call) != 1 for call in STEM08_CALLS):
        return False
    positions = [lines.index(call) for call in STEM08_CALLS]
    return positions == sorted(positions)


def stem08_sentinel(root):
    # Sparse audit jobs may omit this tracked file. Never mask a local deletion.
    name = "scripts/policy_sentinel.py"
    try:
        if (root / name).is_file():
            return (root / name).read_text(encoding="utf-8")
        if (root / ".git").exists():
            state = subprocess.check_output(["git", "ls-files", "-t", "--", name], cwd=root, text=True)
            if state.strip() == "S " + name:
                return subprocess.check_output(["git", "show", "HEAD:" + name], cwd=root, text=True)
    except (OSError, subprocess.CalledProcessError, UnicodeError):
        return None
    return None


def assess_play_stem08_observation(obs):
    """Diagnostic STEM-08 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-08; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("policy_sentinel", "POLICY_SENTINEL_MISSING", "scripts/policy_sentinel.py no contiene el sentinel STEM-08 de restricciones heredadas"),
            ("productivity_review", "PRODUCTIVITY_REVIEW_MISSING", "incremental-index.mjs no conserva el flujo de productividad hacia SAC"),
            ("native_tests", "STEM08_NATIVE_TESTS_MISSING", "test-incremental-index.mjs no contiene pruebas STEM-08 de productividad"),
            ("ci_invocation", "STEM08_RUNNER_NOT_IN_CI", "ci.yml no invoca policy_sentinel.py ni publica su artefacto"),
            ("no_pass_guard", "STEM08_PASS_GUARD_MISSING", "el mecanismo no conserva PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem08") is False:
            findings.append({
                "id": "PLANNER_NO_STEM08_BINDING",
                "detail": "criterion-impact 7.11 no declara la exclusión de productividad y sentinel",
            })
    required = ("policy_sentinel", "productivity_review", "native_tests", "ci_invocation", "no_pass_guard")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-08",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


def observe_play_stem08(root):
    """Read the native Play policy sentinel, productivity review, CI and planner. No network."""
    root = Path(root)
    needed = [
        "qa/certification/rdg/incremental-index.mjs",
        "qa/certification/rdg/test-incremental-index.mjs",
        ".github/workflows/ci.yml",
        "qa/certification/rdg/criterion-impact.mjs",
    ]
    sentinel = stem08_sentinel(root)
    if sentinel is None or any(not (root / rel).is_file() for rel in needed):
        return assess_play_stem08_observation({"checkout_incomplete": True})
    index = (root / "qa/certification/rdg/incremental-index.mjs").read_text(encoding="utf-8")
    tests = (root / "qa/certification/rdg/test-incremental-index.mjs").read_text(encoding="utf-8")
    ci = (root / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    planner = (root / "qa/certification/rdg/criterion-impact.mjs").read_text(encoding="utf-8")
    return assess_play_stem08_observation({
        "policy_sentinel": ("STEM-08 policy-drift sentinel" in sentinel),
        "productivity_review": ("export function productivityReview" in index and stem08_binding(index)),
        "native_tests": ("STEM-08: unknown windows, revocation" in tests and "STEM-08: reconcile losses" in tests),
        "ci_invocation": (ci.count("policy_sentinel.py") >= 1 and "stem-policy-drift" in ci),
        "no_pass_guard": ("PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS" in index),
        "planner_binds_stem08": ("STEM-08 scope: productivityReview and policy_sentinel are observation-only." in planner and "intentionally excluded from planner 7.11 binding" in planner),
    })


def format_stem08_observation(obs):
    lines = [
        "### Observación local STEM-08",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-08 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_play_stem09_observation(obs):
    """Diagnostic STEM-09 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-09; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("reuse_runner", "REUSE_RUNNER_MISSING", "scripts/qa_m0.py no expone run_regression_pair para reutilización intraproceso"),
            ("native_tests", "STEM09_NATIVE_TESTS_MISSING", "Cambió la prueba revisada de M0 o CI exacta"),
            ("ci_invocation", "STEM09_RUNNER_NOT_IN_CI", "Cambió el productor CI o su consumidor Pages"),
            ("no_pass_guard", "STEM09_PASS_GUARD_MISSING", "el mecanismo no conserva reuse_authorized:false ni publication_authorized:false"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem09") is False:
            findings.append({
                "id": "PLANNER_NO_STEM09_BINDING",
                "detail": "criterion-impact 7.11 no vincula la reutilización de evidencia STEM-09",
            })
    required = ("reuse_runner", "native_tests", "ci_invocation", "no_pass_guard")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-09",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


STEM09_SOURCES = ('.github/workflows/ci.yml', '.github/workflows/pages-docente.yml', 'scripts/wait-exact-ci.mjs', 'qa/certification/rdg/criterion-impact.mjs', 'package.json', 'scripts/qa_m0.py', 'scripts/test_qa_m0.py', 'src/test/wait-exact-ci.test.ts', 'qa/certification/rdg/test-incremental-index.mjs', 'scripts/m0-checked-inputs.mjs', 'vite.pages.config.ts')


from functools import lru_cache


@lru_cache(maxsize=512)
def _sparse_at_commit(root, path, revision, index_identity):
    # Only immutable objects. Changed index or checkout requires a new sparse check.
    state = subprocess.check_output(["git", "ls-files", "-t", "--", path], cwd=root, text=True)
    if state.strip() != "S " + path:
        raise ValueError(path)
    return subprocess.check_output(["git", "show", revision + ":" + path], cwd=root)


def stem09_bytes(root, path):
    """Read omitted sparse paths from this checkout, never replace a deleted file."""
    import hashlib
    f = root / path
    if f.is_symlink():
        raise ValueError(path)
    if f.is_file():
        data = f.read_bytes()
    else:
        # The CI checkout is read-only here. Always prefer the worktree above.
        import re
        git = root / ".git"
        try:
            head = (git / "HEAD").read_text().strip()
            if re.fullmatch(r"ref: refs/heads/[a-zA-Z0-9_./-]+", head) and ".." not in head:
                head = (git / head[5:]).read_text().strip()
            idx = (git / "index").stat()
        except OSError:
            head = ""
        if re.fullmatch("[0-9a-f]{40}", head) and not os.environ.get("GIT_INDEX_FILE") and not os.environ.get("GIT_DIR"):
            return _sparse_at_commit(root.resolve(), path, head,
                                     (idx.st_dev, idx.st_ino, idx.st_size, idx.st_mtime_ns, idx.st_ctime_ns))
        state = subprocess.check_output(["git", "ls-files", "-t", "--", path], cwd=root, text=True)
        if state.strip() != "S " + path:
            raise ValueError(path)
        data = subprocess.check_output(["git", "show", "HEAD:" + path], cwd=root)
    return data


def stem09_blob(root, path):
    import hashlib
    data = stem09_bytes(root, path)
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()


def observe_play_stem09(root):
    """Match the reviewed producer, fallback, browser smoke and deployment controls."""
    root = Path(root)
    try:
        matrix = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text(encoding="utf-8"))
        ref = (matrix["stem_revalidation_20261228_09"] if "stem_revalidation_20261228_09" in matrix
               else matrix["stem_revalidation_20261227_09"])
        pins = ref["source_blobs"]
        if (ref["repository"] != "c2melendez/desafio-gramatical" or set(pins) != set(STEM09_SOURCES)
                or ref["reuse_authorized"] is not False or ref["new_pass"] != 0):
            raise ValueError("unreviewed scope")
        same = {p: stem09_blob(root, p) == pins[p] for p in STEM09_SOURCES}
    except (KeyError, TypeError, ValueError, OSError, subprocess.CalledProcessError):
        return assess_play_stem09_observation({"checkout_incomplete": True})
    changed = [p for p in STEM09_SOURCES if not same[p]]
    result = assess_play_stem09_observation({
        "reuse_runner": all(same[p] for p in STEM09_SOURCES if p.startswith("scripts/")),
        "native_tests": all(same[p] for p in STEM09_SOURCES if "test" in p),
        "ci_invocation": same[STEM09_SOURCES[0]] and same[STEM09_SOURCES[1]],
        "no_pass_guard": same[STEM09_SOURCES[3]],
    })
    if changed:
        result["implementation_observed"] = False
        result["findings"].append({"id": "STEM09_SOURCE_DRIFT", "detail": ", ".join(changed)})
    return result


def format_stem09_observation(obs):
    lines = [
        "### Observación local STEM-09",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-09 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_play_stem10_observation(obs):
    """Diagnostic STEM-10 contrast for Play. Never grants PASS, REUSE or acceptance."""
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({
            "id": "CHECKOUT_INCOMPLETE",
            "detail": "el checkout del auditor no incluye los archivos nativos de STEM-10; la ausencia de hallazgo no los descarta",
        })
    else:
        checks = (
            ("preflight_selector", "STEM10_SELECTOR_MISSING", "scripts/preflight-changed-lint.sh no conserva el plan conservador none/changed/full"),
            ("native_tests", "STEM10_NATIVE_TESTS_MISSING", "test-preflight-changed-lint.sh no cubre el selector STEM-10"),
            ("ci_invocation", "STEM10_RUNNER_NOT_IN_CI", "ci.yml no invoca preflight-changed-lint.sh"),
            ("no_pass_guard", "STEM10_PASS_GUARD_MISSING", "criterion-impact.mjs no conserva new_pass:0, reuse_authorized:false ni publication_authorized:false"),
        )
        for key, finding_id, detail in checks:
            if obs.get(key) is False:
                findings.append({"id": finding_id, "detail": detail})
        if obs.get("planner_binds_stem10") is False:
            findings.append({
                "id": "PLANNER_NO_STEM10_BINDING",
                "detail": "criterion-impact 7.11 no vincula la selección de regresión por impacto STEM-10",
            })
    required = ("preflight_selector", "native_tests", "ci_invocation", "no_pass_guard")
    observed = all(obs.get(k) is True for k in required)
    return {
        "mechanism": "STEM-10",
        "implementation_observed": None if obs.get("checkout_incomplete") else observed,
        "evidence_validity": "NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
        "product_acceptance": "NOT_GRANTED",
        "findings": findings,
    }


STEM10_SOURCES = ('scripts/preflight-changed-lint.sh', 'scripts/test-preflight-changed-lint.sh', '.github/workflows/ci.yml', 'qa/certification/rdg/criterion-impact.mjs', 'scripts/qa_m0.py', 'scripts/test_qa_m0.py', 'qa/certification/rdg/incremental-index.mjs', 'qa/certification/rdg/test-incremental-index.mjs')


def observe_play_stem10(root):
    """Compare the reviewed impact selector and its consumers, including sparse checkouts."""
    root = Path(root)
    try:
        matrix = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text(encoding="utf-8"))
        ref = matrix["stem_revalidation_20261227_10"]
        pins = ref["source_blobs"]
        if (ref["repository"] != "c2melendez/desafio-gramatical" or ref["mechanism"] != "STEM-10"
                or ref["reuse_authorized"] is not False or ref["new_pass"] != 0
                or ref["publication_authorized"] is not False or set(pins) != set(STEM10_SOURCES)):
            raise ValueError("unreviewed impact contract")
        changed = [p for p in STEM10_SOURCES if stem09_blob(root, p) != pins[p]]
    except (KeyError, TypeError, ValueError, OSError, subprocess.CalledProcessError):
        return assess_play_stem10_observation({"checkout_incomplete": True})
    result = assess_play_stem10_observation({
        "preflight_selector": STEM10_SOURCES[0] not in changed,
        "native_tests": STEM10_SOURCES[1] not in changed,
        "ci_invocation": STEM10_SOURCES[2] not in changed,
        "no_pass_guard": STEM10_SOURCES[3] not in changed,
        "planner_binds_stem10": STEM10_SOURCES[3] not in changed,
    })
    if changed:
        result["implementation_observed"] = False
        result["findings"].append({"id": "STEM10_SOURCE_DRIFT", "detail": ", ".join(changed)})
    return result


def format_stem10_observation(obs):
    lines = [
        "### Observación local STEM-10",
        (
            f"Implementación observada: **{obs['implementation_observed']}**. "
            f"Vigencia de evidencia: **{obs['evidence_validity']}**. "
            f"Aceptación de producto: **{obs['product_acceptance']}**. "
            "Estas tres dimensiones no se sustituyen."
        ),
        "",
    ]
    if not obs["findings"]:
        lines.append("Sin discrepancias de las reglas locales STEM-10 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.")
        return lines
    lines.append("| Hallazgo | Detalle |")
    lines.append("|---|---|")
    for finding in obs["findings"]:
        lines.append(f"| {finding['id']} | {finding['detail']} |")
    return lines


def assess_stem11_observation(obs):
    """Static STEM-11 capability contrast; never authenticates E1 or product acceptance."""
    required = {
        "batching": "BATCH_PLANNER_MISSING",
        "indexing": "NATIVE_INDEX_MISSING",
        "continuity": "M1_M2_CONTINUITY_MISSING",
        "cas": "CAS_WRITER_GUARD_MISSING",
        "planner": "CRITERION_PLANNER_711_MISSING",
        "tests": "STEM11_NATIVE_TESTS_MISSING",
        "no_pass_guard": "BATCH_PASS_GUARD_MISSING",
    }
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({"id":"CHECKOUT_INCOMPLETE","detail":"faltan instrumentos nativos STEM-11 en el checkout"})
    for key, code in required.items():
        if not obs.get(key):
            findings.append({"id":code,"detail":key})
    if obs.get("ci_invocation") is False:
        findings.append({"id":"STEM11_RUNNER_NOT_IN_CI","detail":"ci.yml no ejecuta test-incremental-index.mjs"})
    if obs.get("planner_binds_stem11") is False:
        findings.append({"id":"PLANNER_NO_STEM11_BINDING","detail":"production-batches.mjs no consume planCriterionImpact del planificador 7.11"})
    if obs.get("schema_lag"):
        findings.append({"id":"PLAN_SCHEMA_LAG","detail":f"continuidad {obs.get('continuity_revision')} vs schema {obs.get('schema_revision')}"})
    return {"mechanism":"STEM-11",
            "implementation_observed":None if obs.get("checkout_incomplete") else all(obs.get(k) for k in required),
            "evidence_validity":"NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
            "product_acceptance":"NOT_GRANTED","findings":findings}


STEM11_SOURCES = ('qa/certification/rdg/production-batches.mjs', 'qa/certification/rdg/continuity-cas.mjs', 'qa/certification/rdg/criterion-impact.mjs', 'qa/certification/rdg/incremental-index.mjs', '.github/workflows/ci.yml', 'qa/certification/rdg/test-validate.mjs', 'qa/certification/rdg/test-incremental-index.mjs', 'qa/certification/rdg/continuity-v242.json', 'qa/certification/rdg/adjudication.mjs', 'qa/certification/batch-state.json')


def stem11_sources(root):
    """Verify the real writer, recovery tests and dependencies even on sparse checkouts."""
    try:
        matrix = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text())
        ref = matrix["stem_revalidation_20261227_11"]
        pins = ref["source_blobs"]
        return (ref["repository"] == "c2melendez/desafio-gramatical" and ref["mechanism"] == "STEM-11"
                and ref["criteria_revision"] == "7.11" and ref["new_pass"] == 0
                and ref["reuse_authorized"] is False and ref["publication_authorized"] is False
                and set(pins) == set(STEM11_SOURCES)
                and all(stem09_blob(root, path) == pins[path] for path in STEM11_SOURCES))
    except (OSError, ValueError, TypeError, KeyError, subprocess.CalledProcessError):
        return False


def observe_play_stem11(root):
    root=Path(root)
    paths=["qa/certification/rdg/production-batches.mjs","qa/certification/rdg/incremental-index.mjs",
           "qa/certification/rdg/continuity-cas.mjs","qa/certification/rdg/criterion-impact.mjs",
           "qa/certification/rdg/test-incremental-index.mjs","qa/certification/rdg/continuity-v242.json",
           "qa/certification/rdg/plan.schema.json",".github/workflows/ci.yml"]
    if any(not (root/p).is_file() for p in paths):
        return assess_stem11_observation({"checkout_incomplete":True})
    batch,index,cas,planner,tests=[(root/p).read_text() for p in paths[:5]]
    continuity=json.loads((root/paths[5]).read_text())
    schema_text=(root/paths[6]).read_text()
    ci=(root/paths[7]).read_text()
    schema=re.search(r'"const"\s*:\s*"([^"]+)"',schema_text)
    result = assess_stem11_observation({
        "batching":all(x in batch for x in ("buildBatches","playBatches","runFronts","limit<=450")),
        "indexing":all(x in index for x in ("indexEvidence","evidence_fingerprint","dependency_hashes")),
        "continuity":all(x in batch for x in ("validAttempt","recordMoment","claimWriter","M1","M2")),
        "cas":all(x in cas for x in ("casClaimWriter","claimRdgWriter","CAS_REJECTED")),
        "planner":all(x in planner for x in ("planCriterionImpact","7.11","CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE")),
        "tests":all(x in tests for x in ("buildBatches","901","runFronts","CAS_REJECTED")),
        "ci_invocation":"test-incremental-index.mjs" in ci,
        "planner_binds_stem11":"planCriterionImpact" in batch,
        "no_pass_guard":"WORK_BATCHES_ONLY_NO_PASS_NO_REUSE" in batch and "new_pass:0" in batch,
        "continuity_revision":continuity.get("criteria_revision"),
        "schema_revision":schema.group(1) if schema else None,
        "schema_lag":bool(schema and continuity.get("criteria_revision")!=schema.group(1)),
    })


    if not stem11_sources(root):
        result["implementation_observed"] = False
        result["findings"].append({"id": "STEM11_SOURCE_DRIFT", "detail": "Verificar productor, CAS y pruebas de recuperación"})
    return result


def format_stem11_observation(obs):
    lines=["### Observación local STEM-11",
           f"Implementación observada: **{obs['implementation_observed']}**. Vigencia: **{obs['evidence_validity']}**. Aceptación: **{obs['product_acceptance']}**.",
           "La presencia de código/pruebas no acredita un lote real ni una adjudicación."]
    lines += [f"- {x['id']}: {x['detail']}" for x in obs["findings"]]
    lines += ["Límite: no ejecuta lotes ni verifica un lease vivo; E1/E2 se cotejan por separado."]
    return lines


STEM12_PATHS = [
    ".github/workflows/ci.yml",
    ".github/workflows/adm-e2e-matrix.yml",
    "scripts/qa_m0.py",
    "scripts/test_qa_m0.py",
    "qa/certification/rdg/production-batches.mjs",
    "qa/certification/rdg/test-incremental-index.mjs",
    "qa/certification/rdg/continuity-v242.json",
    "qa/certification/rdg/plan.schema.json",
    "scripts/test-shared-social-cells.mjs",
    "scripts/audit-cell-r2-browser.mjs",
    "scripts/audit-uni-successors-browser.mjs",
    "scripts/audit-shared-review-browser.mjs",
    "scripts/audit-m4-browser-r5.mjs",
    "scripts/audit-game-progression.mjs",
    "scripts/audit-spanish-navigation.mjs",
    "scripts/audit-rdg-candidates-browser.mjs",
    "scripts/audit-operations-r5-browser.mjs",
    "qa/certification/rdg/criterion-impact.mjs"
]


def stem12_source_review(root):
    """Contrast the complete source set, including paths outside sparse checkout."""
    root = Path(root)
    ref = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text())["stem12_browser"]
    pins = ref["source_blobs"]
    if (ref["repository"] != REPO or ref["mechanism"] != "STEM-12"
            or ref["reuse_authorized"] is not False or ref["new_pass"] != 0
            or set(pins) != set(STEM12_PATHS)
            or any(stem09_blob(root, p) != pins[p] for p in pins)):
        raise ValueError("STEM-12 source drift")
    return ref


def stem12_reduce(expected, observations):
    """Serial reference order. A partial read can report gaps but never succeed."""
    seen = {}
    for path, records in observations:
        if path not in expected or path in seen:
            raise ValueError("foreign or repeated output")
        if not isinstance(records, list) or not records:
            raise ValueError("empty partition")
        fingerprint = hashlib.sha256(json.dumps(records, sort_keys=True, ensure_ascii=False,
                                               separators=(",", ":"), allow_nan=False).encode()).hexdigest()
        if [len(records), fingerprint] != expected[path][1:]:
            raise ValueError("different paths, assertions or results")
        seen[path] = fingerprint
    missing = [p for p in expected if p not in seen]
    return dict(verified=[p for p in expected if p in seen], pending=missing,
                complete=bool(expected) and not missing, new_pass=0, reuse_authorized=False)


def stem12_archives(ref, directory):
    """Read only local Actions ZIPs. Missing files are recoverable, invalid files fail."""
    import zipfile
    import io
    expected, results = ref["partitions"], []
    for archive in ref["archives"]:
        path = Path(directory) / (str(archive["id"]) + ".zip")
        if not path.exists():
            continue
        raw = path.read_bytes()
        if "sha256:" + hashlib.sha256(raw).hexdigest() != archive["digest"]:
            raise ValueError("wrong Actions ZIP")
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            for name, item in expected.items():
                if item[0] != archive["id"]:
                    continue
                if z.namelist().count(name) != 1:
                    raise ValueError("missing or repeated partition")
                data = json.loads(z.read(name))
                if (any(data[k] != ref["checkout"] for k in ("checkout", "checkout_sha", "sha") if k in data)
                        or str(data.get("run_id", ref["run"])) != str(ref["run"])
                        or data.get("issues") or data.get("failures") or data.get("status", "PASS") != "PASS"
                        or data.get("new_pass", 0) != 0 or data.get("summary", {}).get("new_pass", 0) != 0):
                    raise ValueError("failed or incompatible browser report")
                results.append((name, data.get("results", data.get("records"))))
    report = stem12_reduce(expected, results)
    report["pending_archives"] = sorted({expected[p][0] for p in report["pending"]})
    return report


def stem12_summary(root):
    try:
        ref = stem12_source_review(root)
        return [f"STEM-12 · {len(ref['source_blobs'])} huellas coincidentes. "
                f"Referencia de navegador {ref['run']} / {ref['job']}. Sin PASS ni REUSE."]
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        return ["STEM-12 · REVIEW · verificar fuentes e identidad de las particiones."]


def assess_stem12_observation(obs):
    """Static STEM-12 capability contrast; never authenticates E1 or product acceptance."""
    required = {
        "browser_isolation": "BROWSER_ISOLATION_MISSING",
        "bounded_concurrency": "BOUNDED_CONCURRENCY_MISSING",
        "fail_closed_aggregation": "FAIL_CLOSED_AGGREGATOR_MISSING",
        "missing_partition_detected": "PARTITION_OMISSION_UNDETECTED",
        "fronts_parallel": "PARALLEL_FRONTS_MISSING",
        "native_tests": "STEM12_NATIVE_TESTS_MISSING",
        "ci_invocation": "STEM12_RUNNER_NOT_IN_CI",
    }
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({"id":"CHECKOUT_INCOMPLETE","detail":"faltan instrumentos nativos STEM-12 en el checkout"})
    for key, code in required.items():
        if not obs.get(key):
            findings.append({"id":code,"detail":key})
    if obs.get("schema_lag"):
        findings.append({"id":"PLAN_SCHEMA_LAG","detail":f"continuidad {obs.get('continuity_revision')} vs schema {obs.get('schema_revision')}"})
    return {"mechanism":"STEM-12",
            "implementation_observed":None if obs.get("checkout_incomplete") else all(obs.get(k) for k in required),
            "evidence_validity":"NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
            "product_acceptance":"NOT_GRANTED","findings":findings}


def observe_play_stem12(root):
    root=Path(root)
    paths=[".github/workflows/ci.yml",".github/workflows/adm-e2e-matrix.yml",
           "scripts/qa_m0.py","scripts/test_qa_m0.py",
           "qa/certification/rdg/production-batches.mjs",
           "qa/certification/rdg/test-incremental-index.mjs",
           "qa/certification/rdg/continuity-v242.json",
           "qa/certification/rdg/plan.schema.json"]
    if any(not (root/p).is_file() for p in paths):
        return assess_stem12_observation({"checkout_incomplete":True})
    ci,matrix,runner,tests,batch,index_tests=[(root/p).read_text(encoding="utf-8") for p in paths[:6]]
    continuity=json.loads((root/paths[6]).read_text(encoding="utf-8"))
    schema_text=(root/paths[7]).read_text(encoding="utf-8")
    schema=re.search(r'"const"\s*:\s*"([^"]+)"',schema_text)
    return assess_stem12_observation({
        "browser_isolation":all(x in ci for x in ("isolated_fixtures","M4_PLAYWRIGHT_ROOT","audit-cell-r2-browser.mjs")) and "M4_AUDIT_RESULT" in ci,
        "bounded_concurrency":all(x in ci for x in ("nproc","isolated_pid")) and "isolated_fixtures" in ci,
        "fail_closed_aggregation":all(x in ci for x in ("failures=$((failures + 1))","M4_AUDIT_RESULT","exit 1")) and "test_browser_audit_failure_preserves_independent_results_and_fails_job" in tests,
        "missing_partition_detected":"Missing isolated M4 receipt" in ci and "assertCountEqual(ran,labels)" in tests,
        "fronts_parallel":all(x in batch for x in ("runFronts","Promise.allSettled","duplicate front")) and "runFronts" in index_tests,
        "native_tests":"test_browser_audit_failure_preserves_independent_results_and_fails_job" in tests and "duplicate front" in index_tests,
        "ci_invocation":("python3 scripts/qa_m0.py --output m0-evidence.json" in ci and "test_qa_m0.py" in runner and "navegador_m4" in ci),
        "continuity_revision":continuity.get("criteria_revision"),
        "schema_revision":schema.group(1) if schema else None,
        "schema_lag":bool(schema and continuity.get("criteria_revision")!=schema.group(1)),
        "advisory_matrix":"ADM browser E2E matrix" in matrix,
    })


def format_stem12_observation(obs):
    lines=["### Observación local STEM-12",
           f"Implementación observada: **{obs['implementation_observed']}**. Vigencia: **{obs['evidence_validity']}**. Aceptación: **{obs['product_acceptance']}**.",
           "El aislamiento y el agregador en código/pruebas no acreditan tiempo de pared, estabilidad ni coste real."]
    lines += [f"- {x['id']}: {x['detail']}" for x in obs["findings"]]
    lines += ["Límite: no ejecuta navegadores ni mide coste; E1/E2 se cotejan por separado."]
    return lines


STEM13_PATHS = ('.github/workflows/ci.yml', 'scripts/preflight-changed-lint.sh', 'scripts/test-preflight-changed-lint.sh', 'src/test/wait-exact-ci.test.ts', 'qa/certification/rdg/continuity-cas.mjs', 'qa/certification/rdg/incremental-index.mjs', 'qa/certification/rdg/production-batches.mjs', 'qa/certification/rdg/test-incremental-index.mjs', 'qa/certification/rdg/criterion-impact.mjs', 'qa/certification/rdg/continuity-v242.json', 'qa/certification/rdg/plan.schema.json', '.github/workflows/pages-docente.yml', 'scripts/wait-exact-ci.mjs')
STEM13_CONTROL = 'STEM-10: lineage, shared inputs and both lint failures verified'
STEM13_EXPECTED = {}


def stem13_review(root):
    ref = json.loads((Path(root) / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text())["stem13_lineage"]
    pins = ref["source_blobs"]
    if (ref["repository"] != REPO or ref["mechanism"] != "STEM-13"
            or ref["branch"] != "main" or ref["new_pass"] != 0
            or ref["publication_authorized"] is not False or ref["reuse_authorized"] is not False
            or ref["controls"] != STEM13_CONTROL or ref["expected"] != STEM13_EXPECTED
            or set(pins) != set(STEM13_PATHS) or any(stem09_blob(root, p) != pins[p] for p in pins)):
        raise ValueError("STEM-13 source or obligation drift")
    return ref


def stem13_summary(root):
    try:
        stem13_review(root)
        return "STEM-13 · fuentes cotejadas. E1 exige PR y productor verificados por el coordinador."
    except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError):
        return "STEM-13 · REVIEW · contrato o fuente no verificados. Control amplio obligatorio."


def stem13_recover(ref, directory):
    """Offline comparison only. Local files cannot attest GitHub trust or authorize publication."""
    root = Path(directory)
    lines = [re.sub(r"^\ufeff?\d{4}-\d\d-\d\dT\S+Z\s+", "", l) for l in (root / "job.log").read_text().splitlines()]
    heads = [lines[n+1] for n, line in enumerate(lines[:-1]) if "git log -1 --format=%H" in line]
    merges = [m.groups() for l in lines if (m := re.fullmatch(
        r"HEAD is now at ([0-9a-f]+) Merge ([0-9a-f]{40}) into ([0-9a-f]{40})", l))]
    if (len(heads) != 1 or not re.fullmatch("[0-9a-f]{40}", heads[0]) or len(merges) != 1
            or not heads[0].startswith(merges[0][0]) or merges[0][2] != ref["observed_head"]
            or merges[0][1] == merges[0][2] or lines.count("Syncing repository: " + REPO) != 1
            or "BASE_SHA: " + ref["observed_head"] not in lines or lines.count(STEM13_CONTROL) != 1):
        raise ValueError("STEM-13 missing decision or wrong checkout lineage")
    result = dict(checkout=heads[0], head=merges[0][1], base=merges[0][2],
                  authority="LOCAL_COMPARISON_ONLY", new_pass=0, reuse_authorized=False)
    return result


def assess_stem13_observation(obs):
    """Static STEM-13 scope/lineage control contrast; never authenticates E1 or product acceptance."""
    required = {
        "scope_selection": "SCOPE_SELECTION_MISSING",
        "lineage_binding": "LINEAGE_BINDING_MISSING",
        "foreign_change_rejection": "FOREIGN_CHANGE_REJECTION_MISSING",
        "native_tests": "STEM13_NATIVE_TESTS_MISSING",
        "trusted_publication": "TRUSTED_PUBLICATION_GUARD_MISSING",
        "ci_invocation": "STEM13_RUNNER_NOT_IN_CI",
    }
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({"id":"CHECKOUT_INCOMPLETE","detail":"faltan instrumentos nativos STEM-13 en el checkout"})
    for key, code in required.items():
        if not obs.get(key):
            findings.append({"id":code,"detail":key})
    if obs.get("branch_name_gate"):
        findings.append({"id":"BRANCH_NAME_GATE","detail":"compuertas por nombre de rama histórico: " + ", ".join(obs.get("branch_gate_files") or ["no listadas"])})
    if obs.get("schema_lag"):
        findings.append({"id":"PLAN_SCHEMA_LAG","detail":f"continuidad {obs.get('continuity_revision')} vs schema {obs.get('schema_revision')}"})
    return {"mechanism":"STEM-13",
            "implementation_observed":None if obs.get("checkout_incomplete") else all(obs.get(k) for k in required),
            "evidence_validity":"NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
            "product_acceptance":"NOT_GRANTED","findings":findings}


def observe_play_stem13(root):
    root=Path(root)
    paths=[".github/workflows/ci.yml",".github/workflows/pages-docente.yml",
           "scripts/preflight-changed-lint.sh","scripts/test-preflight-changed-lint.sh",
           "scripts/wait-exact-ci.mjs","src/test/wait-exact-ci.test.ts",
           "qa/certification/rdg/criterion-impact.mjs",
           "qa/certification/rdg/production-batches.mjs",
           "qa/certification/rdg/test-incremental-index.mjs",
           "qa/certification/rdg/continuity-v242.json",
           "qa/certification/rdg/plan.schema.json"]
    if any(not (root/p).is_file() for p in paths):
        return assess_stem13_observation({"checkout_incomplete":True})
    ci,pages,preflight,preflight_tests,wait_ci,wait_tests,planner,batch,index_tests=[(root/p).read_text(encoding="utf-8") for p in paths[:9]]
    continuity=json.loads((root/paths[9]).read_text(encoding="utf-8"))
    schema_text=(root/paths[10]).read_text(encoding="utf-8")
    schema=re.search(r'"const"\s*:\s*"([^"]+)"',schema_text)
    workflows=root/".github/workflows"
    branch_gate_files=sorted(p.name for p in workflows.glob("*.yml")
                             if "head_ref ==" in p.read_text(encoding="utf-8"))
    return assess_stem13_observation({
        "scope_selection":all(x in preflight for x in ("--plan","full_lint","rev-parse --verify --quiet","git diff --quiet")) and "preflight-changed-lint.sh" in ci and all(x in planner for x in ("planCriterionImpact","source_ref")),
        "lineage_binding":all(x in batch for x in ("observeContinuity","last.checkout===state.checkout","last.branch===state.branch")) and "head_sha" in wait_ci and "run_attempt" in wait_ci and "head_branch == 'main'" in pages and "head_repository.full_name == github.repository" in pages,
        "foreign_change_rejection":all(x in index_tests for x in ("foreign","two ordinary moments","invalid shared continuity attempt","stale")),
        "native_tests":all(x in preflight_tests for x in ("PASS full preflight","missing base")) and all(x in wait_tests for x in ("sin identidad verificable","trabajo ajeno o no exitoso")) and "STEM-06 Play: branch/SHA wait keeps attempt" in index_tests,
        "trusted_publication":all(x in pages for x in ("workflow_run","conclusion == 'success'","event == 'push'","head_branch == 'main'","head_repository.full_name == github.repository","wait-exact-ci.mjs")),
        "ci_invocation":("preflight-changed-lint.sh" in ci and "test-preflight-changed-lint.sh" in ci and "test-incremental-index.mjs" in ci and "wait-exact-ci.mjs" in pages),
        "branch_name_gate":bool(branch_gate_files),
        "branch_gate_files":branch_gate_files,
        "continuity_revision":continuity.get("criteria_revision"),
        "schema_revision":schema.group(1) if schema else None,
        "schema_lag":bool(schema and continuity.get("criteria_revision")!=schema.group(1)),
    })


def format_stem13_observation(obs):
    lines=["### Observación local STEM-13",
           f"Implementación observada: **{obs['implementation_observed']}**. Vigencia: **{obs['evidence_validity']}**. Aceptación: **{obs['product_acceptance']}**.",
           "La selección por alcance y el linaje en código/pruebas no conceden evidencia ni autorizan omitir controles."]
    lines += [f"- {x['id']}: {x['detail']}" for x in obs["findings"]]
    lines += ["Límite: no ejecuta workflows ni verifica ramas remotas; E1/E2 se cotejan por separado."]
    return lines

def assess_stem14_observation(obs):
    """Static STEM-14 profile/contract/dependency contrast; never authenticates E1 or product acceptance."""
    required = {
        "profile_contract": "PROFILE_CONTRACT_MISSING",
        "uni_review": "UNI_REVIEW_MISSING",
        "validated_profile_consumption": "VALIDATED_PROFILE_CONSUMPTION_MISSING",
        "native_tests": "STEM14_NATIVE_TESTS_MISSING",
        "trusted_publication": "TRUSTED_PUBLICATION_GUARD_MISSING",
        "ci_invocation": "STEM14_RUNNER_NOT_IN_CI",
    }
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({"id":"CHECKOUT_INCOMPLETE","detail":"faltan instrumentos nativos STEM-14 en el checkout"})
    for key, code in required.items():
        if not obs.get(key):
            findings.append({"id":code,"detail":key})
    if obs.get("branch_name_gate"):
        findings.append({"id":"BRANCH_NAME_GATE","detail":"compuertas por nombre de rama histórico: " + ", ".join(obs.get("branch_gate_files") or ["no listadas"])})
    return {"mechanism":"STEM-14",
            "implementation_observed":None if obs.get("checkout_incomplete") else all(obs.get(k) for k in required),
            "evidence_validity":"NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
            "product_acceptance":"NOT_GRANTED","findings":findings}

STEM14_INPUTS = (
    "qa/certification/rdg/incremental-index.mjs",
    "qa/certification/rdg/validate.mjs",
    "qa/certification/batch-state.json",
    "qa/certification/rdg/continuity-v242.json",
    "src/test/rdg-uni-bridge-successors.test.tsx",
    ".github/workflows/ci.yml",
    "qa/certification/rdg/test-validate.mjs",
    ".github/workflows/pages-docente.yml",
    "src/routes/index.tsx",
    "qa/certification/rdg/plans/NATURALES-01-Celula-R4-UNI-candidate.json",
    "qa/certification/rdg/contracts/NATURALES-01-Celula-R4.json",
    "src/components/review/CellReviewR4.tsx",
    "qa/certification/rdg/evidence/ADM-Celula-R4-Pages-publicacion.json",
    "qa/certification/rdg/plans/MAT-ARIT-01-R6-UNI-candidate.json",
    "qa/certification/rdg/contracts/MAT-ARIT-01-R5.json",
    "src/components/review/OperationsReviewR6.tsx",
    "src/components/review/OperationsReviewR5.tsx",
    "qa/certification/rdg/evidence/MAT-ARIT-01-R5-publication.json",
)

def stem14_bound(root):
    try:
        record = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text())["stem14_profiles"]
        pins = record["source_blobs"]
        return (record["repository"] == REPO and record["new_pass"] == 0
                and set(pins) == set(STEM14_INPUTS)
                and all(stem09_blob(root, p) == pins[p] for p in STEM14_INPUTS))
    except (OSError, KeyError, ValueError, TypeError, subprocess.CalledProcessError):
        return False

def observe_play_stem14(root):
    root=Path(root)
    state=root/"qa/certification/batch-state.json"
    try:
        checkpoint=json.loads(state.read_text())["rdg_continuity"]["current_checkpoint"]
        if not re.fullmatch(r"qa/certification/rdg/continuity-v[0-9]+\.json",checkpoint):
            raise ValueError(checkpoint)
    except (OSError, KeyError, TypeError, ValueError):
        return assess_stem14_observation({"checkout_incomplete":True})
    paths=[checkpoint,
           "qa/certification/rdg/validate.mjs",
           "qa/certification/rdg/test-validate.mjs",
           ".github/workflows/ci.yml",
           ".github/workflows/pages-docente.yml"]
    if any(not (root/p).is_file() for p in paths):
        return assess_stem14_observation({"checkout_incomplete":True})
    continuity=json.loads((root/paths[0]).read_text(encoding="utf-8"))
    validate=(root/paths[1]).read_text(encoding="utf-8")
    tests=(root/paths[2]).read_text(encoding="utf-8")
    ci=(root/paths[3]).read_text(encoding="utf-8")
    pages=(root/paths[4]).read_text(encoding="utf-8")
    workflows=root/".github/workflows"
    branch_gate_files=sorted(p.name for p in workflows.glob("*.yml")
                             if "head_ref ==" in p.read_text(encoding="utf-8"))
    return assess_stem14_observation({
        "profile_contract":all(x in validate for x in ("validateUniReview","UNI profile required","REPASO-UNI-1.0")),
        "uni_review":all(x in validate for x in ("source?.repository==='c2melendez/Academia_Play'","research","profiles")),
        "validated_profile_consumption": stem14_bound(root) and ("incremental-index.mjs" in ci and continuity.get("criteria_revision")=="7.11"),
        "native_tests":("UNI profile required" in tests or "validateUniReview" in tests),
        "trusted_publication":all(x in pages for x in ("workflow_run","conclusion == 'success'","event == 'push'","head_branch == 'main'","head_repository.full_name == github.repository")),
        "ci_invocation":("test-validate.mjs" in ci),
        "branch_name_gate":bool(branch_gate_files),
        "branch_gate_files":branch_gate_files,
    })

def format_stem14_observation(obs):
    lines=["### Observación local STEM-14",
           f"Implementación observada: **{obs['implementation_observed']}**. Vigencia: **{obs['evidence_validity']}**. Aceptación: **{obs['product_acceptance']}**.",
           "El contrato de perfil y la dependencia consumida no conceden promoción pedagógica ni aceptación."]
    lines += [f"- {x['id']}: {x['detail']}" for x in obs["findings"]]
    lines += ["Límite: no ejecuta el validador real ni verifica rutas remotas; E1/E2 se cotejan por separado."]
    return lines

def assess_stem15_observation(obs):
    """Static STEM-15 performance/SAC contrast; never authenticates E1 or product acceptance."""
    required = {
        "pace_measurement": "PACE_MEASUREMENT_MISSING",
        "sac_signals": "SAC_SIGNALS_MISSING",
        "productivity_view": "PRODUCTIVITY_VIEW_MISSING",
        "native_tests": "STEM15_NATIVE_TESTS_MISSING",
        "ci_invocation": "STEM15_RUNNER_NOT_IN_CI",
        "no_pass_guard": "STEM15_PASS_GUARD_MISSING",
    }
    findings = []
    if obs.get("checkout_incomplete"):
        findings.append({"id":"CHECKOUT_INCOMPLETE","detail":"faltan instrumentos nativos STEM-15 en el checkout"})
    for key, code in required.items():
        if not obs.get(key):
            findings.append({"id":code,"detail":key})
    return {"mechanism":"STEM-15",
            "implementation_observed":None if obs.get("checkout_incomplete") else all(obs.get(k) for k in required),
            "evidence_validity":"NO_VERIFICADO" if obs.get("checkout_incomplete") else "REVALIDACION_PENDIENTE",
            "product_acceptance":"NOT_GRANTED","findings":findings}

STEM15_INPUTS = ('qa/certification/rdg/incremental-index.mjs', 'qa/certification/rdg/test-incremental-index.mjs', '.github/workflows/ci.yml', 'qa/certification/rdg/production-batches.mjs')


def stem15_bound(root):
    try:
        ref = json.loads((root / "qa/certification/stem-adm-matrix-2026-12-16.json").read_text())["stem15_performance"]
        import hashlib
        pins = ref["source_blobs"]
        observed = hashlib.sha256(json.dumps(ref["projection"], sort_keys=True).encode()).hexdigest()
        return (observed == "9b2772f3abf01bba26b99d9eda297cd88c6c23023019b69e8eb0de0f3679007f" and ref["repository"] == REPO and ref["new_pass"] == 0
                and ref["projection"]["window"]["after_sha"] == ref["observed_sha"]
                and set(pins) == set(STEM15_INPUTS)
                and all(stem09_blob(root, p) == pins[p] for p in STEM15_INPUTS))
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return False


def observe_ip_e1(root):
    return observe_reading_e1(root, "Idea principal", "ip_c09_e1", 27)


def observe_bm_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["bm_c09_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "f7ea9e61bfc53dd7c06cca2a202e5953712b89c5aaae5647824f4a5b62a561bb":
            return "REVIEW"
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        return "REVIEW"
    return observe_reading_e1(root, "Biomoléculas", "bm_c09_e1", 18)


def gi_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('59f0064385546445d2b74086be9ee02c58b206de', '765afc7f0a65919494731d299853e2a05955d05d'), 'docs/m0-contract-lock.json': ('1f148b1630c255489c72e0845aee7924cd791710', '634321f78bee667bc4d449e7a53d9c91b8ea2963'), 'qa/certification/rdg/criterion-impact.mjs': ('0efbcd3adaa2b1ae7780f98fc9a523eb33f65e35', '24d04686c16183e06a71479c17c2cac7cc87301f'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('d41d92977b7cce7474f192127e02f7ca77335fd5', '3b6c7035f7bd72960a8f6c5dbd61331599fd024a'), 'qa/certification/semantic-lineage.mjs': ('f06601377badd87d6760d8dc5c359f0fd8bb408c', '1f4776542065b699f66dd4b19e74134f6364ba3e'), 'scripts/audit-shared-review-browser.mjs': ('c465ec48d4c11c487eb7c4648654c6654dba95c4', '92172234efaa30ce7e8dbc365f93a404df57468a'), 'scripts/rdg-shared-review-browser-entry.tsx': ('891804b2ad3c900f30fd139c7cd3e5d6d4196550', 'e050df689abd665a2d03e824b589d6d2bad0f7b0'), 'src/components/games/TeacherGameReview.tsx': ('496a20ffa3d55c87dca2df75e5bddbb5be843f38', '83604b9ebdb5418e7879153d063e5d10780493f2'), 'src/components/review/ReviewEntry.tsx': ('02da0c3d3d30a9868f1143dfa1a06ebfd7f5da8b', '088d775139ff9818829c504a2f7ef047a72e60b8'), 'src/lib/teacher-game-scopes.ts': ('cd17964906a8addd11636915821910ea67b6496e', 'c2253563364fd52c90b7c8ea6198927e6ff4a67d'), 'src/lib/writing.ts': ('49771e3e5414e188d404744b0b47cce0a0be8e62', '831ab66e89dec39e7dec256d3a24f1c1aaa03372')} if blobs else {'.github/workflows/pages-docente.yml': ('60fc86dbb38a38fc8693ad65184eb605d41fc93f96c1d4fc5e42841adac9db0e', '0147b50e28b944003303dc05dafeb8010762a80005a0c0de4b96ad3cde3ec62c'), 'docs/m0-contract-lock.json': ('0fb165d1e0d7754c84b8d8605b1a2ff221c55f79ddb54c6cc3cd872f093a1752', '4c513fa8605c8b98ffe8f41974603212607ab09e5a6ccc595e25e49934448f79'), 'qa/certification/rdg/criterion-impact.mjs': ('a0011dd669c2076e82eb646f87cec568c4c59f88a9c2ff5bcbfc85c3fbf1718c', '1ce405eef12a3230063ee088e0c0678bdea020be3e6f6a31a44ce7a7eae86432'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('a42e15dbfa55ac04fab4b576f099b98e52f5223252439d2b6b27ca0cb463d25f', '044307b83c1fb58ac60de790e566c90be057a3131b9299d546a84d5ed3b952cb'), 'qa/certification/semantic-lineage.mjs': ('088a63797ece354dbe46c29ba3bdf393a7257e7b4761467817fb36bdaec39847', '533403ad42e20cde19f60a49e7a46f0fb8b9464180e0cfcf1db34c0fa6bde211'), 'scripts/audit-shared-review-browser.mjs': ('7634387389ec4b6983989c119b88c9553e51b6a6cba11b83ce66481dc0750ee0', 'b314967a53a5e5765dcbdf3a2e80f7d2c0f438da4ead8129588a51487d6e3fdd'), 'scripts/rdg-shared-review-browser-entry.tsx': ('a5a614c10a322c51334a021f52633da142218cb896a08417b7af7a8209549ed2', '7784461f469fbb5ac8682a373d5326bf9edcd973c9e5fdf11dc7e348f31ac9a6'), 'src/components/games/TeacherGameReview.tsx': ('60bcaf177cd6defdf1c3a1afa92d27487950321c2a919ad0443029bcd15ea969', 'a36393663da6bc64ab226a7dabf8d8a497ade4d0063be76ee671d11cce419d78'), 'src/components/review/ReviewEntry.tsx': ('9083ea8593483cb5d41defba9a4db311b94872ba4bc3846996b234611c34602d', 'f4c083645f5a67879a894615ee559a2c50873555c4a6a2e0025604ed8d841686'), 'src/lib/teacher-game-scopes.ts': ('46136485f6b374e8763f93aeb2722ad0936786b3c767018db047ee1e82e9b281', '6c6314006ef5f48506d332c4ab7c6b1035d67765775fd5527cfbfd5b3ba13c4e'), 'src/lib/writing.ts': ('b07389a4f6ad76eeb0b206e2de23c08ff467548177bbcc32c34dc65d1c820c16', 'd810e7c5f848025207bc3882cff0f02aa24a298ba7d7cfdafbdc7fea1235938d')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return gi_e1_pins(result, blobs)


def observe_gi_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["gi_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "56293cec908f7466417a2b30c134ae37236c41a281663a681bb5182b88fea2ed":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ea_feedback_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_hy_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["hy_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "4300a408ce7da4cfb86fc39d732310955cdfbd0b294364723fe856a51549b4ea":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in hy_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Hiperonimia", "hy_e1", 12)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_ar_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ar_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "f3bf405a88355d6ca9a622140a6693508f08a3fc616e95f39eb8dc6766de43be":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ref["sources"].items()):
            return "REVIEW"
        return observe_reading_e1(root, "Adecuación y referente", "ar_e1", 18)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_ar_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ar_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "b962da98e83de1edc3e8dab499bc60eeb19874f29a307e8263da809333b5dee7":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ref["sources"].items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def hy_m1_pins(pins, blobs=False):
    # Only the verified AR admission delta can supersede HY bindings.
    changes = {'qa/certification/rdg/continuity-v244.json': ('dad62e9a7102b6a0201ba5dfafeafd35b8a7a230', '10e12ad1df07eda8e2b41e8d782c8e6c803bd0fd'), 'qa/certification/rdg/incremental-index.mjs': ('194349eb333f14f4ed0be49f2323fa4be458dd18', '406eb867e51c0f5c05d61823629e66c4e822a8cd'), 'qa/certification/rdg/vocabulary-r242.mjs': ('052436ac0608d37536592d56fc1ef07c2759f9ac', 'b2b82f246b2ecb1f303a38327cea20c4375d2978')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('c69ffd41d4576d9c783fd2ef0bb4453ce8c70bebe586ca4d7adc00d5ff02fe83', '018dedd3049656b265e18a12f673787fa8d8387a61520bb615f2b694ccd0397b'), 'qa/certification/rdg/incremental-index.mjs': ('a68d52bdbbbeb0de360da22647d239bc1437cf64dd4bc57adf5204428c1f8d29', '6bbc12875961f136e03bdc5498cdc842d64aec49640b18f82e6ffab0d9b6daed'), 'qa/certification/rdg/vocabulary-r242.mjs': ('aead294b2137b488e31c7c401067743319b010bea28337b78bdd4f364f92059c', '90c1e6da147ef3bf391bd1e01b5e36a55d213458db0e2fda01b7eaffea1ab072')}
    prior = before_ar_e1(pins, blobs)
    return {k:changes[k][1] if k in changes and changes[k][0]==v else v for k,v in prior.items()}

def before_ar_e1(pins, blobs=False):
    changes = {'qa/certification/rdg/route-scope-compatibility.mjs': ('4f8b6216a0e69b1550df69293d425315d547530f', '7d3ab378915e2a5ea1b9c7e5c329d4ba2d3aeed2'), 'scripts/audit-shared-review-browser.mjs': ('0fc02e255131dda8924ed76d8db7efb9687baacc', 'f5a3b7026025815d0af4b6801e3e40756aa11e26'), 'scripts/rdg-shared-review-browser-entry.tsx': ('c78fa933956c3f78242ce47a7646e25bfbffaa25', '8c7120085bc9d6caa18d147249cfeb4e47105e6f'), 'src/components/games/TeacherGameReview.tsx': ('51585fc901149b570a770da43ddb554bc19a2036', '64eaa1acf7deddac1ad0ff9ad5fb694de1eb62ee'), 'src/components/review/ReviewEntry.tsx': ('f4c081461b6c945c132a2240aa2abfd604465f1a', 'ae866ee612a5c985c5e245a54c06cac9448f6050')} if blobs else {'qa/certification/rdg/route-scope-compatibility.mjs': ('6392ae27375abf1def9084121ee8be4c4d19f134d6014c9cb5d19f3efd17927a', 'dc0796b44f5a4b690d7d03e6e3f6a3946bf40c8976cc0fcbe854244b8bf103ee'), 'scripts/audit-shared-review-browser.mjs': ('454b432f24bc223c241f1052c583c256aa4c6f4bc6debc93984ed1297f654f4b', '1e2cfdcae75d15c83ac82fe791e2714804b7129f566221aba08060b2e213c3c5'), 'scripts/rdg-shared-review-browser-entry.tsx': ('991c8529a2b904aad308289b3da7095206a9fdb11aa42e7a7c7658a11285bb77', 'e348b956b67635a9f84b24d8c3ecaeb8bd393b7f5cecbb43f83749c7c2b7322d'), 'src/components/games/TeacherGameReview.tsx': ('306a0383d8ce328ffb6f1c5ef610568493a65da3b52a090f7db5ce7ab9550705', '969cdba90eb5d9843261debb7755b1b70207b2e3575382bf00a0d9c8377f888a'), 'src/components/review/ReviewEntry.tsx': ('02afa355c2f0ff1b700b80f414dade8a3262be3bbff8efad1db812e655204c9e', '4b8ad26adb009c60cc2d2b93560dd523c958c8141bd0ae16bb0f52b0db9a2ef4')}
    return {k:changes[k][1] if k in changes and changes[k][0]==v else v for k,v in prior_ar_m1_pins(pins,blobs).items()}

def prior_ar_m1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('473159a4ad611a6aff2a49c4128e4b26d9349fa2', 'dad62e9a7102b6a0201ba5dfafeafd35b8a7a230'), 'qa/certification/rdg/incremental-index.mjs': ('16cf9fa9607d43d06857137ed5fe790c9f2468c5', '194349eb333f14f4ed0be49f2323fa4be458dd18'), 'qa/certification/rdg/vocabulary-r242.mjs': ('5fe532f712fc6b976c062190bba283a9ecedb32d', '052436ac0608d37536592d56fc1ef07c2759f9ac')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('a43f9f662fd6e0977bc5159b6cc5edc89dd373bee499792e26100476c5ea0914', 'c69ffd41d4576d9c783fd2ef0bb4453ce8c70bebe586ca4d7adc00d5ff02fe83'), 'qa/certification/rdg/incremental-index.mjs': ('efc96d3fc248db1da4c4fd72303ce3da5ebe128389475e86209f54bf75597991', 'a68d52bdbbbeb0de360da22647d239bc1437cf64dd4bc57adf5204428c1f8d29'), 'qa/certification/rdg/vocabulary-r242.mjs': ('75690b8df0c94fe7e779313e5d833f10352a80979354371eb1c7736ec50c5bd9', 'aead294b2137b488e31c7c401067743319b010bea28337b78bdd4f364f92059c')}
    return {k:changes[k][1] if k in changes and changes[k][0]==v else v for k,v in prior_hy_pins(pins,blobs).items()}

def prior_hy_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/route-scope-compatibility.mjs': ('7a65f3cdf34c347f61150a65c4a2a14e4dc4a1d2', '4f8b6216a0e69b1550df69293d425315d547530f'), 'scripts/audit-shared-review-browser.mjs': ('7e9a3b6684fc7045cb24567c2dc068aa1acc61b0', '0fc02e255131dda8924ed76d8db7efb9687baacc'), 'scripts/rdg-shared-review-browser-entry.tsx': ('f956413d21f96c03c93e5feb9b6d65989fce06d7', 'c78fa933956c3f78242ce47a7646e25bfbffaa25'), 'src/components/games/TeacherGameReview.tsx': ('d8b3f2b7289fb4e12fe297c8002ad6e05894504f', '51585fc901149b570a770da43ddb554bc19a2036'), 'src/components/review/ReviewEntry.tsx': ('f45640eaa52c51a070fc9c27926280545945ebc5', 'f4c081461b6c945c132a2240aa2abfd604465f1a')} if blobs else {'qa/certification/rdg/route-scope-compatibility.mjs': ('1a41a1c64759d07af7afe2686cdd068fb0a79ef6d7f007b881bc2e5d00927ddc', '6392ae27375abf1def9084121ee8be4c4d19f134d6014c9cb5d19f3efd17927a'), 'scripts/audit-shared-review-browser.mjs': ('98f3a290b35fffb76d462464f44a98da3978395626bac4c207963902b97fcc7c', '454b432f24bc223c241f1052c583c256aa4c6f4bc6debc93984ed1297f654f4b'), 'scripts/rdg-shared-review-browser-entry.tsx': ('10994c29a3bf1cfdf1a8b0b1909a6fdc78d0adc879254d53c4c06a950038c827', '991c8529a2b904aad308289b3da7095206a9fdb11aa42e7a7c7658a11285bb77'), 'src/components/games/TeacherGameReview.tsx': ('db21d5f52b00f7873021c54c4e3071f51f322668e01c65448e29065bfe354a27', '306a0383d8ce328ffb6f1c5ef610568493a65da3b52a090f7db5ce7ab9550705'), 'src/components/review/ReviewEntry.tsx': ('b709e650064f024e856443d728bb6a895d46aba7c784fce6613f703ff0c8c07f', '02afa355c2f0ff1b700b80f414dade8a3262be3bbff8efad1db812e655204c9e')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return result


def observe_hy_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["hy_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "033e71092dd5cfb8fa905fb4d29aef93d43a591c21e52ee793e865c6fd44b63a":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in hy_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def hp_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('2c0454b9d7bdd3c8adecc9aba51f1b3d34bf6a7c', '473159a4ad611a6aff2a49c4128e4b26d9349fa2'), 'qa/certification/rdg/incremental-index.mjs': ('355f0e4cca2beb01c1f1d91a27592409c9cf7abd', '16cf9fa9607d43d06857137ed5fe790c9f2468c5'), 'qa/certification/rdg/vocabulary-r242.mjs': ('5848f642219de48564d9f2d8035e4d7681d33075', '5fe532f712fc6b976c062190bba283a9ecedb32d')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('2eba5ef8b7fe070bca7e0b2c2eb17c717475a757c466451c7b476ae1f061803a', 'a43f9f662fd6e0977bc5159b6cc5edc89dd373bee499792e26100476c5ea0914'), 'qa/certification/rdg/incremental-index.mjs': ('75f537fc6e94a04521213434a3e559969cd5097519d02bf8d2e612c0d300108b', 'efc96d3fc248db1da4c4fd72303ce3da5ebe128389475e86209f54bf75597991'), 'qa/certification/rdg/vocabulary-r242.mjs': ('3b04919c783485065b3d1eb1cbdc62f6bc28f3b1be44c59cf9a9164d7e52a18b', '75690b8df0c94fe7e779313e5d833f10352a80979354371eb1c7736ec50c5bd9')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return hy_m1_pins(result, blobs)


def observe_hp_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["hp_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "706c0258d323cb553db15603cf9de4aa4773bc46313cb1423f0f3b0b61e1316a":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in hy_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Homonimia y polisemia", "hp_e1", 18)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def hp_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('17369474853e28b573d952a460c77a6f6d2708cc', 'bb6cf7a9f2971ac8b6347b2ef104f8aa68e13bf2'), 'qa/certification/rdg/criterion-impact.mjs': ('f5eebf808370bbc90ef7e5fa5d34de96b62ce6db', '31ad5623e269ed1eb28f502d2ad22189c1d3bc2b'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('e0f8f6d1a1a2d2e4830cfbdfca9d16545f0b69b2', '7a65f3cdf34c347f61150a65c4a2a14e4dc4a1d2'), 'scripts/audit-shared-review-browser.mjs': ('d4b69293669c52c25c6ebef9fe5d0c0f07935b7d', '7e9a3b6684fc7045cb24567c2dc068aa1acc61b0'), 'scripts/rdg-shared-review-browser-entry.tsx': ('84374d570b952d9a0df468f7b83bcc220f19a1b0', 'f956413d21f96c03c93e5feb9b6d65989fce06d7'), 'src/components/games/TeacherGameReview.tsx': ('80fd27d76e4d662a39a1f5d4151228f45fadff1c', 'd8b3f2b7289fb4e12fe297c8002ad6e05894504f'), 'src/components/review/ReviewEntry.tsx': ('8f17d1e682f6ce38b98f333b2bd50ec8a32e2faf', 'f45640eaa52c51a070fc9c27926280545945ebc5')} if blobs else {'.github/workflows/pages-docente.yml': ['fdefaa8bdc473cf42992656be774b8d936722673a6ce92e746a58e45313b43ab', '2f7fea2b283d7f37d3abaa56c27797b8c5015bdf8d27b0eaa4b1e8e8e041ea1a'], 'qa/certification/rdg/criterion-impact.mjs': ['a2938d572a16ae133149679937d2e874a4efb84216b76b976f74bf7b66aa6950', 'e7066f7f9dbc4cde69542223774c191c2660416eed6a57bd076203be0e8c3189'], 'qa/certification/rdg/route-scope-compatibility.mjs': ['b3af7aed1c24e926d0fa1d10f9397bd741d308b6fc156f868535060123f7bf7c', '1a41a1c64759d07af7afe2686cdd068fb0a79ef6d7f007b881bc2e5d00927ddc'], 'scripts/audit-shared-review-browser.mjs': ['eed52c95d2c318c73cef2a3114c4ccea11bfad1f0a7aa009dec99f9eb04cf4e6', '98f3a290b35fffb76d462464f44a98da3978395626bac4c207963902b97fcc7c'], 'scripts/rdg-shared-review-browser-entry.tsx': ['a56db0c74c0dba1186951d8d7482a764f74e611358bab316f329f8075486b381', '10994c29a3bf1cfdf1a8b0b1909a6fdc78d0adc879254d53c4c06a950038c827'], 'src/components/games/TeacherGameReview.tsx': ['3d8b62b27c052d7f725708ecd4dc5f437f3a9567c315b0f5329277c73d3ec4e4', 'db21d5f52b00f7873021c54c4e3071f51f322668e01c65448e29065bfe354a27'], 'src/components/review/ReviewEntry.tsx': ['fec5924a1c0f1dc10e856f1507de3466699ecc2032e826cbb7a332ae11581957', 'b709e650064f024e856443d728bb6a895d46aba7c784fce6613f703ff0c8c07f']}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return hp_e1_pins(result, blobs)


def observe_hp_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["hp_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "2a2645ed9eb662da1049b50750151ea07eafb4fa330dfec1f4d30d12f22bdd2b":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in hy_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def mf_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('0269a9ee214cdba5a5d8a80ca13accdfa3cd1ed4', '2c0454b9d7bdd3c8adecc9aba51f1b3d34bf6a7c'), 'qa/certification/rdg/incremental-index.mjs': ('9ad39b3d5df2b1c51adda1725670dc9605cc8316', '355f0e4cca2beb01c1f1d91a27592409c9cf7abd'), 'qa/certification/rdg/vocabulary-r242.mjs': ('6d63662575dd2ce5ffab28338f651b3792a13a92', '5848f642219de48564d9f2d8035e4d7681d33075')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('b75bda3b877561ab492595fba66d3e4fe655e89597a8321ebae9bdc40d89bf8b', '2eba5ef8b7fe070bca7e0b2c2eb17c717475a757c466451c7b476ae1f061803a'), 'qa/certification/rdg/incremental-index.mjs': ('6cd465951b03505386d1fb14ee2e1b620237126b1573231aca7b695e06350a05', '75f537fc6e94a04521213434a3e559969cd5097519d02bf8d2e612c0d300108b'), 'qa/certification/rdg/vocabulary-r242.mjs': ('39a81b334265c73c1d0a51b36436600a7f7d93a221bf5960035ee26a6c3614b0', '3b04919c783485065b3d1eb1cbdc62f6bc28f3b1be44c59cf9a9164d7e52a18b')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return hp_m1_pins(result, blobs)


def observe_mf_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mf_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "d5bec21659690470a8cd586103f6d163808bb0e2478732eb31517cf432a197e0":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in hp_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Morfosintaxis", "mf_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def mf_m1r_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/mf-games.mjs': ('ddb68ea52b15ae7771b9aac4b68476caa21a4839', '2dcfa253ea9fb12e901976b4d90a7c655de1d06e'), 'qa/certification/rdg/plans/ESPANOL-02-Morphosyntax.json': ('7b219c6d515a21acd287c99259727cd351b7e37c', '7240c2da3495867b20e824973c8874fe191c1af7'), 'scripts/audit-shared-review-browser.mjs': ('a2e0be65ab49821904598406b71614b9e5aa5d1c', 'd4b69293669c52c25c6ebef9fe5d0c0f07935b7d'), 'src/lib/rdg/morphosyntax-candidate.ts': ('bd6c430f643b09c5af758d578dc23ec74139bfcd', 'a49b369f97ecdf2c3c36abcfddca0e653cb27bf4')} if blobs else {'qa/certification/rdg/mf-games.mjs': ('bf8102d010bd3154bc77fa1e67425b9a55573808fb78bf0ba3375701c1c94522', 'd5f7b6bd5af1ffaeec7df1e8cefbddacc8164fe3daf8709a4a682292fab9b009'), 'qa/certification/rdg/plans/ESPANOL-02-Morphosyntax.json': ('31d46f5e6b3de97cf0435e0b76b58fcc8ee82efbe86239abdd9013fa3c27ea70', '5bb0e59feb0d9b91cc11ffa12d7aca83c7bfd5e454046fdc758e8cafd2a18fb5'), 'scripts/audit-shared-review-browser.mjs': ('ee03173048b60948cea6f407bd5f75573a23d80dbd5a46c2e7edc7295d47ae09', 'eed52c95d2c318c73cef2a3114c4ccea11bfad1f0a7aa009dec99f9eb04cf4e6'), 'src/lib/rdg/morphosyntax-candidate.ts': ('612c65ef1f0c300ea3578d64120f409ab023c0233382f6a6cb24fb066febba13', 'e2de76d7e5baae08e5052218f02c29c919192e941de5202521e35267d0eb93ed')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return mf_e1_pins(result, blobs)


def observe_mf_m1r(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mf_m1r"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "922fcf29bb4b2ad347b20fe5801572b67e2c66e0da3193bfa39e4ea8133c3957":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in mf_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def mf_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('bd881410ad4639783db813571474860325e31d5b', '17369474853e28b573d952a460c77a6f6d2708cc'), 'qa/certification/rdg/criterion-impact.mjs': ('397e35940de8e76498c4a20533a5b3b5cf6d2a6a', 'f5eebf808370bbc90ef7e5fa5d34de96b62ce6db'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('c3cfec12e5fd02e12d3df82b8c27f83bf4677437', 'e0f8f6d1a1a2d2e4830cfbdfca9d16545f0b69b2'), 'scripts/audit-shared-review-browser.mjs': ('f4ddc10f1f73e7d69e82e347a96e653e871df4d1', 'a2e0be65ab49821904598406b71614b9e5aa5d1c'), 'scripts/rdg-shared-review-browser-entry.tsx': ('4b8661b010d7d273106c9c05f31cc8f1de6d6be5', '84374d570b952d9a0df468f7b83bcc220f19a1b0'), 'src/components/games/TeacherGameReview.tsx': ('bd681e43a1a4fa9652f47751092e8ac9e8d19628', '80fd27d76e4d662a39a1f5d4151228f45fadff1c'), 'src/components/review/ReviewEntry.tsx': ('4b80d0a5fd418df44f4eb40f0b498569038bdfb4', '8f17d1e682f6ce38b98f333b2bd50ec8a32e2faf')} if blobs else {'.github/workflows/pages-docente.yml': ('f88d0038b56c00cd2eac05c6a9d81ecd3c133b57ef9ec0f21f10e4345a908a57', 'fdefaa8bdc473cf42992656be774b8d936722673a6ce92e746a58e45313b43ab'), 'qa/certification/rdg/criterion-impact.mjs': ('78e2d46a71182172637dc11a3f1a6edc8980a6dbf94c03f3c8f4c2fb488d48f7', 'a2938d572a16ae133149679937d2e874a4efb84216b76b976f74bf7b66aa6950'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('abf778a107abb513a471fe8d8186edfcee12b1fc6ff2c3b660d256512cfa7bf5', 'b3af7aed1c24e926d0fa1d10f9397bd741d308b6fc156f868535060123f7bf7c'), 'scripts/audit-shared-review-browser.mjs': ('4e6c0acc3086d829fc6bbf96b5519e349ca7ff287efe71ca76acff812de2f5f3', 'ee03173048b60948cea6f407bd5f75573a23d80dbd5a46c2e7edc7295d47ae09'), 'scripts/rdg-shared-review-browser-entry.tsx': ('2d2951d1562f817be2f0f7c334cdade1ee3e1edfb1659ac15e1eff98e66ef218', 'a56db0c74c0dba1186951d8d7482a764f74e611358bab316f329f8075486b381'), 'src/components/games/TeacherGameReview.tsx': ('d9f194476a31dd4030dfa15b58641ea08089f127824773c03962182ef3fa0ca2', '3d8b62b27c052d7f725708ecd4dc5f437f3a9567c315b0f5329277c73d3ec4e4'), 'src/components/review/ReviewEntry.tsx': ('5a353ee6a6ab81faa56b2e9fb67fbaa42048508cde55a9a700f298fa0bab0ca7', 'fec5924a1c0f1dc10e856f1507de3466699ecc2032e826cbb7a332ae11581957')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return mf_m1r_pins(result, blobs)


def observe_mf_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mf_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "5f419c9aaa32b5ebbe2283ef02bd81df5e7163e5b5fb9cbe57fc21038eb314eb":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in mf_m1r_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ch_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('d2083e79e330cfedeadeb9f82891db4340d02250', '0269a9ee214cdba5a5d8a80ca13accdfa3cd1ed4'), 'qa/certification/rdg/incremental-index.mjs': ('b13cfc9066c40252496557c918bf18c4420365f9', '9ad39b3d5df2b1c51adda1725670dc9605cc8316'), 'qa/certification/rdg/vocabulary-r242.mjs': ('bfda983ba0c86572a00e0b1e6fa6143298dab85c', '6d63662575dd2ce5ffab28338f651b3792a13a92')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('505cdbd95e2dd24d08a450e95225e952338330f7bc350118539c5a3d5e13d506', 'b75bda3b877561ab492595fba66d3e4fe655e89597a8321ebae9bdc40d89bf8b'), 'qa/certification/rdg/incremental-index.mjs': ('3aea1e3bcf83579cc78087179a2b803876a8aee47f0ab2a94f2e727cba027bec', '6cd465951b03505386d1fb14ee2e1b620237126b1573231aca7b695e06350a05'), 'qa/certification/rdg/vocabulary-r242.mjs': ('546d3b83cb252d6f69b339bb405dd3bde5fdbd710901db8baf18c2b0b9054c70', '39a81b334265c73c1d0a51b36436600a7f7d93a221bf5960035ee26a6c3614b0')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return mf_m1_pins(result, blobs)


def observe_ch_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ch_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "0315b966a836859fe54f686493e4e99a3bb885b131babc31a0e22a57e75d6143":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in mf_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Cohesión y coherencia", "ch_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ch_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('3ee4039e2b84b91e5f63f04036b257eab3f5c95e', 'bd881410ad4639783db813571474860325e31d5b'), 'qa/certification/rdg/criterion-impact.mjs': ('f28893ae3147ed8f4c40ac2161fe1d8951c12a82', '397e35940de8e76498c4a20533a5b3b5cf6d2a6a'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('7a61bfb2db75c4e390a760a481ca6ecb682ea3d7', 'c3cfec12e5fd02e12d3df82b8c27f83bf4677437'), 'scripts/audit-shared-review-browser.mjs': ('fe8157baf34cf5051d99a2b7240b013db42fad4d', 'f4ddc10f1f73e7d69e82e347a96e653e871df4d1'), 'scripts/rdg-shared-review-browser-entry.tsx': ('277c75889fb792689f5fb7275d4ddedc2e43f730', '4b8661b010d7d273106c9c05f31cc8f1de6d6be5'), 'src/components/games/TeacherGameReview.tsx': ('ea94c7e28a5cf674f8c9540569cb190537964fc5', 'bd681e43a1a4fa9652f47751092e8ac9e8d19628'), 'src/components/review/ReviewEntry.tsx': ('fa16e59684fe7f653fceb04e1cde7a512812547b', '4b80d0a5fd418df44f4eb40f0b498569038bdfb4')} if blobs else {'.github/workflows/pages-docente.yml': ('12c7d508ddaef378e1e1c752640af40a8665b4b8db9c17e8a1d711d15a3ac6f2', 'f88d0038b56c00cd2eac05c6a9d81ecd3c133b57ef9ec0f21f10e4345a908a57'), 'qa/certification/rdg/criterion-impact.mjs': ('4be262e72ac534b2fac8a086358900f0c0ac5ce3157337b95e5a26d02e872c98', '78e2d46a71182172637dc11a3f1a6edc8980a6dbf94c03f3c8f4c2fb488d48f7'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('74207db620d418f65507676342838e279497429815a510b2f6ef7572be67219f', 'abf778a107abb513a471fe8d8186edfcee12b1fc6ff2c3b660d256512cfa7bf5'), 'scripts/audit-shared-review-browser.mjs': ('47f154db131e04fe5b0c8e20d2b02e543eb38abe3144e48d05eb0b0bc80f6d4c', '4e6c0acc3086d829fc6bbf96b5519e349ca7ff287efe71ca76acff812de2f5f3'), 'scripts/rdg-shared-review-browser-entry.tsx': ('a5d8fe230a80b9dcbd2d9e0e6aaae073e71d1c61149dfb89723761675bf181d5', '2d2951d1562f817be2f0f7c334cdade1ee3e1edfb1659ac15e1eff98e66ef218'), 'src/components/games/TeacherGameReview.tsx': ('ca2cec9abbc692ba66a1bcc85d634c1d21ada28424dd6f5ef26fa3192f5bb219', 'd9f194476a31dd4030dfa15b58641ea08089f127824773c03962182ef3fa0ca2'), 'src/components/review/ReviewEntry.tsx': ('be28dbaa3b62ba1e3741f9d13cd11d9f10238439174d9ca7539d4088ede35389', '5a353ee6a6ab81faa56b2e9fb67fbaa42048508cde55a9a700f298fa0bab0ca7')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ch_e1_pins(result, blobs)


def observe_ch_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ch_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "38b4a6d167f5a91b607223f16e9ff3690def53e8b05d2c34fcb4b8f73c4c70be":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ch_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def sy_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('116acf7b2aa020e95f83683f9e38d23fb640346b', 'd2083e79e330cfedeadeb9f82891db4340d02250'), 'qa/certification/rdg/incremental-index.mjs': ('5202a55e343b1622f1a70fbb21532977fb5c8ea9', 'b13cfc9066c40252496557c918bf18c4420365f9'), 'qa/certification/rdg/vocabulary-r242.mjs': ('7cc2b85bb22d9710d78568b3c7325e43bf06ad45', 'bfda983ba0c86572a00e0b1e6fa6143298dab85c')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('bb90cefaacccb325c7bfe922e145cb208b109aa452c1eb8cc65a333faf59075d', '505cdbd95e2dd24d08a450e95225e952338330f7bc350118539c5a3d5e13d506'), 'qa/certification/rdg/incremental-index.mjs': ('72c9d90ace0a379302f994e4950b5a17c10eb5ee7718d7386fe17d6a017544ce', '3aea1e3bcf83579cc78087179a2b803876a8aee47f0ab2a94f2e727cba027bec'), 'qa/certification/rdg/vocabulary-r242.mjs': ('d92b8b344183832030c2bd1289f89bd3b93ccc6454bb1f81f89a6bceef706f79', '546d3b83cb252d6f69b339bb405dd3bde5fdbd710901db8baf18c2b0b9054c70')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ch_m1_pins(result, blobs)


def observe_sy_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["sy_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "82fd85651a383400427a805447da864e2c27b27c7c2fec45e58f81aad8b8287f":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ch_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Sinónimos y antónimos", "sy_e1", 12)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def sy_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('f2283a030dc8b1eed8c28afdcba91b233300cf95', '3ee4039e2b84b91e5f63f04036b257eab3f5c95e'), 'qa/certification/rdg/criterion-impact.mjs': ('52443faa8f9101d19d656bd61aaf52aa624eddb8', 'f28893ae3147ed8f4c40ac2161fe1d8951c12a82'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('f51d031d06598094b15a27faf7cb3a254ae47eb2', '7a61bfb2db75c4e390a760a481ca6ecb682ea3d7'), 'scripts/audit-shared-review-browser.mjs': ('b5da1d1867a9209c6b430dbc5f223eb76c1dd581', 'fe8157baf34cf5051d99a2b7240b013db42fad4d'), 'scripts/rdg-shared-review-browser-entry.tsx': ('9104f58b51e2a1267a15fa71c9c787b66088f376', '277c75889fb792689f5fb7275d4ddedc2e43f730'), 'src/components/games/TeacherGameReview.tsx': ('2b4a2aca9520ac65cb1be0a85b5cf16f7d2d6093', 'ea94c7e28a5cf674f8c9540569cb190537964fc5'), 'src/components/review/ReviewEntry.tsx': ('af176a865d1387546c9cb35d81cec19d2d5d74a9', 'fa16e59684fe7f653fceb04e1cde7a512812547b'), 'src/lib/grammar-m1-activities.ts': ('1bc71fc38c5822d9dc76b8d51785f9f0acb073f6', 'aa71419036074fd07c06c7cea60380a4c17efc22')} if blobs else {'.github/workflows/pages-docente.yml': ('2418be8faf108b537db27504441f39fd4d3bf94df069c39ef194f9a975f15096', '12c7d508ddaef378e1e1c752640af40a8665b4b8db9c17e8a1d711d15a3ac6f2'), 'qa/certification/rdg/criterion-impact.mjs': ('d300d7f0513db67e37fc3639dba36ea990acd244a20cce659d94a69d917f1974', '4be262e72ac534b2fac8a086358900f0c0ac5ce3157337b95e5a26d02e872c98'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('a76d9488aa3b6d8e615e08a9353bfe7d33eb202e558b365a11643e9a36cae479', '74207db620d418f65507676342838e279497429815a510b2f6ef7572be67219f'), 'scripts/audit-shared-review-browser.mjs': ('d0722517b0746d1869a135cd303c8708d205c9ab77f72c67bf0f8be8efe94325', '47f154db131e04fe5b0c8e20d2b02e543eb38abe3144e48d05eb0b0bc80f6d4c'), 'scripts/rdg-shared-review-browser-entry.tsx': ('18c9abd9533697157b55ad546fb79c7673dfc991ebefbe5b48ecfc3b9fbf26cc', 'a5d8fe230a80b9dcbd2d9e0e6aaae073e71d1c61149dfb89723761675bf181d5'), 'src/components/games/TeacherGameReview.tsx': ('afb00afc5503a9c1d3f02c49513e193a99ea54b693b4dcdc4fd1f4af5678f075', 'ca2cec9abbc692ba66a1bcc85d634c1d21ada28424dd6f5ef26fa3192f5bb219'), 'src/components/review/ReviewEntry.tsx': ('b4aa3d60b06e2a52c5dd9b96f85373d32fda5d41554184bcb87a88cee6e6d55c', 'be28dbaa3b62ba1e3741f9d13cd11d9f10238439174d9ca7539d4088ede35389'), 'src/lib/grammar-m1-activities.ts': ('e163fc97bf9ec061d74259fa3c554ffe5146193a6ead92d46462303ac6112dbd', 'c2d1af3e64a40adfa8ce4a6204d65fa30db9bf89e41a327d1948a42a382a38df')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return sy_e1_pins(result, blobs)


def observe_sy_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["sy_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "230106ec3ce1e61e37870937fa7f5b332a68eaeba36b2c217d4ba3ab51a40a45":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in sy_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def cg_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('20904a2617e5883827bd3cec7c39ca31b49ebc26', '116acf7b2aa020e95f83683f9e38d23fb640346b'), 'qa/certification/rdg/incremental-index.mjs': ('e6baa39eb2f54892cfb860d02638bb7a8fd7815d', '5202a55e343b1622f1a70fbb21532977fb5c8ea9'), 'qa/certification/rdg/vocabulary-r242.mjs': ('ba97e93b2a26d4508cf12abfea3afdfd92d53b73', '7cc2b85bb22d9710d78568b3c7325e43bf06ad45')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('7328c6ec78f530c2e2f3c8bc7cea82e0c8850b2def433cacc56689b166b314c4', 'bb90cefaacccb325c7bfe922e145cb208b109aa452c1eb8cc65a333faf59075d'), 'qa/certification/rdg/incremental-index.mjs': ('423d9781161c1221a88e3f095b06c49ca0b9494993ac1780da8914e289612c14', '72c9d90ace0a379302f994e4950b5a17c10eb5ee7718d7386fe17d6a017544ce'), 'qa/certification/rdg/vocabulary-r242.mjs': ('fcd32f623d92ae7832b3db1094cccd02982efb048e4d92526f6221625be88100', 'd92b8b344183832030c2bd1289f89bd3b93ccc6454bb1f81f89a6bceef706f79')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return sy_m1_pins(result, blobs)


def observe_cg_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["cg_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "ddc3861ed84817f11531480d6da128dffec9069d5da1e887767ae7dff516155f":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in sy_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Categorías gramaticales", "cg_e1", 18)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def cg_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('647cca9b5dd533c396bf247102e8211558e0c0ec', 'f2283a030dc8b1eed8c28afdcba91b233300cf95'), 'qa/certification/rdg/criterion-impact.mjs': ('976ee57c329c238a90f6fa453f53ec7ea0194f35', '52443faa8f9101d19d656bd61aaf52aa624eddb8'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('fea92dab9c6edde8984ec37c190c689b330bac75', 'f51d031d06598094b15a27faf7cb3a254ae47eb2'), 'scripts/audit-shared-review-browser.mjs': ('0bacaa318a43f1f04d791c9b9874dd2827fad55a', 'b5da1d1867a9209c6b430dbc5f223eb76c1dd581'), 'scripts/inventory-items.mjs': ('592c21d4558ca9222d13edccc528a6b95a82b940', '9ed913341653e63acfbff6abeedc6a27df7addaa'), 'scripts/rdg-shared-review-browser-entry.tsx': ('147dd063f0cd5eefc3175eef341593f9283f2e3a', '9104f58b51e2a1267a15fa71c9c787b66088f376'), 'src/components/games/TeacherGameReview.tsx': ('b7e45708cb9b0bdc1a66193f14a7a93fce2048cb', '2b4a2aca9520ac65cb1be0a85b5cf16f7d2d6093'), 'src/components/review/ReviewEntry.tsx': ('111a4ac77de51be42fefbae34ef560563307185c', 'af176a865d1387546c9cb35d81cec19d2d5d74a9'), 'src/routes/jugar.tsx': ('a1e4f4e2fad6cd392c901a145d32743bb38cac04', '3a5e02fccab3093e4183865b49272920dab00558'), 'docs/m0-contract-lock.json': ('cfbaf9451dd74a6cd7a0792db5de92aff78f0f17', '114e96ceed7a9a53df4e5b206051e9634c63bd61')} if blobs else {'.github/workflows/pages-docente.yml': ('1a6a80cf48d10fad99e9d024eec3482de686d013a476402f25f6986b185b8ec4', '2418be8faf108b537db27504441f39fd4d3bf94df069c39ef194f9a975f15096'), 'qa/certification/rdg/criterion-impact.mjs': ('14b5b1c3b0940b3a6562d59c3201fea6bff4e863eabe2e003b3572f77d69f782', 'd300d7f0513db67e37fc3639dba36ea990acd244a20cce659d94a69d917f1974'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('9fcedcdea9bbbf75b0cb9083d55088cfe1f9e29aba5978813e1252f18c182bcb', 'a76d9488aa3b6d8e615e08a9353bfe7d33eb202e558b365a11643e9a36cae479'), 'scripts/audit-shared-review-browser.mjs': ('1a30f35af4ea00cb8219672795dd1cb3f7819779577b1a05fb2ff414252727df', 'd0722517b0746d1869a135cd303c8708d205c9ab77f72c67bf0f8be8efe94325'), 'scripts/inventory-items.mjs': ('2b1f3398dd82730dce7f1665582fe2151c87f0cb3baea304208deeb11102396a', '3089e729cb90a80af2642b21c1f90264d26e88c02ee7834f912980d63bc248c9'), 'scripts/rdg-shared-review-browser-entry.tsx': ('ea928cbb32d746db60ba8ed67dca42a854cd202c469d9d22dd88e2ad543b4deb', '18c9abd9533697157b55ad546fb79c7673dfc991ebefbe5b48ecfc3b9fbf26cc'), 'src/components/games/TeacherGameReview.tsx': ('ae2387d1cdddfae4d13b447a6fbfeb1151cfbda94ad1cc344be602da41f17272', 'afb00afc5503a9c1d3f02c49513e193a99ea54b693b4dcdc4fd1f4af5678f075'), 'src/components/review/ReviewEntry.tsx': ('98ff0ea9979a3985fa42af26ee5f1158d173b9f2421953aff0405dc5c44ebc3a', 'b4aa3d60b06e2a52c5dd9b96f85373d32fda5d41554184bcb87a88cee6e6d55c'), 'src/routes/jugar.tsx': ('b6a5fa0537616f7267de300d922088718a8ecaf5366a83368f0cb94cd9c79ae3', 'ab4324a491334d86ba91ccd68902184ea8586d898ce2cc3c002158535757aa0c'), 'docs/m0-contract-lock.json': ('989eb2c69273b32d0ee280e3f5cb3dab2c3c775e95c895ddbbaa284d67a997ca', '1c3d39898166125370dd9537a15ee6e9c42da60b30cbe14f66850f692bd2ea08')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return cg_e1_pins(result, blobs)


def observe_cg_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["cg_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "7a4113bf4d76ef5669935f06c28a4a13223c0a8498d3945f34b4b71fb7b70540":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in cg_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ax_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/incremental-index.mjs': ('8497818bc08d5cde35100ed3aa45da565664e3a0', 'e6baa39eb2f54892cfb860d02638bb7a8fd7815d'), 'qa/certification/rdg/vocabulary-r242.mjs': ('f320ab37d8bf82135d5df33bf4531abcd342ecf9', 'ba97e93b2a26d4508cf12abfea3afdfd92d53b73'), 'qa/certification/rdg/continuity-v244.json': ('c7939f699cc98a0a55bd4dc46e9bece89d93deda', '20904a2617e5883827bd3cec7c39ca31b49ebc26')} if blobs else {'qa/certification/rdg/incremental-index.mjs': ('1f397f84498de99adaba3aa7f568f984c8e29a7e29d5e624c619cbee48ad45ff', '423d9781161c1221a88e3f095b06c49ca0b9494993ac1780da8914e289612c14'), 'qa/certification/rdg/vocabulary-r242.mjs': ('b48e7d0b53417612117d6dbc70465bf2ab39844baea13de99d3d931d60fc7cb3', 'fcd32f623d92ae7832b3db1094cccd02982efb048e4d92526f6221625be88100'), 'qa/certification/rdg/continuity-v244.json': ('7dc6f1a137ee3ef1b884cf0f98868579560467a6e67b2e26cba1df43a0793c3a', '7328c6ec78f530c2e2f3c8bc7cea82e0c8850b2def433cacc56689b166b314c4')}
    result = dict(pins)
    for key, (old, new) in changes.items():
        if result.get(key) == old:
            result[key] = new
    return cg_m1_pins(result, blobs)


def observe_ax_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ax_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "3656ba6ab24c5f3d88c68aebb089eac3be2d8a0177c0414bbcd7e08dbeffd355":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in cg_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Análisis de textos", "ax_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ax_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('1403d6091a87974fb3c5fd41ab637535b078e518', '647cca9b5dd533c396bf247102e8211558e0c0ec'), 'docs/m0-contract-lock.json': ('2c27edbf12faebc9ff9e073d875eec69b398f839', 'cfbaf9451dd74a6cd7a0792db5de92aff78f0f17'), 'qa/certification/rdg/criterion-impact.mjs': ('7ddc3580dc89c6fbadd3fdeb691c0f6a9a2539a5', '976ee57c329c238a90f6fa453f53ec7ea0194f35'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('637328ccdbd0650b1d0eb9b0d18b02945b9cf19a', 'fea92dab9c6edde8984ec37c190c689b330bac75'), 'qa/certification/semantic-lineage.mjs': ('ccc95b7b516af6f69b7cf1cf043fe6acb10bb80a', '0d94f946ae8a82504b297f3f9a775d56bb02bf4c'), 'scripts/audit-shared-review-browser.mjs': ('7f409a8ba74b3ed94ce1f964a6aad4afc58980db', '0bacaa318a43f1f04d791c9b9874dd2827fad55a'), 'scripts/rdg-shared-review-browser-entry.tsx': ('b5fb92e0288e4170be3d18d7167bc7570fd2ab63', '147dd063f0cd5eefc3175eef341593f9283f2e3a'), 'src/components/games/TeacherGameReview.tsx': ('698e2722c49ac0722a1587f795f335d856ecf765', 'b7e45708cb9b0bdc1a66193f14a7a93fce2048cb'), 'src/components/review/ReviewEntry.tsx': ('930dd8233fb31285fd8ba4bfd5ae8725719f0a0c', '111a4ac77de51be42fefbae34ef560563307185c'), 'src/lib/reading.ts': ('a6962a7ef0a30a55deccdb77a2815ddb386e3d22', 'e8cda1d6ad07886dccf4b5f01307f5942fc94c65')} if blobs else {'.github/workflows/pages-docente.yml': ('f1d677dd1120c0496ba7df7cf3d9d1e94454f46a6b9f8af85ee806f4bbc0285b', '1a6a80cf48d10fad99e9d024eec3482de686d013a476402f25f6986b185b8ec4'), 'docs/m0-contract-lock.json': ('60590e2f83d0e5db0b7866daaf9bff0334329ad0e10969f90af1a0c6167888c9', '989eb2c69273b32d0ee280e3f5cb3dab2c3c775e95c895ddbbaa284d67a997ca'), 'qa/certification/rdg/criterion-impact.mjs': ('7355b59fbb68e68fe61689b7aab29595962653517087880471faf00a38f70313', '14b5b1c3b0940b3a6562d59c3201fea6bff4e863eabe2e003b3572f77d69f782'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('98451637b26aab169f5bf4f2230fb5d9223316b61e5a73f2cfb7553ab3baba44', '9fcedcdea9bbbf75b0cb9083d55088cfe1f9e29aba5978813e1252f18c182bcb'), 'qa/certification/semantic-lineage.mjs': ('bce15199b31e0af49e604a43781016da7dd63cd05b4cd4cd6ecdfd82c9510024', '5dc6419332a15e0934fec7658d515fce17a0e4b972fd739190635f05f6c7d402'), 'scripts/audit-shared-review-browser.mjs': ('9d937992de2566d622eebd226ed0a84dfeb4b610b2677925a5a184df967c34f4', '1a30f35af4ea00cb8219672795dd1cb3f7819779577b1a05fb2ff414252727df'), 'scripts/rdg-shared-review-browser-entry.tsx': ('da2f84d8e96cc4cde74b559caff6feabe4df7d4a86406953d99e908e5e0c5dac', 'ea928cbb32d746db60ba8ed67dca42a854cd202c469d9d22dd88e2ad543b4deb'), 'src/components/games/TeacherGameReview.tsx': ('beb48b906f8a0805bf4b9cfc6f7b72b9ba39b382c8f79e19f58d034eac977e17', 'ae2387d1cdddfae4d13b447a6fbfeb1151cfbda94ad1cc344be602da41f17272'), 'src/components/review/ReviewEntry.tsx': ('f4791f6a8cf82870b632299641a731d17ce9c8276bb3071fa44add982a7d1877', '98ff0ea9979a3985fa42af26ee5f1158d173b9f2421953aff0405dc5c44ebc3a'), 'src/lib/reading.ts': ('a6ba8cdcd82395b0b58ec35c6c8b012c05457f975bbf0266dbb35b6cde1817f1', '4d9c1ab95a447a5df4060b4e0b3f1b7aa4962f01633cb2e4a51f2f0bdace35d4')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ax_e1_pins(result, blobs)


def observe_ax_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ax_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "ce96251dacec057559b0df38feca5ac7f8c4f0b3efc6b45dbdbeb75982407b66":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ax_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def cm_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('836ec918b9e08053c3b1c7bd7233c7ac8d58fa68', 'c7939f699cc98a0a55bd4dc46e9bece89d93deda'), 'qa/certification/rdg/incremental-index.mjs': ('b0bd6c8036cd1a2d305cf134cc8d0994a3c6629d', '8497818bc08d5cde35100ed3aa45da565664e3a0'), 'qa/certification/rdg/vocabulary-r242.mjs': ('e12abf3a8db8025ceb77175804326cc990340f92', 'f320ab37d8bf82135d5df33bf4531abcd342ecf9')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('fbe0e6cd39f4571f21d245c9fe47841afbca2bdd63a70537fc76513f57550019', '7dc6f1a137ee3ef1b884cf0f98868579560467a6e67b2e26cba1df43a0793c3a'), 'qa/certification/rdg/incremental-index.mjs': ('eca37e7ec37ab0e3cd9a93fc4e41d40a2903da19a31b91a6410d8f2cd619b18b', '1f397f84498de99adaba3aa7f568f984c8e29a7e29d5e624c619cbee48ad45ff'), 'qa/certification/rdg/vocabulary-r242.mjs': ('8ca98a25d2b6cbfb8c23a9947ec0683e9568cd74831d6e1f5fdc646f554f6136', 'b48e7d0b53417612117d6dbc70465bf2ab39844baea13de99d3d931d60fc7cb3')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ax_m1_pins(result, blobs)


def observe_cm_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["cm_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "77206ca3df0f0d16cade68e8ebafcd668395be3947ebc1f1127f0876a92b1d47":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ax_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Lectura comparada", "cm_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def cm_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('dab726b2a8cd59682226fde90e56317402b57234', '1403d6091a87974fb3c5fd41ab637535b078e518'), 'docs/m0-contract-lock.json': ('d7e1e11f1c01663ef0637588851ba79c24d4cce6', '2c27edbf12faebc9ff9e073d875eec69b398f839'), 'qa/certification/rdg/criterion-impact.mjs': ('c7ea98ebb39c0b661c3ad169e8368bbc182d3bd2', '7ddc3580dc89c6fbadd3fdeb691c0f6a9a2539a5'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('01c30afebe864123c1c1d063018d18e70f1b8e61', '637328ccdbd0650b1d0eb9b0d18b02945b9cf19a'), 'qa/certification/semantic-lineage.mjs': ('10f3b4ea6fde60b743e1605bc289ae212f5dddd5', 'ccc95b7b516af6f69b7cf1cf043fe6acb10bb80a'), 'scripts/audit-shared-review-browser.mjs': ('67c56b68ed1547093e31c12e3ac36e4c62f348f5', '7f409a8ba74b3ed94ce1f964a6aad4afc58980db'), 'scripts/rdg-shared-review-browser-entry.tsx': ('e05a8a2142adcdc0d790c23e62a28db884fe9cff', 'b5fb92e0288e4170be3d18d7167bc7570fd2ab63'), 'src/components/games/TeacherGameReview.tsx': ('29134ce12653eae79e65f3816bc417c0c3beca01', '698e2722c49ac0722a1587f795f335d856ecf765'), 'src/components/review/ReviewEntry.tsx': ('7b8bd850cb48f29e1b7b70f85af7ea3ea808046d', '930dd8233fb31285fd8ba4bfd5ae8725719f0a0c'), 'src/lib/reading.ts': ('1d9cfd868294f06b7a919446b090e4bb4f7a0b25', 'a6962a7ef0a30a55deccdb77a2815ddb386e3d22')} if blobs else {'.github/workflows/pages-docente.yml': ('6c264fea3a333af5ad222ad1cd5e9683ed896ded79c1661beb32ec636f38caa8', 'f1d677dd1120c0496ba7df7cf3d9d1e94454f46a6b9f8af85ee806f4bbc0285b'), 'docs/m0-contract-lock.json': ('ad99055232632c929b8a94fb169d2c0603eea974b7372e4622c7d9a19bbdee45', '60590e2f83d0e5db0b7866daaf9bff0334329ad0e10969f90af1a0c6167888c9'), 'qa/certification/rdg/criterion-impact.mjs': ('f76b24bee5deab8c3faeaac4ca60bc5dffa3eab1822b9ed642bc050ba0b9bcd7', '7355b59fbb68e68fe61689b7aab29595962653517087880471faf00a38f70313'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('a53ed33cc696044ed50e2059f3e777bb95ba3d02dc45a1d105b8a4dd3934049f', '98451637b26aab169f5bf4f2230fb5d9223316b61e5a73f2cfb7553ab3baba44'), 'qa/certification/semantic-lineage.mjs': ('a3dc30c119f392dbf7bdf910a3c353d25a20cc1142f00a2d8d9ad69ce40392b9', 'bce15199b31e0af49e604a43781016da7dd63cd05b4cd4cd6ecdfd82c9510024'), 'scripts/audit-shared-review-browser.mjs': ('fdeaca86835c951526ffbed5b7d9e2792054560f24bd09d0aa32c9815fbfd560', '9d937992de2566d622eebd226ed0a84dfeb4b610b2677925a5a184df967c34f4'), 'scripts/rdg-shared-review-browser-entry.tsx': ('91800f74562923c087d742cb0d4ea21545309cbc44c7fd1006d0df99fa486f2a', 'da2f84d8e96cc4cde74b559caff6feabe4df7d4a86406953d99e908e5e0c5dac'), 'src/components/games/TeacherGameReview.tsx': ('ba51443a35eea3ba45ef545755e2367b0699e6ab46c81601fbe3653625534633', 'beb48b906f8a0805bf4b9cfc6f7b72b9ba39b382c8f79e19f58d034eac977e17'), 'src/components/review/ReviewEntry.tsx': ('52987a632eddeb80a0dc35459e98e76baadc986a82cc5f2d44a1a5999453ca62', 'f4791f6a8cf82870b632299641a731d17ce9c8276bb3071fa44add982a7d1877'), 'src/lib/reading.ts': ('106121ae66a851afb35f8e17f6ea8bc4f7c4da162be74d3bd3add86f15cbabf5', 'a6ba8cdcd82395b0b58ec35c6c8b012c05457f975bbf0266dbb35b6cde1817f1')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return cm_e1_pins(result, blobs)


def observe_cm_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["cm_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "bb5ef1637df0fb925d1fd7a1cc9e220f1793a99a2b8c68461b3efb569d2cd21c":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in cm_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def lf_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('0a8d1108646f4b43a90037bb0648ad5f82d82004', '836ec918b9e08053c3b1c7bd7233c7ac8d58fa68'), 'qa/certification/rdg/incremental-index.mjs': ('b244ed52fe251ed01ff769c233b1aa2ae93afc7a', 'b0bd6c8036cd1a2d305cf134cc8d0994a3c6629d'), 'qa/certification/rdg/vocabulary-r242.mjs': ('301e30fa21de3d6ade229e99bce447c171922fe8', 'e12abf3a8db8025ceb77175804326cc990340f92'), 'qa/certification/rdg/test-incremental-index.mjs': ('05b5c5192dc866358ed9f0cd887edcdd98779279', '37c1ece299395ecb3b0f95460d50d45d8744e4dd')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('2f6a80d8cbbcccd81dd49dc97a2b7281595ee49cea52a3ebf1de87169a11a655', 'fbe0e6cd39f4571f21d245c9fe47841afbca2bdd63a70537fc76513f57550019'), 'qa/certification/rdg/incremental-index.mjs': ('24fb7a3fb777c3667a82d00274043ad0608b8be178e41db4ccce60641f91c29e', 'eca37e7ec37ab0e3cd9a93fc4e41d40a2903da19a31b91a6410d8f2cd619b18b'), 'qa/certification/rdg/vocabulary-r242.mjs': ('63203956fd356174fee365728d1efb91e5f29591e0e2792118b6bb22aff9e9fb', '8ca98a25d2b6cbfb8c23a9947ec0683e9568cd74831d6e1f5fdc646f554f6136'), 'qa/certification/rdg/test-incremental-index.mjs': ('b2ba681b908a6d58d166ce24467f6239e48d36f443a5fa86696d438c4ba1fc77', 'ebbb61656e8458e80b9f8544718fab0fc2ba4d60b17b914f0e0680ed2e3b1463')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return cm_m1_pins(result, blobs)


def observe_lf_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["lf_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "336f7de3388f342254bec365453755cb2eb6fdca35b0447f2fa38cfa34cdbeab":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in cm_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Lenguaje figurado", "lf_e1", 18)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def lf_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('765afc7f0a65919494731d299853e2a05955d05d', 'dab726b2a8cd59682226fde90e56317402b57234'), 'docs/m0-contract-lock.json': ('634321f78bee667bc4d449e7a53d9c91b8ea2963', 'd7e1e11f1c01663ef0637588851ba79c24d4cce6'), 'qa/certification/rdg/criterion-impact.mjs': ('24d04686c16183e06a71479c17c2cac7cc87301f', 'c7ea98ebb39c0b661c3ad169e8368bbc182d3bd2'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('3b6c7035f7bd72960a8f6c5dbd61331599fd024a', '01c30afebe864123c1c1d063018d18e70f1b8e61'), 'qa/certification/semantic-lineage.mjs': ('1f4776542065b699f66dd4b19e74134f6364ba3e', '10f3b4ea6fde60b743e1605bc289ae212f5dddd5'), 'scripts/audit-shared-review-browser.mjs': ('92172234efaa30ce7e8dbc365f93a404df57468a', '67c56b68ed1547093e31c12e3ac36e4c62f348f5'), 'scripts/rdg-shared-review-browser-entry.tsx': ('e050df689abd665a2d03e824b589d6d2bad0f7b0', 'e05a8a2142adcdc0d790c23e62a28db884fe9cff'), 'src/components/games/TeacherGameReview.tsx': ('83604b9ebdb5418e7879153d063e5d10780493f2', '29134ce12653eae79e65f3816bc417c0c3beca01'), 'src/components/review/ReviewEntry.tsx': ('088d775139ff9818829c504a2f7ef047a72e60b8', '7b8bd850cb48f29e1b7b70f85af7ea3ea808046d'), 'src/lib/reading.ts': ('fb0c8fbd6afd60aeec84ea2d7d207042e8605188', '1d9cfd868294f06b7a919446b090e4bb4f7a0b25')} if blobs else {'.github/workflows/pages-docente.yml': ('0147b50e28b944003303dc05dafeb8010762a80005a0c0de4b96ad3cde3ec62c', '6c264fea3a333af5ad222ad1cd5e9683ed896ded79c1661beb32ec636f38caa8'), 'docs/m0-contract-lock.json': ('4c513fa8605c8b98ffe8f41974603212607ab09e5a6ccc595e25e49934448f79', 'ad99055232632c929b8a94fb169d2c0603eea974b7372e4622c7d9a19bbdee45'), 'qa/certification/rdg/criterion-impact.mjs': ('1ce405eef12a3230063ee088e0c0678bdea020be3e6f6a31a44ce7a7eae86432', 'f76b24bee5deab8c3faeaac4ca60bc5dffa3eab1822b9ed642bc050ba0b9bcd7'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('044307b83c1fb58ac60de790e566c90be057a3131b9299d546a84d5ed3b952cb', 'a53ed33cc696044ed50e2059f3e777bb95ba3d02dc45a1d105b8a4dd3934049f'), 'qa/certification/semantic-lineage.mjs': ('533403ad42e20cde19f60a49e7a46f0fb8b9464180e0cfcf1db34c0fa6bde211', 'a3dc30c119f392dbf7bdf910a3c353d25a20cc1142f00a2d8d9ad69ce40392b9'), 'scripts/audit-shared-review-browser.mjs': ('b314967a53a5e5765dcbdf3a2e80f7d2c0f438da4ead8129588a51487d6e3fdd', 'fdeaca86835c951526ffbed5b7d9e2792054560f24bd09d0aa32c9815fbfd560'), 'scripts/rdg-shared-review-browser-entry.tsx': ('7784461f469fbb5ac8682a373d5326bf9edcd973c9e5fdf11dc7e348f31ac9a6', '91800f74562923c087d742cb0d4ea21545309cbc44c7fd1006d0df99fa486f2a'), 'src/components/games/TeacherGameReview.tsx': ('a36393663da6bc64ab226a7dabf8d8a497ade4d0063be76ee671d11cce419d78', 'ba51443a35eea3ba45ef545755e2367b0699e6ab46c81601fbe3653625534633'), 'src/components/review/ReviewEntry.tsx': ('f4c083645f5a67879a894615ee559a2c50873555c4a6a2e0025604ed8d841686', '52987a632eddeb80a0dc35459e98e76baadc986a82cc5f2d44a1a5999453ca62'), 'src/lib/reading.ts': ('b3c6e295fef0f9d77058faaddb1e04298d7eff3c29aba865f033065b6a3f8486', '106121ae66a851afb35f8e17f6ea8bc4f7c4da162be74d3bd3add86f15cbabf5')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return lf_e1_pins(result, blobs)


def observe_lf_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["lf_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "f39a816685612adeb8e873fc1e1d588052a3d422f1913a7a06b8ed13327dfd2d":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in lf_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def gi_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('6cb54ec721e4b45e4de12d9c6278637e1ac898b8', '0a8d1108646f4b43a90037bb0648ad5f82d82004'), 'qa/certification/rdg/incremental-index.mjs': ('14e32a896d355ac74b7946ebaabcf4fbab0b9925', 'b244ed52fe251ed01ff769c233b1aa2ae93afc7a'), 'qa/certification/rdg/vocabulary-r242.mjs': ('31fcc5326eb2536645e7510b993f065307e952d7', '301e30fa21de3d6ade229e99bce447c171922fe8')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('865136ff4e4ab5831d1e7dda16302f1034c7adf350aceafdeafba8d74ff41885', '2f6a80d8cbbcccd81dd49dc97a2b7281595ee49cea52a3ebf1de87169a11a655'), 'qa/certification/rdg/incremental-index.mjs': ('43bed6ab5b102b426e53b0fab4ff2909a6110322246a0f11b76aeb7772d51c94', '24fb7a3fb777c3667a82d00274043ad0608b8be178e41db4ccce60641f91c29e'), 'qa/certification/rdg/vocabulary-r242.mjs': ('8184f1647b2c944031183642139133653fbb7da5761f7d1671b0293875afd24e', '63203956fd356174fee365728d1efb91e5f29591e0e2792118b6bb22aff9e9fb')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return lf_m1_pins(result, blobs)


def observe_gi_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["gi_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "7302b22b9f44275c389e313bf8885295fca956fd585c17c821e6ba7e4faa1666":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in gi_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Generalización e integración", "gi_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_ea_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ea_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "b41835a00de9039e722a5308038b6aeb5b5ff7d9e12fa498c4537efa886a219b":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in gi_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Elisión y adición", "ea_e1", 18)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ea_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('ecf8207c021ade1e7ad68d4d698e6ade8ec45c29', '59f0064385546445d2b74086be9ee02c58b206de'), 'docs/m0-contract-lock.json': ('95c3b3e02c07d2ea7db535214c5bf33c37ef53d6', '2844c2934fc75ee58e567074d67913c9bb266221'), 'qa/certification/rdg/criterion-impact.mjs': ('066ecadec305af644a44978fd2a73a8f406605a9', '0efbcd3adaa2b1ae7780f98fc9a523eb33f65e35'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('04429b02e0eb489a3d9a2a3f399bec01d0a33dc9', 'd41d92977b7cce7474f192127e02f7ca77335fd5'), 'qa/certification/semantic-lineage.mjs': ('4cbae05686b1bc59c0aa8c537745916843d10f39', 'f06601377badd87d6760d8dc5c359f0fd8bb408c'), 'scripts/audit-shared-review-browser.mjs': ('077be229f0e06741f048677f2f15bca9b16bbc85', 'c465ec48d4c11c487eb7c4648654c6654dba95c4'), 'scripts/rdg-shared-review-browser-entry.tsx': ('7899cd01901848604c6af40cd67a9b65248b6506', '891804b2ad3c900f30fd139c7cd3e5d6d4196550'), 'src/components/games/TeacherGameReview.tsx': ('c7eaa75022b2f7f6ef3de7969a3bcf740ed1e495', '496a20ffa3d55c87dca2df75e5bddbb5be843f38'), 'src/components/review/ReviewEntry.tsx': ('0cda1f03b588871eed763584f1038034c3aed5e9', '02da0c3d3d30a9868f1143dfa1a06ebfd7f5da8b'), 'src/lib/teacher-game-scopes.ts': ('4f9b82f260ec677d4b1f2fe2b34f75641d814d7b', 'cd17964906a8addd11636915821910ea67b6496e'), 'src/lib/writing.ts': ('8d3fd330bd16fc0d78b772c0b0edc9c3e5ab5642', '49771e3e5414e188d404744b0b47cce0a0be8e62')} if blobs else {'.github/workflows/pages-docente.yml': ('edcd0ceaff4973c7335304fbbeee82271f0d3f6477307f24d15b9eb6fe1b2522', '60fc86dbb38a38fc8693ad65184eb605d41fc93f96c1d4fc5e42841adac9db0e'), 'docs/m0-contract-lock.json': ('62c249b73a03f344417e05c65ef3d4fb7a15445b985628d77ff628612633510a', '5606e8df7c9b545b47c4204d08998f7b30b1f2945e8910d40f6f273d5affd36a'), 'qa/certification/rdg/criterion-impact.mjs': ('407bbb553bef1a6ee4988d2dbaffe62a3f9535bea40e0e55e9aa59a5a914048a', 'a0011dd669c2076e82eb646f87cec568c4c59f88a9c2ff5bcbfc85c3fbf1718c'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('20a57f6e800447bc7161403c04306cca509a79683e54b6522a10f383bc0cf26e', 'a42e15dbfa55ac04fab4b576f099b98e52f5223252439d2b6b27ca0cb463d25f'), 'qa/certification/semantic-lineage.mjs': ('4b9f72db7f59f3a91a90633754c548c7d7c330cb373760ebd34bf544fe691547', '088a63797ece354dbe46c29ba3bdf393a7257e7b4761467817fb36bdaec39847'), 'scripts/audit-shared-review-browser.mjs': ('0ce62715241c806d6e57d8fc822e369ed04502331653c562178f836658f492b9', '7634387389ec4b6983989c119b88c9553e51b6a6cba11b83ce66481dc0750ee0'), 'scripts/rdg-shared-review-browser-entry.tsx': ('9e8e455fda20d25dfe293fbf2351684ca867d2cd25a7a90bc631df86524d7942', 'a5a614c10a322c51334a021f52633da142218cb896a08417b7af7a8209549ed2'), 'src/components/games/TeacherGameReview.tsx': ('020920b975edfb875f94c96e5cddb8c00bc511d2c00f1c5c7fa5fb209cce38d7', '60bcaf177cd6defdf1c3a1afa92d27487950321c2a919ad0443029bcd15ea969'), 'src/components/review/ReviewEntry.tsx': ('2440ef5a24a23dc0f214ad41e38d4803f40293f5e8415867c81ee34d6ad3c278', '9083ea8593483cb5d41defba9a4db311b94872ba4bc3846996b234611c34602d'), 'src/lib/teacher-game-scopes.ts': ('1c32af6b5161bcaeac2240db21d813ba264041efb34adc9ee817a9cbe7e13730', '46136485f6b374e8763f93aeb2722ad0936786b3c767018db047ee1e82e9b281'), 'src/lib/writing.ts': ('845e2c992930aa74219fadc09da267ea52ce10a15ad6d47b6fc98ed30453ea81', 'b07389a4f6ad76eeb0b206e2de23c08ff467548177bbcc32c34dc65d1c820c16')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ea_feedback_pins(result, blobs)


def ea_feedback_pins(pins, blobs=False):
    changes = {'src/lib/elision-provider.ts': ('34f852dd26758c68d365813edcdbf5a589ca4d9d', '4e6ff1fe7b377ef6479ab9c289ad9a69b3e9f303'), 'docs/m0-contract-lock.json': ('2844c2934fc75ee58e567074d67913c9bb266221', '1f148b1630c255489c72e0845aee7924cd791710'), 'src/test/rdg-elision.test.tsx': ('422cf7019e77f83f768c233845c525e8a9238493', 'f62eaf1a6373a2f811b40323042cf08973d9c81d')} if blobs else {'src/lib/elision-provider.ts': ('0685b3a98a0aa7a99d042b497823fbf81b7368af479bebfcc82f28184ebc735e', '4d95e09040342e7c9e3745d79e362b07e478d7cd8aa2d91dba71f5df9b48bde4'), 'docs/m0-contract-lock.json': ('5606e8df7c9b545b47c4204d08998f7b30b1f2945e8910d40f6f273d5affd36a', '0fb165d1e0d7754c84b8d8605b1a2ff221c55f79ddb54c6cc3cd872f093a1752'), 'src/test/rdg-elision.test.tsx': ('8332e9f66ed52fde9be2f5ca395b77632cde9a9151edcae48a7f7290c2dd02d2', '95d2f54e8c7876d63ba8956441e363a0a3db37be9db0d2019e5e1ab24366f470')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ea_e1_pins(result, blobs)


def ea_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('d7a691f23e8380b3d4cbcca17f0e32ae869a070c', '6cb54ec721e4b45e4de12d9c6278637e1ac898b8'), 'qa/certification/rdg/vocabulary-r242.mjs': ('fb900a72c3d9eb23243821e3abbbb6f9e584bcd4', '31fcc5326eb2536645e7510b993f065307e952d7'), 'qa/certification/rdg/incremental-index.mjs': ('d3f21bb7bc20c4d0207403fa1e44302098843e1b', '14e32a896d355ac74b7946ebaabcf4fbab0b9925')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('7948ff4a2eb006a562d9b77b1515b5a751c1d0362cf15dd6dbf7b06345c3c949', '865136ff4e4ab5831d1e7dda16302f1034c7adf350aceafdeafba8d74ff41885'), 'qa/certification/rdg/vocabulary-r242.mjs': ('18a3104b3b31ac28491410f21ebc31beaf2603f42f582594e51525672629bd61', '8184f1647b2c944031183642139133653fbb7da5761f7d1671b0293875afd24e'), 'qa/certification/rdg/incremental-index.mjs': ('ace2dd1b61cbbd8d8f63239833f323b1707aa48497115fd3e1481a2153b4c17b', '43bed6ab5b102b426e53b0fab4ff2909a6110322246a0f11b76aeb7772d51c94')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return gi_m1_pins(result, blobs)


def observe_ea_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ea_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "231b10c3e5cf92ac23961831ff3f599afb1212c1fe46ab1b7a23ccb32fcc8fce":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ea_feedback_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ot_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('41f0b06bd2545bf9b1f54e4fd548995e21c58e8d', 'd7a691f23e8380b3d4cbcca17f0e32ae869a070c'), 'qa/certification/rdg/incremental-index.mjs': ('8acbb0afc8da32109fc3c7d306748bf52c987f91', 'd3f21bb7bc20c4d0207403fa1e44302098843e1b'), 'qa/certification/rdg/vocabulary-r242.mjs': ('ffb92c2989b549d3cbf4aa42f6106ed76f53701c', 'fb900a72c3d9eb23243821e3abbbb6f9e584bcd4')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('6923d943a66489c90c5b342f1da8abc1d3af3e33c2573878d4de17f00f1d1609', '7948ff4a2eb006a562d9b77b1515b5a751c1d0362cf15dd6dbf7b06345c3c949'), 'qa/certification/rdg/incremental-index.mjs': ('b67f641391b81e9950f4ade6a50bb4f2a4037ef06a5aec291a22f6c1d6910c8a', 'ace2dd1b61cbbd8d8f63239833f323b1707aa48497115fd3e1481a2153b4c17b'), 'qa/certification/rdg/vocabulary-r242.mjs': ('5dbe9645d91afb16e4751deb57b4d77fe76d45a3de7c57661b9e01c42e0e3691', '18a3104b3b31ac28491410f21ebc31beaf2603f42f582594e51525672629bd61')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ea_m1_pins(result, blobs)


def observe_ot_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ot_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "3060164793c947e3b5b5af45073c7b3bec16da1eeed763dd0922a9dd09898702":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ea_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Organización textual", "ot_e1", 27)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ot_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('c1bd2cc07c2c21655eca45f395ddffa2aa8f4f11', 'ecf8207c021ade1e7ad68d4d698e6ade8ec45c29'), 'qa/certification/rdg/criterion-impact.mjs': ('cf99012821032054d408ff4faf83fecd90e583bf', '066ecadec305af644a44978fd2a73a8f406605a9'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('7611ca6469d676f7fc87ced2e2ac232b6017c19a', '04429b02e0eb489a3d9a2a3f399bec01d0a33dc9'), 'scripts/audit-shared-review-browser.mjs': ('49ddc76dc400b16f53907c7fd040c7da671e122a', '077be229f0e06741f048677f2f15bca9b16bbc85'), 'scripts/rdg-shared-review-browser-entry.tsx': ('c37f2211a2f66fee31044052babb5c36411763eb', '7899cd01901848604c6af40cd67a9b65248b6506'), 'src/components/games/TeacherGameReview.tsx': ('aca4cd4a17ce86a2a9dc2cf784acfb6a20848e25', 'c7eaa75022b2f7f6ef3de7969a3bcf740ed1e495'), 'src/components/review/ReviewEntry.tsx': ('a272c05c803390ee39d83e5a2592530d1b4b7990', '0cda1f03b588871eed763584f1038034c3aed5e9'), 'src/lib/teacher-game-scopes.ts': ('a0a96c2cf34756c5a578b6de3361b5f056e28ab9', '4f9b82f260ec677d4b1f2fe2b34f75641d814d7b'), 'src/lib/writing.ts': ('de4e04abf765b2172deb3fffc56c1543f48475e9', '8d3fd330bd16fc0d78b772c0b0edc9c3e5ab5642')} if blobs else {'.github/workflows/pages-docente.yml': ('2ed09f315eb8c8ee2644bbbfd9b5602345422043c6a6370a3f36476b5bff5722', 'edcd0ceaff4973c7335304fbbeee82271f0d3f6477307f24d15b9eb6fe1b2522'), 'qa/certification/rdg/criterion-impact.mjs': ('04904e45a4a77bdf8e4fa881b19cbf1d3553f75b8be49ca9cd822d3186a02e1f', '407bbb553bef1a6ee4988d2dbaffe62a3f9535bea40e0e55e9aa59a5a914048a'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('e272b26cf80ba6ae89035810b64c387e6484704f4bdf041b9d7bb1863a372f2e', '20a57f6e800447bc7161403c04306cca509a79683e54b6522a10f383bc0cf26e'), 'scripts/audit-shared-review-browser.mjs': ('88269f296f4faec35e916465f6d76482558370165f7dce99bf5a03485793a8e5', '0ce62715241c806d6e57d8fc822e369ed04502331653c562178f836658f492b9'), 'scripts/rdg-shared-review-browser-entry.tsx': ('ba45089b5443f93152286f68449b55cf8be747e4922d39d0dcc826bb2ae0bfce', '9e8e455fda20d25dfe293fbf2351684ca867d2cd25a7a90bc631df86524d7942'), 'src/components/games/TeacherGameReview.tsx': ('40f176250f2659ce37f3ca7c74501a363315a7d140de71e41650e980c51176fd', '020920b975edfb875f94c96e5cddb8c00bc511d2c00f1c5c7fa5fb209cce38d7'), 'src/components/review/ReviewEntry.tsx': ('73befbfd6b7aadc76afa281a0c82a670dbf7e27fe7defa9c0179ba3ac0b6e3c3', '2440ef5a24a23dc0f214ad41e38d4803f40293f5e8415867c81ee34d6ad3c278'), 'src/lib/teacher-game-scopes.ts': ('87423aa9406e98e33de117308ad37521b450aee4fec59408f59fc752c73194a6', '1c32af6b5161bcaeac2240db21d813ba264041efb34adc9ee817a9cbe7e13730'), 'src/lib/writing.ts': ('0399f5e189afbc7ba2f5d2a5e9a275c9120e442aa2e8402b2d16e880aaf78891', '845e2c992930aa74219fadc09da267ea52ce10a15ad6d47b6fc98ed30453ea81')}
    changes["qa/certification/semantic-lineage.mjs"] = ('f70641f40052618dc749edf985e024361dcd4cd1', '4cbae05686b1bc59c0aa8c537745916843d10f39') if blobs else ('1022cf81486fbbb9a8d26fa81ecb3a29cef916981a816575e7422ba4ca3ba941', '4b9f72db7f59f3a91a90633754c548c7d7c330cb373760ebd34bf544fe691547')
    changes["docs/m0-contract-lock.json"] = ('4767da8922dc5c24b3ee2caf41cc8f17dc7f6fe2', '95c3b3e02c07d2ea7db535214c5bf33c37ef53d6') if blobs else ('d38ed365da2fdc37d35444a20c978f39297818e4ada138073dc17b68742f528d', '62c249b73a03f344417e05c65ef3d4fb7a15445b985628d77ff628612633510a')
    changes["bun.lock"] = ('ba0744ea2aba2d607fdbf286e19d478ee6214133', 'd18063246bb5dca3a6fa67290095c49dccc3b26e') if blobs else ('49a32ce3d088fae0028a8ab629ac5296805e9dd6941cdc2385b72f8bf377d174', '48fa33872e88f19902ac80f72c5ddcd41bc0746df9e6b07c961a978151364050')
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ot_e1_pins(result, blobs)


def observe_ot_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ot_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "14502ac83cfe66e4b2982da2e0aa790df7136a5341a39faf786a2c34d9447907":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ot_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def mc_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('8a52c52bb1cec7076c8c8fbf0e1d225ef90c498b', '41f0b06bd2545bf9b1f54e4fd548995e21c58e8d'), 'qa/certification/rdg/incremental-index.mjs': ('19a39db699dda1899fba2b45bb97d2da085ee9af', '8acbb0afc8da32109fc3c7d306748bf52c987f91'), 'qa/certification/rdg/vocabulary-r242.mjs': ('e4f4e803b28c5d580c48a4f9280fc0c06263c18c', 'ffb92c2989b549d3cbf4aa42f6106ed76f53701c')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('ab328c58cb144a83f2321301efe0f8ba65a5668097af3302573d79a6b9711472', '6923d943a66489c90c5b342f1da8abc1d3af3e33c2573878d4de17f00f1d1609'), 'qa/certification/rdg/incremental-index.mjs': ('337f29457799b52766611b96f75821ea5dfcfe46fe17eb7eb641db4995bfa066', 'b67f641391b81e9950f4ade6a50bb4f2a4037ef06a5aec291a22f6c1d6910c8a'), 'qa/certification/rdg/vocabulary-r242.mjs': ('0c2b5f75b0eeff38ee368c260cd1e508b939421c4c9cece420cc6462683f5458', '5dbe9645d91afb16e4751deb57b4d77fe76d45a3de7c57661b9e01c42e0e3691')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return ot_m1_pins(result, blobs)


def observe_mc_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mc_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "b995516dc63362bc8c36f91d580f1afb86d27e30ced1e30d1fc7bdec350d3c75":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ot_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "MCD y MCM", "mc_e1", 15)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def mc_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('e21ed15496eef88d1b1382612c9b64b63873655b', 'c1bd2cc07c2c21655eca45f395ddffa2aa8f4f11'), 'qa/certification/rdg/criterion-impact.mjs': ('f9196a0dcf7006c1f41a9b67e23081df43b3b155', 'cf99012821032054d408ff4faf83fecd90e583bf'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('ab4a287fd51942efeac4951644505b66e4cd3b40', '7611ca6469d676f7fc87ced2e2ac232b6017c19a'), 'scripts/audit-shared-review-browser.mjs': ('1e8748ac95b9998257cf468512adf871a420e9be', '49ddc76dc400b16f53907c7fd040c7da671e122a'), 'scripts/rdg-shared-review-browser-entry.tsx': ('0f89ceb4603b5f041ed840a5b595be033539dad2', 'c37f2211a2f66fee31044052babb5c36411763eb'), 'src/components/review/ReviewEntry.tsx': ('3de6683fecfa3514ed7b313db46803654f1d52c7', 'a272c05c803390ee39d83e5a2592530d1b4b7990'), 'src/lib/math-m3.ts': ('6529259cfe1ddbfb24aa522850e60c2c353d5be2', 'afe4ff87696f30985faaed23188b2f9f6ed16c8b'), 'src/lib/teacher-game-scopes.ts': ('f955535010bef9d62d33b0a3adaedd1dc9757ade', 'a0a96c2cf34756c5a578b6de3361b5f056e28ab9'), 'src/test/rdg-operations.test.tsx': ('905a5198a9010212e680f2887022687320f7e6a1', '97f2badecf05e49a89ef7ee06c2fb9e0f9cbd976')} if blobs else {'.github/workflows/pages-docente.yml': ('ebdcdf8301fe3693f0338eb6e6b1656cecdb237c8be38cf0f481f4b939b5f92c', '2ed09f315eb8c8ee2644bbbfd9b5602345422043c6a6370a3f36476b5bff5722'), 'qa/certification/rdg/criterion-impact.mjs': ('2d3403e309307d65e0f52faadfa67f533696a52aae28c64e0023ccf45b8790cf', '04904e45a4a77bdf8e4fa881b19cbf1d3553f75b8be49ca9cd822d3186a02e1f'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('c5002be361873f142c32b9cf43377851ff7b5302cfdc0e1392897d519dc2f877', 'e272b26cf80ba6ae89035810b64c387e6484704f4bdf041b9d7bb1863a372f2e'), 'scripts/audit-shared-review-browser.mjs': ('e1b12409bb4fdedb6df91dd1bb2d3ff689f9ef29993b1e6eb75415eab6d335d9', '88269f296f4faec35e916465f6d76482558370165f7dce99bf5a03485793a8e5'), 'scripts/rdg-shared-review-browser-entry.tsx': ('51641c3c73ff806d2a51f15237522223ead11567e7382e314bcc4f1de7ba89be', 'ba45089b5443f93152286f68449b55cf8be747e4922d39d0dcc826bb2ae0bfce'), 'src/components/review/ReviewEntry.tsx': ('b6af3ef1a4c54a85b9023e42781cf32d0b5f76aff998a30df32992c32f2358c0', '73befbfd6b7aadc76afa281a0c82a670dbf7e27fe7defa9c0179ba3ac0b6e3c3'), 'src/lib/math-m3.ts': ('e580ae406c2578ea950973332e147d1c67699a3343f721e8429ae4845b04d8db', 'b858b6a282d78cb841b328cd2071d9fa1ca47931d21613d991cbd1de81e64216'), 'src/lib/teacher-game-scopes.ts': ('45bc3ececbd94f84715831182b219753dc997f2b669138d346da90d23b18a991', '87423aa9406e98e33de117308ad37521b450aee4fec59408f59fc752c73194a6'), 'src/test/rdg-operations.test.tsx': ('147b9354643a2cc8bf45c5cec703a77c2280a0f98c1290cf7c4279ee905aba00', '1aabae6dac16ec8d53d9bf2a29447da136af781ff2ae2125aa9792fbd607c6b1')}
    changes["bun.lock"] = ('87f3833f14b3306cbf780d95f8c82ac6df292ed9', 'ba0744ea2aba2d607fdbf286e19d478ee6214133') if blobs else ('5f1120bad6bdd3fd08f3d7161618fe3b55f62f3ba9b143aeaf318d47b59db11d', '49a32ce3d088fae0028a8ab629ac5296805e9dd6941cdc2385b72f8bf377d174')
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return mc_e1_pins(result, blobs)


def observe_mc_review(root):
    """Reconcile MC publication evidence without granting admission."""
    try:
        evidence = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mc_review"]
        if hashlib.sha256(json.dumps(evidence, sort_keys=True).encode()).hexdigest() != "9263fbea5244b9a69bd9743da585d5c11e4c3d64080718ed4c73a974149f2698":
            return "REVIEW"
        if observe_mc_m1(root) != "MATCHED" or evidence["new_pass"] != 0:
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_mc_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["mc_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "788d81961a45d115e5ff715ea68a6e209f7f637201d22f9f03d6d97bd5483617":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in mc_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def pt_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('da1f2247764da512663a7059ea1bff22a24a1e7c', '8a52c52bb1cec7076c8c8fbf0e1d225ef90c498b'), 'qa/certification/rdg/incremental-index.mjs': ('befc4dc12aed7f8d391a0ebfc4be0a6d8abdc9be', '19a39db699dda1899fba2b45bb97d2da085ee9af'), 'qa/certification/rdg/vocabulary-r242.mjs': ('97d0aea76c7671eaf0c3535892c4257cec9eef4c', 'e4f4e803b28c5d580c48a4f9280fc0c06263c18c')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('fb1e5c33df0d5f70c9ee74c904b68825947ccf6703cdee8600e1df4cf959f536', 'ab328c58cb144a83f2321301efe0f8ba65a5668097af3302573d79a6b9711472'), 'qa/certification/rdg/incremental-index.mjs': ('94deb8fd07ddacdd85b99055952950bd96c64dbe3b16733ca3b9196c5fb9db06', '337f29457799b52766611b96f75821ea5dfcfe46fe17eb7eb641db4995bfa066'), 'qa/certification/rdg/vocabulary-r242.mjs': ('1ef7c3162218b55e9104260a203c9a6254edba521b4b26021ac710a5340ba9ff', '0c2b5f75b0eeff38ee368c260cd1e508b939421c4c9cece420cc6462683f5458')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return mc_m1_pins(result, blobs)


def observe_pt_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["pt_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "2f280fa15e51d79e1b1e44537a79caccdc64ffe4acab6c26f91ea820a2b9715e":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in mc_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Potencias", "pt_e1", 15)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def pt_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('d415b532011ebb2b204f16fbe2f7b91233b66779', 'e21ed15496eef88d1b1382612c9b64b63873655b'), 'qa/certification/rdg/criterion-impact.mjs': ('e8df962fd3f979499946359136ec45cb1495f1af', 'f9196a0dcf7006c1f41a9b67e23081df43b3b155'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('62d6d9f2a26fa137b345a4901ee9948f07d2d758', 'ab4a287fd51942efeac4951644505b66e4cd3b40'), 'scripts/audit-shared-review-browser.mjs': ('4fa0274e5912929d088ff8ce1b967358a7b30947', '1e8748ac95b9998257cf468512adf871a420e9be'), 'scripts/rdg-shared-review-browser-entry.tsx': ('5c90d1dc80e223dca1e45e3c91ee3d939135005e', '0f89ceb4603b5f041ed840a5b595be033539dad2'), 'src/components/review/ReviewEntry.tsx': ('027578809e4aaaa88a2e9072961124785f022974', '3de6683fecfa3514ed7b313db46803654f1d52c7'), 'src/lib/math-m3.ts': ('10eeed178ffae4dc29665f4f6ee8a4039ebd1114', '6529259cfe1ddbfb24aa522850e60c2c353d5be2'), 'src/lib/teacher-game-scopes.ts': ('7de51b52e42c80bbe570f91e862bd19e61fa8a54', 'f955535010bef9d62d33b0a3adaedd1dc9757ade')} if blobs else {'.github/workflows/pages-docente.yml': ('5f89434b6117747ffc83fe12e1f5b0f5177700d435b14b9169ed2b55d588f9bb', 'ebdcdf8301fe3693f0338eb6e6b1656cecdb237c8be38cf0f481f4b939b5f92c'), 'qa/certification/rdg/criterion-impact.mjs': ('0ed64a49547b4e421f8ec477dd2edb6fa0c33eaba19a9cd5d6dede5e581abf22', '2d3403e309307d65e0f52faadfa67f533696a52aae28c64e0023ccf45b8790cf'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('17b97ddfe788e6745ef1927ba8741b5e5685a25109ae54b0969a82aef2ef13bc', 'c5002be361873f142c32b9cf43377851ff7b5302cfdc0e1392897d519dc2f877'), 'scripts/audit-shared-review-browser.mjs': ('d9c63f26d11670ffe1734d030d7a9d0a9369ad4f8c40003fa71d519f36563f0d', 'e1b12409bb4fdedb6df91dd1bb2d3ff689f9ef29993b1e6eb75415eab6d335d9'), 'scripts/rdg-shared-review-browser-entry.tsx': ('0c42e6b09db12bd2eb67a235811390d50759be9ca78abca15f4c77dfe64aac9a', '51641c3c73ff806d2a51f15237522223ead11567e7382e314bcc4f1de7ba89be'), 'src/components/review/ReviewEntry.tsx': ('6fb8657ce72b3d80e17bdd0d633c03084207d36bee5d49876c0b0cd164c0295d', 'b6af3ef1a4c54a85b9023e42781cf32d0b5f76aff998a30df32992c32f2358c0'), 'src/lib/math-m3.ts': ('6166667ab99f794c2d477b16054cb6a1483702a31171c984a0ba402172cf5190', 'e580ae406c2578ea950973332e147d1c67699a3343f721e8429ae4845b04d8db'), 'src/lib/teacher-game-scopes.ts': ('393a90d9f8b4ebab0844da63744c264d976d8e1411bb09aa313aa43d1e563bbd', '45bc3ececbd94f84715831182b219753dc997f2b669138d346da90d23b18a991')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return pt_e1_pins(result, blobs)


def observe_pt_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["pt_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "3d35eeb3a0ec02cf1b86726f650b41be45294115dba1a68b0b0eccfd1c9f64b2":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in pt_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def tg_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('c4341f8023d17b0240897a02e536a48e1fd9bd6d', 'da1f2247764da512663a7059ea1bff22a24a1e7c'), 'qa/certification/rdg/incremental-index.mjs': ('0357789f6dea614029c9647115ef11f27d9c2285', 'befc4dc12aed7f8d391a0ebfc4be0a6d8abdc9be'), 'qa/certification/rdg/vocabulary-r242.mjs': ('6f7824560708cc219ddaaed4919071d5a9038d1a', '97d0aea76c7671eaf0c3535892c4257cec9eef4c')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('ed078f349ae374345f86665fdf2f222a27eeecd61c4f75bf8f72b93437b8aa82', 'fb1e5c33df0d5f70c9ee74c904b68825947ccf6703cdee8600e1df4cf959f536'), 'qa/certification/rdg/incremental-index.mjs': ('84408e3c17909d1a2bedc5f26d5a8e78eafb5c3ba6df2d0f8f81cac9ea805179', '94deb8fd07ddacdd85b99055952950bd96c64dbe3b16733ca3b9196c5fb9db06'), 'qa/certification/rdg/vocabulary-r242.mjs': ('635337c7778592db90e43def3855dd152f34dbe8f75355ed269160b0185a02bd', '1ef7c3162218b55e9104260a203c9a6254edba521b4b26021ac710a5340ba9ff')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return pt_m1_pins(result, blobs)


def observe_tg_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["tg_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "d83437b1e8f061c5bc161ad4bd1687944a2330536c9084cc7cc4c071ea32dec6":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in pt_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Tablas y gráficas", "tg_e1", 21)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def tg_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('9feb9a6746c854836cae03b264e6556c4e6070ee', 'd415b532011ebb2b204f16fbe2f7b91233b66779'), 'qa/certification/rdg/criterion-impact.mjs': ('ff7117f6dc65c742ba19b52afc9ecfc45712f57c', 'e8df962fd3f979499946359136ec45cb1495f1af'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('35ed592acb6f6e91d24f3c216d3b2784a49dd216', '62d6d9f2a26fa137b345a4901ee9948f07d2d758'), 'scripts/audit-shared-review-browser.mjs': ('ee86b01f2af5722be2306ecf90ac708dd2062176', '4fa0274e5912929d088ff8ce1b967358a7b30947'), 'scripts/rdg-shared-review-browser-entry.tsx': ('3ed2a33932dc87d9948725b5593d1db3f07aab7f', '5c90d1dc80e223dca1e45e3c91ee3d939135005e'), 'src/components/review/ReviewEntry.tsx': ('927397ca0718bbe0cdf0a3ec6e789915b95587c5', '027578809e4aaaa88a2e9072961124785f022974'), 'src/lib/math-m3.ts': ('e706f7cc7508f931a10a4b32fd42049a1f56285d', '10eeed178ffae4dc29665f4f6ee8a4039ebd1114'), 'src/lib/teacher-game-scopes.ts': ('931ba6e473ce2a1c7ca6ef97faace056b153dc5c', '7de51b52e42c80bbe570f91e862bd19e61fa8a54')} if blobs else {'.github/workflows/pages-docente.yml': ('382fecf7f045c956060c1aee507bd4c28e535a29c95719154695ac4e5e65834f', '5f89434b6117747ffc83fe12e1f5b0f5177700d435b14b9169ed2b55d588f9bb'), 'qa/certification/rdg/criterion-impact.mjs': ('a4b13dd5aa338287a5052dcf647e3a59eec2e9cc9bc6f1d82a172d072eebfc42', '0ed64a49547b4e421f8ec477dd2edb6fa0c33eaba19a9cd5d6dede5e581abf22'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('cb138950a621f7dac68139f7c38f53a87ef25d5bd80b89f0376816e3c79876eb', '17b97ddfe788e6745ef1927ba8741b5e5685a25109ae54b0969a82aef2ef13bc'), 'scripts/audit-shared-review-browser.mjs': ('c9b52f53df0aa94ef2382a6d614ec1f6c333fd373558c942a6a2ea864d38a1b2', 'd9c63f26d11670ffe1734d030d7a9d0a9369ad4f8c40003fa71d519f36563f0d'), 'scripts/rdg-shared-review-browser-entry.tsx': ('47051ef1b54803473f7dff1b8157a91b3b30d1a7b6ad45df2706898ec819b731', '0c42e6b09db12bd2eb67a235811390d50759be9ca78abca15f4c77dfe64aac9a'), 'src/components/review/ReviewEntry.tsx': ('482971f0804a92b60584d86f828fc050d88574f2dd3fa62ad08aacac67b6a186', '6fb8657ce72b3d80e17bdd0d633c03084207d36bee5d49876c0b0cd164c0295d'), 'src/lib/math-m3.ts': ('32a6b4a76ffd1c3ecc5c57c8db96abee8fdd822e821a02bd6d09a5b54a98c98d', '6166667ab99f794c2d477b16054cb6a1483702a31171c984a0ba402172cf5190'), 'src/lib/teacher-game-scopes.ts': ('90be35d149fa8c354cf0456df360f42629a3be3d182e5f3ab050219f5559128d', '393a90d9f8b4ebab0844da63744c264d976d8e1411bb09aa313aa43d1e563bbd')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return tg_e1_pins(result, blobs)


def observe_tg_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["tg_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "f3dc11beca05a7f3cbd7a81bbf5be041d5f7f2e985463a6cf31246f8f49d1b7b":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in tg_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def dd_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('7e36622403b23c3fdbb7359983142503c715b786', 'c4341f8023d17b0240897a02e536a48e1fd9bd6d'), 'qa/certification/rdg/incremental-index.mjs': ('bada0a676cd49da83d76a651ccad2bdd811c53bf', '0357789f6dea614029c9647115ef11f27d9c2285'), 'qa/certification/rdg/vocabulary-r242.mjs': ('02f355020779b4878bae0aaabc8bf7433638a294', '6f7824560708cc219ddaaed4919071d5a9038d1a'), 'scripts/audit-shared-review-browser.mjs': ('523231b87cdd9e12ab55db7a6f05881f81483eb5', 'ee86b01f2af5722be2306ecf90ac708dd2062176')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('0c039deaa7e2cffa3f6b1856a00ed167fccfae2d880bbde82a5a8aa9c78c3856', 'ed078f349ae374345f86665fdf2f222a27eeecd61c4f75bf8f72b93437b8aa82'), 'qa/certification/rdg/incremental-index.mjs': ('15fe958da2dc3a41a664e8bb4c31205dbfc71cbc621e2642eb324937a90b8d7c', '84408e3c17909d1a2bedc5f26d5a8e78eafb5c3ba6df2d0f8f81cac9ea805179'), 'qa/certification/rdg/vocabulary-r242.mjs': ('d0554526930f5c75e114765bf434b99e50579a0c18ac9ce9875ae7850f7eeef9', '635337c7778592db90e43def3855dd152f34dbe8f75355ed269160b0185a02bd'), 'scripts/audit-shared-review-browser.mjs': ('b8fb8c43e65c10b7b1c4062f24279cfbb2ade9e53cb43cc0283abe4488ff5123', 'c9b52f53df0aa94ef2382a6d614ec1f6c333fd373558c942a6a2ea864d38a1b2')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return tg_m1_pins(result, blobs)


def observe_dd_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["dd_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "089fc574251824bac887940c15c5448456a2f4cfd2d38784cff354e0bd3fb5f4":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in tg_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Dispersión de datos", "dd_e1", 24)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def dd_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('82422ef239bb6dbaad277cac13cbbf3866bb502e', '9feb9a6746c854836cae03b264e6556c4e6070ee'), 'qa/certification/rdg/criterion-impact.mjs': ('709cc4d7820a0cde0f9e8f561222582b36189c04', 'ff7117f6dc65c742ba19b52afc9ecfc45712f57c'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('eb720cebc3e0d41e381660fb7f2822866d7f092d', '35ed592acb6f6e91d24f3c216d3b2784a49dd216'), 'scripts/audit-shared-review-browser.mjs': ('5b101bec275402191ade878ba3eb8c159cdc5d15', '523231b87cdd9e12ab55db7a6f05881f81483eb5'), 'scripts/rdg-shared-review-browser-entry.tsx': ('acee1df04dfd626a912857a7b1b9c13428c3c6b0', '3ed2a33932dc87d9948725b5593d1db3f07aab7f'), 'src/components/review/ReviewEntry.tsx': ('002a14f1b77f0993083aa2a3166ea63ff4c06bf9', '927397ca0718bbe0cdf0a3ec6e789915b95587c5'), 'src/lib/math-m3.ts': ('cdd533da963217fac6567bba9f9045bc074d579d', 'e706f7cc7508f931a10a4b32fd42049a1f56285d'), 'src/lib/teacher-game-scopes.ts': ('ab2179cc6d5a4adbc5c07ecb8b867817c7a32d1d', '931ba6e473ce2a1c7ca6ef97faace056b153dc5c')} if blobs else {'.github/workflows/pages-docente.yml': ('6dc884f671259a62c094b09bb43a1c1344e4f9c39ad310d6646101393a8aa75a', '382fecf7f045c956060c1aee507bd4c28e535a29c95719154695ac4e5e65834f'), 'qa/certification/rdg/criterion-impact.mjs': ('03d37ade8eb78b0931bfea68c8106263816ce23cf10a1d5dcfae357a15392703', 'a4b13dd5aa338287a5052dcf647e3a59eec2e9cc9bc6f1d82a172d072eebfc42'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('c618ae30c30f749f1ca328de197bd2dce3db5f4226d040196cd93ffc732a667b', 'cb138950a621f7dac68139f7c38f53a87ef25d5bd80b89f0376816e3c79876eb'), 'scripts/audit-shared-review-browser.mjs': ('24d645aefdf1ea9e96511058569286532730798e52a062541bc76e12848ba1bc', 'b8fb8c43e65c10b7b1c4062f24279cfbb2ade9e53cb43cc0283abe4488ff5123'), 'scripts/rdg-shared-review-browser-entry.tsx': ('b96a70f12ae020dc15474a0145b950158a0d6a4633b12e68869e4fa9a15b7f1f', '47051ef1b54803473f7dff1b8157a91b3b30d1a7b6ad45df2706898ec819b731'), 'src/components/review/ReviewEntry.tsx': ('1c8551f78b264e4239684d10f02a92e9e46d4a79e9e29a411d0930acdb3adba4', '482971f0804a92b60584d86f828fc050d88574f2dd3fa62ad08aacac67b6a186'), 'src/lib/math-m3.ts': ('b1ce57641bff666074ad75c6edfaf65d05bce97c702529d7e2210c9ad95c516c', '32a6b4a76ffd1c3ecc5c57c8db96abee8fdd822e821a02bd6d09a5b54a98c98d'), 'src/lib/teacher-game-scopes.ts': ('8103d507f1b05eba3408acd60142297f82a8e38c470e4b64ca114fb16ceda352', '90be35d149fa8c354cf0456df360f42629a3be3d182e5f3ab050219f5559128d')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return dd_e1_pins(result, blobs)


def observe_dd_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["dd_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "17b1066391997e1195622106e52c5401b49bb33205250385aa2c91991a3154f4":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in dd_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def pb_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('f012f06aa618303035b05ca75303f8d8b95b5860', '7e36622403b23c3fdbb7359983142503c715b786'), 'qa/certification/rdg/incremental-index.mjs': ('393406667272cbaad6c266ae1ac6bb442337fcd0', 'bada0a676cd49da83d76a651ccad2bdd811c53bf'), 'qa/certification/rdg/vocabulary-r242.mjs': ('e82dd7bfc5786886830696f1b303438a1bd4c6ee', '02f355020779b4878bae0aaabc8bf7433638a294')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('90d95baf34ce510f39f50fbd7c5d6b6d89f26912279df061912727867a0fa931', '0c039deaa7e2cffa3f6b1856a00ed167fccfae2d880bbde82a5a8aa9c78c3856'), 'qa/certification/rdg/incremental-index.mjs': ('3262d20c8a1a67dca079cdb230f465728df69b15d54c1a1db7dcab296c71276d', '15fe958da2dc3a41a664e8bb4c31205dbfc71cbc621e2642eb324937a90b8d7c'), 'qa/certification/rdg/vocabulary-r242.mjs': ('5507b0ab5527f6d9ee8ffa1980f331289d50380d8c0078204a34e4a14907b185', 'd0554526930f5c75e114765bf434b99e50579a0c18ac9ce9875ae7850f7eeef9')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return dd_m1_pins(result, blobs)


def observe_pb_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["pb_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "c7ad5b9bc5dddc6d2bbac8e31d11e1ec628e86e128411dbe5de4b1dc8133358c":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in dd_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Probabilidad", "pb_e1", 15)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def pb_m1_pins(pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('7b15f2c30908a6948f81392a446c2b7a49c3ee2b', '82422ef239bb6dbaad277cac13cbbf3866bb502e'), 'qa/certification/rdg/criterion-impact.mjs': ('9c757dfdcc42862a8103ac416f548f687c464f11', '709cc4d7820a0cde0f9e8f561222582b36189c04'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('1544c03bade2a7f50ea0659dbf272a97e3e4dfb3', 'eb720cebc3e0d41e381660fb7f2822866d7f092d'), 'scripts/audit-shared-review-browser.mjs': ('d012f0cd17ab0a58e71a5dc45fe40e5f431ac801', '5b101bec275402191ade878ba3eb8c159cdc5d15'), 'scripts/rdg-shared-review-browser-entry.tsx': ('08b7d18110b9b019ea9cc8553be152a59f7f8a10', 'acee1df04dfd626a912857a7b1b9c13428c3c6b0'), 'src/components/review/ReviewEntry.tsx': ('b92c59e03c3ffad6b834c81ba9c109792fa754c8', '002a14f1b77f0993083aa2a3166ea63ff4c06bf9'), 'src/lib/math-m3.ts': ('f5f1bbc4b6a73061c1cb45ea17c86570ca244ce9', 'cdd533da963217fac6567bba9f9045bc074d579d'), 'src/lib/teacher-game-scopes.ts': ('7a3acf51090f88ccde8c5e6622f4c261148c49b7', 'ab2179cc6d5a4adbc5c07ecb8b867817c7a32d1d')} if blobs else {'.github/workflows/pages-docente.yml': ('2c7e098da560fc035229df861d411e890029bcdd18283e6b8753f6bb5d8cfe8e', '6dc884f671259a62c094b09bb43a1c1344e4f9c39ad310d6646101393a8aa75a'), 'qa/certification/rdg/criterion-impact.mjs': ('a84d216119efca29177515db183d9e26c2d8ec2cde5237894bc5628e2845dad0', '03d37ade8eb78b0931bfea68c8106263816ce23cf10a1d5dcfae357a15392703'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('e634823960d0b19767531e96366e5fb24d99baae82a26059c2391ee13c9306e9', 'c618ae30c30f749f1ca328de197bd2dce3db5f4226d040196cd93ffc732a667b'), 'scripts/audit-shared-review-browser.mjs': ('497112c280f415be793230c36a31e5ac0e800b543bb278067b99856d9045bd05', '24d645aefdf1ea9e96511058569286532730798e52a062541bc76e12848ba1bc'), 'scripts/rdg-shared-review-browser-entry.tsx': ('526ae2f238f52cbfd503a9090836eb56bf31ad4cba457094ab904eb32f52fc10', 'b96a70f12ae020dc15474a0145b950158a0d6a4633b12e68869e4fa9a15b7f1f'), 'src/components/review/ReviewEntry.tsx': ('44dd342e956c5313932517b803576d9992709aa71196f97cc2aaa8c5acb31df0', '1c8551f78b264e4239684d10f02a92e9e46d4a79e9e29a411d0930acdb3adba4'), 'src/lib/math-m3.ts': ('e8831540a3ae457cc858cf014aebc9dc0dfa888e96826224557ee967e61c1f77', 'b1ce57641bff666074ad75c6edfaf65d05bce97c702529d7e2210c9ad95c516c'), 'src/lib/teacher-game-scopes.ts': ('de4d680ff19bcb0a8f79b1c2362b1a038088eb19ab998f77b4b8e3777a7a0f8b', '8103d507f1b05eba3408acd60142297f82a8e38c470e4b64ca114fb16ceda352')}
    result = dict(pins)
    for path, (previous, current) in changes.items():
        if result.get(path) == previous:
            result[path] = current
    return pb_e1_pins(result, blobs)


def observe_pb_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["pb_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "bb5176365fdd97dc5cd5b407d9a21de8cc95d440b0193fce225e41b157738ab7":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in pb_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def av_e1_pins(pins, blobs=False):
    changes = {'qa/certification/rdg/continuity-v244.json': ('f50a02268fd565274fa4d7f777145aebb2958d7b', 'f012f06aa618303035b05ca75303f8d8b95b5860'), 'qa/certification/rdg/incremental-index.mjs': ('0b04f3ec75b9a1e3ec27bf40cb6c6eec938496a7', '393406667272cbaad6c266ae1ac6bb442337fcd0'), 'qa/certification/rdg/vocabulary-r242.mjs': ('b96fc2e37d5ad82f76ef922f382e010e38c65f3c', 'e82dd7bfc5786886830696f1b303438a1bd4c6ee')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('b25fb33a32a2f4dc863da30cd235cea6ec3465a8e1b79ba60c3c18c68b824186', '90d95baf34ce510f39f50fbd7c5d6b6d89f26912279df061912727867a0fa931'), 'qa/certification/rdg/incremental-index.mjs': ('040f0350704815550a667409dba7076e49f2c86b802cee8bb16d155953df2cf3', '3262d20c8a1a67dca079cdb230f465728df69b15d54c1a1db7dcab296c71276d'), 'qa/certification/rdg/vocabulary-r242.mjs': ('118b2c80932f4ad60d83d755415de17e6f3f9fd8f8c0d2ede2da91b1d37f60dc', '5507b0ab5527f6d9ee8ffa1980f331289d50380d8c0078204a34e4a14907b185')}
    result = dict(pins)
    for k, (old, new) in changes.items():
        if result.get(k) == old:
            result[k] = new
    return pb_m1_pins(result, blobs)


def observe_av_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["av_c09_e1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "c4857bf6cf3ce7d6b0c4b50192e484f13717e0c0f73f1dc8bf090fab31aa8018":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in pb_m1_pins(ref["sources"]).items()):
            return "REVIEW"
        return observe_reading_e1(root, "Promedios", "av_c09_e1", 12)
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_av_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["av_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "03fead167764c3a8e54e6d00c23f891594e9e71756bac479b103f155df0be8fc":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in av_e1_pins(ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def av_successor(root, pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('7743ca0e0ef70c7d78efec6d63cddba9ffb141a1', '7b15f2c30908a6948f81392a446c2b7a49c3ee2b'), 'qa/certification/rdg/criterion-impact.mjs': ('c0de9cb68aa6e4422aa06321cb36ed73e4597bda', '9c757dfdcc42862a8103ac416f548f687c464f11'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('d22e2ed7e0787011a8e8f337e5b30a86f76e3368', '1544c03bade2a7f50ea0659dbf272a97e3e4dfb3'), 'scripts/audit-shared-review-browser.mjs': ('cfa7f61c433cd8f89133fd2a1d474594183111cf', 'd012f0cd17ab0a58e71a5dc45fe40e5f431ac801'), 'scripts/rdg-shared-review-browser-entry.tsx': ('1d741f0e4917a66f1daa337cf72edf9592decef9', '08b7d18110b9b019ea9cc8553be152a59f7f8a10'), 'src/components/review/ReviewEntry.tsx': ('7ca181117d43216af61f894fb590649cbb19a931', 'b92c59e03c3ffad6b834c81ba9c109792fa754c8'), 'src/lib/math-m3.ts': ('1fea89339b141712b6e388db57f442cf14a011f9', 'f5f1bbc4b6a73061c1cb45ea17c86570ca244ce9'), 'src/lib/teacher-game-scopes.ts': ('f9e5057b3b6df176f1ac6d8c002600577f094131', '7a3acf51090f88ccde8c5e6622f4c261148c49b7')} if blobs else {'.github/workflows/pages-docente.yml': ('7537830cd36f2d9dfed35535c7b53f8ddb92c92598b96e062477355afa4f9ac1', '2c7e098da560fc035229df861d411e890029bcdd18283e6b8753f6bb5d8cfe8e'), 'qa/certification/rdg/criterion-impact.mjs': ('625cfd303111c00701998fffe73d8510bcdea0b4b7a217493940503a74a713d2', 'a84d216119efca29177515db183d9e26c2d8ec2cde5237894bc5628e2845dad0'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('9dfe1e7eaeaaf7a790c46cd6344ab2dadc1478938a6dc28129380b13e503cb0a', 'e634823960d0b19767531e96366e5fb24d99baae82a26059c2391ee13c9306e9'), 'scripts/audit-shared-review-browser.mjs': ('664fa089342b64cdd6e5aeb699f82063e529ab70dc5286feb7c103aae5b04358', '497112c280f415be793230c36a31e5ac0e800b543bb278067b99856d9045bd05'), 'scripts/rdg-shared-review-browser-entry.tsx': ('6d85daeffd3c117ccc81f93b0b1f786f969c3ccefa221d04c786c35459919472', '526ae2f238f52cbfd503a9090836eb56bf31ad4cba457094ab904eb32f52fc10'), 'src/components/review/ReviewEntry.tsx': ('d9bd476cdb471376426448dfe0e6bb46a97baf7286953d88ec4c8ef3db13db03', '44dd342e956c5313932517b803576d9992709aa71196f97cc2aaa8c5acb31df0'), 'src/lib/math-m3.ts': ('b8ad3f621f550aa81468645abf2eff2edc2455ad0a76d6075a2f1dafc3cc62e7', 'e8831540a3ae457cc858cf014aebc9dc0dfa888e96826224557ee967e61c1f77'), 'src/lib/teacher-game-scopes.ts': ('f2001f3f7b8b7f76f158ff3372215278ead76e6578f516f15e4653ca045da1d2', 'de4d680ff19bcb0a8f79b1c2362b1a038088eb19ab998f77b4b8e3777a7a0f8b')}
    if not any(pins.get(k) == old for k, (old, new) in changes.items()) or observe_av_m1(root) != "MATCHED":
        return av_e1_pins(pins, blobs)
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    return av_e1_pins(result, blobs)


def observe_bm_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["bm_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != 'a7fad0cd72348a1fc7a0c5812b4f3ad8bde4192ed610ebca0b071f607412f4cb':
            return "REVIEW"
        repair = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["stem_revalidation_bm_cas_324d1fbd"]
        if hashlib.sha256(json.dumps(repair, sort_keys=True).encode()).hexdigest() != "9e345b3c47781a75969492b59c0c0ece675ec70e4db1c0fcb9fab62d6425e6af":
            return "REVIEW"
        if ref["sources"].get(repair["source"]) != repair["old_sha256"]:
            return "REVIEW"
        ref["sources"][repair["source"]] = repair["new_sha256"]
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in av_successor(root, ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def bm_successor(root, pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('3502377a930ee2cfbfd9aec74155a858bb8f3cc5', '7743ca0e0ef70c7d78efec6d63cddba9ffb141a1'), 'qa/certification/rdg/criterion-impact.mjs': ('a4ea00059683c73e0f56599cc4b368788b9bdbbc', 'c0de9cb68aa6e4422aa06321cb36ed73e4597bda'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('ae1aab35d38a9c3ca747d009b52abc14fcb7c43e', 'd22e2ed7e0787011a8e8f337e5b30a86f76e3368'), 'scripts/audit-shared-review-browser.mjs': ('4887f6a555e8fa00a10b353091ffadcf9f50f30b', 'cfa7f61c433cd8f89133fd2a1d474594183111cf'), 'scripts/rdg-shared-review-browser-entry.tsx': ('4f9f6e06e8f5cfda7fbe9dfc4504af4ea10fd221', '1d741f0e4917a66f1daa337cf72edf9592decef9'), 'src/components/review/ReviewEntry.tsx': ('9509522ea4b4610c079993a613f798389d5912d1', '7ca181117d43216af61f894fb590649cbb19a931'), 'src/lib/science-ge-provider.ts': ('176f6e5c89871e89c5036749293e2897befc8c40', 'cdc238e0a1dec3ea15e1da97d880bd2ef137f702'), 'src/lib/teacher-game-scopes.ts': ('842e0d93fa0259ed65ceaeb2dff7dd6cc255e4a2', 'f9e5057b3b6df176f1ac6d8c002600577f094131')} if blobs else {'.github/workflows/pages-docente.yml': ('4359223cadbc6c1b03589c803d22838b0528b3e596e6620b776d17e85f62576f', '7537830cd36f2d9dfed35535c7b53f8ddb92c92598b96e062477355afa4f9ac1'), 'qa/certification/rdg/criterion-impact.mjs': ('90bc29ffc51afb19ec7d6edf968a2be12ed0b6892406b98c6ad45f35a359a84a', '625cfd303111c00701998fffe73d8510bcdea0b4b7a217493940503a74a713d2'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('bef5ec74d12be6fa66ba040b696d8946bd5cb99f5d34075a5965aaf564bf9853', '9dfe1e7eaeaaf7a790c46cd6344ab2dadc1478938a6dc28129380b13e503cb0a'), 'scripts/audit-shared-review-browser.mjs': ('3d67ef0c9c28da93e6fb3d19a9243b52ed085d52c90d69f8dfe2ca845894b2e9', '664fa089342b64cdd6e5aeb699f82063e529ab70dc5286feb7c103aae5b04358'), 'scripts/rdg-shared-review-browser-entry.tsx': ('1bdb03b3009a7118f117815f11423a1b5b187d5c48e3fbd75d3b7e5e2e5922f6', '6d85daeffd3c117ccc81f93b0b1f786f969c3ccefa221d04c786c35459919472'), 'src/components/review/ReviewEntry.tsx': ('0d9863c2c54efcd0cd565d5d9965d0bf865b3c35de75600ccb5008427ce000b5', 'd9bd476cdb471376426448dfe0e6bb46a97baf7286953d88ec4c8ef3db13db03'), 'src/lib/science-ge-provider.ts': ('e886da26ae67b3dfe7c1c958afa1b305928ede406f52a6fe22329cbbda104158', '2337d7c0973d0af31a44f7c35f14ddebaf0e8e7b81f7f24ed3f11ca371d7833b'), 'src/lib/teacher-game-scopes.ts': ('4e83a9500756d54acc7e05a56acacf2512b725769007dd5609755627da9ee2b7', 'f2001f3f7b8b7f76f158ff3372215278ead76e6578f516f15e4653ca045da1d2')}
    if blobs == True:
        changes["qa/certification/rdg/test-incremental-index.mjs"] = ("14b777921665f1a95227557c9b3abc58b9655756", "98180af277070b55862f542d43c5864887a914d7")
    if blobs == False:
        changes["qa/certification/rdg/test-incremental-index.mjs"] = ("81d7d803a70dfc50f2a459c0c3e627f727555d44e57d7694947b942e1bff0787", "3dbea14af299de2a08b3f468571785f2f78f6fdb6403a2720739407b7450f36e")
    if not blobs:
        changes["qa/certification/rdg/incremental-index.mjs"] = ("60de87ee36544ed67b0fa5d910d6420380d1c64cd65c28c4f991ed27b9bd8bd2", "040f0350704815550a667409dba7076e49f2c86b802cee8bb16d155953df2cf3")
    if not blobs:
        changes["qa/certification/rdg/vocabulary-r242.mjs"] = ("4c5d21c45587d9e363b59fd85c9ba554bf26552a30cc2a04e974da576c89bb7c", "118b2c80932f4ad60d83d755415de17e6f3f9fd8f8c0d2ede2da91b1d37f60dc")
    if not blobs:
        changes["qa/certification/rdg/continuity-v244.json"] = ("2d5eb4ec099732d35c22840a6eaaf37a108c280530669d3518cfbd805c912996", "b25fb33a32a2f4dc863da30cd235cea6ec3465a8e1b79ba60c3c18c68b824186")
    if blobs:
        changes["qa/certification/rdg/incremental-index.mjs"] = ("62bb5146a2de67f308aedee822b213d5f79b799b", "0b04f3ec75b9a1e3ec27bf40cb6c6eec938496a7")
    if blobs:
        changes["qa/certification/rdg/vocabulary-r242.mjs"] = ("185adda0a628c6ebf7a253c3847187073a53a009", "b96fc2e37d5ad82f76ef922f382e010e38c65f3c")
    if blobs:
        changes["qa/certification/rdg/continuity-v244.json"] = ("cbb39c8ce565c239a5a15d368ee22bcc506b4c89", "f50a02268fd565274fa4d7f777145aebb2958d7b")
    if observe_bm_m1(root) != "MATCHED":
        return pins
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    test = "qa/certification/rdg/test-incremental-index.mjs"
    if result.get(test) == ("98180af277070b55862f542d43c5864887a914d7" if blobs else "3dbea14af299de2a08b3f468571785f2f78f6fdb6403a2720739407b7450f36e"):
        result[test] = "05b5c5192dc866358ed9f0cd887edcdd98779279" if blobs else "b2ba681b908a6d58d166ce24467f6239e48d36f443a5fa86696d438c4ba1fc77"
    return av_successor(root, result, blobs)


def observe_co_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["co_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != 'b9033872526027aad404143abebd7d77ba9bb1fec54e6f21ad170a50854866db':
            return "REVIEW"
        pins = dict(ref["sources"])
        for key, (before, after) in {'qa/certification/rdg/continuity-v244.json': ('af3a20b30523f6d31b3bc4990e3aa5f2fd30f18e028c84e1d6a8d1fb4ed00073', '2d5eb4ec099732d35c22840a6eaaf37a108c280530669d3518cfbd805c912996'), 'qa/certification/rdg/incremental-index.mjs': ('0c9a36c78075be2406e76ec3b021ff00db15ae90e16d86b964123fa2a899a824', '60de87ee36544ed67b0fa5d910d6420380d1c64cd65c28c4f991ed27b9bd8bd2'), 'qa/certification/rdg/vocabulary-r242.mjs': ('d279ca2bbef129016261797e04488cc3e21f70aa6bb79d65ebb44a7a3da13af9', '4c5d21c45587d9e363b59fd85c9ba554bf26552a30cc2a04e974da576c89bb7c')}.items():
            if pins.get(key) == before and hashlib.sha256(stem09_bytes(root, key)).hexdigest() == bm_successor(root, {key: after})[key]:
                pins[key] = after
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in bm_successor(root, pins).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def co_successor(root, pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('afe8c751ed9456c170d3b3b1f59d20947e3dd2e4', '3502377a930ee2cfbfd9aec74155a858bb8f3cc5'), 'docs/m0-contract-lock.json': ('7a13390b04560ef41168fa2498787af08ee15ff3', '4767da8922dc5c24b3ee2caf41cc8f17dc7f6fe2'), 'qa/certification/rdg/continuity-v244.json': ('f285f3655b0167a3fad4b7fcb2cf44fcaaceaac9', '10cd5865e8da884213184b6104ca520b6f9c3ed6'), 'qa/certification/rdg/criterion-impact.mjs': ('47f2f6094e01248f21f42c7ebedcf5de4ed485a2', 'a4ea00059683c73e0f56599cc4b368788b9bdbbc'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('229108000293d01cb304128d710a715d2f4f2222', 'ae1aab35d38a9c3ca747d009b52abc14fcb7c43e'), 'qa/certification/semantic-lineage.mjs': ('b9aabcb88879c15a8ce2c29e8fb892d04b4f1127', 'f70641f40052618dc749edf985e024361dcd4cd1'), 'scripts/audit-shared-review-browser.mjs': ('83fe2afee4eb240a759e2e982fe9e3f572a496cd', '4887f6a555e8fa00a10b353091ffadcf9f50f30b'), 'scripts/rdg-shared-review-browser-entry.tsx': ('8245f16b996b8accfcd4937e1551949816c372d8', '4f9f6e06e8f5cfda7fbe9dfc4504af4ea10fd221'), 'src/components/games/TeacherGameReview.tsx': ('216a3efa469fc41a8dc40aa5a8f778740798a553', 'aca4cd4a17ce86a2a9dc2cf784acfb6a20848e25'), 'src/components/review/ReviewEntry.tsx': ('704fe0975d1565a1fc1457819580a4b9d68702cc', '9509522ea4b4610c079993a613f798389d5912d1'), 'src/lib/teacher-game-scopes.ts': ('e248393b9bfef1426dc942a7d953f36cb1a016d1', '842e0d93fa0259ed65ceaeb2dff7dd6cc255e4a2'), 'src/lib/writing.ts': ('4fd80bb1addf1728ac2374befd5e2e29dcc96bab', 'de4e04abf765b2172deb3fffc56c1543f48475e9')} if blobs else {'.github/workflows/pages-docente.yml': ('5cc14437b6e8d2563f92bfb4b3a3694e13dea82173911ce3abf8ccbc21414344', '4359223cadbc6c1b03589c803d22838b0528b3e596e6620b776d17e85f62576f'), 'docs/m0-contract-lock.json': ('ba759fc712375a64373af6edffe22a1bde2ae53d8467c5556a4c9863554f9078', 'd38ed365da2fdc37d35444a20c978f39297818e4ada138073dc17b68742f528d'), 'qa/certification/rdg/continuity-v244.json': ('7c1b919c5fd2900df8d6baed5d2a646b88106d5761a2f41556835d56519875c9', 'af3a20b30523f6d31b3bc4990e3aa5f2fd30f18e028c84e1d6a8d1fb4ed00073'), 'qa/certification/rdg/criterion-impact.mjs': ('071c876c4a53452ff123c23eb41b277526702b22b8523d848d87cbc33ca16e93', '90bc29ffc51afb19ec7d6edf968a2be12ed0b6892406b98c6ad45f35a359a84a'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('ca1155c8cfae3383238d4d20ea9eda475eb364f617cd736347ffc960fc9b3605', 'bef5ec74d12be6fa66ba040b696d8946bd5cb99f5d34075a5965aaf564bf9853'), 'qa/certification/semantic-lineage.mjs': ('7544671936c60b62187aebfe490587de4bb90df756c770e83b6ed910d0fcfafe', '1022cf81486fbbb9a8d26fa81ecb3a29cef916981a816575e7422ba4ca3ba941'), 'scripts/audit-shared-review-browser.mjs': ('18e4ac419351295612c23d6698e3860927312f889471cb82406f75d43e3f7d7b', '3d67ef0c9c28da93e6fb3d19a9243b52ed085d52c90d69f8dfe2ca845894b2e9'), 'scripts/rdg-shared-review-browser-entry.tsx': ('06ed368a5d12232cfc027cb11fbcc441da9b04f45e7db9334c7e54a0c41530f3', '1bdb03b3009a7118f117815f11423a1b5b187d5c48e3fbd75d3b7e5e2e5922f6'), 'src/components/games/TeacherGameReview.tsx': ('2dfc6bd50dc0fcafcd517bcc3cdab8839f0a390b535eb1374dba6c105e5e249e', '40f176250f2659ce37f3ca7c74501a363315a7d140de71e41650e980c51176fd'), 'src/components/review/ReviewEntry.tsx': ('8906d0477bb9a4bc18e542ba529ba72fe6786e993c0cee4addf96e61743c4897', '0d9863c2c54efcd0cd565d5d9965d0bf865b3c35de75600ccb5008427ce000b5'), 'src/lib/teacher-game-scopes.ts': ('70dd61a6c8f5eaeea9b01f58d031f8e6be17d773c51e990af7d9db327b2228a4', '4e83a9500756d54acc7e05a56acacf2512b725769007dd5609755627da9ee2b7'), 'src/lib/writing.ts': ('45176c84bafb3434d69cee50ed62d3ce3db8426dadc56946295b41e1b8fb037a', '0399f5e189afbc7ba2f5d2a5e9a275c9120e442aa2e8402b2d16e880aaf78891')}
    if observe_co_m1(root) != "MATCHED":
        return pins
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    successor = {'qa/certification/rdg/continuity-v244.json': ('10cd5865e8da884213184b6104ca520b6f9c3ed6', 'cbb39c8ce565c239a5a15d368ee22bcc506b4c89'), 'qa/certification/rdg/incremental-index.mjs': ('09010dc239cbb770f0ac66973c86c4462ebae214', '62bb5146a2de67f308aedee822b213d5f79b799b'), 'qa/certification/rdg/vocabulary-r242.mjs': ('e86488d242219f982da38c7cb39104cc991029a7', '185adda0a628c6ebf7a253c3847187073a53a009')} if blobs else {'qa/certification/rdg/continuity-v244.json': ('af3a20b30523f6d31b3bc4990e3aa5f2fd30f18e028c84e1d6a8d1fb4ed00073', '2d5eb4ec099732d35c22840a6eaaf37a108c280530669d3518cfbd805c912996'), 'qa/certification/rdg/incremental-index.mjs': ('0c9a36c78075be2406e76ec3b021ff00db15ae90e16d86b964123fa2a899a824', '60de87ee36544ed67b0fa5d910d6420380d1c64cd65c28c4f991ed27b9bd8bd2'), 'qa/certification/rdg/vocabulary-r242.mjs': ('d279ca2bbef129016261797e04488cc3e21f70aa6bb79d65ebb44a7a3da13af9', '4c5d21c45587d9e363b59fd85c9ba554bf26552a30cc2a04e974da576c89bb7c')}
    for name, (old, new) in successor.items():
        if result.get(name) == old:
            result[name] = new
    return bm_successor(root, result, blobs)


def observe_cn_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["cn_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "c44bfe7adc0787733c9350e2c3608e02a5869f743d784c23350d6ecedc44a3bb":
            return "REVIEW"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in co_successor(root, ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def cn_successor(root, pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('074c4ad62b757d41df6980c997eb492400ef7013', 'afe8c751ed9456c170d3b3b1f59d20947e3dd2e4'), 'docs/m0-contract-lock.json': ('9aab0adcd02c4c93526346344cd542aef3531607', '7a13390b04560ef41168fa2498787af08ee15ff3'), 'qa/certification/rdg/continuity-v244.json': ('1fb226dc3e128e2598a2021fe8d381d8d3db979d', 'f285f3655b0167a3fad4b7fcb2cf44fcaaceaac9'), 'qa/certification/rdg/criterion-impact.mjs': ('38d9823c09899ad970d2823bcad2c4d3a978efe6', '47f2f6094e01248f21f42c7ebedcf5de4ed485a2'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('c90ff0adf1696dc90d80c8351d050cb9e2871525', '229108000293d01cb304128d710a715d2f4f2222'), 'qa/certification/semantic-lineage.mjs': ('3cd81357ebd2d4a2155c170bbd85b1a63520c406', 'b9aabcb88879c15a8ce2c29e8fb892d04b4f1127'), 'scripts/audit-shared-review-browser.mjs': ('8bce3970636746750454a35bd92d3fa5375c510e', '83fe2afee4eb240a759e2e982fe9e3f572a496cd'), 'scripts/rdg-shared-review-browser-entry.tsx': ('143b92509f27765729544f144c49a083873672bd', '8245f16b996b8accfcd4937e1551949816c372d8'), 'src/components/games/TeacherGameReview.tsx': ('57818fdeb1d8f98e88cb6c3f6f9b57323a02d954', '216a3efa469fc41a8dc40aa5a8f778740798a553'), 'src/components/review/ReviewEntry.tsx': ('f6d54c8f54d0bd80bbbff72a6171ead991891564', '704fe0975d1565a1fc1457819580a4b9d68702cc'), 'src/lib/teacher-game-scopes.ts': ('adda05f866d29f82a8cacc5bd871f2fd63aef222', 'e248393b9bfef1426dc942a7d953f36cb1a016d1'), 'src/lib/writing.ts': ('623c4d4c2429fd340a52359a80a44dcc83425094', '4fd80bb1addf1728ac2374befd5e2e29dcc96bab'), 'src/test/writing-games.test.ts': ('3531c928b568b9716fb301c0155b0fc057d0315a', '967f2320381fce83c4cf2980a808480fb86f7a89')} if blobs else {'.github/workflows/pages-docente.yml': ('0072358b2d5552a56c483ac9c6fc3411309a497cd1b1b905d04b6b8bff4ae0d3', '5cc14437b6e8d2563f92bfb4b3a3694e13dea82173911ce3abf8ccbc21414344'), 'docs/m0-contract-lock.json': ('fb5db361c809772f488bfe93a41a3c9b933ace9f6a7bc61bc5c395dec28512c8', 'ba759fc712375a64373af6edffe22a1bde2ae53d8467c5556a4c9863554f9078'), 'qa/certification/rdg/continuity-v244.json': ('2029527fbda0892e17197099057bf7ed5d91cc555a6602687b4373aa9c20893c', '7c1b919c5fd2900df8d6baed5d2a646b88106d5761a2f41556835d56519875c9'), 'qa/certification/rdg/criterion-impact.mjs': ('6066baf5053fdc99801de63011e0b5353ba08e88108fc04145fb40f656c704bc', '071c876c4a53452ff123c23eb41b277526702b22b8523d848d87cbc33ca16e93'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('64288fe353ac8c8ba543800470434c7e8bb8522efdd0bf9c868b0dc73ec0131c', 'ca1155c8cfae3383238d4d20ea9eda475eb364f617cd736347ffc960fc9b3605'), 'qa/certification/semantic-lineage.mjs': ('1d03b67fe48bb813057f33bfaf12bb99933990bb3491f089e3fcc9eb2169744e', '7544671936c60b62187aebfe490587de4bb90df756c770e83b6ed910d0fcfafe'), 'scripts/audit-shared-review-browser.mjs': ('50620f4abb6019ca8a187a31538e42238e8e7f53948f6b39ea622d6b8726f3e1', '18e4ac419351295612c23d6698e3860927312f889471cb82406f75d43e3f7d7b'), 'scripts/rdg-shared-review-browser-entry.tsx': ('c4acdd89a093f9d385885164705703a16a0467e768e15fb8899ffc37b78ba760', '06ed368a5d12232cfc027cb11fbcc441da9b04f45e7db9334c7e54a0c41530f3'), 'src/components/games/TeacherGameReview.tsx': ('c7bd7285a6996ba2f774440bace53ca692410bea010ce8e6d39120f2710ebcdc', '2dfc6bd50dc0fcafcd517bcc3cdab8839f0a390b535eb1374dba6c105e5e249e'), 'src/components/review/ReviewEntry.tsx': ('409b6dcdc16238fa87fb9e4bee20aa6c963ca22b770c85bd791031c26dabc3d7', '8906d0477bb9a4bc18e542ba529ba72fe6786e993c0cee4addf96e61743c4897'), 'src/lib/teacher-game-scopes.ts': ('3de872d3abfed9f358dba84d610d43177389526e5715834ccff6262a774649a6', '70dd61a6c8f5eaeea9b01f58d031f8e6be17d773c51e990af7d9db327b2228a4'), 'src/lib/writing.ts': ('94390fa9fc3ebb8afe50884b2a64f041d3f761d4558cb6028ec5de0789033a47', '45176c84bafb3434d69cee50ed62d3ce3db8426dadc56946295b41e1b8fb037a'), 'src/test/writing-games.test.ts': ('30c46a74fa01631122f21516de6787e0db7b397c4de7d10b347b31f368c24640', 'd194c4860a4161e9700b7728787fe92863868f632b225d19685b7f4d0b9b6ff1')}
    changes.update({'qa/certification/rdg/incremental-index.mjs': ('9484f538ef82eca5e1d06176454e1c613bac860f', '09010dc239cbb770f0ac66973c86c4462ebae214'), 'qa/certification/rdg/vocabulary-r242.mjs': ('0490e6e870f1f14028410df617e7f211b7bc6e09', 'e86488d242219f982da38c7cb39104cc991029a7')} if blobs else {'qa/certification/rdg/incremental-index.mjs': ('78c2075a86ff110176ac22f93bd84156a5be7ca9d4d1c2f5ff9d930b9ea48a29', '0c9a36c78075be2406e76ec3b021ff00db15ae90e16d86b964123fa2a899a824'), 'qa/certification/rdg/vocabulary-r242.mjs': ('529808ba8921453e69a80f185673ff31445edb440d451942cde0d0e27ab45dea', 'd279ca2bbef129016261797e04488cc3e21f70aa6bb79d65ebb44a7a3da13af9')})
    if observe_cn_m1(root) != "MATCHED":
        return pins
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    return co_successor(root, result, blobs)


def observe_ih_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ih_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != '9c6c13a0c6e7cadcef6fe45751775129c117891b250605b38dbf2d5cc0745855':
            return "REVIEW"
        delta = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ih_g_repair"]
        if hashlib.sha256(json.dumps(delta, sort_keys=True).encode()).hexdigest() != "2a8299c746d3fd3acb2042797224eaee6bd6459cd0361ab964c9a3537ff97c46":
            return "REVIEW"
        ref["sources"].update(delta["sources"])
        cursor = "qa/certification/rdg/continuity-v244.json"
        if ref["sources"].get(cursor) == "243a71366cadd754a7621426ef5b0efbbb04dc8e68d26e33adf6f92ea472dad2":
            ref["sources"][cursor] = "2029527fbda0892e17197099057bf7ed5d91cc555a6602687b4373aa9c20893c"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in cn_successor(root, ref["sources"]).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ih_successor(root, pins, blobs=False):
    changes = {'.github/workflows/pages-docente.yml': ('6dcb94a365be2fe98a5860cf2b1780e7cc975ddc', '074c4ad62b757d41df6980c997eb492400ef7013'), 'qa/certification/rdg/continuity-v244.json': ('efa006c1d5082e80ed642d8e4fffad80c210ae38', 'b28d03f94f19f7b66eca10d9d3678649b2d00868'), 'qa/certification/rdg/criterion-impact.mjs': ('1a9fa9ef8dd6ca13c88998ea6ea999e1a6dfbf68', '38d9823c09899ad970d2823bcad2c4d3a978efe6'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('07d567ed6be756217b531c4a8a972b02d54a4daf', 'c90ff0adf1696dc90d80c8351d050cb9e2871525'), 'qa/certification/rdg/test-validate.mjs': ('1a5d6aac15aec514195f4b29a2294256656eea56', '8fdc8bc820e682a10a57a470d0e826e55067995b'), 'scripts/audit-shared-review-browser.mjs': ('f9d94f5707eccbd0019cb71c1b4733e775c30de8', '8bce3970636746750454a35bd92d3fa5375c510e'), 'scripts/inventory-items.mjs': ('97162fa2975da882613a61318bda68a3f264eb29', '592c21d4558ca9222d13edccc528a6b95a82b940'), 'scripts/rdg-shared-review-browser-entry.tsx': ('b25a60c9edb9d612b9386bfc6101848f44e3d10b', '143b92509f27765729544f144c49a083873672bd'), 'src/components/games/TeacherGameReview.tsx': ('6bd4ac7380ee9e830fc3500a8951c65b6ca7bdf7', '57818fdeb1d8f98e88cb6c3f6f9b57323a02d954'), 'src/components/review/ReviewEntry.tsx': ('94845c79f4a92aaf22a1dbd79f9cc6cf5c2635d2', 'f6d54c8f54d0bd80bbbff72a6171ead991891564'), 'src/lib/teacher-game-scopes.ts': ('99dd107cdd0ee6b63e7c905703983fe0ba1da251', 'adda05f866d29f82a8cacc5bd871f2fd63aef222'), 'src/routes/sociales.tsx': ('7dbe0d11fe639533606f6b7647a3be0752555236', '435d2e0f969f15547d2c06cef62110749048eeb7')} if blobs else {'.github/workflows/pages-docente.yml': ('44f53ff88d3bcabc54646635a9b5e9cab2013d0debb98d9a493e69935571cb02', '0072358b2d5552a56c483ac9c6fc3411309a497cd1b1b905d04b6b8bff4ae0d3'), 'qa/certification/rdg/continuity-v244.json': ('d795dc5ee47e48110f2c31fcff7c962b51f58e46858ad3ac7da48d8a6ba7a0a2', '243a71366cadd754a7621426ef5b0efbbb04dc8e68d26e33adf6f92ea472dad2'), 'qa/certification/rdg/criterion-impact.mjs': ('a081b2d6c7b693557d97b0c5755410e028d083bd7fc76cce4d066ac7c0e151d1', '6066baf5053fdc99801de63011e0b5353ba08e88108fc04145fb40f656c704bc'), 'qa/certification/rdg/route-scope-compatibility.mjs': ('c036c243b541cf5cc461d1191a8c3db6ec36720398975240a061d37ec29c79de', '64288fe353ac8c8ba543800470434c7e8bb8522efdd0bf9c868b0dc73ec0131c'), 'qa/certification/rdg/test-validate.mjs': ('6766b9aa98eb2cf174873d68a1e5cfbc1e166eda7b354f4f778a61c60274d6af', '644107cadfdb2a9fdc31931903166cfc1f2443a40ed317689ce46056cb9c0b4e'), 'scripts/audit-shared-review-browser.mjs': ('b3789158636a9399ca7b654095b27106a4f6b9fc37a58a7c19b5cd41bb056602', '50620f4abb6019ca8a187a31538e42238e8e7f53948f6b39ea622d6b8726f3e1'), 'scripts/inventory-items.mjs': ('1677c2a06460c065c3c8883fa98818cce7e49c8b617479d47f75e2f8ad508907', '2b1f3398dd82730dce7f1665582fe2151c87f0cb3baea304208deeb11102396a'), 'scripts/rdg-shared-review-browser-entry.tsx': ('572e36463e49f2ef9c077c4ab423a30dfa7d98610c54b6838646edcfacd7a9d8', 'c4acdd89a093f9d385885164705703a16a0467e768e15fb8899ffc37b78ba760'), 'src/components/games/TeacherGameReview.tsx': ('9a5acdec08b69f169fabdda2811b5091cde8bce4aea6a7f7eed50e9ad947e311', 'c7bd7285a6996ba2f774440bace53ca692410bea010ce8e6d39120f2710ebcdc'), 'src/components/review/ReviewEntry.tsx': ('7c31aa85a19244cf71a8547c10c547f765a00849b37ba31231a8ba3aa2f6ba95', '409b6dcdc16238fa87fb9e4bee20aa6c963ca22b770c85bd791031c26dabc3d7'), 'src/lib/teacher-game-scopes.ts': ('9118574ee7bcf7ae84fdfb4283edae2bc3e7153dfd44377d33b795bbdf55ff1f', '3de872d3abfed9f358dba84d610d43177389526e5715834ccff6262a774649a6'), 'src/routes/sociales.tsx': ('f06b05eb427ba035563a8657536cf5e58e349be79afb66bc4048bcc53a5be12e', '2f28ea318d1d866cd62060c70c0d622ca6a54764442a295057b83a614a1d71e3')}
    # #633 changes only the Sociales provider pin and its review note in the M0 lock.
    changes["docs/m0-contract-lock.json"] = ("713cd725cb08e6d8d6abc851d3a8b384522c6a5c", "9aab0adcd02c4c93526346344cd542aef3531607") if blobs else ("32d5b90feb2478a159820a43fd08556fb84666b131c9de20358fb10cb2d458cf", "fb5db361c809772f488bfe93a41a3c9b933ace9f6a7bc61bc5c395dec28512c8")
    changes.update({'qa/certification/rdg/incremental-index.mjs': ('a4db5bc13cdfad3d683bd574bb694795c835dc98', '9484f538ef82eca5e1d06176454e1c613bac860f'), 'qa/certification/rdg/vocabulary-r242.mjs': ('0deb463c237762a114dcfa64ae123f9bd42cd157', '0490e6e870f1f14028410df617e7f211b7bc6e09')} if blobs else {'qa/certification/rdg/incremental-index.mjs': ('3bcac5d8522b556cc67ec22cac4b34ce1fec8099d524dbfe792a93385c9806fb', '78c2075a86ff110176ac22f93bd84156a5be7ca9d4d1c2f5ff9d930b9ea48a29'), 'qa/certification/rdg/vocabulary-r242.mjs': ('e0d43af44590c56923fcf61251d8c3e90d7bcad7f40ebf42dafab500c47b8ba3', '529808ba8921453e69a80f185673ff31445edb440d451942cde0d0e27ab45dea')})
    if observe_ih_m1(root) != "MATCHED":
        return pins
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    return cn_successor(root, result, blobs)


def observe_ge_m1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["ge_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != 'bfb0f0bf8bf634584ba930670262e9b0faa49075f42a77ae987fcc1754c68e39':
            return "REVIEW"
        pins = dict(ref["sources"])
        for key, (before, after) in {'qa/certification/rdg/incremental-index.mjs': ('5c1bdf4da1188483fabe00c478640d7da392aa47364b3267a904c127048f8631', '3bcac5d8522b556cc67ec22cac4b34ce1fec8099d524dbfe792a93385c9806fb'), 'qa/certification/rdg/vocabulary-r242.mjs': ('2a66b9f6d2235882b617937174c885ce77e09f4bd58fbdce8bcd5d01d8210a68', 'e0d43af44590c56923fcf61251d8c3e90d7bcad7f40ebf42dafab500c47b8ba3')}.items():
            if pins.get(key) == before:  # ih_successor checks the exact SHA-256 of the subsequent version below.
                pins[key] = after
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ih_successor(root, pins).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def ge_successor(root, pins, blobs=False):
    changes = {'qa/certification/rdg/route-scope-compatibility.mjs': ('b8e3a5b517bb6b02b3fbb4c450f847bcadd1a825', '07d567ed6be756217b531c4a8a972b02d54a4daf'), 'scripts/audit-shared-review-browser.mjs': ('de62a47badc1694610fded0423ef58c78e73ff7f', 'f9d94f5707eccbd0019cb71c1b4733e775c30de8'), 'scripts/inventory-items.mjs': ('583847e63091ed1c7dcf140ddf83829b8592477a', '97162fa2975da882613a61318bda68a3f264eb29'), 'scripts/rdg-shared-review-browser-entry.tsx': ('b470b08b5b1b94324af99038c8f4e338878d7941', 'b25a60c9edb9d612b9386bfc6101848f44e3d10b'), 'src/components/games/TeacherGameReview.tsx': ('b412858e20bdf409fd21ffe45a7f9fbc6fad898b', '6bd4ac7380ee9e830fc3500a8951c65b6ca7bdf7'), 'src/lib/teacher-game-scopes.ts': ('a32e88a507282ba5598d8aee377ed8aa57f1af92', '99dd107cdd0ee6b63e7c905703983fe0ba1da251'), 'src/routes/naturales.tsx': ('691d3f9d437134efb33448d919178fb0186bd1d7', '02ccb93d2b5ea12253224f8ec6d4342c4913cc0f')} if blobs else {'qa/certification/rdg/route-scope-compatibility.mjs': ('b785074b6b455a4cf46e90fd0a6cb53cad700958466f6a527e384e317d63d7b3', 'c036c243b541cf5cc461d1191a8c3db6ec36720398975240a061d37ec29c79de'), 'scripts/audit-shared-review-browser.mjs': ('f527896ac39553ef63149b1745c3972cfc692c26f540d123e28a5fca0b723673', 'b3789158636a9399ca7b654095b27106a4f6b9fc37a58a7c19b5cd41bb056602'), 'scripts/inventory-items.mjs': ('683aff81f00745dfcef3d3b7992245ff637e626ef93dc52fa3aa4dce5ed3453d', '1677c2a06460c065c3c8883fa98818cce7e49c8b617479d47f75e2f8ad508907'), 'scripts/rdg-shared-review-browser-entry.tsx': ('f02aa6488a2ae10433c2ca2d2058971f59526d9e316b23a5cabd897398cf7aa9', '572e36463e49f2ef9c077c4ab423a30dfa7d98610c54b6838646edcfacd7a9d8'), 'src/components/games/TeacherGameReview.tsx': ('5a3a2045d8c75881f3b0ebfa34571903e8f896c0cd3bc3212ac9726c1c0cd1e2', '9a5acdec08b69f169fabdda2811b5091cde8bce4aea6a7f7eed50e9ad947e311'), 'src/lib/teacher-game-scopes.ts': ('c2ca650853e0d1020b72668db75c5d60e718c1cf9cc3bb82b3416c55c4580c72', '9118574ee7bcf7ae84fdfb4283edae2bc3e7153dfd44377d33b795bbdf55ff1f'), 'src/routes/naturales.tsx': ('7c73135c5debc7b473f4531ccbd1d03dcbf542e1dacb868e4097fb106477e559', '651a83eba2c833caa81d1ad62fd8089f55f1ce119eb7b6a5892a872bc14c11a3')}
    changes.update({'qa/certification/rdg/cell-ce01-dependency-evidence.mjs': ('26da6dd7cac1f99d0bf2f6f01c889856f779b36e', 'b7a873c757ca3c3d2eed119743c5a3a5b0c5f5d5'), 'qa/certification/rdg/incremental-index.mjs': ('a8cfadf7b6def20abffd8722dba098b4e1181a01', '503cdfdafb1161381304d9771a773d7bcc8284d7'), 'qa/certification/rdg/test-incremental-index.mjs': ('e8213664f0481b7979496a026d3178f5a1b348ee', '14b777921665f1a95227557c9b3abc58b9655756')} if blobs else {'qa/certification/rdg/cell-ce01-dependency-evidence.mjs': ('de67a2257242f228ea18c114be93e8217f53f282b45e9d409432ea983a6bdcd9', '2038cedf0fd8686c1b30a773faf608cd9984f56525fc3460fa08528641ed365e'), 'qa/certification/rdg/incremental-index.mjs': ('2f3e5a516be4b81e6a89f5a3468568e76fd61992c39d8e5b782605f3738d2e61', '5c1bdf4da1188483fabe00c478640d7da392aa47364b3267a904c127048f8631'), 'qa/certification/rdg/test-incremental-index.mjs': ('8b3632594307f9dc437423b1e74080e3ccc9d1ec7f95e686a3ca7112129119a5', '81d7d803a70dfc50f2a459c0c3e627f727555d44e57d7694947b942e1bff0787')})
    if observe_ge_m1(root) != "MATCHED":
        return pins
    result = dict(pins)
    for name, (old, new) in changes.items():
        if result.get(name) == old:
            result[name] = new
    successor = {'qa/certification/rdg/incremental-index.mjs': ('503cdfdafb1161381304d9771a773d7bcc8284d7', 'a4db5bc13cdfad3d683bd574bb694795c835dc98'), 'qa/certification/rdg/vocabulary-r242.mjs': ('ff2869ba04415bd9ca82fce9cdbde6dca5a068df', '0deb463c237762a114dcfa64ae123f9bd42cd157')} if blobs else {'qa/certification/rdg/incremental-index.mjs': ('5c1bdf4da1188483fabe00c478640d7da392aa47364b3267a904c127048f8631', '3bcac5d8522b556cc67ec22cac4b34ce1fec8099d524dbfe792a93385c9806fb'), 'qa/certification/rdg/vocabulary-r242.mjs': ('2a66b9f6d2235882b617937174c885ce77e09f4bd58fbdce8bcd5d01d8210a68', 'e0d43af44590c56923fcf61251d8c3e90d7bcad7f40ebf42dafab500c47b8ba3')}
    for name, (old, new) in successor.items():
        if result.get(name) == old:
            result[name] = new
    return ih_successor(root, result, blobs)


def observe_lc_m1(root):
    """Local evidence only. No inference of product acceptance."""
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["lc_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "83d4f544bb25bc75bf5b620b3f9b9ee950ef41d321437ad6851f299445b6596b":
            return "REVIEW"
        pins = dict(ref["sources"])
        if pins.get("qa/certification/rdg/incremental-index.mjs") == "34e1cdfcb34c11fd0905788f1793df9164c7257afd612579dd1e5d9761f2430c":
            pins["qa/certification/rdg/incremental-index.mjs"] = "2f3e5a516be4b81e6a89f5a3468568e76fd61992c39d8e5b782605f3738d2e61"
        if any(hashlib.sha256(stem09_bytes(root, k)).hexdigest() != v for k, v in ge_successor(root, pins).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, KeyError, TypeError, ValueError, subprocess.CalledProcessError):
        return "REVIEW"


def lc_compatible(root, pins, blobs=False):
    # Exact LC-only delta. Historical receipts and pins remain unchanged.
    changes = {'src/lib/reading.ts': ('cf426239d0ab794271645ca20edaefbbb7a07fcb', 'fb0c8fbd6afd60aeec84ea2d7d207042e8605188'), 'scripts/audit-shared-review-browser.mjs': ('dfc090c259158d9f2573fee3ba7040b8270dbeeb', 'de62a47badc1694610fded0423ef58c78e73ff7f')} if blobs else {'src/lib/reading.ts': ('627e7312419cb38b1a46e78db14220a30a56ca15f95f192164c31b80ab122dd8', 'b3c6e295fef0f9d77058faaddb1e04298d7eff3c29aba865f033065b6a3f8486'), 'scripts/audit-shared-review-browser.mjs': ('bb3bf9c2680936ccefb7cde2b80366d487405b8d62c3eb57f6702feeadccc1b8', 'f527896ac39553ef63149b1745c3972cfc692c26f540d123e28a5fca0b723673')}
    changes["src/components/games/TeacherGameReview.tsx"] = ('df7c4c1daafe03e1b7115248ea84817183b9d031', 'b412858e20bdf409fd21ffe45a7f9fbc6fad898b') if blobs else ('b4779ad4a96e1a9d2d1121ac6dd62bfe192fffa1fba333632cefd359aa24ae51', '5a3a2045d8c75881f3b0ebfa34571903e8f896c0cd3bc3212ac9726c1c0cd1e2')
    if observe_lc_m1(root) != "MATCHED":
        return pins
    current = dict(pins)
    for name, (old, new) in changes.items():
        if pins.get(name) == old:
            current[name] = new
    return ge_successor(root, current, blobs)


def observe_inference_m1(root):
    """Observe work in progress without inferring product acceptance."""
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json"))["inference_m1"]
        if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "e7f6b255192f61dd758a65931e0edf363d7a9fcad00be93a205d630b80d900bf":
            return "REVIEW"
        sources = dict(ref["sources"])
        if observe_in_e1(root) == "MATCHED":
            sources["qa/certification/rdg/incremental-index.mjs"] = "34e1cdfcb34c11fd0905788f1793df9164c7257afd612579dd1e5d9761f2430c"
        if any(hashlib.sha256(stem09_bytes(root, path)).hexdigest() != value for path, value in lc_compatible(root, sources).items()):
            return "REVIEW"
        return "MATCHED"
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        return "REVIEW"


def observe_cn_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json")).get("cn_c09_e1")
    except (OSError, ValueError, AttributeError, subprocess.CalledProcessError):
        return "REVIEW"
    if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "86ca4a2d0fe473261e8e7c4a925af9eab43a36ef764348804ca58b750ef3e089":
        return "REVIEW"
    return observe_reading_e1(root, "Conectores", "cn_c09_e1", 18)


def observe_ih_e1(root):
    try:
        ref = json.loads(stem09_bytes(root, "qa/certification/stem-adm-matrix-2026-12-16.json")).get("ih_c09_e1")
    except (OSError, ValueError, AttributeError, subprocess.CalledProcessError):
        return "REVIEW"
    if hashlib.sha256(json.dumps(ref, sort_keys=True).encode()).hexdigest() != "654f9b1f4447e2d5662e3068797db16f5bcab956ca86b6fa9db8ee53ee996c41":
        return "REVIEW"
    return observe_reading_e1(root, "Independencia", "ih_c09_e1", 12)


def observe_co_e1(root):
    return observe_reading_e1(root, "Corrección", "co_c09_e1", 27)


def observe_ge_e1(root):
    return observe_reading_e1(root, "Genética", "ge_c09_e1", 18)


def observe_lc_e1(root):
    return observe_reading_e1(root, "Lectura crítica", "lc_c09_e1", 27)


def observe_in_e1(root):
    return observe_reading_e1(root, "Inferencias", "in_c09_e1", 27)


def observe_vc_e1(root):
    return observe_reading_e1(root, "Vocabulario en contexto", "vc_c09_e1", 18)


def observe_reading_e1(root, subtopic, key, quota):
    """Trace the current RDG cursor, including sparse checkouts. No dispatch."""
    import hashlib
    def read(name):
        return stem09_bytes(root, name)
    try:
        cursor = json.loads(read("qa/certification/batch-state.json"))["rdg_continuity"]["current_checkpoint"]
        if cursor != "qa/certification/rdg/continuity-v244.json":
            return "NO_VERIFICADO"
        current = json.loads(read(cursor))
        front = next(f for f in current["fronts"] if f["scope"]["subtopic"] == subtopic)
        if front.get("c09") != "PASS":
            return "NO_VERIFICADO"
        r = front["c09_integral_receipt"]
        ref = json.loads(read("qa/certification/stem-adm-matrix-2026-12-16.json"))[key]
        pins = dict(ref["source_blobs"])
        index = "qa/certification/rdg/incremental-index.mjs"
        if key == "vc_c09_e1" and pins.get(index) == "607d37de960d435a64d5cd5c0fec87ef98225b14" and observe_in_e1(root) == "MATCHED":
            pins[index] = "6a714b31d22d865780d279943759b4e32c2af80c"
        if pins.get("qa/certification/rdg/incremental-index.mjs") == "6a714b31d22d865780d279943759b4e32c2af80c":
            pins["qa/certification/rdg/incremental-index.mjs"] = "a8cfadf7b6def20abffd8722dba098b4e1181a01"
        if pins.get("qa/certification/rdg/vocabulary-r242.mjs") == "3537a28271c8b2aec0e5d6115925da783d0ac408" and stem09_blob(root, "qa/certification/rdg/vocabulary-r242.mjs") in ("052436ac0608d37536592d56fc1ef07c2759f9ac", "b2b82f246b2ecb1f303a38327cea20c4375d2978", "ff2869ba04415bd9ca82fce9cdbde6dca5a068df", "0deb463c237762a114dcfa64ae123f9bd42cd157",  "0490e6e870f1f14028410df617e7f211b7bc6e09", "e86488d242219f982da38c7cb39104cc991029a7", "185adda0a628c6ebf7a253c3847187073a53a009", "b96fc2e37d5ad82f76ef922f382e010e38c65f3c", "e82dd7bfc5786886830696f1b303438a1bd4c6ee", "02f355020779b4878bae0aaabc8bf7433638a294", "6f7824560708cc219ddaaed4919071d5a9038d1a", "97d0aea76c7671eaf0c3535892c4257cec9eef4c", "e4f4e803b28c5d580c48a4f9280fc0c06263c18c", "ffb92c2989b549d3cbf4aa42f6106ed76f53701c", "fb900a72c3d9eb23243821e3abbbb6f9e584bcd4", "31fcc5326eb2536645e7510b993f065307e952d7", "301e30fa21de3d6ade229e99bce447c171922fe8", "e12abf3a8db8025ceb77175804326cc990340f92", "f320ab37d8bf82135d5df33bf4531abcd342ecf9", "ba97e93b2a26d4508cf12abfea3afdfd92d53b73", "7cc2b85bb22d9710d78568b3c7325e43bf06ad45", "bfda983ba0c86572a00e0b1e6fa6143298dab85c", "6d63662575dd2ce5ffab28338f651b3792a13a92", "5848f642219de48564d9f2d8035e4d7681d33075", "5fe532f712fc6b976c062190bba283a9ecedb32d"):
            pins["qa/certification/rdg/vocabulary-r242.mjs"] = "ff2869ba04415bd9ca82fce9cdbde6dca5a068df"
        if pins.get("qa/certification/rdg/main-idea-r244.mjs") == "c85c2be3918858eda1c7e876c3b3c4bc3f77d24a" and stem09_blob(root, "qa/certification/rdg/main-idea-r244.mjs") == "b09181a9b66163f241553e8de40625926d90b195":
            pins["qa/certification/rdg/main-idea-r244.mjs"] = "b09181a9b66163f241553e8de40625926d90b195"
        pair = r["paa"]
        if (front["rdg_status"] != "RDG_READY" or front["registered_pass"] != 450 or
                r["decision"] != "PASS" or r["full_exam_enabled"] is not False or
                [r["games"], r["study"], r["simulacro"]] != [450, 150, quota] or
                pair["pages"]["marker"] != pair["checkout"] or pair["ci"]["checkout"] != pair["checkout"] or
                pair["pages"]["conclusion"] != "success" or pair["ci"]["conclusion"] != "success" or
                pair["sha256"] != ref["sha256"] or
                hashlib.sha256(json.dumps(r, sort_keys=True).encode()).hexdigest() != ref["pair_sha256"] or
                any(stem09_blob(root, k) != v for k, v in lc_compatible(root, pins, blobs=True).items())):
            return "REVIEW"
        return "MATCHED"
    except (FileNotFoundError, subprocess.CalledProcessError):
        return "NO_VERIFICADO"
    except (OSError, ValueError, TypeError, KeyError, StopIteration, AttributeError):
        return "REVIEW"


def observe_play_stem15(root):
    """Observe the native producer and caller. A rate field is not a measured window."""
    root = Path(root)
    inputs = (root / "qa/certification/rdg/incremental-index.mjs", root / "qa/certification/rdg/incremental-index.mjs",
              root / "qa/certification/rdg/test-incremental-index.mjs", root / ".github/workflows/ci.yml")
    if not all(p.is_file() for p in inputs):
        return assess_stem15_observation({"checkout_incomplete": True})
    producer, caller, tests, workflow = (p.read_text(encoding="utf-8") for p in inputs)
    linked = "productivityReview(" in caller and ".productivity_observations)" in caller
    linked = linked and "stem15=paceSelection(" in caller and stem15_bound(root)
    obs = assess_stem15_observation({
        "pace_measurement": linked and all(k in producer for k in
            ("net_pass_per_active_hour", "prior_positive_median", "MEASURE_AND_CONTINUE")),
        "sac_signals": linked and "cellGamesPace(" in caller and
            "intervention_required:status==='INTERVENTION_REQUIRED'" in producer,
        "productivity_view": linked and all(k in producer for k in
            ("net_semantic_pass", "eligible_to_admitted", "integrated:", "published:", "eligible_to_published")),
        "native_tests": all(k in tests for k in
            ("productivityReview(", "INTERVENTION_REQUIRED", "Invalid productivity")),
        "ci_invocation": "incremental-index.mjs" in workflow,
        "no_pass_guard": all(k in producer for k in
            ("PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS", "candidates_included_in_pass:false",
             "ci_green_included_in_pass:false", "new_pass:0")),
    })
    m3 = root / "scripts/audit-m3-performance.mjs"
    perf = m3.read_text(encoding="utf-8") if m3.is_file() else ""
    if not ("perf_hooks" in perf and "performance.now" in perf):
        obs["findings"].append({"id": "M3_TIMER_REVIEW", "detail": "revisar temporizador M3 por separado"})
    # The static inputs establish capability only. Neither a browser timer
    # nor the presence of a producer authenticates a comparable SAC window.
    obs["findings"].append({"id": "SAC_WINDOW_REVIEW",
                            "detail": "contrastar ventanas, cohorte, criterio y SHA con el recibo nativo y pace.py"})
    return obs


def format_stem15_observation(obs):
    lines=["### Observación local STEM-15",
           f"Implementación observada: **{obs['implementation_observed']}**. Vigencia: **{obs['evidence_validity']}**. Aceptación: **{obs['product_acceptance']}**.",
           "La medición de rendimiento y SAC no concede PASS, REUSE ni aceptación de producto."]
    lines += [f"- {x['id']}: {x['detail']}" for x in obs["findings"]]
    lines += ["Límite: no mide tiempos reales ni verifica SAC efectivo; E1/E2 se cotejan por separado."]
    return lines


# STEM-01 checks the consumer surface only. A matching tree cannot grant reuse.
STEM01_REPO = "c2melendez/desafio-gramatical"
STEM01_RECEIPT = {
    "repository": STEM01_REPO, "head_sha": "546599fb420836776cf96cc7422ead9968c682e0",
    "run_id": 52059578474, "job_id": 160969417511, "artifact_id": 17955824052,
    "artifact_name": "phuma-rdg-incremental-work-queue",
    "declared_sha256": "e5b37fbf3ed804536e7d0ea8a68379629895b10b048495ec596717387026caba",
}
STEM01_PATHS = (
    "PROMPT_EJECUTOR_REPOSITORIO.md",
    ".github/workflows/stem-audit.yml",
    "qa/certification/batch-state.json",
    "qa/certification/rdg/continuity-v242.json",
    "qa/certification/rdg/incremental-index.mjs",
    "qa/certification/rdg/route-scope-compatibility.mjs",
    "qa/certification/rdg/criterion-impact.mjs",
    "qa/certification/rdg/adjudication.mjs",
    ".github/workflows/ci.yml",
    "qa/certification/rdg/production-batches.mjs",
    "qa/certification/rdg/test-incremental-index.mjs",
    "src/test/rdg-cell-ce01-classification.test.ts",
)


def stem01_delta(repository, receipts, sources, tree):
    """Compare one pinned producer with the current Git tree, including sparse checkouts."""
    pin = STEM01_RECEIPT
    matches = [r for r in receipts if r["stem_id"] == "01" and r["artifact_id"] == pin["artifact_id"]]
    if (repository != STEM01_REPO or len(matches) != 1
            or any(matches[0].get(k) != v for k, v in pin.items())
            or matches[0].get("status") != "VERIFIED_METADATA"
            or matches[0].get("event") != "push" or matches[0].get("head_branch") != "main"):
        return ["autoridad o productor E1 incompatible"]
    rows = [s for s in sources if s["stem_id"] == "01" and s.get("e1_artifact") == pin["artifact_id"]]
    by_path = {s["path"]: s for s in rows}
    if len(rows) != len(by_path) or set(by_path) != set(STEM01_PATHS):
        return ["inventario E2 incompleto, duplicado o ajeno"]
    return [p for p, s in by_path.items() if s.get("status") != "VERIFIED_SOURCE"
            or s.get("checkout") != pin["head_sha"] or not tree.get(p)
            or s.get("actual_blob_sha") != tree[p]]


def stem01_report(receipts, sources):
    try:
        raw = subprocess.check_output(
            ["git", "ls-tree", "-r", "-z", "HEAD", "--", *STEM01_PATHS], text=True)
        tree = {}
        for row in raw.split("\0"):
            if row:
                meta, path = row.split("\t", 1)
                mode, kind, oid = meta.split()
                if kind == "blob" and mode in ("100644", "100755"):
                    tree[path] = oid
        delta = stem01_delta(REPO, receipts, sources, tree)
    except (OSError, subprocess.CalledProcessError, ValueError) as exc:
        delta = [type(exc).__name__]
    result = ("REVIEW · " + ", ".join(delta) if delta else
              f"{len(STEM01_PATHS)} rutas coincidentes con E1 {STEM01_RECEIPT['artifact_id']}")
    return f"STEM-01 · {result}. Alcance local, sin equivalencia transitiva, PASS ni REUSE."


def audit_stem_receipts():
    """Read existing STEM fichas and verify their linked run/job/artifact metadata."""
    records = []
    source_records = []
    malformed = {}
    for stem_id in STEM_RECEIPT_IDS:
        path = f"qa/stem/STEM-{stem_id}.md"
        payload = gh(f"repos/{REPO}/contents/{path}")
        if payload.get("encoding") != "base64" or not payload.get("content"):
            raise ValueError(f"No se pudo leer la ficha nativa {path}")
        import base64
        markdown = base64.b64decode(payload["content"]).decode("utf-8")
        for line in markdown.splitlines():
            record = parse_stem_receipt_line(line, stem_id)
            if record:
                records.append(record)
            elif stem_id in LOCAL_E1_IDS and RECEIPT_RUN_RE.search(line) and "/artifacts/" in line:
                malformed[stem_id] = malformed.get(stem_id, 0) + 1
            source = parse_stem_source_line(line, stem_id)
            if source:
                source_records.append(source)

    if not records:
        return ["### Recibos STEM-" + "/".join(STEM_RECEIPT_IDS), "REVIEW: no se encontraron recibos enlazados en las fichas."]

    cache = {}
    results = []
    for record in records:
        key = (record["repository"], record["run_id"])
        if key not in cache:
            repo, run_id = key
            run = gh(f"repos/{repo}/actions/runs/{run_id}")
            jobs = collection(
                f"repos/{repo}/actions/runs/{run_id}/attempts/{run.get('run_attempt', 1)}/jobs",
                "jobs", count_key="total_count",
            )
            artifacts = collection(
                f"repos/{repo}/actions/runs/{run_id}/artifacts",
                "artifacts", count_key="total_count",
            )
            cache[key] = (run, jobs, artifacts)
        run, jobs, artifacts = cache[key]
        results.append(assess_stem_receipt(record, run, jobs, artifacts))

    verified = sum(r["status"] == "VERIFIED_METADATA" for r in results)
    source_results = []
    for source in source_records:
        checkout = source_checkout(source, results)
        if not checkout:
            source_results.append(assess_stem_source(
                source, error="missing or ambiguous E1 checkout for this mechanism"))
            continue
        source = dict(source, checkout=checkout)
        try:
            payload = gh(f"repos/{REPO}/contents/{source['path']}?ref={checkout}")
            source_results.append(assess_stem_source(source, payload))
        except Exception as exc:
            source_results.append(assess_stem_source(source, error=str(exc)))

    source_verified = sum(r["status"] == "VERIFIED_SOURCE" for r in source_results)
    lines = [
        "### Recibos STEM-" + "/".join(STEM_RECEIPT_IDS),
        f"Metadatos verificados: **{verified}/{len(results)}**. Esta comprobación no concede PASS, REUSE ni integración.",
        "",
        "| Mecanismo | Recibo | Run / job | Artefacto | SHA checkout | Estado |",
        "|---|---|---:|---:|---|---|",
    ]
    for sid, count in sorted(malformed.items()):
        lines.insert(1, f"REVIEW STEM-{sid} · vínculos incompatibles de trabajo y artefacto ({count})")
    for result in results:
        sha = (result.get("head_sha") or "UNKNOWN")[:12]
        status = result["status"]
        if result["errors"]:
            status += ": " + "; ".join(result["errors"])
        if result.get("event") == "pull_request":
            status += " (PR; no implica merge)"
        if result.get("declared_sha256") and not result.get("api_digest_available"):
            status += " (SHA declarado; digest API no expuesto)"
        lines.append(
            f"| STEM-{result['stem_id']} | {result['label']} | "
            f"[{result['run_id']}]({result['run_url']}) / {result['job_id']} | "
            f"{result['artifact_name'] or result['artifact_id']} | {chr(96)}{sha}{chr(96)} | {status} |"
        )
    lines += [
        "",
        f"**Huellas E2 verificadas contra checkout E1:** {source_verified}/{len(source_results)}.",
        "| Mecanismo | Archivo | Blob declarado | Blob en checkout E1 | Estado |",
        "|---|---|---|---|---|",
    ]
    for result in source_results:
        status = result["status"]
        if result["errors"]:
            status += ": " + "; ".join(result["errors"])
        if result.get("checkout"):
            status += " @" + result["checkout"][:12]
        lines.append(
            f"| STEM-{result['stem_id']} | `{result['path']}` | "
            f"`{result['declared_blob_sha'][:12]}` | "
            f"`{(result.get('actual_blob_sha') or 'UNKNOWN')[:12]}` | {status} |"
        )
    lines += ["", stem01_report(results, source_results)]
    scope_notes = stem_audit_scope_notes(r["stem_id"] for r in records)
    if scope_notes:
        lines += ["", "### Alcance y límites del auditor", *[f"- {note}" for note in scope_notes]]
    return lines



def main():
    start, end = window()
    s, e = iso(start), iso(end)

    # Commits llevados a GitHub en la ventana. Solo cuentan como nuevos los fechados
    # dentro de la ventana; los anteriores se listan aparte (empuje de trabajo viejo).
    commits, stale = {}, {}
    for p in pushes(start, end):
        branch = p["ref"][len("refs/heads/"):]
        if p["before"] == ZERO:
            got = [gh(f"repos/{REPO}/commits/{p['after']}")]
        else:
            got = collection(f"repos/{REPO}/compare/{p['before']}...{p['after']}",
                             "commits", count_key="total_commits", identity="sha")
        for c in got:
            d = c["commit"]["committer"]["date"]
            bucket = commits if inside(d, start, end) else stale
            entry = bucket.setdefault(c["sha"], {"date": d, "branches": [],
                                                 "msg": c["commit"]["message"].splitlines()[0][:80]})
            if branch not in entry["branches"]:
                entry["branches"].append(branch)
        if p["activity_type"] == "force_push":
            stale.setdefault(p["after"], {"date": activity_timestamp(p), "branches": [branch],
                                          "msg": "FORCE-PUSH detectado"})

    runs_raw = collection(f"repos/{REPO}/actions/runs?created={s}..{e}",
                          "workflow_runs", count_key="total_count")
    # A GitHub search cannot return more than 1,000 runs for one filter.
    if len(runs_raw) >= 1000:
        raise ValueError("Límite de búsqueda de Actions: acortar la ventana")
    runs = [r for r in runs_raw if inside(r["created_at"], start, end)
            and r.get("path", "").split("@")[0] != SELF_WORKFLOW and r["event"] != "schedule"]
    merges = [p for p in collection(f"repos/{REPO}/pulls?state=closed&sort=updated&direction=desc",
                                    older_than=lambda row: parse(row["updated_at"]) < start)
              if p.get("merged_at") and inside(p["merged_at"], start, end)]
    merge_shas = {p["merge_commit_sha"] for p in merges}
    new_shas = commits.keys() | merge_shas
    for r in runs:
        r["_new_sha"] = r["head_sha"] in new_shas
        r["name"] = (r.get("name") or "").splitlines()[0][:70]

    comments = comments_in_window(start, end)
    receipt_lines = audit_stem_receipts()
    stem02_lines = format_stem02_observation(observe_play_stem02(Path(".")))
    observation03 = observe_play_stem03(Path("."))
    stem03_lines = format_stem03_observation(observation03)
    if not observation03["findings"]:
        try:
            stem03_lines.append(stem03_overlap(runs_raw, os.getenv("GITHUB_SHA")))
        except (ValueError, OSError, subprocess.SubprocessError) as error:
            stem03_lines.append("REVIEW · " + type(error).__name__)
    stem04_lines = format_stem04_observation(observe_play_stem04(Path(".")))
    stem05_lines = format_stem05_observation(observe_play_stem05(Path(".")))
    stem06_lines = format_stem06_observation(observe_play_stem06(Path(".")))
    stem07_lines = format_stem07_observation(observe_play_stem07(Path(".")))
    stem08_lines = format_stem08_observation(observe_play_stem08(Path(".")))
    stem09_lines = format_stem09_observation(observe_play_stem09(Path(".")))
    stem10_lines = format_stem10_observation(observe_play_stem10(Path(".")))
    stem11_lines = format_stem11_observation(observe_play_stem11(Path(".")))
    stem12_lines = format_stem12_observation(observe_play_stem12(Path(".")))
    stem12_lines.extend(stem12_summary(Path(".")))
    stem13_lines = format_stem13_observation(observe_play_stem13(Path(".")))
    stem13_lines.append(stem13_summary(Path(".")))
    stem14_lines = format_stem14_observation(observe_play_stem14(Path(".")))
    stem15_lines = format_stem15_observation(observe_play_stem15(Path(".")))
    stem15_lines.append("H15-03 · Probabilidad m1 · " + observe_pb_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Dispersión de datos e1 · " + observe_dd_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · MCD y MCM · corte previo a C09 · recibo " + observe_mc_review(Path(".")))
    stem15_lines.append("H15-03 · MCD y MCM m1 · " + observe_mc_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Potencias m1 · " + observe_pt_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Potencias e1 · " + observe_pt_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Tablas y gráficas e1 · " + observe_tg_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Tablas y gráficas m1 · " + observe_tg_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Dispersión de datos m1 · " + observe_dd_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · MCD y MCM e1 · " + observe_mc_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Generalización e integración m1 · " + observe_gi_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Generalización e integración e1 · " + observe_gi_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Elisión y adición E1 · " + observe_ea_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Elisión y adición m1 · " + observe_ea_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Organización textual e1 · " + observe_ot_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Organización textual m1 · " + observe_ot_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Análisis de textos m1 · " + observe_ax_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Categorías gramaticales m1 · " + observe_cg_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Categorías gramaticales e1 · " + observe_cg_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Sinónimos y antónimos m1 · " + observe_sy_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Sinónimos y antónimos e1 · " + observe_sy_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Cohesión y coherencia m1 · " + observe_ch_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Cohesión y coherencia e1 · " + observe_ch_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Hiperonimia M1 · " + observe_hy_m1(Path(".")))
    stem15_lines.append("H15-03 · Adecuación y referente M1 · " + observe_ar_m1(Path(".")))
    stem15_lines.append("H15-03 · Adecuación y referente E1 · " + observe_ar_e1(Path(".")))
    stem15_lines.append("H15-03 · Hiperonimia E1 · " + observe_hy_e1(Path(".")))
    stem15_lines.append("H15-03 · Homonimia y polisemia E1 · " + observe_hp_e1(Path(".")))
    stem15_lines.append("H15-03 · Homonimia y polisemia m1 · " + observe_hp_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Morfosintaxis m1 · " + observe_mf_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Morfosintaxis m1r · " + observe_mf_m1r(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Morfosintaxis e1 · " + observe_mf_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Análisis de textos e1 · " + observe_ax_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Lectura comparada e1 · " + observe_cm_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Lectura comparada m1 · " + observe_cm_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Lenguaje figurado e1 · " + observe_lf_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Lenguaje figurado m1 · " + observe_lf_m1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Probabilidad e1 · " + observe_pb_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Promedios E1 · " + observe_av_e1(Path(".")) + " · trazabilidad.")
    stem15_lines.append("H15-03 · Promedios M1 · " + observe_av_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Biomoléculas E1 · " + observe_bm_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · Biomoléculas M1 · " + observe_bm_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Corrección E1 · " + observe_co_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · Corrección M1 · " + observe_co_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Conectores E1 · " + observe_cn_e1(Path(".")) + " · trazabilidad sin despacho.")
    stem15_lines.append("H15-03 · Conectores M1 · " + observe_cn_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Independencia E1 · " + observe_ih_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · Independencia M1 · " + observe_ih_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Genética E1 · " + observe_ge_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · Genética M1 · " + observe_ge_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Lectura crítica M1 · " + observe_lc_m1(Path(".")) + " · sin dictamen.")
    stem15_lines.append("H15-03 · Lectura crítica E1 · " + observe_lc_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · Inferencias M1 · " + observe_inference_m1(Path(".")) + " · sin PASS.")
    stem15_lines.append("H15-03 · Inferencias E1 · " + observe_in_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · VC E1 · " + observe_vc_e1(Path(".")) + " · solo trazabilidad.")
    stem15_lines.append("H15-03 · ESPANOL-01 · trazabilidad E1 " + observe_ip_e1(Path(".")) + " · sin dictamen del auditor.")

    runs_new = [r for r in runs if r["_new_sha"]]
    runs_old = [r for r in runs if not r["_new_sha"]]

    try:
        verdict = window_verdict(new_shas, runs, comments, end)
    except ValueError:
        # Preserve independent receipt diagnostics. Never publish a verdict on broken identity.
        print("REVIEW · trazabilidad local sin veredicto de ventana", *stem15_lines, sep="\n")
        raise

    tg = lambda d: d.astimezone(TGU).strftime("%Y-%m-%d %H:%M")
    L = [f"### {verdict}",
         f"Ventana **[{s}, {e})** UTC ({tg(start)} → {tg(end)} Tegucigalpa) · `{REPO}`",
         "",
         "| Commits nuevos | Runs sobre SHA nuevo | Runs sobre SHA previo | Integraciones | Comentarios |",
         "|---|---|---|---|---|",
         f"| {len(commits)} | {len(runs_new)} | {len(runs_old)} | {len(merges)} | {len(comments)} |",
         ""]
    if commits:
        L.append("**Commits**")
        for sha, c in sorted(commits.items(), key=lambda kv: kv[1]["date"]):
            L.append(f"- `{sha[:7]}` {c['date']} · {', '.join(c['branches'][:3])} · {c['msg']}")
    if stale:
        L.append("**Empujados en la ventana pero fechados antes (no cuentan)**")
        for sha, c in sorted(stale.items(), key=lambda kv: kv[1]["date"]):
            L.append(f"- `{sha[:7]}` {c['date']} · {', '.join(c['branches'][:3])} · {c['msg']}")
    if runs:
        L.append("**Runs**")
        for r in runs:
            tag = "SHA nuevo" if r["_new_sha"] else "SHA previo"
        L.append(f"- [{r['name']} #{r['id']}]({r['html_url']}) · {r['event']} · `{r['head_sha'][:7]}` ({tag}) · "
                 f"último intento {r['run_attempt']} · {r['status']}/{r['conclusion'] or '—'}")
    if any(r["run_attempt"] > 1 for r in runs_new):
        L.append("El veredicto usa el primer intento de los runs sobre SHA nuevos.")
    if merges:
        L.append("**Integraciones**")
        for p in merges:
            L.append(f"- [#{p['number']}]({p['html_url']}) {p['merged_at']} · {p['title'][:70]}")
    if comments:
        L.append("**Comentarios (trazabilidad)**")
        for c in comments:
            L.append(f"- {c['created_at']} · {c['user']['login']} · {c['html_url']}")
    L += ["", "_Generado por `.github/workflows/stem-audit.yml`. Solo cuenta lo que GitHub registra en la ventana; "
          "pruebas locales del agente y recibos anteriores no aparecen aquí por diseño._"]
    body = "\n".join(L + [""] + receipt_lines + [""] + stem02_lines + [""] + stem03_lines + [""] + stem04_lines + [""] + stem05_lines + [""] + stem06_lines + [""] + stem07_lines + [""] + stem08_lines + [""] + stem09_lines + [""] + stem10_lines + [""] + stem11_lines + [""] + stem12_lines + [""] + stem13_lines + [""] + stem14_lines + [""] + stem15_lines)

    print(body)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
            f.write(body + "\n")

    if os.environ.get("AUDIT_POST") == "1" and verdict != IDLE:
        issues = collection(f"repos/{REPO}/issues?state=open&labels=auditoria-stem")
        num = next((i["number"] for i in issues if i["title"] == ISSUE_TITLE), None)
        if num is None:
            subprocess.run(["gh", "label", "create", "auditoria-stem", "--color", "5319e7",
                            "--description", "Auditoría STEM horaria", "-R", REPO], capture_output=True)
            num = gh(f"repos/{REPO}/issues", "-X", "POST", "-f", f"title={ISSUE_TITLE}",
                     "-f", "labels[]=auditoria-stem",
                     "-f", "body=Registro horario de lo que GitHub acredita en cada ventana STEM. "
                           "Lo escribe un workflow; no lo edita el agente.")["number"]
        gh(f"repos/{REPO}/issues/{num}/comments", "-X", "POST", "-f", f"body={body}")


if __name__ == "__main__":
    try:
        if len(sys.argv) == 3 and sys.argv[1] == "--stem13-dir":
            print(json.dumps(stem13_recover(stem13_review(Path(".")), sys.argv[2])))
            sys.exit(0)
        if len(sys.argv) == 3 and sys.argv[1] == "--stem12-dir":
            report = stem12_archives(stem12_source_review(Path(".")), sys.argv[2])
            print(json.dumps(report))
            sys.exit(0 if report["complete"] else 1)
        main()
    except Exception as exc:  # una auditoría que falla debe verse en rojo
        print(f"ERROR de auditoría: {exc}", file=sys.stderr)
        sys.exit(1)
