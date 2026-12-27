import json, unittest, sys
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parent))
import stem_sync as sync

class Native(unittest.TestCase):
    def test_sci(self):
        cells={'SL-%02d'%n:'qa/stem/STEM-%02d.md'%n for n in range(1,16)}
        doc={'repository':'c2melendez/precision-lab-lite','canonical_branch':sync.REFS[3],
             'v2_reconciliation':{'stem_sci_fichas_20261226':{'files':cells},
             'stem_sci_cells_20261218':{'cells':{'SL-01':{'mechanism':'STEM-01','state':'NO_VERIFICADO'}}}}}
        with patch.object(sync,'load',return_value=doc):
            read=sync.native(Path('.'),3)
            self.assertIn('NO_VERIFICADO',read('STEM-01','SL-01')[1])
            cells['SL-01']='qa/stem/STEM-02.md'
            with self.assertRaises(ValueError):read('STEM-01','SL-01')
            with self.assertRaises(ValueError):sync.native(Path('.'),4)

    def test_untrusted(self):
        with self.assertRaises(ValueError):
            sync.matrix(None,{'artifact':{'name':'other','workflow_run':{}},'run':{}})
    def test_data(self):
        self.assertNotIn('<',sync.compact({'x':'</script><script>alert(1)</script>'}))

    def test_external_scope(self):
        prior=dict(artifact=12,checkout='a',block='b',note='n',fingerprint='original')
        fresh=dict(prior,fingerprint='manual')
        sync.preserve_external(prior,fresh,'same','same')
        self.assertEqual(prior['fingerprint'],'original')
        for k in ('artifact','checkout','block','note'):
            with self.assertRaises(ValueError):
                sync.preserve_external(prior,dict(fresh,**{k:None}),'same','same')
        with self.assertRaises(ValueError):
            sync.preserve_external(prior,fresh,'old','new')

    def test_read_only_mixed_encoding(self):
        raw=('inicio'+sync.START).encode()+b'\r\nobservaci\xf3n'+(sync.END+'fin').encode()
        # Small fixture stands in for the single pinned input.
        digest=sync.digest
        prior={'block':digest('\nobservación'.encode())}
        with patch.object(sync,'digest',side_effect=lambda b:
                '09673075c3f30c8a00a5a9b47a1b975aba5f037bfff1871399b7216fd4ae7bae'
                if b==raw else digest(b)):
            self.assertIn('observación',sync.sheet_text(raw,'UN-02',True,prior))
            with self.assertRaises(ValueError):
                sync.sheet_text(raw,'UN-02',True,{'block':'wrong'})
            for b,c,external in [(raw,'AP-02',True),(raw,'UN-02',False),(raw+b'!','UN-02',True)]:
                with self.assertRaises(UnicodeDecodeError):
                    sync.sheet_text(b,c,external,prior)
        self.assertEqual(sync.sheet_text(b'ok','AP-01',False,{}),'ok')

if __name__=='__main__':unittest.main()
