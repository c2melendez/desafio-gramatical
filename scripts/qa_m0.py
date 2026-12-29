#!/usr/bin/env python3
"""Runner parcial de M0. Los controles aún no implementados bloquean cierre."""
import argparse
import datetime
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def run_stage(name, command):
    if command is None:
        return {"name": name, "required": True, "status": "NOT_RUN", "reason": "Control obligatorio aún no implementado o sin evidencia reproducible."}
    # R5: the unchanged complete suite passed PR CI 47031038525, but hit
    # the 240 s limit on main CI 47034069886. Allow a bounded 420 s budget
    # for runner variance; all tests remain mandatory and timeout still FAIL.
    timeout = 420 if command == ["bun", "run", "test"] else 120
    start = time.monotonic()
    try:
        result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True, timeout=timeout)
        # Preserve full native regression logs for the independent semantic
        # reviewers; the bounded JSON report is not the only trace.
        if command == ["bun", "run", "test"]:
            if result.stdout: print(result.stdout, end="", flush=True)
            if result.stderr: print(result.stderr, end="", file=sys.stderr, flush=True)
        return {"name": name, "required": True, "status": "PASS" if result.returncode == 0 else "FAIL",
                "command": command, "exit_code": result.returncode, "seconds": round(time.monotonic()-start, 3),
                "stdout": result.stdout[-12000:], "stderr": result.stderr[-12000:]}
    except (OSError, subprocess.TimeoutExpired) as exc:
        return {"name": name, "required": True, "status": "FAIL", "command": command, "error": str(exc)}

def run_regression_pair():
    # Both obligations execute the same complete Vitest command. Evaluate them
    # at one explicit checkpoint after build and the intervening audits.
    # No historical cache, no cross-job reuse, no second execution claim.
    origin = run_stage('regresion_suite_existente', ['bun','run','test'])
    alias = {"name": "regresion_y_funcional", "required": True,
             "status": origin["status"], "command": list(origin["command"]),
             "shared_execution_from": origin["name"], "seconds": 0}
    if "exit_code" in origin:
        alias["exit_code"] = origin["exit_code"]
    return [origin, alias]

def run_mutation_pair():
    # The two obligations call the same read-only fixture mutation script.
    # Run both at the later checkpoint after build/regression, not across jobs.
    origin = run_stage('mutaciones_m0_integracion_y_progreso', ['node','--import','./scripts/ts-resolve.mjs','scripts/test-m0-critical-mutations.mjs'])
    alias = {"name": "mutacion_critica", "required": True,
             "status": origin["status"], "command": list(origin["command"]),
             "shared_execution_from": origin["name"], "seconds": 0}
    if "exit_code" in origin:
        alias["exit_code"] = origin["exit_code"]
    return [origin, alias]

def acceptable(stages):
    return bool(stages) and all(s.get("status") == "PASS" for s in stages if s.get("required")) and any(s.get("required") for s in stages)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, help='Ruta del informe JSON; no sobrescribe archivos existentes')
    parser.add_argument('--module', default='M0', choices=['M0'], help='Módulo evaluado por este runner')
    parser.add_argument('--area', default='espanol', choices=['espanol'], help='Área activa en el catálogo')
    parser.add_argument('--phase', default='cierre', choices=['cierre'], help='Fase de verificación')
    args = parser.parse_args()
    # Reject an already occupied destination before spending a full suite.
    # Keep exclusive creation at the end: this is not a concurrency lock.
    output = Path(args.output)
    if output.exists() or output.is_symlink() or not output.parent.is_dir():
        print(f'No se pudo guardar evidencia: destino ocupado o directorio inexistente: {output}',file=sys.stderr)
        return 2
    stages = [
        # Generate icons and routes before any dependent control, once per native run.
        run_stage('build', ['bun','run','build']),
        run_stage('grafo', ['python3','scripts/validate_modules.py']),
        run_stage('negativos_grafo', ['python3','-m','unittest','discover','-s','scripts','-p','test_validate_modules.py']),
        run_stage('inventario_tecnico', ['node','scripts/test-inventory.mjs']),
        run_stage('inventario_individual', ['node','--import','./scripts/ts-resolve.mjs','scripts/test-inventory-items.mjs']),
        run_stage('auditoria_seleccion', ['node','scripts/test-selection-audit.mjs']),
        run_stage('oraculos_seleccion', ['node','scripts/check-selection-oracles.mjs']),
        run_stage('negativos_runner', ['python3','-m','unittest','discover','-s','scripts','-p','test_qa_m0.py']),
        run_stage('negativos_verificador_estado', ['python3','-m','unittest','discover','-s','scripts','-p','test_verify_state.py']),
        run_stage('evidencia_baseline_estado', ['python3','scripts/verify_state.py','--baseline']),
        run_stage('contratos_y_mutaciones_fixtures', ['node','scripts/test-content-contracts.mjs']),
        run_stage('trazabilidad_editorial', ['python3','scripts/validate_editorial_review.py']),
        run_stage('negativos_editoriales', ['python3','-m','unittest','discover','-s','scripts','-p','test_editorial_review.py']),
        run_stage('familias', ['node','scripts/check-family-evidence.mjs']),
        run_stage('cuarentena', ['node','scripts/test-quarantine.mjs']),
        run_stage('lint', ['bunx','eslint','.','--rule','prettier/prettier: off']),
        run_stage('auditoria_contenido_existente', ['bun','run','audit:content']),
        run_stage('contratos_lock_negativos', ['python3','-m','unittest','discover','-s','scripts','-p','test_check_m0_contract_lock.py']),
        run_stage('estado_y_contratos', ['python3','scripts/check_m0_contract_lock.py']),
        run_stage('inventario_por_item_y_calidad', ['node','--import','./scripts/ts-resolve.mjs','scripts/test-audit-m0-baseline-quality.mjs']),
        *run_regression_pair(),
        *run_mutation_pair(),
        run_stage('seguridad_estatica_cliente', ['node','scripts/security-client-audit.mjs']),
        run_stage('privacidad_estatica_negativos', ['node','scripts/privacy-m0-static.mjs','--test']),
        run_stage('dependencias_produccion', ['bun','audit','--production']),
        run_stage('dependencias_completas', ['bun','audit']),
        run_stage('seguridad_mutaciones_fixture', ['node','scripts/security-client-audit.mjs','--test']),
        run_stage('seguridad_y_privacidad', ['node','scripts/privacy-m0-static.mjs']),
        run_stage('verificador_independiente_de_estado', ['python3','scripts/verify_state.py','--closure']),
    ]
    # Print the actual failing stage, not only the aggregate M0 status.
    for stage in stages:
        if stage.get("required") and stage.get("status") != "PASS":
            if __import__('os').environ.get('GITHUB_ACTIONS') == 'true':
                # Report only failed stages. Escape workflow command metacharacters.
                detail = str(stage.get('error') or stage.get('stderr') or stage.get('stdout') or '')[-1800:]
                detail = detail.replace('%', '%25').replace(chr(13), '%0D').replace(chr(10), '%0A')
                print(f"::error::M0 {stage['name']} {detail}", flush=True)
            print("M0_STAGE_FAILURE " + json.dumps({k: stage.get(k) for k in ("name", "status", "exit_code", "error", "stdout", "stderr")}, ensure_ascii=False), flush=True)
    try:
        revision = subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
        changed = bool(subprocess.check_output(['git','status','--porcelain','--untracked-files=all'],cwd=ROOT,text=True).strip())
        report = {"version":3, "module":args.module, "area":args.area, "phase":args.phase, "revision":revision, "arbol_modificado":changed,
                  "fecha_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
                  "status":"PASS" if acceptable(stages) else "FAIL", "stages":stages}
        with open(args.output,'x',encoding='utf-8') as out:
            json.dump(report,out,ensure_ascii=False,indent=2); out.write('\n')
    except (OSError, subprocess.CalledProcessError) as exc:
        print(f'No se pudo guardar evidencia: {exc}',file=sys.stderr); return 2
    print(f"M0 {report['status']}; informe: {args.output}")
    return 0 if report['status']=='PASS' else 1

if __name__ == '__main__': sys.exit(main())
