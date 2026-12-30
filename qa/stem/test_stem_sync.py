import json, tempfile, unittest, sys, hashlib, zipfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parent))
import stem_sync as sync

class Native(unittest.TestCase):
    def test_discovery(self):
        a=dict(name='stem-implementation-audit',expired=False,workflow_run=dict(head_branch='main',id=4))
        r=dict(event='push',status='completed',conclusion='success',path='.github/workflows/academia-play-contracts.yml')
        def fetch(path):
            if path.endswith('page=1'):return json.dumps(dict(artifacts=[dict(a,expired=True)]*100))
            if path.endswith('page=2'):return json.dumps(dict(artifacts=[dict(a,workflow_run=dict(head_branch='main',id=3)),a]))
            return json.dumps(dict(r,event='pull_request') if path=='runs/3' else r)
        self.assertEqual(sync.latest_receipt(fetch)['artifact'],a)
        with self.assertRaises(ValueError):sync.latest_receipt(lambda _:b'{"artifacts":[]}')

    def test_discovery_picks_newest_created(self):
        old=dict(name='stem-implementation-audit',expired=False,created_at='2026-12-30T16:05:56Z',
                 workflow_run=dict(head_branch='main',id=4))
        new=dict(name='stem-implementation-audit',expired=False,created_at='2026-12-30T16:15:00Z',
                 workflow_run=dict(head_branch='main',id=5))
        r=dict(event='push',status='completed',conclusion='success',path='.github/workflows/academia-play-contracts.yml')
        def fetch(path):
            if path.endswith('page=1'):return json.dumps(dict(artifacts=[old,new]))
            return json.dumps(dict(r,id=int(path.split('/')[-1])))
        self.assertEqual(sync.latest_receipt(fetch)['artifact'],new)
        for wrong in ([dict(new,expired=True),old],[old,dict(new,expired=True)]):
            def one(path):
                if path.endswith('page=1'):return json.dumps(dict(artifacts=wrong))
                return json.dumps(dict(r,id=int(path.split('/')[-1])))
            self.assertEqual(sync.latest_receipt(one)['artifact'],old)

    def test_projection(self):
        doc=sync.read(Path(__file__).with_name(Path(sync.INDEX).name))
        before=json.loads(doc.split('const latestReceipt=')[1].split(';\n')[0])
        rows={(i,f'STEM-{n:02}'):dict(vigence=dict(status='PARCIAL'),head='a'*40,next_action='test')
              for i in range(5) for n in range(1,16)}
        rows[2,'STEM-15']['vigence']['status']='IMPLEMENTADO'
        meta=dict(artifact=dict(id=123),run=dict(id=4))
        report=dict(observed_at='2099-01-01T00:00:00Z')
        def project(d):return sync.project_receipt(d,report,rows,meta)
        rows[1,'STEM-01']['native_observation']=dict(legacy='IMPLEMENTADO',vigence='VIGENTE')
        rows[2,'STEM-01']['native_observation']=dict(legacy='IMPLEMENTADO',vigence='REVALIDACION_PENDIENTE')
        new=project(doc)
        self.assertEqual(project(doc.replace('\n','\r\n')),new)
        history=lambda html:json.loads(html.split('const receiptHistory=')[1].split(';\n')[0])
        self.assertEqual(history(new),history(doc)+[before])
        with self.assertRaises(ValueError):
            project(doc.replace('const receiptHistory=', 'const lost='))
        with self.assertRaises(ValueError):
            project(doc.replace('const receiptHistory=[','const receiptHistory=['+sync.compact(before)+','))
        with self.assertRaises(ValueError):
            project(doc.replace('"AP-01":{','"AP-00":{'))

        self.assertEqual(new,project(new))
        cells=json.loads(new.split('const latestReceipt=')[1].split(';\n')[0])['cells']
        self.assertEqual(cells['AP-01']['native']['vigence'],'VIGENTE')
        self.assertEqual(cells['AP-01']['vigence'],'PARCIAL')
        self.assertEqual(cells['AA-01']['native']['vigence'],'REVALIDACION_PENDIENTE')
        self.assertNotIn('native',cells['AP-02'])
        self.assertEqual(len(cells),75)
        self.assertEqual(cells['AA-15']['vigence'],'IMPLEMENTADO')
        self.assertEqual(cells['AP-10']['vigence'],'PARCIAL')
        self.assertEqual(doc.split('const latestReceipt=')[0],new.split('const latestReceipt=')[0])
        report['observed_at']=before['date']
        with self.assertRaises(ValueError):project(new)

    def test_preserve_december_receipts(self):
        doc=sync.read(Path(__file__).with_name(Path(sync.INDEX).name)).replace('\r\n','\n')
        cuts=json.loads(doc.split('const receiptHistory=')[1].split(';\n')[0])
        cuts.append(json.loads(doc.split('const latestReceipt=')[1].split(';\n')[0]))
        self.assertEqual([c['artifact'] for c in cuts[:4]],
                         [18046167182,18067755711,18085242352,18092853675])
        self.assertEqual(sync.digest(sync.compact(cuts[:4]).encode()),
                         "ca510561005aa4c96048cfd41c63933cfe2c4b75180c3d7660b8f34afa536ed9")
        for cut in cuts[:4]:
            self.assertEqual(len(cut['cells']),75)
            adm=[v for k,v in cut['cells'].items() if k.startswith(('AP-','AA-'))]
            self.assertEqual(len(adm),30)
            self.assertTrue(all(v['native']==dict(state='IMPLEMENTADO',vigence='VIGENTE') for v in adm))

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


class MatrixIdentity(unittest.TestCase):
    def _bundle(self, root, wrong_uni_head=False, wrong_uni_branch=False):
        main_sha='a'*40
        heads={'AP':main_sha,'UNI':'b'*40,'PLAY':'c'*40,'SIM':'d'*40,'LITE':'e'*40,'PLUS':'f'*40}
        branches={'AP':'main','UNI':'curriculum/mm110','PLAY':'main','SIM':'main','LITE':sync.REFS[3],'PLUS':sync.REFS[4]}
        if wrong_uni_branch:
            branches['UNI']='main'
        cells=[]
        extended=[]
        for i,repo in enumerate(sync.REPOS):
            key=sync.KEYS[i]
            for n in range(1,16):
                row={'repository':'c2melendez/'+repo,'stem':f'STEM-{n:02d}','head':heads[key],
                     'state':'PARCIAL','vigence':{'status':'PARCIAL'}}
                (cells if n<=8 else extended).append(row)
        if wrong_uni_head:
            cells[0]['head']=main_sha
        report={'authority':'OBSERVATION_ONLY_NO_PASS_NO_REUSE','errors':{},'heads':heads,'branches':branches,
                'matrix_75':{'total':75},'cells':cells,'extended_cells':extended}
        archive=Path(root)/'audit.zip'
        with zipfile.ZipFile(archive,'w') as z:
            z.writestr('stem-implementation-audit.json',json.dumps(report))
        run={'path':'.github/workflows/academia-play-contracts.yml','event':'push','conclusion':'success',
             'repository':{'full_name':'c2melendez/Academia_Play','id':7},'head_branch':'main','id':42,'head_sha':main_sha}
        meta={'artifact':{'name':'stem-implementation-audit','expired':False,
                          'digest':'sha256:'+hashlib.sha256(archive.read_bytes()).hexdigest(),
                          'workflow_run':{'head_branch':'main','id':42,'head_repository_id':7,
                                          'repository_id':7,'head_sha':main_sha}},
              'run':run}
        return archive,meta,main_sha,heads['UNI']

    def test_matrix_uses_curriculum_head_for_un(self):
        with tempfile.TemporaryDirectory() as d:
            archive,meta,main_sha,uni_sha=self._bundle(Path(d))
            report,rows=sync.matrix(archive,meta)
            self.assertEqual(rows[(0,'STEM-01')]['head'],uni_sha)
            self.assertNotEqual(rows[(0,'STEM-01')]['head'],main_sha)

    def test_matrix_rejects_coordinator_main_as_un_consumer(self):
        with tempfile.TemporaryDirectory() as d:
            archive,meta,_,_=self._bundle(Path(d),wrong_uni_head=True)
            with self.assertRaises(ValueError):
                sync.matrix(archive,meta)

    def test_matrix_rejects_main_branch_for_un_consumer(self):
        with tempfile.TemporaryDirectory() as d:
            archive,meta,_,_=self._bundle(Path(d),wrong_uni_branch=True)
            with self.assertRaises(ValueError):
                sync.matrix(archive,meta)

if __name__=='__main__':unittest.main()
