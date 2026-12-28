import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewRemaining,inspect,solveClaims,solveOrder,solveQuiz} from './main-idea-r244.mjs';
import {observeInventory} from './idea-principal-inventory.mjs';
const {items,plan}=reviewRemaining();
test('R244 · 309 cambios separados de las 141 identidades de R243',()=>{
 const pinned=new Set();
 for(const name of ['36-quiz','composed']){
  for(const q of JSON.parse(readFileSync('qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-'+name+'.json')).items)pinned.add(q.id);
 }
 assert.equal(pinned.size,141);
 const prior=observeInventory().records;
 assert.equal(plan.unique_ids,309);
 assert.equal(plan.new_pass,0);
 assert.equal(plan.batches.length,9);
 for(const {item:q,content_sha256,mode} of items){
  assert.ok(!pinned.has(q.id));
  const old=prior.find(r=>r.id===q.id);
  assert.equal(old.mode,mode);
  assert.equal(old.level,q.level);
  assert.notEqual(content_sha256,old.content_sha256);
  assert.deepEqual(q.sourceIds??[],old.source_ids);
  pinned.add(q.id);
 }
 assert.equal(pinned.size,450);
});
test('R244 · rechazar por ID la etiqueta, el orden o la opción alterados',()=>{
 for(const {item,mode} of items){
  const q=structuredClone(item);
  if(mode==='quiz')q.answer=(q.answer+1)%4;
  if(mode==='clasificar')q.claims[0].tag=q.claims[1].tag;
  if(mode==='construir')q.order.parts.reverse();
  assert.throws(()=>inspect(q,mode),item.id);
 }
});
test('R244 · no inferir una solución en ausencia de evidencia o ante ambigüedad',()=>{
 assert.throws(()=>solveQuiz('más sol',['no se aisló','no se aisló el factor']));
 assert.throws(()=>solveClaims('Sin texto.',['Un hecho.']));
 assert.throws(()=>solveOrder('Sin texto.',['una','dos','tres','cuatro']));
});

test('R244 · el proveedor real entrega las 450 huellas y mantiene los 105 derivados de R243',async()=>{
 const {liveInventory}=await import('./incremental-index.mjs');
 const {SCOPE}=await import('./idea-principal-inventory.mjs');
 const models=new Map(),hashes=await liveInventory(SCOPE,null,models);
 assert.equal(hashes.size,450);
 for(const {item,content_sha256} of items)assert.equal(hashes.get(item.id),content_sha256,item.id);
 for(const name of ['36-quiz','composed']){
  for(const r of JSON.parse(readFileSync('qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-'+name+'.json')).items){
   assert.equal(hashes.get(r.id),r.content_sha256,r.id);
   const q=models.get(r.id);
   if(!q.sourceIds)continue;
   const keys=q.sourceIds.map(id=>{const base=models.get(id);return base.options[base.answer]});
   assert.equal(q.options[q.answer],keys.length===2?'Lectura A: '+keys[0]+'; lectura B: '+keys[1]:
    keys.map((k,i)=>'Fuente '+'ABC'[i]+': '+k).join('; '),q.id);
  }
 }
});

test('R244 · M1 reproduce cada expediente y rechaza perfil, calificación o checkout ajenos',async()=>{
 const {gunzipSync}=await import('node:zlib');
 const {createHash}=await import('node:crypto');
 const {prepareR244}=await import('./main-idea-r243-admission.mjs');
 const {confirmR244Browser}=await import('./main-idea-r244.mjs');
 const source='qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json';
 const m=JSON.parse(readFileSync(source));
 const front=JSON.parse(readFileSync('qa/certification/rdg/continuity-v243.json')).fronts[1];
 const bytes=gunzipSync(Buffer.from(m.report_gzip,'base64'));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(hash(bytes),m.report_sha256);
 assert.equal(hash(readFileSync(front.selection_paths.at(-1))),m.selection_sha256);
 const report=JSON.parse(bytes);
 const p=await prepareR244({front,report,checkout:m.checkout,source});
 assert.deepEqual(p.native_dossiers.counts,m.counts);
 assert.equal(p.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,309);
 assert.equal(p.native_dossiers.counts.PRESERVE_NATIVE_LEDGER,141);
 assert.throws(()=>confirmR244Browser(report,'0'.repeat(40)));
 const row=report.records[0];
 row.profile='mobile';
 assert.throws(()=>confirmR244Browser(report,m.checkout));
 row.profile='desktop';
 row.paths[0].outcomes[0]=!row.paths[0].outcomes[0];
 assert.throws(()=>confirmR244Browser(report,m.checkout));
});

test('R244 · validar el plan UNI y sus fuentes originales en el checkout completo',async()=>{
 const {execFileSync}=await import('node:child_process');
 const root='qa/certification/rdg/';
 const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs',root+'validate.mjs',root+'plans/ESPANOL-01-Idea-principal-UNI.json','--uni']));
 assert.equal(result.status,'PASS_STRUCTURAL');
 assert.equal(result.block_id,'ESPANOL-01');
 assert.ok(result.uni.length>0);
});

test('R244 · 450 identidades vigentes sin admisión por familia, fallo cerrado ante deriva',async()=>{
 const {readNativeLedger,loadFront}=await import('./incremental-index.mjs');
 const {materializeR244}=await import('./main-idea-r243-admission.mjs');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v244.json'));
 const front=checkpoint.fronts.find(x=>x.scope.subtopic==='Idea principal');
 const path=front.ledger_paths.at(-1);
 const data=JSON.parse(readFileSync(path));
 const ledger=await readNativeLedger(path);
 assert.equal(ledger.new_pass,309);
 assert.equal(ledger.total_pass,450);
 assert.equal(ledger.c09,'OPEN');
 const index=await loadFront(front);
 assert.deepEqual(index.counts,{selected:450,registered_pass:450,reusable:450,review:0,revalidation:0,new_pass:0});
 assert.equal(new Set(index.entries.map(r=>r.live_content_sha256)).size,450);
 for(const [mode,n] of Object.entries({quiz:9,clasificar:150,construir:150}))
  assert.equal(ledger.records.filter(r=>r.mode===mode).length,n);
 await assert.rejects(readNativeLedger(path,()=>Buffer.from(JSON.stringify(data)+' ')),/decision drift/);
 for(const change of [
  d=>d.publication_evidence.revision_docente='0'.repeat(40),
  d=>d.decisions[0].rubric_sha256='0'.repeat(64),
  d=>d.decisions[10].objective_ids=['IP-03'],
  d=>d.decisions.at(-1).content_hash='0'.repeat(64),
  d=>d.h_evidence.checkout='0'.repeat(40),
  d=>d.identity.collisions=1
 ]){
  const mutant=structuredClone(data);
  change(mutant);
  await assert.rejects(materializeR244(mutant));
 }
});

test('Idea principal · C09 enlaza la selección completa con el par publicado',async()=>{
 const {readNativeLedger}=await import('./incremental-index.mjs');
 const {createHash}=await import('node:crypto');
 const hash=data=>createHash('sha256').update(data).digest('hex');
 const read=file=>JSON.parse(readFileSync(file));
 const cursor=read('qa/certification/batch-state.json').rdg_continuity.current_checkpoint;
 const f=read(cursor).fronts.find(x=>x.scope.subtopic==='Idea principal');
 assert.equal(f.rdg_status,'RDG_READY');
 assert.equal(f.c09,'PASS');
 const plan=read(f.plan_path).route_specs[0];
 const games=(await Promise.all(f.ledger_paths.map(path=>readNativeLedger(path)))).flatMap(x=>x.records);
 assert.equal(games.length,450);
 assert.equal(new Set(games.map(q=>q.id)).size,450);
 const check=r=>{
  assert.equal(r.decision,'PASS');
  assert.equal(r.play.plan_sha256,hash(readFileSync(f.plan_path)));
  assert.equal(r.play.games_index,hash(JSON.stringify(games.map(x=>[x.id,x.content_hash]).sort((a,b)=>a[0]<b[0]?-1:1))));
  assert.equal(r.paa.pages.marker,r.paa.checkout);
  assert.equal(r.paa.ci.checkout,r.paa.checkout);
  assert.equal(r.paa.pages.conclusion,'success');
  assert.equal(r.paa.ci.conclusion,'success');
  assert.equal(r.paa.sha256,read('qa/certification/stem-adm-matrix-2026-12-16.json').ip_c09_e1.sha256);
  assert.deepEqual([r.games,r.study,r.simulacro,r.full_exam_enabled,r.teacher_status,r.empirical_status],[450,150,27,false,'PENDING','NOT_RUN']);
  assert.equal(new Set(r.exam.map(x=>x.id)).size,27);
  assert.deepEqual(r.coverage.map(x=>x.objective),plan.objectives.map(x=>x.id));
  for(const [i,{objective,lesson,transfer,profiles}] of r.coverage.entries()){
   assert.ok(plan.activities.find(x=>x.id===lesson).objective_ids.includes(objective));
   assert.ok(plan.transfer_tasks[i].objective_ids.includes(objective));
   assert.equal(transfer,'IP-T'+(i+1));
   for(const [j,level] of ['basico','intermedio','avanzado'].entries()){
    assert.equal(profiles[0].counts[j],games.filter(q=>q.level===(j?level:'principiante')&&q.objective_ids.includes(objective)).length);
    assert.equal(profiles[2].counts[j],r.exam.filter(q=>q.level===level&&q.objective===objective).length);
    assert.equal(r.coverage.reduce((n,x)=>n+x.profiles[1].counts[j],0),50);
    assert.equal(r.exam.filter(q=>q.level===level).length,9);
   }
  }
 };
 check(f.c09_integral_receipt);
 for(const mutate of [r=>r.paa.pages.marker='0'.repeat(40),r=>r.exam.pop(),r=>r.coverage[0].transfer='IP-T2',r=>r.coverage[2].profiles[1].counts[2]--]){
  const r=structuredClone(f.c09_integral_receipt);mutate(r);assert.throws(()=>check(r));
 }
});
