import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { createHash } from "node:crypto";

const PENDING = new Set(["queued", "in_progress", "waiting", "pending", "requested"]);
const REQUIRED_JOBS = ["preflight", "verificar", "M4 - navegadores reales y privacidad de solicitudes"];

function fail(message) {
  throw new Error(message);
}

function positiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export function parseRun(output) {
  const text = String(output ?? "").trim();
  if (!text || text === "null") return null;
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    fail("CI devolvió una ejecución con formato inválido");
  }
  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    !Array.isArray(payload.workflow_runs) ||
    !Number.isSafeInteger(payload.total_count) ||
    payload.total_count < 0
  ) {
    fail("CI devolvió una ejecución con formato inválido");
  }
  if (payload.workflow_runs.length === 0) {
    if (payload.total_count !== 0) fail("CI devolvió un inventario de ejecuciones incompleto");
    return null;
  }
  const run = payload.workflow_runs[0];
  if (!run || typeof run !== "object" || Array.isArray(run)) {
    fail("CI devolvió una ejecución inválida");
  }
  return run;
}

export function verifyRunIdentity(run, { repository, workflow, sha }) {
  if (!positiveInteger(run.id) || !positiveInteger(run.run_attempt)) {
    fail("CI devolvió una ejecución sin identidad verificable");
  }
  if (run.head_sha !== sha) {
    fail(`CI devolvió SHA distinto: ${run.head_sha ?? "UNKNOWN"} ${run.status ?? "UNKNOWN"} ${run.conclusion ?? "UNKNOWN"}`);
  }
  if (
    run.head_repository?.full_name !== repository ||
    run.event !== "push" ||
    run.head_branch !== "main" ||
    run.path !== `.github/workflows/${workflow}`
  ) {
    fail(
      `CI devolvió identidad de productor distinta: ${run.event ?? "UNKNOWN"} ${run.head_branch ?? "UNKNOWN"} ${run.head_repository?.full_name ?? "UNKNOWN"} ${run.path ?? "UNKNOWN"}`,
    );
  }
  return run;
}

// Bind the M0 verification to its exact run, attempt, checkout and jobs.
export function verifyProducerJobs(page, run, repository) {
  if (!page || !Number.isSafeInteger(page.total_count) || !Array.isArray(page.jobs) || page.total_count !== page.jobs.length) {
    fail("CI devolvió un inventario de trabajos incompleto");
  }
  for (const job of page.jobs) {
    if (
      !job ||
      !positiveInteger(job.id) ||
      job.run_id !== run.id ||
      job.run_attempt !== run.run_attempt ||
      job.head_sha !== run.head_sha ||
      job.status !== "completed" ||
      job.conclusion !== "success"
    ) {
      fail(`CI devolvió un trabajo ajeno o no exitoso: ${job?.name ?? "UNKNOWN"} ${job?.conclusion ?? "UNKNOWN"}`);
    }
  }
  if (new Set(page.jobs.map((job) => job.id)).size !== page.jobs.length) {
    fail("CI devolvió un identificador de trabajo duplicado");
  }
  for (const name of REQUIRED_JOBS) {
    const matches = page.jobs.filter((job) => job.name === name);
    if (matches.length !== 1) {
      fail(`CI no acreditó el trabajo requerido ${name} para ${run.head_sha} intento ${run.run_attempt}`);
    }
  }
  const workflowRepository = run.head_repository?.full_name;
  if (workflowRepository !== repository) {
    fail("CI devolvió un repositorio de trabajo distinto");
  }
  return { required: REQUIRED_JOBS.map((name) => ({ name, id: page.jobs.find((job) => job.name === name).id })) };
}

// When Pages starts from workflow_run, the triggering event must be the same
// completed push execution, never another run, attempt or repository.
export function verifyTrigger({ eventName, eventPath, run, repository, workflow }) {
  if (eventName !== "workflow_run") return;
  if (!eventPath) fail("Falta el evento workflow_run que autorizó Pages");
  let trigger;
  try {
    trigger = JSON.parse(readFileSync(eventPath, "utf8")).workflow_run;
  } catch {
    fail("No se pudo leer el evento workflow_run que autorizó Pages");
  }
  if (
    !trigger ||
    trigger.id !== run.id ||
    trigger.run_attempt !== run.run_attempt ||
    trigger.head_sha !== run.head_sha ||
    trigger.workflow_id !== run.workflow_id ||
    trigger.conclusion !== "success" ||
    trigger.event !== "push" ||
    trigger.head_branch !== "main" ||
    trigger.head_repository?.full_name !== repository ||
    trigger.path !== `.github/workflows/${workflow}`
  ) {
    fail("CI exacto no coincide con el evento workflow_run que autorizó Pages");
  }
}

function readGitHub(path, env = process.env) {
  const ghBin = env.GH_PATH ?? "gh";
  const args = ghBin.endsWith(".mjs") || ghBin.endsWith(".js")
    ? [process.execPath, ghBin, "api", path]
    : [ghBin, "api", path];
  const cmd = ghBin.endsWith(".mjs") || ghBin.endsWith(".js") ? process.execPath : ghBin;
  const cmdArgs = ghBin.endsWith(".mjs") || ghBin.endsWith(".js") ? [ghBin, "api", path] : ["api", path];
  return execFileSync(cmd, cmdArgs, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

// Pages consumes only the reviewed push artifact. ZIP members are data,
// never extracted or imported. Both independent checks come from HEAD.
export function verifyM0Archive(run, list, download) {
  const a = list?.artifacts?.[0];
  if (run.run_attempt !== 1 || list?.total_count !== 1 || list.artifacts?.length !== 1 ||
      !positiveInteger(a?.id) || a.name !== "m0-auditoria" || a.expired !== false ||
      a.workflow_run?.id !== run.id || a.workflow_run.head_sha !== run.head_sha ||
      a.workflow_run.head_branch !== "main" || !/^sha256:[a-f0-9]{64}$/.test(a.digest)) {
    fail("M0: artefacto ausente, ambiguo o ajeno al primer intento");
  }
  const input = download(a.id);
  if ("sha256:" + createHash("sha256").update(input).digest("hex") !== a.digest) {
    fail("M0: digest del ZIP incorrecto");
  }
  const proof = execFileSync("python3", ["-B", "-c", `
import io, json, sys, zipfile
from scripts.verify_m0_report import inspect
from scripts.audit_stem_m0_overlap import inspect as overlap
def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("ambiguous M0 key")
        result[key] = value
    return result
def reject(value):
    raise ValueError("non-finite M0 value")
def decode(raw):
    import math
    def finite(n):
        value = float(n)
        return value if math.isfinite(value) else reject(n)
    return json.loads(raw.decode("utf-8"), object_pairs_hook=unique,
                      parse_constant=reject, parse_float=finite)
sha = sys.argv[1]
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:
    names = ["m0-evidence.json", "m0-verification.json", "m0-stem-overlap.json"]
    if sorted(z.namelist()) != sorted(names) or any(f.file_size > 4000000 for f in z.infolist()):
        raise ValueError("unexpected M0 archive")
    report, verification, shared = [decode(z.read(n)) for n in names]
v = inspect(report, sha)
if (report.get("version") != 3 or not v["closure_ready"] or v != verification
    or v["pass"] != 31 or v["executed_pass"] != 29 or len(report["stages"]) != 31
    or v["shared_obligations"] != 2 or overlap(report, sha) != shared):
    raise ValueError("M0 coverage or shared execution mismatch")
print(json.dumps(v))
`, run.head_sha], {input, encoding: "utf8", timeout: 15000, stdio: "pipe"});
  return {artifact: a.id, digest: a.digest, ...JSON.parse(proof)};
}

function consumeM0(repository, run, jobs, env) {
  const start = Date.now();
  const revision = execFileSync("git", ["rev-parse", "HEAD"], {encoding: "utf8"}).trim();
  if (revision !== run.head_sha) fail("M0: checkout local distinto");
  const base = `repos/${repository}/actions`;
  const list = JSON.parse(readGitHub(`${base}/runs/${run.id}/artifacts?name=m0-auditoria`, env));
  const evidence = verifyM0Archive(run, list, id =>
    execFileSync("gh", ["api", `${base}/artifacts/${id}/zip`], {timeout: 30000, maxBuffer: 16000000}));
  console.log("STEM-09 M0 verificar " + JSON.stringify({
    checkout: revision, run: run.id, attempt: run.run_attempt,
    job: jobs.required.find(j => j.name === "verificar").id,
    ...evidence, json_contract: "UNIQUE_KEYS_FINITE_V1", elapsed_ms: Date.now() - start,
  }));
}

export function main(argv = process.argv.slice(2), env = process.env) {
  const [workflow, expectedSha] = argv;
  const repository = env.GITHUB_REPOSITORY;
  const attempts = Number.parseInt(env.STEM_CI_WAIT_ATTEMPTS ?? "30", 10);
  const intervalSeconds = Number.parseFloat(env.STEM_CI_WAIT_SECONDS ?? "10");

  if (!repository || !/^[^/]+\/[^/]+$/.test(repository)) {
    fail("GITHUB_REPOSITORY ausente o inválido");
  }
  if (!workflow || !/^[A-Za-z0-9._-]+\.ya?ml$/.test(workflow)) {
    fail("workflow inválido");
  }
  if (!expectedSha || !/^[0-9a-f]{40}$/.test(expectedSha)) {
    fail("SHA esperado inválido");
  }
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 60) {
    fail("STEM_CI_WAIT_ATTEMPTS fuera de 1..60");
  }
  if (!Number.isFinite(intervalSeconds) || intervalSeconds < 0 || intervalSeconds > 30) {
    fail("STEM_CI_WAIT_SECONDS fuera de 0..30");
  }

  const endpoint =
    `repos/${repository}/actions/workflows/${workflow}/runs?event=push&branch=main&head_sha=${expectedSha}&per_page=1`;
  let last = "sin run exacto";

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    let output = "";
    try {
      output = readGitHub(endpoint, env);
    } catch (error) {
      throw new Error(`consulta de CI fallida: ${error.status ?? "UNKNOWN"}`);
    }

    const run = parseRun(output);
    if (run) {
      const [sha, status, conclusion] = [run.head_sha, run.status, run.conclusion];
      last = `${sha ?? "UNKNOWN"} ${status ?? "UNKNOWN"} ${conclusion ?? "UNKNOWN"}`;
      verifyRunIdentity(run, { repository, workflow, sha: expectedSha });

      if (status === "completed") {
        if (conclusion !== "success") {
          fail(`CI exacto terminó sin éxito: ${last}`);
        }
        const jobsPath = `repos/${repository}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=100`;
        let jobsOutput = "";
        try {
          jobsOutput = readGitHub(jobsPath, env);
        } catch (error) {
          throw new Error(`consulta de trabajos de CI fallida: ${error.status ?? "UNKNOWN"}`);
        }
        let page;
        try {
          page = JSON.parse(jobsOutput);
        } catch {
          fail("CI devolvió trabajos con formato inválido");
        }
        const jobs = verifyProducerJobs(page, run, repository);
        verifyTrigger({ eventName: env.GITHUB_EVENT_NAME, eventPath: env.GITHUB_EVENT_PATH, run, repository, workflow });
        if (env.GITHUB_JOB === "build" && env.GITHUB_ACTIONS === "true") consumeM0(repository, run, jobs, env);
        console.log(`CI_EXACTO_VERDE ${last} intento=${attempt}`);
        console.log(`CI_EXACTO_RECIBO ${JSON.stringify({ repository, workflow, checkout: run.head_sha, run: run.id, attempt: run.run_attempt, jobs })}`);
        return run;
      }
      if (!PENDING.has(status)) {
        fail(`CI exacto devolvió un estado no admitido: ${last}`);
      }
    }

    if (attempt < attempts && intervalSeconds > 0) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.round(intervalSeconds * 1000));
    }
  }

  fail(`CI exacto no alcanzó completed/success en ${attempts} intentos: ${last}`);
}

import { pathToFileURL } from "node:url";
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
