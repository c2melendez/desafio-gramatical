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
