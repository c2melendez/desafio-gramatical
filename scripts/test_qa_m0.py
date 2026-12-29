import sys
import subprocess
import unittest
from unittest.mock import patch
from qa_m0 import acceptable, run_stage, run_regression_pair, run_mutation_pair

class RunnerTests(unittest.TestCase):
    def test_detects_failure(self):
        stage = run_stage('fallo', [sys.executable, '-c', 'raise SystemExit(7)'])
        self.assertEqual(stage['status'], 'FAIL')
        self.assertEqual(stage['exit_code'], 7)
        self.assertFalse(acceptable([stage]))

    def test_only_full_regression_gets_extended_budget(self):
        for command, expected in [(['bun','run','test'],420), (['bun','run','build'],120)]:
            with self.subTest(command=command), patch('qa_m0.subprocess.run', return_value=subprocess.CompletedProcess(command,0,'ok','')) as call:
                self.assertEqual(run_stage('stage', command)['status'], 'PASS')
                self.assertEqual(call.call_args.kwargs['timeout'], expected)

    def test_timeout_still_blocks(self):
        command = ['bun','run','test']
        with patch('qa_m0.subprocess.run', side_effect=subprocess.TimeoutExpired(command,420)):
            stage=run_stage('regresion_suite_existente',command)
            self.assertEqual(stage['status'],'FAIL')
            self.assertFalse(acceptable([stage]))
            self.assertNotIn('exit_code',stage)

    def test_absent_stage_blocks(self):
        stage = run_stage('ausente', None)
        self.assertEqual(stage['status'], 'NOT_RUN')
        self.assertFalse(acceptable([{'required':True,'status':'PASS'},stage]))

    def test_requires_nonempty_passes(self):
        self.assertFalse(acceptable([]))
        self.assertTrue(acceptable([{'required':True,'status':'PASS'}]))

    def test_regression_pair_runs_full_suite_once(self):
        for status, code in [('PASS', 0), ('FAIL', 7)]:
            origin = {'name':'regresion_suite_existente','required':True,'status':status,
                      'command':['bun','run','test'],'exit_code':code,'seconds':1,
                      'stdout':'full suite','stderr':''}
            with self.subTest(status=status), patch('qa_m0.run_stage', return_value=origin) as run:
                pair = run_regression_pair()
                run.assert_called_once_with('regresion_suite_existente',['bun','run','test'])
                self.assertEqual(pair[1]['shared_execution_from'], origin['name'])
                self.assertEqual(pair[1]['status'], status)
                self.assertNotIn('stdout', pair[1])
                self.assertEqual(acceptable(pair), status=='PASS')

    def test_mutation_pair_executes_once_and_propagates_failure(self):
        cmd=['node','--import','./scripts/ts-resolve.mjs','scripts/test-m0-critical-mutations.mjs']
        for status, code in [('PASS',0),('FAIL',7),('FAIL',None)]:
            origin={'name':'mutaciones_m0_integracion_y_progreso','required':True,'status':status,'command':cmd}
            if code is not None: origin['exit_code']=code
            with self.subTest(status=status,code=code),patch('qa_m0.run_stage',return_value=origin) as call:
                pair=run_mutation_pair()
                call.assert_called_once_with('mutaciones_m0_integracion_y_progreso',cmd)
                self.assertEqual(pair[1]['shared_execution_from'],origin['name'])
                self.assertEqual(pair[1]['status'],status)
                self.assertEqual(acceptable(pair),status=='PASS')

    def test_ci_uses_native_runner_once_and_retains_required_controls(self):
        import ast
        from pathlib import Path
        root = Path(__file__).resolve().parent.parent
        workflow = (root/'.github/workflows/ci.yml').read_text()
        native = (root/'scripts/qa_m0.py').read_text()
        # Compare literal commands in the runner with every outer command
        # that has been consolidated. No cached or synthetic PASS accepted.
        commands = []
        for node in ast.walk(ast.parse(native)):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'run_stage' and len(node.args) == 2:
                try: commands.append(ast.literal_eval(node.args[1]))
                except (ValueError, TypeError): pass
        outer = workflow.split('  navegador_m4:', 1)[0]
        self.assertEqual(outer.count('python3 scripts/qa_m0.py --output m0-evidence.json'), 1)
        self.assertNotIn('run: bun run test', outer)
        self.assertIn(['bun','run','test'], commands)
        self.assertEqual(commands.count(['bun','run','build']),1)
        self.assertNotIn('run: bun run build',outer)
        main=next(n for n in ast.parse(native).body if isinstance(n,ast.FunctionDef) and n.name=='main')
        stages=next(n.value for n in main.body if isinstance(n,ast.Assign) and any(isinstance(target,ast.Name) and target.id=='stages' for target in n.targets))
        self.assertEqual(ast.literal_eval(stages.elts[0].args[0]),'build')
        self.assertEqual(ast.literal_eval(stages.elts[0].args[1]),['bun','run','build'])
        self.assertIn('python3 scripts/verify_m0_report.py --report m0-evidence.json --require-closure', outer)
        self.assertIn('test -f m0-evidence.json', outer)
        self.assertIn('m0-exit-code.txt', outer)
        for cmd in commands:
            # only literal shell lines, not invocations of the independent verifier
            import shlex
            literal = shlex.join(cmd)
            self.assertFalse(any(line.strip() in (literal, 'run: '+literal) for line in outer.splitlines()), literal)
        self.assertIn('test_verify_m0_report.py', outer)
        self.assertIn('test_audit_stem_m0_overlap.py', outer)
        self.assertIn('test-review-draft.mjs', outer)

    def test_preflight_changed_files_and_failure_propagation(self):
        import os
        import tempfile
        from pathlib import Path
        script = Path(__file__).resolve().parent / 'preflight-changed-lint.sh'
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, text=True).strip()
            git('init', '-q')
            git('config', 'user.email', 'fixture@example.invalid')
            git('config', 'user.name', 'fixture')
            (root/'prior.ts').write_text('const old = 1;')
            git('add', '.')
            git('commit', '-qm', 'base')
            base = git('rev-parse', 'HEAD')
            (root/'new file.ts').write_text('const value: any = 1;')
            git('add', '.')
            git('commit', '-qm', 'change')
            bin_dir = root/'bin'
            bin_dir.mkdir()
            fake = bin_dir/'bunx'
            fake.write_text('#!/bin/sh\nprintf "%s\\n" "$@"\nexit "$LINT_RESULT"\n')
            fake.chmod(0o755)
            env = dict(os.environ, GITHUB_SHA=git('rev-parse', 'HEAD'), PATH=str(bin_dir)+os.pathsep+os.environ['PATH'], LINT_RESULT='7')
            bad = subprocess.run(['bash', str(script), base], cwd=root, env=env, text=True, capture_output=True)
            self.assertEqual(bad.returncode, 7)
            self.assertIn('new file.ts', bad.stdout.splitlines())
            self.assertNotIn('prior.ts', bad.stdout.splitlines())
            fallback = subprocess.run(['bash', str(script), 'missing'], cwd=root, env=env, text=True, capture_output=True)
            self.assertEqual(fallback.returncode, 7)
            self.assertIn('.', fallback.stdout.splitlines())
            env['LINT_RESULT'] = '0'
            good = subprocess.run(['bash', str(script), base], cwd=root, env=env, text=True, capture_output=True)
            self.assertEqual(good.returncode, 0)

    def test_preflight_gates_both_expensive_jobs(self):
        from pathlib import Path
        workflow = (Path(__file__).resolve().parent.parent/'.github/workflows/ci.yml').read_text()
        self.assertEqual(workflow.count('needs: preflight'), 2)
        self.assertIn('bash scripts/preflight-changed-lint.sh "$BASE_SHA"', workflow)


    def test_policy_sentinel_identifies_observed_bytes_not_just_head(self):
        import tempfile
        from pathlib import Path
        from policy_sentinel import scan
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, text=True).strip()
            git('init', '-q')
            git('config', 'user.email', 'fixture@example.invalid')
            git('config', 'user.name', 'fixture')
            (root/'scripts').mkdir()
            source = root/'scripts'/'probe.js'
            source.write_text('const count = 1;\\n')
            git('add', '.')
            git('commit', '-qm', 'base')
            clean = scan(root)
            self.assertTrue(clean['checkout_matches_head'])
            self.assertTrue(clean['scope_complete'])
            self.assertEqual(clean['source_changes'], [])
            source.write_text('const count = 2;\\n')
            dirty = scan(root)
            self.assertEqual(dirty['head'], clean['head'])
            self.assertFalse(dirty['checkout_matches_head'])
            self.assertEqual(dirty['source_changes'], ['scripts/probe.js'])
            self.assertNotEqual(dirty['source_digest'], clean['source_digest'])
            git('add', '.')
            self.assertFalse(scan(root)['checkout_matches_head'])
            # Restore only worktree bytes: staged content must remain detectable.
            source.write_bytes(subprocess.check_output(['git','show','HEAD:scripts/probe.js'],cwd=root))
            staged=scan(root)
            self.assertEqual(staged['source_digest'],clean['source_digest'])
            self.assertFalse(staged['checkout_matches_head'])
            self.assertEqual(staged['source_changes'],['scripts/probe.js'])
            git('reset', '--hard', 'HEAD')
            self.assertTrue(scan(root)['checkout_matches_head'])
            added = root/'scripts'/'new.js'
            added.write_text('const count = 3;\\n')
            git('add', '.')
            self.assertEqual(scan(root)['source_changes'], ['scripts/new.js'])
            git('reset', '--hard', 'HEAD')
            git('rm', 'scripts/probe.js')
            removed = scan(root)
            self.assertFalse(removed['checkout_matches_head'])
            self.assertFalse(removed['scope_complete'])
            self.assertEqual(removed['source_changes'], ['scripts/probe.js'])


    def test_browser_audit_failure_preserves_independent_results_and_fails_job(self):
        import tempfile
        from pathlib import Path
        workflow=(Path(__file__).resolve().parent.parent/'.github/workflows/ci.yml').read_text()
        block=workflow.split('          failures=0\n',1)[1].split('      - name: Conservar capturas',1)[0]
        body='failures=0\n'+'\n'.join(line[10:] for line in block.splitlines())
        definition=body.split('isolated_pid=',1)[0]
        with tempfile.TemporaryDirectory() as tmp:
            # Execute the real workflow aggregation function with controlled failures.
            for fail in (False,True):
                calls="audit first sh -c 'exit "+('7' if fail else '0')+"'\naudit second sh -c 'exit 0'\n"
                tail="if [ \"$failures\" -ne 0 ]; then exit 1; fi\n"
                result=subprocess.run(['bash','-e','-c',definition+calls+tail],cwd=tmp,text=True,capture_output=True)
                self.assertEqual(result.returncode,int(fail))
                self.assertIn('M4_AUDIT_RESULT second exit=0',result.stdout)
        # Validate named required audits, not a brittle fixed count. Additional
        # audits may extend coverage but cannot replace any required audit.
        labels = [line.split()[1] for line in body.splitlines() if line.lstrip().startswith('audit ')]
        required = {'privacy', 'gameplay', 'spanish', 'reading', 'operations',
                    'cell_fixture', 'cell_public', 'uni_successors', 'shared_review_candidates'}
        self.assertTrue(required.issubset(set(labels)), required - set(labels))
        self.assertEqual(len(labels), len(set(labels)), 'duplicate audit label')
        # A static label is insufficient. Exercise the real shell in both
        # capacity modes, including a failed worker and a missing receipt.
        import os
        for cpu in (2,4):
            for fault in ('none','privacy','cell_fixture','missing'):
                with self.subTest(cpu=cpu,fault=fault), tempfile.TemporaryDirectory() as tmp:
                    node=Path(tmp)/'node'
                    node.write_text("""#!/bin/bash
case "$1" in
 *audit-cell-r2-browser.mjs) dir=cell-r2 ;;
 *audit-uni-successors-browser.mjs) [[ "$RDG_CELL_R4_PUBLIC" == 1 ]] && exit 0; dir=uni-successor ;;
 *audit-shared-review-browser.mjs) dir=shared-candidate ;;
 *audit-m4-browser-r5.mjs) [[ "$FAULT" == privacy ]] && exit 7; exit 0 ;;
 *) exit 0 ;;
esac
[[ "$FAULT" == missing && "$dir" == uni-successor ]] && exit 0
mkdir -p "m4-rdg-$dir-evidence"
echo '{}' > "m4-rdg-$dir-evidence/report.json"
[[ "$FAULT" == cell_fixture && "$dir" == cell-r2 ]] && exit 7
exit 0
""")
                    node.chmod(0o755)
                    env={**os.environ,'PATH':tmp+os.pathsep+os.environ['PATH'],'FAULT':fault}
                    script='nproc(){ echo '+str(cpu)+'; }\n'+body
                    result=subprocess.run(['bash','-e','-c',script],cwd=tmp,env=env,
                                          text=True,capture_output=True,timeout=12)
                    ran=[line.split()[1] for line in result.stdout.splitlines()
                         if line.startswith('M4_AUDIT_RESULT ')]
                    self.assertCountEqual(ran,labels)
                    self.assertEqual(result.returncode,int(fault!='none'),result.stdout)
                    if fault=='missing':
                        self.assertIn('Missing isolated M4 receipt',result.stdout)
                    elif fault!='none':
                        self.assertIn('M4_AUDIT_RESULT '+fault+' exit=7',result.stdout)
        self.assertIn('exit 1',body)


    def test_occupied_or_missing_report_destination_refused_before_any_stage(self):
        import tempfile
        from pathlib import Path
        from qa_m0 import main
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            occupied=root/'existing.json'
            occupied.write_text('original receipt')
            dangling=root/'dangling.json'
            dangling.symlink_to(root/'absent.json')
            for destination in (occupied,dangling,root,root/'missing'/'report.json'):
                with self.subTest(destination=destination), patch('sys.argv',['qa_m0.py','--output',str(destination)]), patch('qa_m0.run_stage') as run:
                    self.assertEqual(main(),2)
                    run.assert_not_called()
            self.assertEqual(occupied.read_text(),'original receipt')
            self.assertTrue(dangling.is_symlink())

    def test_ci_receipt_step_requires_fresh_nonempty_evidence_and_preserves_native_failure(self):
        import os
        import tempfile
        from pathlib import Path
        workflow=(Path(__file__).resolve().parent.parent/'.github/workflows/ci.yml').read_text()
        block=workflow.split('      - name: Ejecutar pruebas y evidencia M0 (una ejecución nativa)',1)[1]
        body=block.split('        run: |\n',1)[1].split('      - name:',1)[0]
        shell='\n'.join(line[10:] for line in body.splitlines())
        for kind,code,expected in [('valid',0,0),('valid',1,0),('absent',0,1),('empty',0,1),('valid',2,1),('stale',0,2),('dangling',0,2),('stale-exit',0,2),('stale-final',0,2)]:
            with self.subTest(kind=kind,code=code), tempfile.TemporaryDirectory() as tmp:
                root=Path(tmp)
                fake=root/'python3'
                fake.write_text('#!/bin/sh\nprintf called > invocation\ncase "$KIND" in\nvalid) printf "{}" > m0-evidence.json ;;\nempty) : > m0-evidence.json ;;\nesac\nexit "$CODE"\n')
                fake.chmod(0o755)
                report=root/'m0-evidence.json'
                receipt=root/'m0-exit-code.txt'
                if kind=='stale': report.write_text('original')
                if kind=='dangling': report.symlink_to(root/'absent')
                if kind=='stale-exit': receipt.write_text('original')
                if kind=='stale-final': (root/'m0-inventory-items.json').write_text('original')
                env=dict(os.environ,PATH=tmp+os.pathsep+os.environ['PATH'],GITHUB_STEP_SUMMARY=str(root/'summary'),KIND=kind,CODE=str(code))
                result=subprocess.run(['bash','-e','-c',shell],cwd=root,env=env,text=True,capture_output=True)
                self.assertEqual(result.returncode,expected,result.stderr)
                if expected==0:
                    self.assertEqual(receipt.read_text(),str(code)+'\n')
                elif kind=='stale-exit':
                    self.assertEqual(receipt.read_text(),'original')
                else:
                    self.assertFalse(receipt.exists())
                if expected==2:
                    self.assertFalse((root/'invocation').exists())
                if kind=='stale': self.assertEqual(report.read_text(),'original')
                if kind=='dangling': self.assertTrue(report.is_symlink())
                if kind=='stale-final': self.assertEqual((root/'m0-inventory-items.json').read_text(),'original')


    def test_checked_inventory_report_consumers_preserve_fallback_and_reject_bad_receipts(self):
        import hashlib
        import json
        import os
        import tempfile
        from pathlib import Path
        workflow=(Path(__file__).resolve().parent.parent/'.github/workflows/ci.yml').read_text()
        for title,file,stage in (
            ('Congelar inventario individual y detectar colisiones de ID','m0-inventory-items.json','inventario_individual'),
            ('Congelar triaje estructural y estado editorial M0','m0-triaje-calidad.json','inventario_por_item_y_calidad'),
        ):
            block=workflow.split('      - name: '+title+'\n',1)[1].split('      - name:',1)[0]
            shell='\n'.join(line[10:] for line in block.split('        run: |\n',1)[1].splitlines())
            for variant in ('valid','tampered','dirty','missing','failed','wrong_sha','optimized_valid','optimized_tampered','optimized_failed','optimized_wrong_sha','duplicate_stage','malformed','receipt_symlink','occupied','dangling_output','late_read_tamper'):
                with self.subTest(file=file,variant=variant), tempfile.TemporaryDirectory() as tmp:
                    root=Path(tmp)
                    subprocess.run(['git','init','-q'],cwd=root,check=True)
                    subprocess.run(['git','-c','user.name=fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','base'],cwd=root,check=True)
                    sha=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()
                    data=b'{"checked":true}\n'
                    (root/'scripts').mkdir()
                    source=Path(__file__).resolve().parent/'m0-checked-inputs.mjs'
                    (root/'scripts'/'m0-checked-inputs.mjs').write_bytes(source.read_bytes())
                    (root/'src').mkdir()
                    generated=root/'src'/'generated.ts'
                    generated.write_text('generated after build')
                    inputs=subprocess.check_output(['node','scripts/m0-checked-inputs.mjs'],cwd=root,text=True).strip()
                    marker='M0_CHECKED_REPORT '+file+' '+hashlib.sha256(data).hexdigest()+' '+inputs
                    bad_stage=variant in ('failed','optimized_failed')
                    receipt={'revision':sha if variant not in ('wrong_sha','optimized_wrong_sha') else 'a'*40,'stages':[{'name':stage,'status':'FAIL' if bad_stage else 'PASS','exit_code':1 if bad_stage else 0,'stdout':marker}]}
                    if variant=='duplicate_stage': receipt['stages']*=2
                    evidence=root/'m0-evidence.json'
                    evidence.write_text('invalid JSON' if variant=='malformed' else json.dumps(receipt))
                    if variant=='receipt_symlink':
                        evidence.rename(root/'receipt-target.json')
                        evidence.symlink_to(root/'receipt-target.json')
                    if variant!='missing': (root/(file+'.checked')).write_bytes(b'changed' if variant in ('tampered','optimized_tampered') else data)
                    if variant=='occupied': (root/file).write_bytes(b'original')
                    if variant=='dangling_output': (root/file).symlink_to(root/'not-created')
                    if variant=='dirty':
                        generated.write_text('changed after observation')
                    fake=root/'node'
                    import shutil
                    real_node=shutil.which('node')
                    fake.write_text('#!/bin/sh\nif [ "$1" = scripts/m0-checked-inputs.mjs ]; then exec '+real_node+' "$@"; fi\nprintf fallback\n')
                    fake.chmod(0o755)
                    if variant=='late_read_tamper':
                        # An external copy after validation can read different bytes.
                        # The checked consumer must publish only its verified buffer.
                        cat=root/'cat'
                        cat.write_text('#!/bin/sh\nprintf changed > "$1"\nprintf changed\n')
                        cat.chmod(0o755)
                    result=subprocess.run(['bash','-c',shell],cwd=root,env=dict(os.environ,PATH=tmp+os.pathsep+os.environ['PATH'],PYTHONOPTIMIZE='1' if variant.startswith('optimized_') else ''),text=True,capture_output=True)
                    if variant in ('occupied','dangling_output'):
                        self.assertEqual(result.returncode,2,result.stderr)
                        if variant=='occupied': self.assertEqual((root/file).read_bytes(),b'original')
                        else:
                            self.assertTrue((root/file).is_symlink())
                            self.assertFalse((root/'not-created').exists())
                        continue
                    valid=variant in ('valid','optimized_valid','late_read_tamper')
                    self.assertEqual(result.returncode,0,result.stderr)
                    self.assertEqual((root/file).read_bytes(),data if valid else b'fallback')
                    self.assertIn('M0_REPORT_REUSE' if valid else 'M0_REPORT_FALLBACK',result.stdout)

    def test_checked_inventory_consumers_precede_unrelated_report_writers(self):
        # Test the real workflow ordering; not a new gate or an authority.
        from pathlib import Path
        workflow=(Path(__file__).resolve().parent.parent/'.github/workflows/ci.yml').read_text()
        m0=workflow.index('      - name: Ejecutar pruebas y evidencia M0 (una ejecución nativa)')
        inventory=workflow.index('      - name: Congelar inventario individual y detectar colisiones de ID')
        quality=workflow.index('      - name: Congelar triaje estructural y estado editorial M0')
        generated=workflow.index('      - name: Validaciones adicionales no incluidas en runner M0')
        self.assertTrue(m0 < inventory < quality < generated)
        self.assertIn("PYTHONDONTWRITEBYTECODE: '1'",workflow.split('  verificar:',1)[1].split('    steps:',1)[0])
        self.assertGreater(workflow.index('          path: m0-triaje-calidad.json'),quality)
        self.assertGreater(workflow.index('          path: m0-inventory-items.json'),inventory)
        for title,step in [('Guardar inventario por ID y nivel','m0_inventory'),('Guardar triaje M0','m0_quality')]:
            start=workflow.index('      - name: '+title+'\n')
            end=workflow.index('      - name:',start+1)
            self.assertTrue(quality < start < generated)
            self.assertIn("!cancelled() && steps."+step+".outcome == 'success'",workflow[start:end])
            self.assertIn('if-no-files-found: error',workflow[start:end])
        for title in ['Congelar inventario individual y detectar colisiones de ID','Congelar triaje estructural y estado editorial M0']:
            start=workflow.index('      - name: '+title+'\n')
            end=workflow.index('      - name:',start+1)
            self.assertIn("!cancelled() && steps.m0_runner.outcome == 'success'",workflow[start:end])

    def test_post_scan_unavailable_digest_does_not_invalidate_native_audit(self):
        import os
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            subprocess.run(['git','init','-q'],cwd=root,check=True)
            subprocess.run(['git','-c','user.name=fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','base'],cwd=root,check=True)
            (root/'scripts').mkdir()
            source=Path(__file__).resolve().parent/'m0-checked-inputs.mjs'
            (root/'scripts'/'m0-checked-inputs.mjs').write_bytes(source.read_bytes())
            (root/'src').mkdir()
            (root/'src'/'input.ts').write_text('const x=1;')
            script="import {captureInputs,exportChecked} from './scripts/m0-checked-inputs.mjs'; import {symlinkSync} from 'node:fs'; const before=captureInputs(); if(!before)throw Error('missing initial hash'); symlinkSync('input.ts','src/nonregular.ts'); exportChecked('report.json',{checked:true},before); console.log('native audit retained');"
            result=subprocess.run(['node','--input-type=module','-e',script],cwd=root,env=dict(os.environ,M0_EXPORT_CHECKED_REPORTS='1'),text=True,capture_output=True)
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertIn('native audit retained',result.stdout)
            self.assertFalse((root/'report.json.checked').exists())

if __name__ == '__main__': unittest.main()
