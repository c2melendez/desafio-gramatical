// Admisión nativa individual de los sucesores R243 de Idea principal.
// La selección y el ledger nativos siguen siendo la autoridad. Sin publicación
// exacta observada no se materializa ninguna decisión.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {assembleDossiers} from './adjudication.mjs';
import {currentAdjudicationContexts,liveInventory,loadFront,materializeNativeDecisions,admitIdeaPages} from './incremental-index.mjs';
import {IDEA_CUES} from './main-idea-r243-remaining.mjs';
import {resolveIdeaSources,splitReadings,shape,reconcileIdeaPreview} from './reading-composition-review.mjs';
import {successorCandidates} from './main-idea-r243-impact.mjs';
import {MAIN_IDEA_REVIEW} from '../../../src/lib/rdg/main-idea-review.ts';

const read=path=>JSON.parse(readFileSync(path));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const root='qa/certification/rdg/';
export const PATHS=Object.freeze({
 continuity:root+'continuity-v242.json',
 basicDossier:root+'evidence/ESPANOL-01-Idea-principal-R243-basic-successors-adjudication.json',
 receipt:root+'evidence/ESPANOL-01-Idea-principal-R243-m2-receipt.json',
 admission:root+'evidence/ESPANOL-01-Idea-principal-R243-pass.json'
});
const CRITERIA='ABCDEFGH';

export function ideaFront(){
 const checkpoint=read(PATHS.continuity);
 const front=checkpoint.fronts.find(f=>f.scope?.subtopic==='Idea principal');
 if(!front)throw Error('frente Idea principal ausente');
 return front;
}

export async function prepareIdea({front=ideaFront()}={}){
 return prepare(front,null);
}

// Exercise the same 7.11 assembler against a projected selection. Never expose
// the synthetic live index or any materializable decisions to the caller.
export async function previewIdeaDossiers(){
 const {manifest}=await reconcileIdeaPreview();
 const result=await prepare(ideaFront(),manifest);
 return {active:false,new_pass:0,pending:result.pending,
  preserved:result.native_index.counts.reusable,
  candidates:result.records.map(({id,content_hash,objective_ids,semantic_status})=>
   ({id,content_hash,objective_ids,semantic_status}))};
}

// El recibo de 17 se contrasta contra su selección y fuentes originales.
export async function historicalIdea17(){
 const front={...ideaFront(),selection_paths:[root+'selections/ESPANOL-01-Idea-principal-R243-quiz.json'],
  ledger_paths:[],registered_pass:0,remaining:36};
 return prepare(front,null,true);
}
async function prepare(front,preview,historical=false){
 const contract=read(front.contract_path),dependencies=contract.dependency_hashes;
 const {current:context}=currentAdjudicationContexts(front.block_id,dependencies);
 const models=new Map();
 const load=path=>preview&&path===front.selection_paths[0]?JSON.stringify(preview):readFileSync(path);
 const index=await loadFront(front,load,async scope=>{
  const inventory=await liveInventory(scope,null,models);
  if(historical){
   const {readingSeedPool}=await import('../../../src/lib/reading.ts');
   for(const level of ['principiante','intermedio','avanzado'])for(const q of readingSeedPool(level,scope.subtopic,'quiz')){
    assert.ok(inventory.has(q.id),q.id);
    inventory.set(q.id,hash(JSON.stringify(q)));
    models.set(q.id,q);
   }
  }
  if(preview)for(const q of successorCandidates()){
   assert.ok(inventory.has(q.id),q.id);
   inventory.set(q.id,hash(JSON.stringify(q)));
   models.set(q.id,q);
  }
  return inventory;
 });
 const entries=new Map(index.entries.map(e=>[e.id,e]));
 const sources=[PATHS.basicDossier,front.idea_r243_remaining_adjudication_path];
 return assembleIdea(front,entries,models,index,context,dependencies,load,
  sources.map(path=>({path,records:read(path).records})),[...sources,front.contract_path,root+'main-idea-r243-impact.mjs']);
}

function assembleIdea(front,entries,models,index,context,dependencies,load,dossiers,refs){
 const receipts=[],records=[],pending=[];
 for(const dossier of dossiers){
  const source_sha256=hash(load(dossier.path));
  for(const r of dossier.records){
   const q=models.get(r.id),entry=entries.get(r.id);
   if(!entry||entry.content_sha256!==r.content_sha256){pending.push(r.id);continue;}
   assert.equal(hash(JSON.stringify(q)),r.content_sha256,r.id);
   assert.equal(entry.live_content_sha256,r.content_sha256,r.id);
   if(entry.queue==='EVIDENCIA_VIGENTE')continue;
   const selectionItem=JSON.parse(load(entry.manifest)).items.find(x=>x.id===r.id);
   assert.ok(selectionItem,r.id);
   assert.deepEqual(r.objective_ids,selectionItem.objective_ids,r.id);
   const links=r.objective_ids.map(objective=>{
    const lesson=MAIN_IDEA_REVIEW.lessons.find(x=>x.objectiveIds.includes(objective));
    const transfer=MAIN_IDEA_REVIEW.transfer.find(x=>x.objectiveIds.includes(objective));
    assert.ok(lesson?.bridge?.length&&transfer?.prompt&&!q.passage.includes(transfer.prompt),'vínculo Repaso ausente '+r.id);
    return {objective,lesson:lesson.id,transfer:transfer.id};
   });
   for(const [criterion,value] of Object.entries(r.rubric))receipts.push({
    ...context,receipt_id:r.id+'-'+criterion,kind:'INDIVIDUAL_CRITERION',id:r.id,criterion,content_sha256:r.content_sha256,
    source_ref:dossier.path,source_sha256,...value,...(criterion==='B'?{oracle_status:r.oracle_status}:{})
   });
   records.push({id:r.id,area:'espanol',tema:'Comprensión lectora',subtema:'Idea principal',level:q.level,mode:dossier.presentation?r.mode:'quiz',family:'IP',
    sourceIds:q.sourceIds??[],content_hash:r.content_sha256,objective_ids:r.objective_ids,links,PC:r.PC,PF:r.PF,rubric:r.rubric,oracle_status:r.oracle_status,
    criteria_revision:context.criteria_revision,criterion_revisions:Object.fromEntries(CRITERIA.split('').map(k=>[k,context.criteria_revision])),
    semantic_status:'REVIEW',dependency_hashes:dependencies,evidence_fingerprint:{id:r.id,hash:r.content_sha256,source_sha256},
    stimulus:q.passage+'\n'+(dossier.presentation?r.prompt:q.question),respuesta_esperada:dossier.presentation?r.response:q.options[q.answer],explicacion_verificada:dossier.presentation?r.explanation:q.explanation,
    variation_justification:r.rubric.G.reason,evidence_refs:refs,
    oraculo_independiente:{status:r.oracle_status,mismatches:0,reason:r.rubric.B.reason}});
  }
 }
 assert.equal(new Set(records.map(r=>r.id)).size,records.length,'ID duplicado');
 const native_dossiers=assembleDossiers(index,receipts,context);
 const submit=native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION;
 assert.equal(submit,records.length,'expedientes no completos: '+submit+' de '+records.length);
 return {records,native_index:index,native_dossiers,native_context:context,models,pending:pending.sort()};
}

export function verifyPublication(prepared,receipt){
 const {publication_evidence:p,identity,observations,decisions,summary,h_evidence:h}=receipt;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.review_head,identity.play);
 assert.equal(p.published_sha,receipt.browser_checkout);
 assert.equal(p.published_sha,receipt.queue_checkout);
 assert.ok(h&&h.checkout===p.checkout,'H de otro checkout');
 assert.equal(h.run,p.production_ci,'H de otra ejecución');
 assert.equal(h.job,p.browser_job,'H de otro trabajo');
 assert.equal(h.artifact_name,'m4-real-browser-privacy-accessibility','H de otro instrumento');
 assert.match(h.artifact_digest,/^sha256:[a-f0-9]{64}$/);
 assert.match(h.reading_successors_sha256,/^[a-f0-9]{64}$/);
 assert.ok([h.run,h.job,h.artifact].every(n=>Number.isSafeInteger(n)&&n>0));
 const ids=prepared.records.map(r=>r.id).sort();
 assert.equal(identity.observations.length,ids.length);
 assert.equal(observations.length,ids.length);
 assert.equal(decisions.length,ids.length);
 assert.deepEqual(observations.map(x=>x.id).sort(),ids);
 for(const id of ids){
  const identityRow=identity.observations.find(x=>x.id===id);
  assert.ok(identityRow&&identityRow.content_sha256===prepared.records.find(r=>r.id===id).content_hash,'identidad '+id);
 }
 for(const d of decisions){
  const record=prepared.records.find(r=>r.id===d.id);
  const q=prepared.models.get(d.id);
  const observation=observations.find(x=>x.id===d.id);
  assert.ok(record&&q&&observation,'sucesor ausente '+d.id);
  assert.equal(d.decision,'PASS_SEMANTIC');
  assert.equal(d.content_hash,record.content_hash,'decision hash '+d.id);
  assert.equal(observation.content_sha256,record.content_hash);
  assert.deepEqual(observation.profiles.map(x=>x.profile).sort(),['desktop','mobile']);
  const triple=q.sourceIds?.length===3;
  const expected=q.options.map((_,option)=>({option,...(triple?{incorrectSource:null}:{}),correct:option===q.answer}));
  if(triple)for(const incorrectSource of 'ABC')expected.push({option:q.answer,incorrectSource,correct:false});
  for(const x of observation.profiles){
   assert.equal(x.engine,'chromium');
   assert.deepEqual(x.paths,expected,x.profile+' '+d.id);
  }
 }
 assert.equal(summary.prior_pass,prepared.native_index.counts.registered_pass);
 assert.equal(summary.registered_pass,summary.prior_pass+summary.new_pass);
 assert.equal(summary.new_pass,ids.length);
 return materializeNativeDecisions(prepared,decisions,p,summary,admitIdeaPages);
}

// R243 · adjudicación de composiciones. Las decisiones se leen del recibo
// fijado por readNativeLedger. Ninguna puntuación activa un ID por sí sola.
const prefix=root+'evidence/ESPANOL-01-Idea-principal-R243-';
const files={
 '19-receipt':'cc4e65077f70e58ba4107c6a5906ee63f843119ef1f81a2d052c9dc92eca5654',
 pairs:'873a82b116223d1be0b2c532e3c7dc726569a7219fcbd28af097816326e010f0',
 triples:'c3aebd7ac068f9c1aee77cc7fb405b9df682579f7ef8125e3d0c09677f01bc4c'
};
const sourcePath=k=>prefix+k+'.json';
export function assessComposition(q,models,seen){
 const {id,sourceIds:ids,passage,options,question,level}=q;
 const n=ids.length;
 assert.ok([2,3].includes(n)&&id.startsWith('m'+n+'-reading-idea-principal-quiz-'+level+'-'),id);
 assert.equal(new Set(ids).size,n,id);
 const meaning=resolveIdeaSources(passage,options,IDEA_CUES);
 const target=splitReadings(meaning);
 const signature=ids.slice().sort().join('|');
 assert.ok(!seen.has(signature),'permutación '+id);
 const texts=passage.split(n===2?/LECTURA [AB] — /:/FUENTE [ABC]\n/).slice(1);
 const tasks=question.split(/ [ABC]: /).slice(1);
 const feedback=q.explanation.replace(/ Una respuesta parcial no basta\.$/,'').split(/(?:Texto )?[ABC]: /).slice(1);
 for(const values of [texts,tasks,feedback])assert.equal(values.length,n,id);
 for(const [i,s] of ids.entries()){
  const base=models.get(s);
  assert.ok(base&&!base.sourceIds&&base.level===level&&base.subtopic==='Idea principal',s);
  const original=base.passage.replace('misma exposición a luz','misma exposición a la luz')
   .replace('esta actividad «sembraron curiosidad»','esta actividad «sembró curiosidad»');
  assert.equal(texts[i].trim(),original,s);
  assert.ok(tasks[i].startsWith(base.question),s);
  assert.ok(target[i].endsWith(base.options[base.answer]),s);
  assert.ok(feedback[i].trim().length>=28,s);
 }
 assert.equal(meaning,options[q.answer],id);
 if(n===3)assert.deepEqual(q.sourceContrast,{options,explanation:q.explanation});
 assert.equal(shape(options),n===2?'00/10/01/11':'000/110/101/011',id);
 for(const size of [v=>v.length,v=>v.trim().split(/\s+/).length])assert.equal(new Set(options.map(size)).size,1,id);
 const wrong=options.map(o=>splitReadings(o).map((v,i)=>v===target[i]?'':'ABC'[i]).join(''));
 assert.deepEqual(wrong.slice().sort(),n===2?['','A','AB','B']:['','AB','AC','BC']);
 const levelTask={principiante:'identificar la información expresa y descartar añadidos',
  intermedio:'conectar datos y límites de interpretación',
  avanzado:'distinguir las condiciones de validez de la conclusión y la atribución excesiva'}[level];
 assert.ok(levelTask);
 const score=reason=>({score:3,reason});
 seen.add(signature);
 const rubric={
  A:score('IP-03 · comparar la cobertura y fidelidad de las síntesis de '+ids.join(', ')+'. Guía Pre-U 2026, p. 5.'),
  B:{score:4,reason:'Resolución independiente de cada pasaje con resolveIdeaSources. Única combinación compatible: '+meaning},
  C:score('Fuentes contradichas por opción en orden: '+wrong.map(x=>x||'ninguna').join(' / ')+'. Contrastes equilibrados en palabras y caracteres.'),
  D:score('Cada lectura tiene su pregunta y dos interpretaciones distinguibles. Se mantienen el orden y las etiquetas de las '+n+' fuentes.'),
  E:score('El contraste de cada fuente permite localizar el error de la combinación. '+feedback.map(x=>x.trim()).join(' ')),
  F:score(level+' · '+levelTask+' en '+n+' textos. La síntesis debe respetar cada restricción.'),
  G:score('Consolidación con una combinación distinta de fuentes, sin contar permutaciones: '+signature+'. La tarea exige resolver los contrastes en conjunto.'),
  H:score('M4 18075160800 · Chromium escritorio y móvil, cuatro opciones por perfil'+(n===3?' y rechazo de cada error aislado A, B y C.':'.')+' Sin observación física.')
 };
 return {id,content_sha256:hash(JSON.stringify(q)),objective_ids:['IP-03'],oracle_status:'VERIFIED',rubric,
  PC:'IP-A3 → IP-T3: comparar síntesis por cobertura y fidelidad en cada lectura.',PF:'NO_APLICA_JUEGOS'};
}

export async function materializeCompositions(data,load=readFileSync){
 const get=k=>{
  const bytes=load(sourcePath(k));
  assert.equal(hash(bytes),files[k],'IP-03 M4 '+k);
  return JSON.parse(bytes);
 };
 const proof=get('19-receipt'),front=ideaFront();
 front.ledger_paths.push(sourcePath('19-pass'));
 front.selection_paths.push(root+'selections/ESPANOL-01-Idea-principal-R243-composed.json');
 const models=new Map();
 const index=await loadFront(front,load,scope=>liveInventory(scope,null,models));
 const dependencies=JSON.parse(load(front.contract_path)).dependency_hashes;
 const {current}=currentAdjudicationContexts(front.block_id,dependencies);
 const entries=new Map(index.entries.map(x=>[x.id,x]));
 const seen=new Set(),observations=[];
 const dossiers=['pairs','triples'].map(k=>{
  const h=get(k);
  assert.equal(h.checkout,proof.browser_checkout);
  assert.equal(h.new_pass,0);
  const ids=new Set(h.records.map(r=>r.id));
  assert.equal(ids.size,k==='pairs'?55:50);
  const records=[];
  for(const id of ids){
   const q=models.get(id),r=assessComposition(q,models,seen);
   const profiles=h.records.filter(x=>x.id===id);
   for(const row of profiles)assert.equal(row.content_sha256,r.content_sha256,id);
   observations.push({id,content_sha256:r.content_sha256,profiles});
   records.push(r);
  }
  return {path:sourcePath(k),records};
 });
 const prepared=assembleIdea(front,entries,models,index,current,dependencies,load,dossiers,
  [...Object.keys(files).map(sourcePath),front.contract_path,root+'reading-composition-review.mjs',root+'main-idea-r243-admission.mjs']);
 assert.deepEqual(prepared.pending,[]);
 assert.equal(prepared.records.length,105);
 const identity={...proof.identity,observations:observations.map(({id,content_sha256})=>({id,content_sha256}))};
 return verifyPublication(prepared,{...proof,identity,observations,decisions:data.decisions,summary:data.summary});
}

// R244 shares the native assembler. No submitted or published decision here.
export async function prepareR244({front,report,checkout,source,load=readFileSync}){
 const {confirmR244Browser,reviewRemaining,reviewItem}=await import('./main-idea-r244.mjs');
 const {items}=reviewRemaining();
 const paths=confirmR244Browser(report,checkout,items);
 const models=new Map();
 const index=await loadFront(front,load,scope=>liveInventory(scope,null,models));
 const dependencies=JSON.parse(load(front.contract_path)).dependency_hashes;
 const {current}=currentAdjudicationContexts(front.block_id,dependencies);
 const entries=new Map(index.entries.map(x=>[x.id,x]));
 const seen=new Set();
 const records=items.map(row=>{
  const {item:q,mode}=row;
  assert.deepEqual(models.get(q.id),q,q.id);
  const fingerprint=JSON.stringify([mode,q.sourceIds?.slice().sort()??[q.passage]]);
  assert.ok(!seen.has(fingerprint),'permutación de fuentes '+q.id);
  seen.add(fingerprint);
  return reviewItem(row,paths);
 });
 const prepared=assembleIdea(front,entries,models,index,current,dependencies,load,[{path:source,records,presentation:true}],
  [source,front.contract_path,front.plan_path,root+'main-idea-r244.mjs',root+'main-idea-r243-admission.mjs','src/lib/main-idea-r244.ts']);
 assert.deepEqual(prepared.pending,[]);
 assert.equal(prepared.records.length,309);
 return prepared;
}

// Reproduce las decisiones explícitas del recibo fijado, con el corte previo
// inmutable para evitar que las 309 decisiones se validen a sí mismas.
export async function materializeR244(data,load=readFileSync){
 const {gunzipSync}=await import('node:zlib');
 const {reviewRemaining,objectiveLinks}=await import('./main-idea-r244.mjs');
 const source=root+'evidence/ESPANOL-01-Idea-principal-R244-pass.json';
 const {publication_evidence:p,summary,decisions,identity,h_evidence:h}=data;
 assert.equal(data.scope,'ESPANOL-01');
 assert.equal(data.criteria_revision,'7.11');
 assert.equal(data.c09,'OPEN');
 assert.equal(p.provider,'github-pages');
 assert.equal(p.checkout,h.checkout);
 assert.equal(h.run,p.production_ci);
 assert.equal(h.job,p.browser_job);
 assert.equal(h.artifact,p.artifact);
 assert.equal(h.artifact_name,'m4-real-browser-privacy-accessibility');
 assert.equal(h.artifact_digest,'sha256:'+p.artifact_sha256);
 assert.equal(p.checkout,data.queue_checkout);
 assert.equal(p.checkout,identity.play);
 assert.match(identity.paa,/^[a-f0-9]{40}$/);
 assert.equal(identity.collisions,0);
 assert.equal(identity.distinct_stimuli,450);
 assert.equal(identity.play_ids,450);
 assert.equal(identity.observations.length,450);
 assert.equal(new Set(identity.observations.map(x=>x.stimulus_sha256)).size,450);
 assert.match(identity.index_sha256,/^[a-f0-9]{64}$/);
 assert.ok(identity.question_bank>0&&identity.game_bank>0);
 for(const key of ['queue_sha256','pages_artifact_sha256'])assert.match(p[key],/^[a-f0-9]{64}$/);
 for(const key of ['queue_artifact','pages_artifact'])assert.ok(Number.isSafeInteger(p[key])&&p[key]>0);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const front=JSON.parse(load(root+'continuity-v243.json')).fronts.find(f=>f.block_id===data.scope&&f.scope.subtopic==='Idea principal');
 assert.equal(hash(load(front.selection_paths.at(-1))),data.selection_sha256);
 const prepared=await prepareR244({front,report:JSON.parse(bytes),checkout:p.checkout,source,load});
 const witnesses=new Map(identity.observations.map(x=>[x.id,x]));
 assert.equal(witnesses.size,450);
 for(const entry of prepared.native_index.entries){
  assert.equal(witnesses.get(entry.id)?.content_sha256,entry.live_content_sha256,entry.id);
  assert.match(witnesses.get(entry.id).stimulus_sha256,/^[a-f0-9]{64}$/);
 }
 assert.equal(prepared.native_index.counts.reusable,141);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(decisions.length,prepared.records.length);
 const rows=new Map(reviewRemaining().items.map(x=>[x.item.id,{...x,objectives:objectiveLinks(x.item,x.mode)}]));
 for(const record of prepared.records){
  const d=decisions.find(x=>x.id===record.id);
  assert.equal(d?.rubric_sha256,hash(JSON.stringify(record.rubric)),record.id);
  assert.equal(d?.mode,record.mode,record.id);
  assert.equal(d?.level,record.level,record.id);
  assert.equal(d?.stimulus_sha256,hash(record.stimulus),record.id);
 }
 const result=materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitIdeaPages(...args,rows));
 return {...data,...result};
}
