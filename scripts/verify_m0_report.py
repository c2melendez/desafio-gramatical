#!/usr/bin/env python3
"""Verifica de forma independiente el resultado del runner; no certifica pedagogía."""
import argparse
import json
import math
import re
import subprocess
from pathlib import Path

REQUIRED = {
    'grafo','negativos_grafo','inventario_tecnico','inventario_individual',
    'auditoria_seleccion','oraculos_seleccion','negativos_runner',
    'negativos_verificador_estado','evidencia_baseline_estado',
    'contratos_y_mutaciones_fixtures','mutaciones_m0_integracion_y_progreso',
    'trazabilidad_editorial','negativos_editoriales','familias','cuarentena',
    'build','regresion_suite_existente','lint','auditoria_contenido_existente',
    'contratos_lock_negativos','estado_y_contratos','inventario_por_item_y_calidad','regresion_y_funcional',
    'mutacion_critica','seguridad_estatica_cliente','seguridad_mutaciones_fixture',
    'dependencias_produccion','dependencias_completas',
    'seguridad_y_privacidad','privacidad_estatica_negativos','verificador_independiente_de_estado',
}
VALID = {'PASS','FAIL','SKIP','NOT_RUN','NOT_APPLICABLE'}

def valid_seconds(value):
    # JSON permits arbitrarily large integers; converting them to float can
    # raise OverflowError. Integer durations need no floating conversion.
    return (type(value) is int and value >= 0 or
            type(value) is float and math.isfinite(value) and value >= 0)

def inspect(report, sha):
    problems=[]
    if not isinstance(report,dict):
        return {'integrity':'FAIL','closure_ready':False,'problems':['informe inválido']}
    if 'version' in report and (type(report['version']) is not int or report['version'] not in (1,2,3)):
        problems.append('versión inválida')
    stages=report.get('stages', [])
    if not isinstance(stages,list):
        return {'integrity':'FAIL','closure_ready':False,'problems':['stages no es lista']}
    by={}
    for stage in stages:
        if not isinstance(stage,dict):
            problems.append('etapa inválida');continue
        name=stage.get('name')
        if not isinstance(name,str) or not name.strip():
            problems.append('nombre de etapa inválido');continue
        if name in REQUIRED and stage.get('required') is not True:
            problems.append('obligación no marcada como requerida: '+name)
        if name in by:problems.append('etapa duplicada: '+str(name))
        by[name]=stage
        if not isinstance(stage.get('status'),str) or stage.get('status') not in VALID:problems.append('estado inválido: '+str(name))
        if stage.get('status')=='PASS' and (not isinstance(stage.get('command'),list) or not stage['command'] or not all(isinstance(v,str) and v for v in stage['command']) or type(stage.get('exit_code')) is not int or stage['exit_code']!=0):
            problems.append('PASS sin código cero: '+str(name))
        if stage.get('status')=='FAIL' and stage.get('command') is not None and ('exit_code' in stage and (type(stage['exit_code']) is not int or stage['exit_code']==0) or 'exit_code' not in stage and 'shared_execution_from' not in stage and (not isinstance(stage.get('error'),str) or not stage['error'].strip())):
            problems.append('FAIL con código cero: '+str(name))
        # The current runner always executes every required obligation.
        # Legacy reports retain their original N/A interpretation.
        if type(report.get('version')) is int and report['version']==3 and name in REQUIRED:
            if stage.get('status')=='NOT_APPLICABLE':
                problems.append('obligación actual no admite N/A: '+name)
            if stage.get('status')=='PASS' and 'shared_execution_from' not in stage:
                if not valid_seconds(stage.get('seconds')) or not isinstance(stage.get('stdout'),str) or not isinstance(stage.get('stderr'),str):
                    problems.append('PASS actual sin evidencia de ejecución: '+name)
        if stage.get('status')=='NOT_APPLICABLE' and (not isinstance(stage.get('reason'),str) or not stage['reason'].strip()):
            problems.append('N/A sin justificación: '+str(name))
    shared = [s for s in by.values() if 'shared_execution_from' in s]
    allowed = {'regresion_y_funcional': ('regresion_suite_existente', ['bun','run','test'])}
    if report.get('version') == 3:
        allowed['mutacion_critica'] = ('mutaciones_m0_integracion_y_progreso', ['node','--import','./scripts/ts-resolve.mjs','scripts/test-m0-critical-mutations.mjs'])
    for stage in shared:
        name = stage.get('name')
        ref = stage.get('shared_execution_from')
        origin = by.get(ref, {}) if isinstance(ref,str) else {}
        if 'exit_code' in origin:
            exit_matches = type(origin['exit_code']) is int and type(stage.get('exit_code')) is int and stage['exit_code']==origin['exit_code']
        else:
            exit_matches = origin.get('status')=='FAIL' and isinstance(origin.get('error'),str) and bool(origin['error'].strip()) and 'exit_code' not in stage
        # Explicit versioned allowlist; never accept generic command aliases.
        expected = allowed.get(name)
        valid = (type(report.get('version')) is int and report.get('version') in (2,3) and expected is not None
                 and stage.get('shared_execution_from') == expected[0]
                 and stage.get('command') == origin.get('command') == expected[1]
                 and stage.get('required') is True and origin.get('required') is True
                 and 'shared_execution_from' not in origin
                 and stage.get('status') == origin.get('status') in ('PASS', 'FAIL')
                 and exit_matches
                 and type(stage.get('seconds')) in (int,float) and stage['seconds'] == 0
                 and 'stdout' not in stage and 'stderr' not in stage
                 and stages.index(origin) + 1 == stages.index(stage))
        if valid and stage['status'] == 'PASS':
            seconds = origin.get('seconds')
            valid = (type(origin.get('exit_code')) is int and origin['exit_code'] == 0
                     and valid_seconds(seconds)
                     and isinstance(origin.get('stdout'), str) and isinstance(origin.get('stderr'), str))
        if not valid:
            problems.append('ejecución compartida inválida: '+str(name))
    if report.get('version') in (2,3) and {s.get('name') for s in shared} != set(allowed):
        problems.append('referencias compartidas requeridas ausentes o alteradas')
    missing=REQUIRED-set(by)
    if missing:problems.append('etapas ausentes: '+', '.join(sorted(missing)))
    if report.get('module')!='M0':problems.append('módulo incorrecto')
    if report.get('revision')!=sha:problems.append('SHA de ejecución no coincide con checkout')
    if not isinstance(sha,str) or not re.fullmatch(r'[0-9a-f]{40}',sha):problems.append('SHA inválido')
    closure_ready=not problems and all(
        by[name].get('status')=='PASS' or
        (by[name].get('status')=='NOT_APPLICABLE' and by[name].get('reason'))
        for name in REQUIRED
    )
    if report.get('status') != ('PASS' if closure_ready else 'FAIL'):
        problems.append('estado general contradice las etapas obligatorias')
        closure_ready=False
    return {'integrity':'FAIL' if problems else 'PASS','closure_ready':bool(closure_ready),
            'missing':sorted(missing),'problems':problems,
            'pass':sum(s.get('status')=='PASS' for s in by.values()),
            'not_run':sum(s.get('status')=='NOT_RUN' for s in by.values()),
            'shared_obligations':len(shared),
            'executed_pass':sum(s.get('status')=='PASS' and 'shared_execution_from' not in s for s in by.values()),
            'fail':sum(s.get('status')=='FAIL' for s in by.values())}

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--report',required=True)
    p.add_argument('--require-closure',action='store_true')
    p.add_argument('--sha')
    args=p.parse_args()
    sha=args.sha or subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    report=json.loads(Path(args.report).read_text(encoding='utf-8'))
    result=inspect(report,sha)
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return 1 if result['integrity']!='PASS' or (args.require_closure and not result['closure_ready']) else 0

if __name__=='__main__':
    raise SystemExit(main())
