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

if __name__=='__main__':unittest.main()
