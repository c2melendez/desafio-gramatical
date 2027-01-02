// Individual admission only after the signed-off checkout and Pages evidence
// have been observed externally. An index or a browser run alone cannot admit.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {assembleDossiers} from './adjudication.mjs';
import {currentAdjudicationContexts,liveInventory,loadFront,materializeNativeDecisions} from './incremental-index.mjs';
import {VOCABULARY_REVIEW} from '../../../src/lib/rdg/vocabulary-candidate.ts';
const read=path=>JSON.parse(readFileSync(path));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const root='qa/certification/rdg/';
export async function prepareVocabulary(){
 const front=read(root+'continuity-v241.json').fronts.find(f=>f.r241_path);
 return assembleVocabulary(front);
}

export async function assembleVocabulary(front,successor=null,profile=VOCABULARY_REVIEW){
 const inference=['Adecuación y referente','Hiperonimia','Homonimia y polisemia','Morfosintaxis','Cohesión y coherencia','Sinónimos y antónimos','Categorías gramaticales','Inferencias','Lectura crítica','Lenguaje figurado','Lectura comparada','Análisis de textos','Genética','Biomoléculas','Independencia','Conectores','Corrección','Organización textual','Elisión y adición','Generalización e integración','Promedios','Probabilidad','Dispersión de datos','Tablas y gráficas','Potencias','MCD y MCM'].includes(front.scope.subtopic);
 if(inference)assert.ok(successor&&profile!==VOCABULARY_REVIEW);
 const contract=read(front.contract_path),dependencies=contract.dependency_hashes;
 const {current:context}=currentAdjudicationContexts(front.block_id,dependencies);
 const models=new Map(),index=await loadFront(front,undefined,scope=>liveInventory(scope,null,models,false,successor?'current':'VC-R242'));
 const receipts=[],records=[];
 for(const path of successor?[successor.path]:[front.r240_path,front.r241_path]){
  const bytes=readFileSync(path),source_sha256=hash(bytes);
  for(const r of successor?.records??JSON.parse(bytes).records){
   const {id,content_hash,objective_ids,sourceIds,PC,rubric,oracle_status}=r;
   const original=models.get(id),c=original.sourceContrast;
   const q=front.scope.subtopic==='Categorías gramaticales'?{...original,prompt:r.prompt,level:r.level,subtopic:front.scope.subtopic}:original;
   assert.equal(hash(JSON.stringify(original)),content_hash,id);
   assert.deepEqual(sourceIds,q.sourceIds);
   assert.equal(r.decision,'APTO');
   const selection=index.entries.find(e=>e.id===id);
   assert.deepEqual(objective_ids,read(selection.manifest).items.find(x=>x.id===id).objective_ids);
   const links=objective_ids.map(objective=>{
    const lesson=profile.lessons.find(x=>x.objectiveIds.includes(objective));
    const transfer=profile.transfer.find(x=>x.objectiveIds.includes(objective));
    assert.ok(lesson.bridge.length&&transfer.prompt&&!(q.passage??q.prompt??(["Conectores","Corrección","Organización textual","Elisión y adición","Generalización e integración"].includes(q.subtopic)?r.prompt:undefined)).includes(transfer.prompt));
    return {objective,lesson:lesson.id,transfer:transfer.id};
   });
   for(const [criterion,value] of Object.entries(rubric))receipts.push({
    ...context,receipt_id:id+'-'+criterion,kind:'INDIVIDUAL_CRITERION',id,criterion,content_sha256:content_hash,
    source_ref:path,source_sha256,...value,...(criterion==='B'?{oracle_status}:{})
   });
   records.push({id,area:front.scope.area,tema:front.scope.topic,subtema:q.subtopic,level:q.level,mode:successor?r.mode:'quiz',
    family:successor?r.family:id.slice(0,2),sourceIds,content_hash,objective_ids,links,PC,PF:successor?'NO_APLICA_JUEGOS':'OPTIONAL_GAME',rubric,oracle_status,
    criteria_revision:context.criteria_revision,criterion_revisions:Object.fromEntries(Object.keys(rubric).map(k=>[k,context.criteria_revision])),
    semantic_status:'REVIEW',dependency_hashes:dependencies,evidence_fingerprint:{id,hash:content_hash,source_sha256},
    stimulus:(q.passage??'')+'\n'+(successor?r.prompt:q.question),respuesta_esperada:successor?r.response:c.options[q.answer],explicacion_verificada:successor?r.explanation:c.explanation,
    variation_justification:rubric.G.reason,evidence_refs:[path,selection.manifest,front.contract_path,'scripts/audit-shared-review-browser.mjs'],
    oraculo_independiente:{status:oracle_status,mismatches:0,reason:rubric.B.reason}});
  }
 }
 const dossiers=assembleDossiers(index,receipts,context);
 assert.equal(new Set(records.map(r=>r.id)).size,inference?450:successor?414:36);
 return {records,native_index:index,native_dossiers:dossiers,native_context:context,models};
}

export function verifyPublication(prepared,receipt){
 const {publication_evidence:p,identity,observations,decisions,summary}=receipt;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.review_head,identity.play);
 assert.equal(p.published_sha,receipt.browser_checkout);
 assert.equal(p.published_sha,receipt.queue_checkout);
 assert.equal(identity.observations.length,36);
 assert.equal(observations.length,36);
 assert.equal(new Set(observations.map(x=>x.id)).size,36);
 for(const d of decisions){
  const record=prepared.records.find(r=>r.id===d.id);
  const q=prepared.models.get(d.id);
  const observation=observations.find(x=>x.id===d.id);
  assert.deepEqual(identity.observations.find(x=>x.id===d.id).collisions,[]);
  assert.equal(observation.content_sha256,record.content_hash);
  assert.deepEqual(observation.profiles.map(x=>x.profile).sort(),['desktop','mobile']);
  const isTriple=d.id.startsWith('m3-');
  for(const x of observation.profiles){
   assert.equal(x.engine,'chromium');
   const expected=q.sourceContrast.options.map((_,option)=>({option,correct:option===q.answer,...(isTriple?{incorrectSource:null}:{})}));
   if(isTriple)for(const incorrectSource of 'ABC')expected.push({option:q.answer,incorrectSource,correct:false});
   assert.deepEqual(x.paths,expected);
  }
 }
 return materializeNativeDecisions(prepared,decisions,p,summary);
}
