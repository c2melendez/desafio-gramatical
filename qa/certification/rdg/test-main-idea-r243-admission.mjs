import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {historicalIdea17,verifyPublication,PATHS} from './main-idea-r243-admission.mjs';
import {successorCandidates,sha256Json} from './main-idea-r243-impact.mjs';
import {readingSeedPool as readingPool} from '../../../src/lib/reading.ts';

const receipt=JSON.parse(readFileSync(PATHS.receipt,'utf8'));
const pass=JSON.parse(readFileSync(PATHS.admission,'utf8'));
// Reconstruye el estado previo a la admisión para verificar el recibo histórico.


test('R243 admisión nativa: 17 sucesores con Pages exacto, 19 pendientes y sin transferencia',async()=>{
 const prepared=await historicalIdea17();
 assert.equal(prepared.records.length,17);
 assert.equal(prepared.pending.length,19);
 assert.equal(new Set(prepared.records.map(r=>r.id)).size,17);
 assert.deepEqual(prepared.pending,prepared.pending.slice().sort());
 for(const r of prepared.records){
  assert.equal(r.subtema,'Idea principal');
  assert.equal(r.mode,'quiz');
  assert.deepEqual(r.objective_ids,['IP-03']);
  assert.equal(r.PF,'NO_APLICA_JUEGOS');
  assert.equal(r.oracle_status,'VERIFIED');
  assert.equal(r.semantic_status,'REVIEW');
  assert.deepEqual(r.links.map(x=>x.objective),['IP-03']);
  assert.ok(r.links[0].lesson&&r.links[0].transfer);
  assert.equal(Object.keys(r.rubric).sort().join(''),'ABCDEFGH');
  assert.ok(Object.values(r.rubric).every(c=>c.score>=3));
 }
 const admission=verifyPublication(prepared,receipt);
 assert.deepEqual(admission,pass);
 assert.equal(admission.new_pass,17);
 assert.equal(admission.prior_pass,0);
 assert.equal(admission.total_pass,17);
 assert.ok(admission.records.every(r=>r.semantic_status==='PASS_SEMANTIC'&&r.technical_status==='PASS'&&r.evidence_level==='E1'));
 assert.ok(admission.records.every(r=>r.teacher_status==='PENDING'&&r.empirical_status==='NOT_RUN'));
});

test('R243 admisión nativa: rechaza publicación desfasada, huella, perfiles, decisión y H ajenos',async()=>{
 const prepared=await historicalIdea17();
 const clone=()=>structuredClone(receipt);
 let bad=clone();bad.publication_evidence.published_sha='0'.repeat(40);
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.publication_evidence.provider='render';
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.publication_evidence.deploy_status='FAILURE';
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.publication_evidence.revision_docente='1'.repeat(40);
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.observations[0].content_sha256='0'.repeat(64);
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.observations[0].profiles.pop();
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.observations[0].profiles[0].engine='firefox';
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.observations[0].profiles[0].paths[0].correct=!bad.observations[0].profiles[0].paths[0].correct;
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.decisions.pop();
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.decisions[0].decision='REVIEW';
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.decisions[0].content_hash='0'.repeat(64);
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.summary.new_pass=18;
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.summary.prior_pass=1;
 assert.throws(()=>verifyPublication(prepared,bad));
 bad=clone();bad.identity.observations[0].content_sha256='0'.repeat(64);
 assert.throws(()=>verifyPublication(prepared,bad),/identidad/);
 bad=clone();bad.h_evidence.checkout='1'.repeat(40);
 assert.throws(()=>verifyPublication(prepared,bad),/H de otro checkout/);
 bad=clone();bad.h_evidence.run++;
 assert.throws(()=>verifyPublication(prepared,bad),/otra ejecución/);
 bad=clone();bad.h_evidence.job++;
 assert.throws(()=>verifyPublication(prepared,bad),/otro trabajo/);
 bad=clone();bad.h_evidence.artifact_name='m0-auditoria';
 assert.throws(()=>verifyPublication(prepared,bad),/otro instrumento/);
 bad=clone();bad.h_evidence.artifact_digest='sha256:zz';
 assert.throws(()=>verifyPublication(prepared,bad));
});

// Semillas históricas del recibo de 17, previas a la revisión de las otras 19.
test('R243 banco histórico: los 17 admitidos se sirven por huella y los 19 pendientes conservan la predecesora',()=>{
 const candidates=new Map(successorCandidates().map(q=>[q.id,q]));
 const items=['principiante','intermedio','avanzado']
  .flatMap(level=>readingPool(level,'Idea principal','quiz'))
  .filter(item=>candidates.has(item.id));
 const served=items.filter(item=>sha256Json(item)===sha256Json(candidates.get(item.id)));
 const pending=items.filter(item=>!served.includes(item));
 assert.equal(items.length,36,'los 36 sucesores deben estar en el banco servido');
 assert.equal(served.length,17,'solo la cohorte admitida se sirve con su huella de sucesor');
 assert.equal(pending.length,19,'los 19 pendientes conservan la huella de su predecesora');
 assert.ok(served.every(item=>item.level==='avanzado'),'la cohorte admitida es la de avanzados');
 assert.ok(pending.every(item=>item.level!=='avanzado'),'los pendientes son básicos e intermedios');
});

test('IP-03 · 19 sucesores publicados, sin contar dos veces las 17 bases previas',async()=>{
 const {prepareIdea}=await import('./main-idea-r243-admission.mjs');
 const prepared=await prepareIdea();
 const current=JSON.parse(readFileSync(PATHS.receipt.replace('m2-receipt','19-receipt')));
 const accepted=verifyPublication(prepared,current);
 assert.deepEqual(accepted,JSON.parse(readFileSync(PATHS.admission.replace('243-pass','243-19-pass'))));
 assert.equal(new Set([...pass.records,...accepted.records].map(x=>x.id)).size,36);
 for(const mutate of [r=>r.h_evidence.job++,r=>r.observations[0].profiles.pop(),r=>r.decisions[0].content_hash='0'.repeat(64)]){
  const bad=structuredClone(current);mutate(bad);assert.throws(()=>verifyPublication(prepared,bad));
 }
});

test('IP-03 · 105 composiciones publicadas, cobertura individual y fallo cerrado ante mutaciones',async()=>{
 const {loadFront,readNativeLedger}=await import('./incremental-index.mjs');
 const {materializeCompositions,assessComposition}=await import('./main-idea-r243-admission.mjs');
 const front=JSON.parse(readFileSync('qa/certification/rdg/continuity-v243.json')).fronts.find(x=>x.scope.subtopic==='Idea principal');
 const path=front.ledger_paths.at(-1);
 const data=JSON.parse(readFileSync(path));
 const result=await readNativeLedger(path);
 assert.equal(result.total_pass,141);
 assert.equal(result.records.filter(x=>x.sourceIds.length===2).length,55);
 assert.equal(result.records.filter(x=>x.sourceIds.length===3).length,50);
 const index=await loadFront(front);
 assert.equal(index.counts.reusable,141);
 assert.equal(index.counts.review,309);
 assert.equal(index.counts.selected,450);
 assert.ok(index.entries.filter(e=>e.queue==="REVISION_SEMANTICA").every(e=>e.manifest.endsWith("-R244.json")));
 assert.equal(index.counts.revalidation,0);
 const wrong=structuredClone(data);
 wrong.decisions[0].content_hash='0'.repeat(64);
 await assert.rejects(()=>readNativeLedger(path,()=>Buffer.from(JSON.stringify(wrong))),/decision drift/);
 await assert.rejects(()=>materializeCompositions(wrong),/decision hash/);
 await assert.rejects(()=>materializeCompositions(data,p=>p.endsWith('-triples.json')?Buffer.from('{}'):readFileSync(p)),/M4 triples/);
 const {readingPool}=await import('../../../src/lib/reading.ts');
 const models=new Map(readingPool('intermedio','Idea principal','quiz').map(q=>[q.id,q]));
 const q=[...models.values()].find(x=>x.sourceIds?.length===3);
 for(const change of [x=>x.answer=(x.answer+1)%4,x=>x.sourceIds.reverse(),x=>x.explanation='',x=>x.options[1]=x.options[0]]){
  const mutant=structuredClone(q);change(mutant);
  assert.throws(()=>assessComposition(mutant,models,new Set()));
 }
});

test('El índice común no carga adaptadores IP que requieren URL de Node en consumidores DOM',async()=>{
 const {execFileSync}=await import('node:child_process');
 const probe=`
  import {URL as NativeURL} from 'node:url';
  globalThis.URL=class DOMURL{constructor(path,base){this.href=new NativeURL(path,base).href}};
  const {currentCheckpoint}=await import('./qa/certification/rdg/incremental-index.mjs');
  if(!currentCheckpoint().fronts.length)throw Error('checkpoint');
 `;
 execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',probe]);
});
