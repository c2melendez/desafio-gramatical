// Admisión nativa individual de los sucesores R243 de Idea principal.
// La selección y el ledger nativos siguen siendo la autoridad. Sin publicación
// exacta observada no se materializa ninguna decisión.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {assembleDossiers} from './adjudication.mjs';
import {currentAdjudicationContexts,liveInventory,loadFront,materializeNativeDecisions,admitIdeaPages} from './incremental-index.mjs';
import {reconcileIdeaPreview} from './reading-composition-review.mjs';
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
 const dossiers=[read(PATHS.basicDossier),read(front.idea_r243_remaining_adjudication_path)];
 const receipts=[],records=[],pending=[];
 for(const dossier of dossiers){
  const source_sha256=hash(readFileSync(dossier===dossiers[0]?PATHS.basicDossier:front.idea_r243_remaining_adjudication_path));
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
    source_ref:dossier===dossiers[0]?PATHS.basicDossier:front.idea_r243_remaining_adjudication_path,source_sha256,...value,...(criterion==='B'?{oracle_status:r.oracle_status}:{})
   });
   records.push({id:r.id,area:'espanol',tema:'Comprensión lectora',subtema:'Idea principal',level:q.level,mode:'quiz',family:'IP',
    sourceIds:[],content_hash:r.content_sha256,objective_ids:r.objective_ids,links,PC:r.PC,PF:r.PF,rubric:r.rubric,oracle_status:r.oracle_status,
    criteria_revision:context.criteria_revision,criterion_revisions:Object.fromEntries(CRITERIA.split('').map(k=>[k,context.criteria_revision])),
    semantic_status:'REVIEW',dependency_hashes:dependencies,evidence_fingerprint:{id:r.id,hash:r.content_sha256,source_sha256},
    stimulus:q.passage+'\n'+q.question,respuesta_esperada:q.options[q.answer],explicacion_verificada:q.explanation,
    variation_justification:r.rubric.G.reason,evidence_refs:[PATHS.basicDossier,front.idea_r243_remaining_adjudication_path,front.contract_path,'qa/certification/rdg/main-idea-r243-impact.mjs'],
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
  assert.equal(d.content_hash,record.content_hash);
  assert.equal(observation.content_sha256,record.content_hash);
  assert.deepEqual(observation.profiles.map(x=>x.profile).sort(),['desktop','mobile']);
  const expected=q.options.map((_,option)=>({option,correct:option===q.answer}));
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
