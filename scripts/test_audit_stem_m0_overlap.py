import copy
import unittest
from audit_stem_m0_overlap import STAGES, inspect

SHA = 'a' * 40

def fixture():
    return {'revision': SHA, 'arbol_modificado': True, 'stages': [
        {'name': name, 'required': True, 'status': 'PASS', 'command': list(cmd),
         'exit_code': 0, 'seconds': i + 1.5, 'stdout': 'actual log', 'stderr': ''}
        for i, (name, cmd) in enumerate(STAGES.items())
    ]}

class StemOverlapTests(unittest.TestCase):
    def test_groups_and_measured_minimum_without_reuse(self):
        r = inspect(fixture(), SHA)
        self.assertEqual(len(r['groups']), 2)
        self.assertEqual([g['observed_min_seconds'] for g in r['groups']], [1.5, 3.5])
        self.assertEqual(r['saved_seconds'], 0)
        self.assertTrue(all(g['decision'] == 'REVIEW' and not g['reuse_authorized'] for g in r['groups']))
        self.assertTrue(r['tree_modified'])

    def test_missing_duplicate_and_changed_command_rejected(self):
        for variant in ('missing', 'duplicate', 'changed'):
            r = fixture()
            if variant == 'missing':
                r['stages'].pop()
            elif variant == 'duplicate':
                r['stages'].append(copy.deepcopy(r['stages'][0]))
            else:
                r['stages'][0]['command'].append('--other')
            with self.subTest(variant=variant), self.assertRaises(ValueError):
                inspect(r, SHA)

    def test_wrong_checkout_rejected(self):
        with self.assertRaises(ValueError):
            inspect(fixture(), 'b' * 40)

    def test_incomplete_and_failed_steps_do_not_count(self):
        for update in ({'status':'NOT_RUN'}, {'exit_code': 1}, {'seconds': -1}, {'seconds': float('nan')}, {'stdout': None}, {'exit_code': False}):
            r = fixture()
            r['stages'][0].update(update)
            g = inspect(r, SHA)['groups'][0]
            with self.subTest(update=update):
                self.assertEqual(g['decision'], 'DIAGNOSE')
                self.assertIsNone(g['observed_min_seconds'])
                self.assertFalse(g['reuse_authorized'])

    def test_shared_obligation_is_not_second_execution(self):
        r = fixture()
        r['version'] = 2
        alias = r['stages'][1]
        alias.update(shared_execution_from='regresion_suite_existente', seconds=0)
        del alias['stdout'], alias['stderr']
        result = inspect(r, SHA)
        self.assertEqual(result['groups'][0]['decision'], 'CONSOLIDATED')
        self.assertEqual(result['groups'][0]['actual_successful_executions'], 1)
        self.assertEqual(result['shared_obligations'], 1)
        self.assertEqual(result['saved_seconds'], 0)
        self.assertFalse(result['groups'][0]['reuse_authorized'])
        alias['shared_execution_from']='mutacion_critica'
        with self.assertRaises(ValueError):
            inspect(r, SHA)

    def test_shared_receipt_rejects_malformed_types(self):
        r = fixture()
        r['version'] = 3
        alias = r['stages'][1]
        alias.update(shared_execution_from='regresion_suite_existente', seconds=0)
        del alias['stdout'], alias['stderr']
        self.assertEqual(inspect(r, SHA)['groups'][0]['decision'], 'CONSOLIDATED')
        for update in ({'seconds': False}, {'exit_code': False}, {'exit_code': 0.0},
                       {'shared_execution_from': None}, {'shared_execution_from': []},
                       {'shared_execution_from': ''}):
            mutant = copy.deepcopy(r)
            mutant['stages'][1].update(update)
            with self.subTest(update=update), self.assertRaises(ValueError):
                inspect(mutant, SHA)
        r['version'] = 3.0
        with self.assertRaises(ValueError):
            inspect(r, SHA)

    def test_native_failed_shared_execution_remains_diagnostic(self):
        from unittest.mock import patch
        from qa_m0 import run_regression_pair, run_mutation_pair
        for pair,offset in ((run_regression_pair,0),(run_mutation_pair,2)):
            for error in ('launch failed','timed out'):
                r=fixture();r['version']=3
                origin=r['stages'][offset].copy()
                for field in ('exit_code','seconds','stdout','stderr'):
                    del origin[field]
                origin.update(status='FAIL',error=error)
                with patch('qa_m0.run_stage',return_value=origin):
                    r['stages'][offset:offset+2]=pair()
                result=inspect(r,SHA)
                group=result['groups'][offset//2]
                self.assertEqual(group['decision'],'DIAGNOSE')
                self.assertEqual(group['actual_successful_executions'],0)
                self.assertEqual(result['saved_seconds'],0)
                self.assertFalse(group['reuse_authorized'])
                for update in ({'exit_code':0},{'exit_code':None},{'status':'PASS'}):
                    mutant=copy.deepcopy(r)
                    mutant['stages'][offset+1].update(update)
                    with self.assertRaises(ValueError):inspect(mutant,SHA)
                mutant=copy.deepcopy(r)
                del mutant['stages'][offset]['error']
                with self.assertRaises(ValueError):inspect(mutant,SHA)

    def test_v3_both_shared_pairs(self):
        r=fixture();r['version']=3
        for origin,alias in ((r['stages'][0],r['stages'][1]),(r['stages'][2],r['stages'][3])):
            alias.update(shared_execution_from=origin['name'],seconds=0)
            del alias['stdout'],alias['stderr']
        x=inspect(r,SHA)
        self.assertEqual(x['shared_obligations'],2)
        self.assertEqual([g['actual_successful_executions'] for g in x['groups']],[1,1])
        self.assertEqual(x['saved_seconds'],0)
        self.assertTrue(all(g['decision']=='CONSOLIDATED' for g in x['groups']))
        r['version']=2
        with self.assertRaises(ValueError):inspect(r,SHA)

if __name__ == '__main__':
    unittest.main()
