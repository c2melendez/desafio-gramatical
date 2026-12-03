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
        self.assertIn('python3 scripts/verify_m0_report.py --report m0-evidence.json --require-closure', outer)
        self.assertIn('test -f m0-evidence.json', outer)
        self.assertIn('m0-exit-code.txt', outer)
        for cmd in commands:
            if cmd == ['bun','run','build']: continue
            # only literal shell lines, not invocations of the independent verifier
            import shlex
            literal = shlex.join(cmd)
            self.assertFalse(any(line.strip() in (literal, 'run: '+literal) for line in outer.splitlines()), literal)
        self.assertIn('test_verify_m0_report.py', outer)
        self.assertIn('test_audit_stem_m0_overlap.py', outer)
        self.assertIn('test-review-draft.mjs', outer)

if __name__ == '__main__': unittest.main()
