// Incremental index of existing evidence; this does NOT adjudicate or promote any exercise.
import {assessCellR147} from '../../../src/lib/science-cell-r147-oracle.ts';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {beforeGenetics,scopedReviewDependency,cellHistoricalBlob,historicalR229Compatibility,cellR229ProviderBytes} from './route-scope-compatibility.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {sameScope,assertRdgContract} from '../select-frozen.mjs';
import {assembleDossiers,operationsReceipts,operationsR99Receipts,operationsR113Receipts,operationsR126Receipts,operationsR127Receipts,operationsR130Receipts,operationsR134Receipts,operationsR155Receipts,operationsR157Receipts,operationsR159Receipts,validCriterionRevisions,admitReviewedRecords} from './adjudication.mjs';
import {validAttempt,playBatches,runFronts,scopeKey,nativeAdmissionCandidate,nativeWorkAction,validateWorkQueue} from './production-batches.mjs';
import {executeOperationsB} from './operations-b-executor.mjs';
import {planStem05Review,observeNativeM0,planStem03Overlap,bindOperationsIndex,bindCriterionImpactContext,observeOperationsDependencyEvidence,observeOperationsBReceipts} from './criterion-impact.mjs';
import {operationsR138Receipts} from './operations-r138-adjudication.mjs';
import {operationsR161Receipts,operationsR166Receipts} from './operations-r161-admission.mjs';
import {operationsR167Receipts} from './operations-r167-classification-ce.mjs';
import {operationsR223Receipts} from './operations-r223-adjudication.mjs';
const need=(condition,message)=>{if(!condition)throw Error(message)};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);

// Reuse the live inventory producer and the selector's exact item serialization.
export async function liveInventory(scope,locations=null,models=null,historical=false,revision='current'){
 if(!historical&&revision==='current'&&scope.area==='naturales'&&scope.topic==='Biología'&&scope.subtopic==='Biomoléculas')revision='CE01';
 const [{coverageRows},{pool}]=await Promise.all([import('../../../src/lib/coverage.ts'),import('../../../scripts/inventory-items.mjs')]);
 const current=new Map();
 if(revision==='VC-R242'&&scope.subtopic==='Vocabulario en contexto'){
  const {readingPoolR243}=await import('../../../src/lib/reading.ts');
  for(const row of coverageRows().filter(row=>sameScope(row,scope)))for(const q of readingPoolR243(row.level,scope.subtopic,row.mode)){
   need(!current.has(q.id),'duplicate historical VC ID');
   current.set(q.id,hash(JSON.stringify(q)));
   locations?.set(q.id,JSON.stringify([row.mode,row.level]));
   models?.set(q.id,q);
  }
  need(current.size===450,'R242 historical inventory');
  return current;
 }
 if(!historical&&revision==='current'&&scope.area==='matematicas'&&scope.topic==='Aritmética'&&['Proporciones','Fracciones','Porcentajes'].includes(scope.subtopic)){
  const select=scope.subtopic==='Porcentajes'?(await import('./percentages-selection.mjs')).selectPercentages:scope.subtopic==='Fracciones'?(await import('./fractions-selection.mjs')).selectFractions:(await import('./proportions-selection.mjs')).selectProportions;
  for(const item of select()){
   current.set(item.id,hash(JSON.stringify(item)));
   locations?.set(item.id,JSON.stringify([item.mode,item.level]));
   models?.set(item.id,item);
  }
  return current;
 }
 for(const row of coverageRows().filter(row=>sameScope(row,scope)))for(const item of pool(row,historical,revision)){
  need(typeof item.id==='string'&&item.id.length>0&&!current.has(item.id),'invalid or duplicate live ID: '+item.id);
  current.set(item.id,hash(JSON.stringify(item)));
  if(locations)locations.set(item.id,JSON.stringify([row.mode,row.level]));
  if(models)models.set(item.id,item);
 }
 need(current.size>0,'live inventory unavailable for scope');
 return current;
}

export function indexEvidence({scope,manifests,ledgers,dependencies,currentDependencies,currentItems}){
 need(currentItems instanceof Map,'live inventory required');
 need(sameScope(scope,scope),'invalid scope');
 const selected=new Map(),pass=new Map();
 for(const {path,data} of manifests){
  need(scopeKey(data.subtopic_scope)===scopeKey(scope),'manifest outside scope: '+path);
  for(const item of data.items){
   need(typeof item.id==='string'&&item.id.length>0&&hex(item.content_sha256),'invalid selection entry');
   need(!selected.has(item.id),'duplicate selection ID: '+item.id);
   selected.set(item.id,{...item,manifest:path});
  }
 }
 need(Object.keys(dependencies).length>0,'empty contract dependencies');
 const staleDeps=Object.entries(dependencies).filter(([k,v])=>!hex(v)||currentDependencies[k]!==v).map(([k])=>k);
 for(const {path,data} of ledgers)for(const f of data.records){
  if(f.semantic_status!=='PASS_SEMANTIC')continue;
  need(selected.has(f.id),'PASS outside selection: '+f.id);
  need(!pass.has(f.id),'duplicate PASS ID: '+f.id);
  const item=selected.get(f.id),reasons=[];
  if(scopeKey({area:f.area,topic:f.tema,subtopic:f.subtema})!==scopeKey(scope))reasons.push('SCOPE_MISMATCH');
  if(f.content_hash!==item.content_sha256)reasons.push('CONTENT_CHANGED');
  if(!validCriterionRevisions(f))reasons.push('CRITERIA_CHANGED');
  if(f.oracle_status!=='VERIFIED')reasons.push('ORACLE_NOT_VERIFIED');
  if(!f.rubric||Object.keys(f.rubric).sort().join('')!=='ABCDEFGH'||Object.values(f.rubric).some(v=>!Number.isInteger(v.score)||v.score<3||v.score>4||typeof v.reason!=='string'||!v.reason.trim()))reasons.push('RUBRIC_INCOMPLETE');
  if(!Array.isArray(f.reason_codes)||f.reason_codes.length)reasons.push('BLOCKING_REASON');
  if(!f.evidence_fingerprint||f.evidence_fingerprint.id!==f.id||(f.evidence_fingerprint.hash??f.evidence_fingerprint.content_hash)!==f.content_hash)reasons.push('FINGERPRINT_MISMATCH');
  const ledgerDrift=Object.entries(dependencies).filter(([k,v])=>f.dependency_hashes?.[k]!==v).map(([k])=>k);
  if(staleDeps.length||ledgerDrift.length)reasons.push('DEPENDENCY_CHANGED');
  pass.set(f.id,{ledger:path,reasons,ledgerDrift});
 }
 const entries=[...selected].map(([id,item])=>{
  const f=pass.get(id),live=currentItems.get(id),reasons=[...(f?.reasons??['NO_PASS_RECORD'])];
  if(live===undefined)reasons.push('LIVE_ID_MISSING');else if(live!==item.content_sha256)reasons.push('LIVE_CONTENT_CHANGED');
  // A dependency-only block must be explicit even for unadmitted IDs so the
  // 7.11 assembler can retain exact criterion receipts under trusted policy.
  const changed_dependencies=[...new Set([...staleDeps,...(f?.ledgerDrift??[])])].sort();
  if(changed_dependencies.length&&!reasons.includes('DEPENDENCY_CHANGED'))reasons.push('DEPENDENCY_CHANGED');
  const blocked=live!==item.content_sha256||staleDeps.length>0;
  return {id,content_sha256:item.content_sha256,live_content_sha256:live??null,manifest:item.manifest,ledger:f?.ledger??null,queue:blocked||f?.reasons.length?'REVALIDACION':!f?'REVISION_SEMANTICA':'EVIDENCIA_VIGENTE',reasons,...(changed_dependencies.length?{changed_dependencies}: {})};
 });
 const counts={selected:entries.length,registered_pass:pass.size,reusable:entries.filter(x=>x.queue==='EVIDENCIA_VIGENTE').length,revalidation:entries.filter(x=>x.queue==='REVALIDACION').length,review:entries.filter(x=>x.queue==='REVISION_SEMANTICA').length,new_pass:0};
 const current_dependency_hashes=Object.fromEntries(Object.keys(dependencies).map(path=>[path,currentDependencies[path]??null]));
 return {scope,counts,stale_dependencies:staleDeps,current_dependency_hashes,entries};
}
// Native compressed ledger encoding: decisions are explicit per ID; only the
// previously adjudicated, pinned individual dossier is reconstructed, never
// promoted from a family, CI result, or a REVIEW record without a decision.
const proportionsLedger='qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-P2-pass.json';
// Replay the signed-off decisions only. A newly generated queue cannot admit itself.
function materializeProportions(data,read){
 const p=data.publication_evidence;
 need(p.provider==='github-pages'&&p.revision_docente===p.published_sha&&p.published_sha==='17c712216eb8e886f73da321bcd6ee9b6a6efcc6'&&
  [p.pr_ci_status,p.production_ci_status,p.build_status,p.deploy_status].every(x=>x==='SUCCESS'),'Proporciones Pages');
 const pinned=(path,pin)=>{
  const bytes=read(path);
  need(hash(bytes)===pin,'Proporciones source drift '+path);
  return JSON.parse(bytes);
 };
 const manifest=pinned('qa/certification/rdg/selections/MATEMATICAS-01-Proporciones-R2.json',data.selection_sha256);
 const selected=new Map(manifest.items.map(x=>[x.id,x])),review=new Map(),positions=new Set();
 for(const [path,pin] of Object.entries(data.source_pins)){
  const source=pinned(path,pin);
  for(const row of source.records??source){
   need(!review.has(row.id),'duplicate Proporciones dossier');
   review.set(row.id,{row,path});
  }
 }
 need(data.decisions.length===450&&selected.size===450&&review.size===450,'Proporciones coverage');
 const records=data.decisions.map(([id,content_hash,scores,semantic_status,pos])=>{
  const item=selected.get(id),source=review.get(id),q=source?.row;
  need(selected.delete(id)&&review.delete(id)&&item.content_sha256===content_hash&&q.content_sha256===content_hash&&
   item.objective_ids.length===1&&item.objective_ids[0]===q.objective&&q.c09.status==='VERIFIED_PLAY_LINK'&&
   semantic_status==='PASS_SEMANTIC'&&q.criteria.B.oracle_status==='VERIFIED'&&
   Number.isInteger(pos)&&pos>0&&pos<=450&&!positions.has(pos),'Proporciones identity '+id);
  positions.add(pos);
  const rubric={},criterion_revisions={};
  for(const [i,key] of [...'ABCDEFGH'].entries()){
   const c=q.criteria[key];
   need(c.status==='ASSESSED_SUFFICIENT'&&[3,4].includes(c.score)&&String(c.score)===scores[i]&&c.reason.trim()&&c.evidence_ref,'Proporciones criterion '+id+key);
   rubric[key]={score:c.score,reason:c.reason};criterion_revisions[key]=data.criteria_revision;
  }
  return {id,content_hash,semantic_status,criteria_revision:data.criteria_revision,criterion_revisions,rubric,
   area:'matematicas',tema:'Aritmética',subtema:'Proporciones',level:q.level,mode:q.mode,objective_ids:item.objective_ids,PC:q.c09,
   teacher_status:data.teacher_status,empirical_status:data.empirical_status,reason_codes:[],oracle_status:q.criteria.B.oracle_status,
   dependency_hashes:manifest.rdg_contract.dependency_hashes,evidence_refs:[source.path],publication_evidence:p,
   evidence_fingerprint:{id,hash:content_hash,published_sha:p.published_sha,production_ci:p.production_ci,round_position:pos}};
 });
 return {...data,records};
}

const fractionsLedger='qa/certification/rdg/evidence/MATEMATICAS-01-Fracciones-P2-pass.json';
const percentagesLedger='qa/certification/rdg/evidence/MATEMATICAS-01-Porcentajes-P2-pass.json';
function materializeArithmetic(data,read,topic,observations){

 const path=`qa/certification/rdg/selections/MATEMATICAS-01-${topic}-R2.json`;
 const bytes=read(path),p=data.publication_evidence;
 need(hash(bytes)===data.selection_sha256,topic+' source drift');
 const manifest=JSON.parse(bytes),items=new Map(manifest.items.map(x=>[x.id,x]));
 need(p.provider==='github-pages'&&p.published_sha===p.revision_docente&&
  [p.pr_ci_status,p.production_ci_status,p.build_status,p.deploy_status].every(s=>s==='SUCCESS'),topic+' Pages');
 const positions=new Set();
 need(items.size===450&&data.decisions.length===items.size,topic+' coverage');
 const records=data.decisions.map(([id,content_hash,scores,semantic_status,pos])=>{
  const q=items.get(id);
  const reasons=observations?.get(id)??q?.reasons;
  need(items.delete(id)&&q.content_sha256===content_hash&&q.decision==='ACTIVATION_APPROVED_PENDING_PUBLICATION'&&
   q.scores===scores&&/^[34]{8}$/.test(scores)&&q.oracle_status==='VERIFIED'&&semantic_status==='PASS_SEMANTIC'&&
   Number.isInteger(pos)&&pos>0&&pos<=450&&!positions.has(pos),topic+' identity '+id);
  positions.add(pos);
  const rubric={},criterion_revisions={};
  for(const [i,key] of [...'ABCDEFGH'].entries()){
   need(reasons[key].trim(),topic+' criterion '+id+key);
   rubric[key]={score:Number(scores[i]),reason:reasons[key]};
   criterion_revisions[key]=data.criteria_revision;
  }
  return {id,content_hash,semantic_status,criteria_revision:data.criteria_revision,criterion_revisions,rubric,
   area:'matematicas',tema:'Aritmética',subtema:topic,level:q.level,mode:q.mode,objective_ids:q.objective_ids,
   PC:{status:'VERIFIED_PLAY_LINK',lesson:q.lesson,transfer:q.transfer},PF:'NO_APLICA_JUEGOS',
   teacher_status:data.teacher_status,empirical_status:data.empirical_status,reason_codes:[],oracle_status:q.oracle_status,
   dependency_hashes:manifest.rdg_contract.dependency_hashes,evidence_refs:[path],publication_evidence:p,
   evidence_fingerprint:{id,hash:content_hash,published_sha:p.published_sha,production_ci:p.production_ci,round_position:pos}};
 });
 return {...data,records};
}

export async function readNativeLedger(path,read=path=>readFileSync(path)){
 const bytes=read(path),data=JSON.parse(bytes);
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Lectura-critica-450-pass.json'){
  need(hash(bytes)==='706e7e2f016cc2b3d54734fa5e97cd9ca5076e2f4d1ebb27685a5cda43c9c07a','LC decision drift');
  const {materializeLC}=await import('./lc-admission.mjs');
  return materializeLC(data);
 }
 if(path==='qa/certification/rdg/evidence/NATURALES-01-Biomoleculas-450-pass.json'){
  need(hash(bytes)==='c4d39095761770d3014d58b9eec935b14d35d96ecb8974ee7f8d8c61aac0ae95','BM decision drift');
  const {materializeBM}=await import('./bm-admission.mjs');
  return materializeBM(data);
 }
 if(path==='qa/certification/rdg/evidence/NATURALES-01-Genetica-450-pass.json'){
  need(hash(bytes)==='8c1f6c3b224cee38b78c0bb9d9fafc24e8bc4dccabd73417216a96a60a6d6c10','GE decision drift');
  const {materializeGE}=await import('./ge-admission.mjs');
  return materializeGE(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json'){
  need(hash(bytes)==='e80d9837ca9064230f516901b3925af67695a5de0797617517109b850c0c387a','Conectores decision drift');
  const {materializeCN}=await import('./cn-admission.mjs');
  return materializeCN(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-03-Correccion-450-pass.json'){
  need(hash(bytes)==='bc8cc6b58be0cbf57fb850c164ad128c54cd7027d606e0908658174dc22f9c35','CO decision drift');
  const {materializeCO}=await import('./co-admission.mjs');
  return materializeCO(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json'){
  need(hash(bytes)==='b88646f022956e4568c44e30b557a3b81b6bb5cc8d775be0c72ac969f4e57426','Tablas y gráficas decision drift');
  const {materializeTG}=await import('./tg-admission.mjs');
  return materializeTG(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json'){
  need(hash(bytes)==='6d38dc68be31c961862a3d9922b67e203b0ef46aca41875ec433772fbb56c330','Dispersión de datos decision drift');
  const {materializeDD}=await import('./dd-admission.mjs');
  return materializeDD(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-01-MCD-MCM-450-pass.json'){
  need(hash(bytes)==='e39bbddf0bb29784fe409ccc35ac81651732fb1f2474c2a5c09077128c7e4801','MCD-MCM decision drift');
  const {materializeMC}=await import('./mc-admission.mjs');
  return materializeMC(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-01-Potencias-450-pass.json'){
  need(hash(bytes)==='bc566a363c0349b01f698300b16c6d3bbc27a91bef5930fcf0ba2faa7ac1bda9','PT decision drift');
  const {materializePT}=await import('./pt-admission.mjs');
  return materializePT(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-03-Generalization-450-pass.json'){
  need(hash(bytes)==='ca8a329525549e67ad33fca8c47a95bb307d69d214107f035e4943fa2af0633f','Generalización e integración decision drift');
  const {materializeGI}=await import('./gi-admission.mjs');
  return materializeGI(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json'){
  need(hash(bytes)==='8a9faac84b49743bde63d20645ecbb6f49af66691cd984831acf959e9ec466fb','Elisión y adición decision drift');
  const {materializeEA}=await import('./ea-admission.mjs');
  return materializeEA(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json'){
  need(hash(bytes)==='ea114929c9111b6ece4560b41c1cacb5553033ec1996c000f7ab0fe88f1efab9','Organización textual decision drift');
  const {materializeOT}=await import('./ot-admission.mjs');
  return materializeOT(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Figurative-450-pass.json'){
  need(hash(bytes)==='714fec91a552222cf32dafb16351213d2646c06047da803282a374b9c8f0d75d','Lenguaje figurado decision drift');
  const {materializeLF}=await import('./lf-admission.mjs');
  return materializeLF(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-TextAnalysis-450-pass.json'){
  need(hash(bytes)==='cfcd800d6734e8415fea286f9da6cf15a4390d07da201de0a5fbec7abcd12033','Análisis de textos decision drift');
  const {materializeAX}=await import('./ax-admission.mjs');
  return materializeAX(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Comparative-450-pass.json'){
  need(hash(bytes)==='c0eb8e45aa203697840edafe7dea770059d9e29179bca288e28ff32bc369db85','Lectura comparada decision drift');
  const {materializeCM}=await import('./cm-admission.mjs');
  return materializeCM(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Categories-450-pass.json'){
  need(hash(bytes)==='1ff33fd71e1f71cb0cd836c2636ce4332b15b2ecca4a921716bf21749565d0cd','CG decision drift');
  const {materializeCG}=await import('./cg-admission.mjs');
  return materializeCG(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Synonyms-450-pass.json'){
  need(hash(bytes)==='735d1164eacea64b7e03ba96629b537206effbb47ebcffabecc356b3d25f0357','SY decision drift');
  const {materializeSY}=await import('./sy-admission.mjs');
  return materializeSY(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Cohesion-450-pass.json'){
  need(hash(bytes)==='9fc9314d678f5e27becc917cf031e0a4be67c584eae577d823b986f71d8a7e71','CH decision drift');
  const {materializeCH}=await import('./ch-admission.mjs');
  return materializeCH(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Morphosyntax-450-pass.json'){
  need(hash(bytes)==='6fdcb1c6795dc248e95b1d5095c318685745e9acdb7b7fd072dad03920f18fd4','MF decision drift');
  const {materializeMF}=await import('./mf-admission.mjs');
  return materializeMF(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Hypernymy-450-pass.json'){
  need(hash(bytes)==='0d7c35de7ce4cfcc94a07414f09289ed8852c911d2c459ce792e34a777789eee','HY decision drift');
  const {materializeHY}=await import('./hy-admission.mjs');
  return materializeHY(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Homonymy-450-pass.json'){
  need(hash(bytes)==='a67a952838da279ab9859dd488184d9ffb840eed64904d5fce60b2c7b6820299','HP decision drift');
  const {materializeHP}=await import('./hp-admission.mjs');
  return materializeHP(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-02-Adequacy-450-pass.json'){
  need(hash(bytes)==='c1ee85c5e15d347930b291442f9a3b21f7c018c4b52d9d45206a51a59789952e','Adecuación y referente decision drift');
  const {materializeAR}=await import('./ar-admission.mjs');
  return materializeAR(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Inferencias-450-pass.json'){
  need(hash(bytes)==='bd476843bf8ddc447f1ac38e7a696c86e81b6724d61bfe425952a9e11d0b7089','Inferencias decision drift');
  const {materializeIN}=await import('./inference-admission.mjs');
  return materializeIN(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-04-Probabilidad-450-pass.json'){
  need(hash(bytes)==='007d169a9ac3739e58d70c9a7baa133d0de2c5df87da4d7ccab3027e43c17a3e','Probabilidad decision drift');
  const {materializePB}=await import('./pb-admission.mjs');
  return materializePB(data);
 }
 if(path==='qa/certification/rdg/evidence/MATEMATICAS-04-Promedios-450-pass.json'){
  need(hash(bytes)==='e5055462a1b786b6f564ca008730729a59d3b05a238ae4e248b4ba83510db0c2','Promedios decision drift');
  const {materializeAV}=await import('./av-admission.mjs');
  return materializeAV(data);
 }
 if(path==='qa/certification/rdg/evidence/SOCIALES-01-Independencia-450-pass.json'){
  need(hash(bytes)==='41b9c263c066db7920bafad66e06a743647e4a6903477fe28baf78853ad2ac20','Independencia decision drift');
  const {materializeIH}=await import('./ih-admission.mjs');
  return materializeIH(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R252-pass.json'){
  need(hash(bytes)==='78b3cd9517b37fa2656e74336f24a534ee68a00ffcbf175062a74a270c7bda96','R252 decision drift');
  const {materializeVC}=await import('./vocabulary-r252-admission.mjs');
  return materializeVC(data);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json'){
  need(hash(bytes)==='94ad0df79f628aeaa3271bee3ef992f1446734bda4f75afcd0765c2364f3b13e','R244 decision drift');
  const {materializeR244}=await import('./main-idea-r243-admission.mjs');
  return materializeR244(data,read);
 }
 if(path==='qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-composed-pass.json'){
  need(hash(bytes)==='3dc9a1d01457df7507a8896109f768c4d67507d6447b63e3719797f9a6e69242','IP-03 decision drift');
  const {materializeCompositions}=await import('./main-idea-r243-admission.mjs');
  return materializeCompositions(data,read);
 }
 if(path===fractionsLedger){
  need(hash(bytes)==='57ea9c4853ff7f63f2c148fa82b569aa60c2a627bf6edbf20e4cfd2ee2120ebe','Fracciones admission drift');
  return materializeArithmetic(data,read,'Fracciones');
 }
 if(path===percentagesLedger){
  need(hash(bytes)==='1130aa53d15fc1ccbbccfdf03895aead6db242a14418b1e79c28bada98a6acb8','Porcentajes admission drift');
  const {selectPercentages}=await import('./percentages-selection.mjs');
  const {inspect}=await import('./percentages-review.mjs');
  const observations=new Map(selectPercentages().map(q=>[q.id,inspect(q)]));
  return materializeArithmetic(data,read,'Porcentajes',observations);
 }
 if(path===proportionsLedger){
  need(hash(bytes)==='fb41779a5e43c75814a91b0e156903236253009befa90a6f9359ee21de89b823','Proporciones admission drift');
  return materializeProportions(data,read);
 }
 if(data.encoding!=='INDIVIDUAL_DECISIONS_WITH_PINNED_DOSSIERS')return data;
 if(path==="qa/certification/rdg/evidence/NATURALES-01-R230-pass.json")return materializeCellR230(data,read);
 need(path==='qa/certification/rdg/evidence/NATURALES-01-R210-pass.json'&&data.scope==='NATURALES-01'&&data.status==='NATIVE_PUBLISHED_SEMANTIC_ADMISSION'&&data.criteria_revision==='7.11','unsupported native ledger encoding');
 const proof=data.publication_evidence;
 need(proof.published_sha==='f64a28a7e06efc74c81b68042ce15b5041b6a7f3'&&proof.production_ci===46949309396&&proof.production_ci_status==='SUCCESS'&&proof.production_ci_job===143705923253&&proof.browser_job===143705922496&&proof.render_deploy==='dep-dc86ismk1f9s739sg9u0'&&proof.render_status==='LIVE_WHEN_OBSERVED'&&proof.pr_ci===46948788000&&proof.pr_ci_status==='SUCCESS'&&proof.review_head==='00f1e69184be77e5bcb889beafb64870fd39517f'&&proof.bilateral_run===46874155375,'unverified publication evidence');
 const required=['qa/certification/rdg/cell-r185-adjudication.ts','qa/certification/rdg/cell-r209-admission.ts','qa/certification/rdg/adjudication.mjs','qa/certification/rdg/selections/NATURALES-01-R205.json','qa/certification/rdg/continuity-v205.json','qa/certification/rdg/evidence/R142-reading-cell-publication-candidate.json','src/lib/science-cell-r205-activation.ts','qa/certification/rdg/contracts/NATURALES-01-R205.json'];
 need(Object.keys(data.source_blob_pins??{}).length===required.length,'incomplete dossier source pins');
 for(const p of required){const bytes=cellHistoricalBlob(p,data.source_blob_pins[p],read(p));need(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')===data.source_blob_pins[p],'stale dossier source '+p);}
 // Keep the pinned historical R209 bytes; the successor may only add the
 // narrowly scoped dependency check. A different modification is rejected.
 const original=read('qa/certification/rdg/cell-r209-admission.ts').toString('utf8');
 const derived=original.replace('import {readFileSync} from "node:fs";','import {readFileSync} from "node:fs";\nimport {scopedReviewDependency} from "./route-scope-compatibility.mjs";').replace('sha(readFileSync(p))===d,"R209 stale route dependency "','sha(scopedReviewDependency("NATURALES-01",p,d))===d,"R209 stale route dependency "');
 need(read('qa/certification/rdg/cell-r209-admission-r5.ts').toString('utf8')===derived,'R209 successor changed beyond scoped dependency');
 const {prepareCellAdmission}=await import('./cell-r209-admission-r5.ts');
 const prepared=await prepareCellAdmission(loadFront);
 need(prepared.authority==='NATIVE_ADMISSION_PROPOSAL_NO_PASS'&&prepared.records.length===375&&prepared.holds.length===75&&prepared.new_pass===0,'inconsistent dossier authority');
 need(data.decisions.length===375&&data.summary.remaining===75,'incomplete individual decisions');
 return {...data,records:materializeNativeDecisions(prepared,data.decisions,proof,data.summary).records};
}
// R230 extends the existing native admission reader with the published, individually adjudicated 75 successors.
async function materializeCellR230(data,read){
 const expectedProof={"published_sha":"14ece4c77f1634f5fc248b96552416a673746b49","production_ci":47110972178,"production_ci_status":"SUCCESS","production_ci_job":144269346359,"browser_job":144269347121,"render_deploy":"dep-dc8mf397lnhs73et71dg","render_status":"LIVE_WHEN_OBSERVED","review_head":"0f57955d6881be2a359d5a08c26782e1dd46818f","pr_ci":47110209441,"pr_ci_status":"SUCCESS","review_job":144266656994,"review_browser_job":144266657423,"observed_at":"2026-12-03","bilateral_run":47102496294,"bilateral_job":144239579380};
 const expectedPins={"qa/certification/rdg/adjudication.mjs":"b3f71ec18b2299094229e87221bb2a2013380262","qa/certification/rdg/cell-r185-adjudication.ts":"a67af74bec0505f2420203f21166bfc0030bb799","qa/certification/rdg/cell-r212-b-admission.ts":"387989a0900f3ec180b7a33b809f8aca53afb1ae","qa/certification/rdg/cell-r212-reviewed.ts":"7f716bc32875415d936774127f91234add03ab4f","qa/certification/rdg/continuity-v225.json":"253c4c3c34debee627c04123ac3bc13c851e66f7","qa/certification/rdg/contracts/NATURALES-01-R205.json":"0d26fe09890bda3a3b280ed1913058beefe5a799","qa/certification/rdg/evidence/NATURALES-01-R212-B-observed.json":"5c281e21d4410176733af8e3e15ec2faa42b4027","qa/certification/rdg/evidence/NATURALES-01-R212-H-current.json":"4579c140c0e9700c8d3a6ea755d6629e127b7019","qa/certification/rdg/route-scope-compatibility.mjs":"460f932b0091b5f349d5a4eac73f27542f267705","qa/certification/rdg/selections/NATURALES-01-R205.json":"8f560f89e19a8cf180efdc6357cd9888c452e869","scripts/inventory-items.mjs":"2832e6bac193dc4f4875ab64e9b5a46bcfe10397","src/lib/science-cell-r212-c-repair.ts":"c1d1202da7f31ec311b7960059eae05622dc62e8","src/lib/science-cell-r212-oracle.ts":"adb44f050b116c280c152b63d70b2550ac25ed1a","src/lib/science-cell-r229-provider.ts":"b31702c3e445ab13558c6c4586ffacd084be93a8","src/routes/naturales.tsx":"d5f4b0b977c3342a01dc4a2ae9d35f8f328c8110"};
 need(data.scope==='NATURALES-01'&&data.status==='NATIVE_PUBLISHED_SEMANTIC_ADMISSION'&&data.criteria_revision==='7.11'&&data.c09==='OPEN'&&data.summary.prior_pass===375&&data.summary.new_pass===75&&data.summary.registered_pass===450&&data.summary.remaining===0,'invalid R230 admission scope');
 need(Object.keys(data.publication_evidence??{}).length===Object.keys(expectedProof).length&&Object.entries(expectedProof).every(([k,v])=>data.publication_evidence[k]===v),'unverified R230 production publication');
 need(Object.keys(data.source_blob_pins??{}).length===Object.keys(expectedPins).length,'incomplete R230 pins');
 for(const [path,pin] of Object.entries(expectedPins)){const raw=read(path),bytes=path==='qa/certification/rdg/route-scope-compatibility.mjs'?historicalR229Compatibility(raw):cellR229ProviderBytes(path,raw);need(data.source_blob_pins[path]===pin&&createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')===pin,'stale R230 source '+path);}
 const manifestPath="qa/certification/rdg/selections/NATURALES-01-R230.json",manifest=JSON.parse(read(manifestPath));
 const front=JSON.parse(read('qa/certification/rdg/continuity-v225.json')).fronts.find(f=>f.block_id==='NATURALES-01');
 need(front.registered_pass===375&&front.ledger_paths.length===1&&manifest.items.length===75,'R230 selection/base');
 const indexed=await loadFront({...front,selection_paths:[...front.selection_paths,manifestPath],r229_selection_path:manifestPath},read);
 need(indexed.counts.selected===450&&indexed.counts.registered_pass===375&&indexed.counts.reusable===375&&indexed.counts.review===75&&indexed.counts.revalidation===0,'R230 native live partition');
 const [{assembleCellR212Reviewed},{scienceR229CandidatePool},{SCIENCE_LEVELS},{assessCellR212Successor}]=await Promise.all([import('./cell-r212-reviewed.ts'),import('../../../src/lib/science-cell-r229-provider.ts'),import('../../../src/lib/science-m1.ts'),import('../../../src/lib/science-cell-r212-oracle.ts')]);
 const dossiers=assembleCellR212Reviewed(read,true),byId=new Map(dossiers.records.map(r=>[r.id,r]));
 const live=new Map(SCIENCE_LEVELS.flatMap(l=>scienceR229CandidatePool('Biología','Célula',l,'construir')).map(q=>[q.id,q]));
 const contract=JSON.parse(read(front.contract_path)),dependencies=contract.dependency_hashes;
 need(byId.size===75&&dossiers.counts.SUBMIT_NATIVE_ADJUDICATION===75&&dossiers.new_pass===0,'incomplete R230 dossiers');
 const records=manifest.items.map(m=>{
  const d=byId.get(m.id),q=live.get(m.id);
  need(d&&q&&hash(JSON.stringify(q))===m.content_sha256&&d.content_sha256===m.content_sha256&&d.criteria.B.oracle_status==='VERIFIED','R230 exact live identity '+m.id);
  const oracle=assessCellR212Successor(q);
  need(JSON.stringify(oracle.objectives)===JSON.stringify(m.objective_ids),'R230 objective identity '+m.id);
  return {id:m.id,content_hash:m.content_sha256,content_identity_sha256:m.content_sha256,live_content_sha256:m.content_sha256,area:'naturales',tema:'Biología',subtema:'Célula',modalidad:q.mode,nivel:q.level,exam:['PHUMA'],objective_ids:m.objective_ids,fuente_id:'PHUMA-UNAH-2026',pagina_seccion:'p. impresa 7, CE-01–04',stimulus:q.prompt,respuesta_esperada:q.expected,explicacion_verificada:q.explanation,variation_justification:d.criteria.G.reason,evidence_refs:['qa/certification/rdg/cell-r212-reviewed.ts','qa/certification/rdg/evidence/NATURALES-01-R212-B-observed.json','qa/certification/rdg/evidence/NATURALES-01-R212-H-current.json'],oraculo_independiente:{status:'VERIFIED',mismatches:0,decisions:oracle},oracle_status:'VERIFIED',rubric:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,{score:d.criteria[k].score,reason:d.criteria[k].reason}])),criteria_revision:'7.11',criterion_revisions:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,d.criteria[k].criteria_revision])),policy_version:'8.0',dependency_hashes:dependencies,evidence_fingerprint:{id:m.id,hash:m.content_sha256,criteria:'7.11',bilateral_run:47102496294},family_evidence_ref:'qa/certification/rdg/cell-r212-reviewed.ts',distribution_evidence_ref:'qa/certification/rdg/cell-r212-reviewed.ts',semantic_status:'REVIEW',technical_status:'PENDING_NATIVE_ADMISSION',teacher_status:'PENDING',empirical_status:'NOT_RUN',reason_codes:[],promotion_candidate:true,criteria_evidence:d.criteria};
 });
 const prepared={records,native_index:indexed,native_dossiers:dossiers,native_context:{scope:'NATURALES-01',repository:'c2melendez/desafio-gramatical',criteria_revision:'7.11',dependencies}};
 return {...data,records:materializeNativeDecisions(prepared,data.decisions,data.publication_evidence,data.summary).records};
}

// The historical admission module is pinned by CE01 and accepts Render only.
// This scoped adapter consumes the same native dossiers and materialized rows.
export function admitVocabularyPages(index,dossiers,records,publication,context,rows=null,subtopic='Vocabulario en contexto'){
 const ar=subtopic==='Adecuación y referente',hy=ar||subtopic==='Hiperonimia',hp=hy||subtopic==='Homonimia y polisemia',mf=hp||subtopic==='Morfosintaxis',ch=mf||subtopic==='Cohesión y coherencia',sy=ch||subtopic==='Sinónimos y antónimos',cg=sy||subtopic==='Categorías gramaticales',mc=subtopic==='MCD y MCM',pt=mc||subtopic==='Potencias',tg=pt||subtopic==='Tablas y gráficas',dd=tg||subtopic==='Dispersión de datos',pb=dd||subtopic==='Probabilidad',av=pb||subtopic==='Promedios',co=subtopic==='Corrección',ot=subtopic==='Organización textual',gi=subtopic==='Generalización e integración',ea=gi||subtopic==='Elisión y adición',cn=ea||ot||subtopic==='Conectores',ih=subtopic==='Independencia',bm=subtopic==='Biomoléculas',ge=bm||subtopic==='Genética',ax=subtopic==='Análisis de textos',cm=ax||subtopic==='Lectura comparada',lf=cm||subtopic==='Lenguaje figurado',critical=lf||subtopic==='Lectura crítica',inference=cg||av||co||cn||ih||ge||critical||subtopic==='Inferencias';
 need(inference?rows?.size===450:subtopic==='Vocabulario en contexto','invalid reading profile');
 const matches=r=>{
  const item=rows.get(r.id);
  return item&&r.content_hash===item.content_sha256&&r.level===(cg?item.level:item.item.level)&&r.mode===item.mode&&
   JSON.stringify(r.objective_ids)===JSON.stringify(item.objectives)&&r.PF==='NO_APLICA_JUEGOS'&&
   r.evidence_refs.includes(ar?'qa/certification/rdg/ar-games.mjs':hy?'qa/certification/rdg/hy-games.mjs':hp?'qa/certification/rdg/hp-games.mjs':mf?'qa/certification/rdg/mf-games.mjs':ch?'qa/certification/rdg/ch-games.mjs':sy?'qa/certification/rdg/sy-games.mjs':cg?'qa/certification/rdg/cg-games.mjs':mc?'qa/certification/rdg/factors-games.mjs':pt?'qa/certification/rdg/powers-games.mjs':tg?'qa/certification/rdg/tables-games.mjs':dd?'qa/certification/rdg/dispersion-games.mjs':pb?'qa/certification/rdg/probability-games.mjs':av?'qa/certification/rdg/averages-games.mjs':co?'qa/certification/rdg/co-games.mjs':gi?'qa/certification/rdg/gi-games.mjs':ea?'qa/certification/rdg/ea-games.mjs':ot?'qa/certification/rdg/ot-games.mjs':cn?'qa/certification/rdg/cn-games.mjs':ih?'qa/certification/rdg/ih-games.mjs':bm?'qa/certification/rdg/bm-review.mjs':ge?'qa/certification/rdg/ge-review.mjs':ax?'qa/certification/rdg/ax-games.mjs':cm?'qa/certification/rdg/cm-games.mjs':lf?'qa/certification/rdg/lf-games.mjs':critical?'qa/certification/rdg/lc-review.mjs':inference?'qa/certification/rdg/inference-450-certification.mjs':'qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R252.json');
 };
  const p=publication;
  need(context.scope===(cg?'ESPANOL-02':pt?'MATEMATICAS-01':av?'MATEMATICAS-04':(co||cn)?'ESPANOL-03':ih?'SOCIALES-01':ge?'NATURALES-01':'ESPANOL-01')&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.11'&&
   records.length>0&&records.every(r=>r.subtema===subtopic&&(rows?matches(r):/^m[23]-reading-vocabulario-en-contexto-quiz-/.test(r.id)))&&
   [p.pr_ci,p.production_ci,p.production_ci_job,p.browser_job,p.pages_run,p.pages_build,p.pages_deploy,p.artifact].every(n=>Number.isSafeInteger(n)&&n>0)&&
   p.pr_ci_status==='SUCCESS'&&p.production_ci_status==='SUCCESS'&&p.build_status==='SUCCESS'&&p.deploy_status==='SUCCESS'&&
   p.workflow==='pages-docente.yml'&&p.branch==='main'&&p.revision_docente===p.published_sha&&p.published_sha===p.checkout&&
   [p.published_sha,p.review_head].every(v=>/^[a-f0-9]{40}$/.test(v))&&hex(p.artifact_sha256),'Pages publication proof required');
  need(dossiers.scope===context.scope&&dossiers.repository===context.repository&&dossiers.criteria_revision===context.criteria_revision,'Pages dossier scope');
  const byId=new Map(dossiers.records.map(r=>[r.id,r])),entries=new Map(index.entries.map(e=>[e.id,e]));
  need(byId.size===dossiers.records.length&&entries.size===index.entries.length,'duplicate Pages input');
  for(const r of records){
   const d=byId.get(r.id),e=entries.get(r.id);
   need(e?.queue==='REVISION_SEMANTICA'&&e.content_sha256===r.content_hash&&e.live_content_sha256===r.content_hash&&d?.content_sha256===r.content_hash&&d.live_current,'Pages identity '+r.id);
   need(d.decision==='SUBMIT_NATIVE_ADJUDICATION'&&[d.pending,d.insufficient,d.conflicts,d.blockers].every(xs=>xs.length===0),'Pages incomplete dossier '+r.id);
   need(r.area===(av?'matematicas':ih?'sociales':ge?'naturales':'espanol')&&r.tema===(cg?'Gramática y semántica':pt?'Aritmética':av?'Estadística y probabilidad':(co||cn)?'Redacción':ih?'Historia de Honduras':ge?'Biología':'Comprensión lectora')&&(rows?matches(r):r.mode==='quiz')&&r.PC&&r.criteria_revision==='7.11'&&d.criteria.B.oracle_status==='VERIFIED'&&r.oraculo_independiente.status==='VERIFIED'&&r.oraculo_independiente.mismatches===0,'Pages oracle '+r.id);
   need(Object.keys(r.rubric).sort().join('')==='ABCDEFGH'&&Object.entries(r.rubric).every(([k,v])=>{
    const c=d.criteria[k];
    return c.status==='ASSESSED_SUFFICIENT'&&c.score===v.score&&c.score>=3&&c.score<=4&&c.reason===v.reason&&v.reason.trim()&&r.criterion_revisions[k]===c.criteria_revision;
   }),'Pages rubric '+r.id);
   need(Object.keys(context.dependencies).length===Object.keys(r.dependency_hashes).length&&Object.entries(context.dependencies).every(([k,v])=>r.dependency_hashes[k]===v),'Pages dependencies '+r.id);
   need(r.evidence_fingerprint.id===r.id&&r.evidence_fingerprint.hash===r.content_hash&&r.evidence_fingerprint.published_sha===p.checkout&&r.evidence_fingerprint.production_ci===p.production_ci&&r.publication_evidence===p,'Pages fingerprint '+r.id);
   need([r.stimulus,r.respuesta_esperada,r.explicacion_verificada,r.variation_justification].every(v=>typeof v==='string'&&v.trim())&&r.objective_ids.length&&r.evidence_refs.length,'Pages evidence '+r.id);
  }
  return {records,new_pass:records.length,prior_pass:index.counts.registered_pass,total_pass:index.counts.registered_pass+records.length};
}

// R243 y R244 comparten las comprobaciones de publicación e identidad.
export function admitIdeaPages(index,dossiers,records,publication,context,r244=null){
 const successor=r=>r244?.get(r.id);
 const matches=r=>{
  const x=successor(r);
  return x&&r.content_hash===x.content_sha256&&r.mode===x.mode&&r.level===x.item.level&&
   JSON.stringify(r.objective_ids)===JSON.stringify(x.objectives)&&
   r.evidence_refs.includes('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json');
 };
 const p=publication;
 need(context.scope==='ESPANOL-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.11'&&
  records.length>0&&records.every(r=>r.subtema==='Idea principal'&&(r244?matches(r):
   /^reading-main-quiz-v1-/.test(r.id)||
   /^m[23]-reading-idea-principal-quiz-(principiante|intermedio|avanzado)-[0-9]+$/.test(r.id)&&
   r.sourceIds?.length===Number(r.id[1])&&new Set(r.sourceIds).size===r.sourceIds.length&&
   r.evidence_refs.includes('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-'+(r.id[1]==='2'?'pairs':'triples')+'.json')
  ))&&
  [p.pr_ci,p.production_ci,p.production_ci_job,p.browser_job,p.pages_run,p.pages_build,p.pages_deploy,p.artifact].every(n=>Number.isSafeInteger(n)&&n>0)&&
  p.pr_ci_status==='SUCCESS'&&p.production_ci_status==='SUCCESS'&&p.build_status==='SUCCESS'&&p.deploy_status==='SUCCESS'&&
  p.workflow==='pages-docente.yml'&&p.branch==='main'&&p.revision_docente===p.published_sha&&p.published_sha===p.checkout&&
  [p.published_sha,p.review_head].every(v=>/^[a-f0-9]{40}$/.test(v))&&hex(p.artifact_sha256),'Pages publication proof required');
 need(dossiers.scope===context.scope&&dossiers.repository===context.repository&&dossiers.criteria_revision===context.criteria_revision,'Pages dossier scope');
 const byId=new Map(dossiers.records.map(r=>[r.id,r])),entries=new Map(index.entries.map(e=>[e.id,e]));
 need(byId.size===dossiers.records.length&&entries.size===index.entries.length,'duplicate Pages input');
 for(const r of records){
  const d=byId.get(r.id),e=entries.get(r.id);
  need(e?.queue==='REVISION_SEMANTICA'&&e.content_sha256===r.content_hash&&e.live_content_sha256===r.content_hash&&d?.content_sha256===r.content_hash&&d.live_current,'Pages identity '+r.id);
  need(d.decision==='SUBMIT_NATIVE_ADJUDICATION'&&[d.pending,d.insufficient,d.conflicts,d.blockers].every(xs=>xs.length===0),'Pages incomplete dossier '+r.id);
  need(r.area==='espanol'&&r.tema==='Comprensión lectora'&&(r244?matches(r):r.mode==='quiz')&&r.PC&&r.PF==='NO_APLICA_JUEGOS'&&r.criteria_revision==='7.11'&&d.criteria.B.oracle_status==='VERIFIED'&&r.oraculo_independiente.status==='VERIFIED'&&r.oraculo_independiente.mismatches===0,'Pages oracle '+r.id);
  need(r244?matches(r):JSON.stringify(r.objective_ids)===JSON.stringify(['IP-03']),'Pages objective '+r.id);
  need(Object.keys(r.rubric).sort().join('')==='ABCDEFGH'&&Object.entries(r.rubric).every(([k,v])=>{
   const c=d.criteria[k];
   return c.status==='ASSESSED_SUFFICIENT'&&c.score===v.score&&c.score>=3&&c.score<=4&&c.reason===v.reason&&v.reason.trim()&&r.criterion_revisions[k]===c.criteria_revision;
  }),'Pages rubric '+r.id);
  need(Object.keys(context.dependencies).length===Object.keys(r.dependency_hashes).length&&Object.entries(context.dependencies).every(([k,v])=>r.dependency_hashes[k]===v),'Pages dependencies '+r.id);
  need(r.evidence_fingerprint.id===r.id&&r.evidence_fingerprint.hash===r.content_hash&&r.evidence_fingerprint.published_sha===p.checkout&&r.evidence_fingerprint.production_ci===p.production_ci&&r.publication_evidence===p,'Pages fingerprint '+r.id);
  need([r.stimulus,r.respuesta_esperada,r.explicacion_verificada,r.variation_justification].every(v=>typeof v==='string'&&v.trim())&&r.objective_ids.length&&r.evidence_refs.length,'Pages evidence '+r.id);
 }
 return {records,new_pass:records.length,prior_pass:index.counts.registered_pass,total_pass:index.counts.registered_pass+records.length};
}

// Reusable materializer: scope adapters verify immutable source provenance,
// then the same existing native admission authority decides each explicit ID.
export function materializeNativeDecisions(prepared,decisions,proof,summary,adapter=null){
 const byId=new Map(prepared.records.map(r=>[r.id,r])),seen=new Set();
 const revision=prepared.native_context.criteria_revision;
 need(byId.size===prepared.records.length&&Array.isArray(decisions)&&decisions.length>0&&decisions.length===summary.new_pass&&summary.prior_pass===prepared.native_index.counts.registered_pass&&summary.registered_pass===summary.prior_pass+summary.new_pass,'incomplete individual decisions');
 const records=decisions.map(d=>{
  const r=byId.get(d.id);
  need(r&&!seen.has(d.id)&&d.decision==='PASS_SEMANTIC'&&d.criteria_revision===revision&&d.content_hash===r.content_hash&&JSON.stringify(d.objective_ids)===JSON.stringify(r.objective_ids)&&r.oracle_status==='VERIFIED'&&r.semantic_status==='REVIEW'&&validCriterionRevisions(r),'invalid individual admission '+d.id);
  seen.add(d.id);
  return {...r,semantic_status:d.decision,technical_status:'PASS',activation_status:'PUBLISHED',activation_required:false,reason_codes:[],publication_evidence:proof,evidence_fingerprint:{...r.evidence_fingerprint,production_ci:proof.production_ci,published_sha:proof.published_sha},decision_basis:proof.provider==='github-pages'?'Individual A-H, CI and exact Pages checkout.':'Individual A-H dossier recovered exactly; explicit decision after matching production CI and Render.',evidence_level:'E1',reviewed_at:proof.observed_at,teacher_status:'PENDING',empirical_status:'NOT_RUN'};
 });
 const admission=(adapter??(proof.provider==='github-pages'?admitVocabularyPages:admitReviewedRecords))(prepared.native_index,prepared.native_dossiers,records,proof,prepared.native_context);
 need(admission.new_pass===summary.new_pass&&admission.total_pass===summary.registered_pass,'native admission totals disagree');
 return admission;
}

// Current adjudication uses ADM 7.11; pinned historical producers retain 7.10.
export function currentAdjudicationContexts(scope,dependencies){
 const current={scope,repository:'c2melendez/desafio-gramatical',criteria_revision:'7.11',dependencies};
 return {current,historical:{...current,criteria_revision:'7.10'}};
}
const reviewedProfiles={
  "NATURALES-01": {
    "plan_sha256": "19b9c7cb3132bfbcaf9f3e667ae62555f62fb2f48215207ba64badaa139fee97",
    "contract_sha256": "ee15461fb1d0dfc0e0bf3d9ac8c970f9a455874089562bc434272ae27a6abf35",
    "evidence_sha256": "56d6be198e0d7f494758ebe86eff86d5c8c486cf8a1e1e8f22a426e6a203a859"
  },
  "MAT-ARIT-01": {
    "plan_sha256": "c11f1346135c90b75ac5a090f95c8ac353b115459758d4c032297b1c39b7845b",
    "contract_sha256": "e024f049558dd13546fef9a59a05f3ecfa6bf55d9bff19ba712ada877c749ffd",
    "evidence_sha256": "161613c1146f0b3f831e68eafdfd088612fb519d793a3ffb09b20c2046e0bc82"
  }
};
// The historical selection remains readable. Only the UNI successor path
// requests strict validation. Each route owns its own promotion barrier.
export async function reviewSuccessors(checkpoint,{a,ctx,schemas},read=readFileSync){
 const {inspectPlan}=await import('./validate.mjs');
 const routes=[
  ['NATURALES-01','NATURALES-01-R205','NATURALES-01-Celula-R4','NATURALES-01-Celula-R4','CellReviewR4','CellReviewR4',4],
  ['MAT-ARIT-01','MAT-ARIT-01-R4','MAT-ARIT-01-R6','MAT-ARIT-01-R5','OperationsReviewR6','OperationsReviewR5',8]
 ];
 return routes.map(([block,previous,name,published,candidate,active,count])=>{
  const barrier={block,status:'REVIEW',new_pass:0,promotion_authorized:false,authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE'};
  try{
   const base='qa/certification/rdg/',pin=reviewedProfiles[block];
   const predecessor=base+'contracts/'+previous+'.json';
   const fronts=checkpoint.fronts.filter(f=>f.block_id===block&&f.contract_path===predecessor);
   need(fronts.length===1&&fronts[0].rdg_status==='RDG_READY','missing historical front');
   const plan=base+'plans/'+name+'-UNI-candidate.json',bytes=read(plan),p=JSON.parse(bytes);
   const result=[...inspectPlan(p,a,ctx,schemas,true).values()];
   need(result.length===1&&result[0].status==='PASS_STRUCTURAL'&&result[0].profiles===count,'UNI profile count');
   need(hash(bytes)===pin.plan_sha256&&sameScope(fronts[0].scope,p.route_specs[0].scope),'unreviewed UNI profile');
   const source=p.route_specs[0].sources.find(s=>s.source_id==='PHUMA-UNAH-2026');
   const contract=base+'contracts/'+published+'.json',raw=read(contract),c=JSON.parse(raw);
   need(hash(raw)===pin.contract_sha256&&sameScope(c.subtopic_scope,fronts[0].scope),'foreign contract');
   const evidence=c.evidence_ref,evidence_sha256=hash(read(evidence));
   need(evidence_sha256===pin.evidence_sha256,'foreign evidence');
   const impacted=Object.entries(c.dependency_hashes).filter(([file,h])=>hash(read(file))!==h).map(([file])=>file);
   const component='src/components/review/'+candidate+'.tsx',dispatched_component='src/components/review/'+active+'.tsx';
   const dispatcher=read('src/routes/index.tsx').toString(),view=read(dispatched_component).toString();
   need(dispatcher.includes('return <'+active+' back={back}/>;'),'dispatch drift');
   const bridge=view.indexOf('<LearningBridge '),prediction=view.indexOf('aria-label="Descubrimiento"');
   return {...barrier,predecessor,plan,profiles:count,plan_sha256:hash(bytes),source:source.source_id,pages:source.pages,
    validator_sha256:hash(read(base+'validate.mjs')),contract,contract_sha256:hash(raw),evidence,evidence_sha256,
    impacted,same_plan:c.plan_path===plan&&c.plan_sha256===hash(bytes),same_component:component===dispatched_component,
    component,component_sha256:hash(read(component)),dispatcher_sha256:hash(dispatcher),dispatched_component,
    dispatched_sha256:hash(view),bridge_before_prediction:block==='MAT-ARIT-01'?bridge>=0&&bridge<prediction:null};
  }catch(error){return {...barrier,reason:error.message};}
 });
}

export function currentCheckpoint(read=path=>readFileSync(path)){
 const state=JSON.parse(read('qa/certification/batch-state.json'));
 const path=state.rdg_continuity?.current_checkpoint;
 need(typeof path==='string'&&/^qa\/certification\/rdg\/continuity-v\d+\.json$/.test(path),'missing canonical RDG checkpoint pointer');
 const checkpoint=JSON.parse(read(path));
 need(Array.isArray(checkpoint.fronts)&&checkpoint.fronts.length>0,'invalid canonical checkpoint');
 if(Object.hasOwn(checkpoint,'continuity_attempt')){
  const attempt=checkpoint.continuity_attempt;
  need(validAttempt(attempt)&&attempt.scope==='ADM-PLAY-RDG','invalid RDG continuity attempt');
 }
 return checkpoint;
}
export async function loadFront(front,read=path=>readFileSync(path),inventory=scope=>['Biomoléculas','Promedios','Probabilidad','Dispersión de datos','Tablas y gráficas','Potencias','MCD y MCM'].includes(scope.subtopic)?liveInventory(scope):liveInventory(scope,null,null,!front.r99_selection_path&&!front.r205_selection_path,front.ce01_admission_path?'CE01':front.r229_selection_path?'R229':front.r222_selection_path?'R222':front.r205_selection_path?'R205':front.r141_selection_path?'R141':front.r130_selection_path?'current':front.r114_selection_path?'R114':'R103')){
 const load=path=>JSON.parse(read(path));
 need(front.rdg_status==='RDG_READY','route is not RDG_READY');
 const contract=load(front.contract_path);
 need(contract.status==='RDG_READY','contract is not RDG_READY');
 need(front.block_id===contract.block_id&&sameScope(front.scope,contract.subtopic_scope),'front/contract mismatch');
 const dependencies=contract.dependency_hashes;
 const currentDependencies=Object.fromEntries(Object.keys(dependencies).map(path=>[path,hash(scopedReviewDependency(front.block_id,path,dependencies[path],read))]));
 const manifests=front.selection_paths.map(path=>({path,data:load(path)}));
 for(const {data} of manifests){const embedded=assertRdgContract(data);need(data.block_id===front.block_id&&embedded.block_id===contract.block_id&&embedded.revision===contract.revision,'selection/contract revision mismatch');for(const [path,digest] of Object.entries(dependencies))need(embedded.dependency_hashes?.[path]===digest,'selection/contract dependency mismatch');}
 const ledgers=await Promise.all(front.ledger_paths.filter(p=>p!==front.ce01_admission_path).map(async path=>({path,data:await readNativeLedger(path,read)})));
 const currentItems=await inventory(front.scope);
 if(front.ce01_admission_path)return reconcileCellCE01(front,read,manifests,ledgers,dependencies,currentDependencies,currentItems);
 return indexEvidence({scope:front.scope,manifests,ledgers,dependencies,currentDependencies,currentItems});
}
// R231: a material successor must replace, never inherit, its predecessor's PASS.
// A missing observation stays unknown. A reported recheck must cover
// exactly the admitted successors, even when the historical graph is unbound.
export function checkFreshCE01(fresh,current,lineage){
 if(fresh===null)return;
 const pending=new Map(lineage.map(row=>[row.id,row.successor]));
 need(fresh?.criterion==='B'&&fresh.scope==='RETAINED_ASSERTIONS_ONLY'&&
  fresh.reference?.reuse_authorized===false&&fresh.reference.new_pass===0&&
  pending.size===lineage.length&&pending.size>0&&Array.isArray(fresh.records)&&
  fresh.records.length===pending.size&&fresh.records.every(r=>
   r.independently_rechecked_claims===2&&r.historical_first_claim==='EXACT_REVIEWED_IDENTITY'&&
   /^[a-f0-9]{64}$/.test(r.retained_decisions_sha256)&&
   pending.get(r.id)===r.content_sha256&&current.get(r.id)===r.content_sha256&&pending.delete(r.id)),
  'CE01 fresh recheck differs from live index');
}

// Keep R205/R210/R230 immutable; only this exact native checkpoint consumes the new receipt.
async function reconcileCellCE01(front,read,manifests,ledgers,dependencies,currentDependencies,currentItems){
 const path='qa/certification/rdg/evidence/NATURALES-01-CE01-pass.json',oldPath='qa/certification/rdg/selections/NATURALES-01-R205.json',newPath='qa/certification/rdg/selections/NATURALES-01-CE01.json',priorPath='qa/certification/rdg/evidence/NATURALES-01-R210-pass.json';
 need(front.block_id==='NATURALES-01'&&front.ce01_admission_path===path&&front.ledger_paths.includes(path),'invalid CE01 admission scope');
 const bytes=read(path),data=JSON.parse(bytes);
 const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 need(blob(bytes)==='47c29de2361dfd30a6a6de295fdfe2b5e17dae18','changed CE01 receipt');
 need(data.scope===front.block_id&&data.status==='NATIVE_PUBLISHED_SEMANTIC_ADMISSION'&&data.criteria_revision==='7.11'&&data.c09==='OPEN'&&data.summary.prior_pass===441&&data.summary.new_pass===9&&data.summary.registered_pass===450&&data.summary.net_positions===0,'invalid CE01 decision scope');
 for(const [p,pin] of Object.entries(data.source_blob_pins))need(blob(beforeGenetics(p,read(p)))===pin,'stale CE01 source '+p);
 need(data.bilateral.ids===9&&data.bilateral.local_pairs===26&&data.bilateral.external===0&&data.bilateral.reserved===0&&data.activation.changed===9&&data.activation.retained===441,'invalid CE01 observed coverage');
 const byId=new Map(data.lineage.map(x=>[x.id,x])),dossiers=data.dossier,byDossier=new Map(dossiers.records.map(x=>[x.id,x]));
 need(byId.size===9&&byDossier.size===9&&dossiers.counts.SUBMIT_NATIVE_ADJUDICATION===9&&dossiers.new_pass===0,'incomplete CE01 dossiers');
 const old=JSON.parse(read(oldPath)),replacement=manifests.find(x=>x.path===newPath);
 need(replacement&&old.items.length===375&&replacement.data.items.length===375&&manifests.length===2,'invalid CE01 manifest coverage');
 let count=0;
 const expected=old.items.map(x=>{
  const v=byId.get(x.id);if(!v)return x;
  need(x.content_sha256===v.previous&&hex(v.successor)&&v.previous!==v.successor,'CE01 predecessor identity '+x.id);count++;
  return {...x,content_sha256:v.successor,objective_ids:v.objective_ids};
 });
 need(count===9&&JSON.stringify(expected)===JSON.stringify(replacement.data.items),'CE01 successor selection drift');
 let removed=0;
 const retained=ledgers.map(({path,data})=>({path,data:{...data,records:data.records.filter(x=>{
  const v=byId.get(x.id);if(!v)return true;
  need(path===priorPath&&x.semantic_status==='PASS_SEMANTIC'&&x.content_hash===v.previous,'CE01 predecessor ledger mismatch '+x.id);removed++;return false;
 })}}));
 need(removed===9,'CE01 predecessor partition');
 const staged=indexEvidence({scope:front.scope,manifests,ledgers:retained,dependencies,currentDependencies,currentItems});
 need(staged.counts.selected===450&&staged.counts.registered_pass===441&&staged.counts.reusable===441&&staged.counts.review===9&&staged.counts.revalidation===0,'CE01 staged partition');
 const [{scienceCE01FullCandidatePool},{SCIENCE_LEVELS}]=await Promise.all([import('../../../src/lib/science-cell-ce01-provider.ts'),import('../../../src/lib/science-m1.ts')]);
 const live=new Map(SCIENCE_LEVELS.flatMap(l=>scienceCE01FullCandidatePool('Biología','Célula',l,'clasificar')).map(q=>[q.id,q]));
 const source='src/test/rdg-cell-ce01-classification.test.ts',sourceHash=hash(read(source));
 const records=data.lineage.map(v=>{
  const d=byDossier.get(v.id),q=live.get(v.id);
  need(q&&d&&hash(JSON.stringify(q))===v.successor&&d.content_sha256===v.successor&&d.criteria.B.oracle_status==='VERIFIED'&&d.decision==='SUBMIT_NATIVE_ADJUDICATION','CE01 exact successor '+v.id);
  need(Object.keys(d.criteria).sort().join('')==='ABCDEFGH'&&Object.values(d.criteria).every(c=>c.evidence.length===1&&c.evidence[0].source_ref===source&&c.evidence[0].source_sha256===sourceHash),'CE01 review source mismatch '+v.id);
  return {id:v.id,content_hash:v.successor,content_identity_sha256:v.successor,live_content_sha256:v.successor,area:'naturales',tema:'Biología',subtema:'Célula',modalidad:q.mode,nivel:q.level,exam:['PHUMA'],objective_ids:v.objective_ids,fuente_id:'PHUMA-UNAH-2026',pagina_seccion:'p. impresa 7, CE-01–04',stimulus:q.prompt,respuesta_esperada:q.expected,explicacion_verificada:q.explanation,variation_justification:d.criteria.G.reason,evidence_refs:[source,path],oraculo_independiente:{status:'VERIFIED',mismatches:0,review:d.criteria.B.reason},oracle_status:'VERIFIED',rubric:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,{score:d.criteria[k].score,reason:d.criteria[k].reason}])),criteria_revision:'7.11',criterion_revisions:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,d.criteria[k].criteria_revision])),policy_version:'8.0',dependency_hashes:dependencies,evidence_fingerprint:{id:v.id,hash:v.successor,criteria:'7.11',previous_hash:v.previous,bilateral_run:data.bilateral.run},family_evidence_ref:source,distribution_evidence_ref:source,semantic_status:'REVIEW',technical_status:'PENDING_NATIVE_ADMISSION',teacher_status:'PENDING',empirical_status:'NOT_RUN',reason_codes:[],promotion_candidate:true,criteria_evidence:d.criteria};
 });
 const prepared={records,native_index:staged,native_dossiers:dossiers,native_context:{scope:front.block_id,repository:'c2melendez/desafio-gramatical',criteria_revision:'7.11',dependencies}};
 const admission=materializeNativeDecisions(prepared,data.decisions,data.publication_evidence,data.summary);
 const indexed=indexEvidence({scope:front.scope,manifests,ledgers:[...retained,{path,data:{records:admission.records}}],dependencies,currentDependencies,currentItems});
 need(indexed.counts.registered_pass===450&&indexed.counts.reusable===450&&indexed.counts.selected===450&&indexed.counts.review===0&&indexed.counts.revalidation===0,'CE01 final native partition');
 return indexed;
}

// Operational observation must use the actual CE01 provider after #302.
// Preserve loadFront's historical R229 default for immutable receipt reconstruction.
export async function loadOperationalFront(front,locations=null,models=null){
 const revision=front.r229_selection_path?'CE01':front.r222_selection_path?'R222':front.r205_selection_path?'R205':front.r141_selection_path?'R141':'current';
 const index=await loadFront(front,undefined,scope=>liveInventory(scope,locations,models,false,revision));
 return front.block_id==='MAT-ARIT-01'?bindOperationsIndex(index):index;
}
// Operational queue, not an adjudicator. Existing repair evidence takes priority
// over ordinary review; an old predecessor must never authorize a new hash.
export function prioritizePending(index, repairGroups){
 const byId=new Map(index.entries.map(entry=>[entry.id,entry]));
 need(byId.size===index.entries.length,'duplicate indexed ID');
 const repairs=new Map();
 for(const group of repairGroups){
  need(typeof group.source==='string'&&group.source.length>0&&['CANDIDATE_REPAIR','KNOWN_REVIEW_BLOCKER'].includes(group.kind),'invalid repair group');
  for(const record of group.records){
   need(byId.has(record.id)&&hex(record.previous_sha256),'unknown repair ID or invalid predecessor');
   need(!repairs.has(record.id),'duplicate repair ID: '+record.id);
   if(group.kind==='CANDIDATE_REPAIR')need(hex(record.candidate_sha256)&&record.candidate_sha256!==record.previous_sha256,'invalid candidate successor');
   repairs.set(record.id,{...record,kind:group.kind,source:group.source});
  }
 }
 const entries=index.entries.map(entry=>{
  const repair=repairs.get(entry.id);
  const action=nativeWorkAction(entry,repair??null);
  return {id:entry.id,content_sha256:entry.content_sha256,manifest:entry.manifest,action,repair:repair??null};
 });
 const counts=Object.fromEntries(['PRESERVAR_EVIDENCIA','REVALIDAR','RECONCILIAR_CANDIDATO','RESOLVER_BLOQUEO','ADJUDICAR_SUCESOR','REVISION_ORDINARIA'].map(action=>[action,entries.filter(e=>e.action===action).length]));
 return {counts,entries,new_pass:0,publication_authorized:false};
}
// Read-only execution routing derived from the existing index, not a second ledger.
// Keep curricular fronts independent; an exception does not exhaust a front.
export function productionDispatch(fronts,indexes){
 const actions=['ADJUDICAR_SUCESOR','REVISION_ORDINARIA','RECONCILIAR_CANDIDATO','RESOLVER_BLOQUEO','REVALIDAR','PRESERVAR_EVIDENCIA'];
 const priority=actions.slice(0,-1),byScope=new Map(),seen=new Set(),ids=new Set();
 for(const i of indexes){
  need(typeof i.block_id==='string'&&!byScope.has(scopeKey(i.scope)),'duplicate dispatch index');
  byScope.set(scopeKey(i.scope),i);
 }
 const lanes=fronts.map(f=>{
  need(typeof f.block_id==='string'&&f.block_id&&!seen.has(scopeKey(f.scope)),'duplicate dispatch front');
  seen.add(scopeKey(f.scope));
  const i=byScope.get(scopeKey(f.scope));
  need(!i||i.block_id===f.block_id,'dispatch block mismatch');
  const lane={block_id:f.block_id,scope:f.scope,phase:f.phase,rdg_status:f.rdg_status,c09_status:f.c09??'UNKNOWN'};
  if(f.phase!=='P2'){
   need(!i,'index outside P2');
   // P0/P1 work remains visible even when no frozen exercise selection exists.
   return {...lane,state:'PREPARAR_O_VERIFICAR_RUTA',next_action:f.next_action??null,plan_path:f.plan_path??null,semantic_eligible:false,groups:[]};
  }
  need(f.rdg_status==='RDG_READY'&&i,'missing eligible P2 index');
  const q=i.work_queue;
  validateWorkQueue(i,q);
  const source=new Map(i.entries.map(e=>[e.id,e]));
  need(source.size===i.entries.length&&source.size===q.entries.length,'dispatch cohort mismatch');
  const groups=new Map(actions.map(a=>[a,[]]));
  for(const e of q.entries){
   const row=source.get(e.id);
   need(row&&hex(e.content_sha256)&&row.content_sha256===e.content_sha256&&!ids.has(e.id)&&groups.has(e.action),'invalid or duplicate dispatch ID/hash/action');
   ids.add(e.id);
   need((e.action==='PRESERVAR_EVIDENCIA')===(row.queue==='EVIDENCIA_VIGENTE'),'dispatch preservation mismatch');
   if(e.action==='ADJUDICAR_SUCESOR'||e.action==='REVISION_ORDINARIA')
    need(row.queue==='REVISION_SEMANTICA'&&row.live_content_sha256===row.content_sha256,'dispatch stale review');
   groups.get(e.action).push({id:e.id,content_sha256:e.content_sha256,...(e.action==='REVALIDAR'?{reasons:row.reasons??[],changed_dependencies:row.changed_dependencies??[]}: {})});
  }
  for(const a of actions)need(q.counts[a]===groups.get(a).length,'dispatch action count mismatch');
  const review=groups.get('ADJUDICAR_SUCESOR').length+groups.get('REVISION_ORDINARIA').length;
  const exceptions=priority.slice(2).reduce((n,a)=>n+groups.get(a).length,0);
  // C09 is independent of semantic acceptance: an exhausted selection is not a closed subtopic.
  const verifyC09=lane.c09_status!=='PASS';
  return {...lane,state:review?'REVISION_DISPONIBLE':exceptions?'EXCEPCIONES_PENDIENTES':verifyC09?'VERIFICACION_C09_PENDIENTE':'SIN_TRABAJO_PENDIENTE',
   c09_verification_pending:verifyC09,next_action:f.next_action??null,
   semantic_eligible:review>0,review_candidates:review,exceptions,preserved:groups.get('PRESERVAR_EVIDENCIA').length,
   groups:priority.filter(a=>groups.get(a).length).map(action=>({action,count:groups.get(action).length,items:groups.get(action)}))};
 });
 need([...byScope.keys()].every(k=>seen.has(k)),'dispatch index outside registered fronts');
 // Emit the next task per independent front, not a global serial barrier.
 // Remaining groups are still present; this is not a cap or a promotion.
 // ADM-01/03: derive admission priority from the existing dossier, never from a PR or count.
 const ready=[];
 for(const i of indexes){
  if(!i.adjudication)continue;
  const d=i.adjudication;
  need(d.authority==='DOSSIER_ASSEMBLY_ONLY_NO_PASS_NO_REUSE'&&d.new_pass===0&&d.publication_authorized===false,'invalid ADM dossier authority');
  const native=new Map(i.entries.map(e=>[e.id,e])),work=new Map(i.work_queue.entries.map(e=>[e.id,e])),candidateIds=new Set();
  for(const r of d.records.filter(x=>x.decision==='SUBMIT_NATIVE_ADJUDICATION')){
   const row=native.get(r.id),q=work.get(r.id);
   need(row&&q&&!candidateIds.has(r.id)&&q.content_sha256===r.content_sha256,'invalid ADM admission candidate identity');
   candidateIds.add(r.id);
   // A native reconciliation/blocker/revalidation action takes precedence,
   // just as in playBatches; do not silently admit it through another route.
   if(!['ADJUDICAR_SUCESOR','REVISION_ORDINARIA'].includes(q.action))continue;
   need(nativeAdmissionCandidate(row,r),'invalid ADM admission candidate');
   ready.push({block_id:i.block_id,scope:i.scope,id:r.id,content_sha256:r.content_sha256});
  }
 }
 const first_wave=lanes.flatMap(l=>l.state==='PREPARAR_O_VERIFICAR_RUTA'?[{block_id:l.block_id,scope:l.scope,action:l.state}]:
   l.groups.length?[{block_id:l.block_id,scope:l.scope,action:l.groups[0].action,count:l.groups[0].count}]:
   l.state==='VERIFICACION_C09_PENDIENTE'?[{block_id:l.block_id,scope:l.scope,action:'VERIFICAR_C09',status:l.c09_status}]:[]);
 const admission=lanes.flatMap(l=>{const items=ready.filter(r=>scopeKey(r.scope)===scopeKey(l.scope));return items.length?[{block_id:l.block_id,scope:l.scope,action:'ADMITIR_NATIVO',count:items.length,items}]:[]});
 const eligible=lanes.filter(l=>l.state==='PREPARAR_O_VERIFICAR_RUTA'||l.semantic_eligible);
 return {authority:'DISPATCH_ONLY_NO_PASS_NO_REUSE',lanes,first_wave:admission.length?[...admission,...first_wave.filter(x=>!admission.some(a=>scopeKey(a.scope)===scopeKey(x.scope)))]:first_wave,
  adm_operational:{revision:'1.8',ordinary_moments:2,admission_candidates:ready.length,proposal_allowed_in_observed_scope:ready.length===0,eligible_fronts:eligible.length,front_target:5,front_gap:Math.max(0,5-eligible.length),scope_limit:'Native selected fronts only; reconcile open PR candidates and sibling before proposing. No global proposal permission.',new_pass:0},
  new_pass:0,publication_authorized:false,limitations:'Routing only. Candidate eligibility is not A–H acceptance; no inferred P0/P1 gate, no claimed concurrency or time savings.'};
}

export function loadRepairGroups(front,read=path=>readFileSync(path)){
 // R233: Vocabulario R2 registers its own individual FAIL decisions; the
 // existing REVIEW successors route as candidates, never as PASS.
 if(front.block_id==='ESPANOL-01'&&front.scope?.subtopic==='Vocabulario en contexto'&&front.r233_adjudication_path){
  const path=front.r233_adjudication_path;
  need(path==='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-en-contexto-R2-adjudication.json','unexpected Vocabulario adjudication path');
  const data=JSON.parse(read(path));
  need(data.scope===front.block_id&&data.authority==='INDIVIDUAL_ADJUDICATION_NO_NEW_PASS'&&data.summary.new_pass===0&&data.summary.pass===0&&
   data.records.length===7&&data.records.every(r=>r.decision==='FAIL'&&r.semantic_status==='FAIL'&&r.successor?.status==='REVIEW_NOT_ACTIVE'),'invalid Vocabulario adjudication scope');
  const successors=new Map(data.records.map(r=>[r.id,r.successor.candidate_sha256]));
  let source=path;
  if(front.r234_successor_path){
   source=front.r234_successor_path;
   need(source==='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-en-contexto-R2-successors-r234.json','unexpected Vocabulario successor path');
   const next=JSON.parse(read(source));
   need(next.scope===front.block_id&&next.authority==='CANDIDATE_SUCCESSORS_REVIEW_NO_PASS'&&next.summary.new_pass===0&&next.records.length===7,'invalid R234 successor scope');
   for(const r of next.records){
    const prior=data.records.find(x=>x.id===r.id);
    need(prior&&prior.content_sha256===r.predecessor_sha256&&successors.get(r.id)===r.previous_candidate_sha256&&r.semantic_status==='REVIEW'&&r.candidate_sha256!==r.predecessor_sha256,'invalid R234 successor chain');
    successors.set(r.id,r.candidate_sha256);
   }
  }
  if(front.r236_path){
   source=front.r236_path;
   need(front.r234_successor_path&&source==='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json','unexpected R236 path');
   const bytes=read(source);
   need(createHash('sha256').update(bytes).digest('hex')==='9c08d2138a4c72f8047fc91640f76a74f55aa7c2c83c8fcd844b7a374511d510','R236 receipt drift');
   const reviewed=JSON.parse(bytes);
   need(reviewed.scope===front.scope.subtopic&&reviewed.authority==='REVIEW_NO_PASS'&&reviewed.active===false&&reviewed.new_pass===0,'invalid R236 authority');
   const quiz=reviewed.records.filter(r=>r.id.endsWith('--quiz'));
   need(quiz.length===7&&new Set(quiz.map(r=>r.id)).size===7,'invalid R236 inventory');
   for(const r of quiz){
    need(successors.get(r.id)===r.previous_candidate_sha256&&r.semantic_status==='REVIEW'&&r.active===false,'invalid R236 chain');
    successors.set(r.id,r.candidate_sha256);
   }
  }
  // Contrastar la proyección dependiente sin añadir derivados a la selección P2.
  if(front.r237_path){
   need(front.r236_path&&front.r237_path==='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R237.json','unexpected R237 path');
   const bytes=read(front.r237_path);
   need(createHash('sha256').update(bytes).digest('hex')==='67583734d4e100572ea9e89052bb2b88d6a0b0a546cf64be61b9d0f456fcebbd','R237 receipt drift');
   const review=JSON.parse(bytes);
   const prior=new Map(JSON.parse(read(front.r236_path)).impact.filter(x=>x.mode==='quiz').map(x=>[x.id,x.after]));
   need(review.scope===front.scope.subtopic&&review.authority==='REVIEW_ONLY_NO_ADMISSION'&&review.new_pass===0&&review.active===false,'invalid R237 scope');
   need(prior.size===36&&review.records.length===36&&review.records.every(r=>r.semantic_status==='REVIEW'&&r.active===false&&prior.get(r.id)===r.r236_sha256&&prior.delete(r.id)),'invalid R237 dependencies');
  }
  if(front.r252_selection_path){
   const batch=new Map(JSON.parse(read(front.r252_selection_path)).items.map(r=>[r.id,r.content_sha256]));
   need(batch.size===414&&data.records.every(r=>hex(batch.get(r.id))&&batch.get(r.id)!==r.content_sha256),'R252 successor coverage');
   source=front.r252_selection_path;
   for(const id of successors.keys())successors.set(id,batch.get(id));
  }
  return [{source,kind:'CANDIDATE_REPAIR',records:data.records.map(r=>({id:r.id,previous_sha256:r.content_sha256,candidate_sha256:successors.get(r.id)}))}];
 }
 // Explicit current pilot only; other fronts need their own repair inventory.
 if(front.block_id!=='MAT-ARIT-01')return [];
 const candidatePath='qa/certification/rdg/evidence/MAT-ARIT-01-R21-candidate-successors.json';
 const reviewPath='qa/certification/rdg/evidence/MAT-ARIT-01-v79-R27-pass.json';
 const candidate=JSON.parse(read(candidatePath)),review=JSON.parse(read(reviewPath));
 need(candidate.scope===front.block_id&&candidate.status==='CANDIDATE_CI_SUCCESS_NOT_ACTIVE'&&candidate.summary.semantic_pass===0,'unexpected R21 evidence scope/status');
 need(candidate.records.length===candidate.summary.changed&&candidate.records.every(r=>r.semantic_status==='REVIEW'),'unexpected R21 records');
 need(review.scope===front.block_id&&front.ledger_paths.includes(reviewPath),'R27 ledger not registered');
 const blockers=review.records.filter(r=>r.semantic_status==='REVIEW');
 const r28Path='qa/certification/rdg/evidence/MAT-ARIT-01-R28-exam-screen.json';
 const r28=JSON.parse(read(r28Path));
 need(r28.scope===front.block_id&&r28.status==='CANDIDATE_SCREEN_REVIEW'&&r28.summary.semantic_pass===0&&r28.records.length===blockers.length,'unexpected R28 screen');
 for(const r of r28.records)need(blockers.some(b=>b.id===r.id&&b.content_hash===r.previous_hash)&&r.semantic_status==='REVIEW','R28 predecessor does not match blocker');
 need(blockers.every(r=>Array.isArray(r.reason_codes)&&r.reason_codes.length>0),'review record without blocker');
 const replacements=new Map();
 if(front.r56_previous_selection_paths){
  const path='qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json';
  const data=JSON.parse(read(path));
  need(data.scope===front.block_id&&data.authority==='INDIVIDUAL_REVIEW_NO_NEW_PASS'&&data.records.length===46,'invalid R56 review scope');
  for(const x of data.records){
   const prior=candidate.records.find(r=>r.id===x.id);
   need(prior&&prior.content_sha256===x.live_content_sha256&&x.semantic_status==='REVIEW'&&!replacements.has(x.id),'invalid R56 successor chain');
   replacements.set(x.id,{id:x.id,previous_sha256:x.live_content_sha256,candidate_sha256:x.content_hash});
  }
 }
 const r64=front.r64_repair_path?JSON.parse(read(front.r64_repair_path)):null;
 if(r64)need(r64.scope===front.block_id&&r64.authority==='ACTIVATION_PROPOSED_NO_PASS'&&r64.records.length===51&&r64.records.every(x=>x.semantic_status==='REVIEW'),'invalid R64 repair records');
 const r63=front.r63_repair_path?JSON.parse(read(front.r63_repair_path)):null;
 const r99=front.r99_selection_path?JSON.parse(read(front.r99_selection_path)):null;
 const selectedR99=new Map((r99?.records??[]).filter(r=>r.activation_decision==='ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION').map(r=>[r.id,r]));
 if(r99)need(r99.scope===front.block_id&&selectedR99.size===54,'invalid R99 repair authority');
 if(front.r114_selection_path){const r=JSON.parse(read('qa/certification/rdg/evidence/MAT-ARIT-01-R113-R101-individual.json'));for(const x of r.records.filter(x=>x.activation_decision==='ELIGIBLE_PENDING_ACTIVATION'))selectedR99.set(x.id,{candidate_sha256:x.content_sha256});}
 if(front.r130_selection_path){const s=JSON.parse(read(front.r130_selection_path));need(s.authority==='ACTIVATION_PROPOSED_NO_PASS'&&s.scope===front.block_id&&s.records.length===3&&s.new_pass===0,'invalid R130 activation');for(const x of s.records)selectedR99.set(x.id,{candidate_sha256:x.candidate_sha256});}
 const r141=front.r141_selection_path?JSON.parse(read(front.r141_selection_path)):null;
 if(r141)need(r141.authority==='ACTIVATION_PROPOSED_NO_PASS'&&r141.scope===front.block_id&&r141.records.length===15&&r141.new_pass===0&&r141.records.every(x=>r64?.records.some(y=>x.id===y.id&&x.previous_sha256===y.candidate_sha256)),'invalid R141 activation');
 const r141Map=new Map((r141?.records??[]).map(x=>[x.id,x]));
 if(r63)need(r63.scope===front.block_id&&r63.authority==='RECONCILED_CANDIDATE_NO_PASS_NO_ACTIVATION'&&r63.summary.changed===62&&r63.summary.semantic_pass===0&&r63.records.length===62&&r63.records.every(x=>x.semantic_status==='REVIEW'&&Array.isArray(x.reason_codes)&&x.reason_codes.length>0),'invalid R63 reconciled candidates');
 return [
  ...(r63?[{source:front.r63_repair_path,kind:'CANDIDATE_REPAIR',records:r63.records.map(x=>({id:x.id,previous_sha256:x.previous_sha256,candidate_sha256:selectedR99.get(x.id)?.candidate_sha256??x.candidate_sha256,reason_codes:x.reason_codes}))}]:[]),
  ...(r64?[{source:front.r64_repair_path,kind:'CANDIDATE_REPAIR',records:r64.records.map(x=>({id:x.id,previous_sha256:x.previous_sha256,candidate_sha256:r141Map.get(x.id)?.candidate_sha256??x.candidate_sha256}))}]:[]),
  {source:candidatePath,kind:'CANDIDATE_REPAIR',records:candidate.records.filter(r=>!replacements.has(r.id)).map(r=>({id:r.id,previous_sha256:r.previous_sha256,candidate_sha256:r.content_sha256}))},
  ...(replacements.size?[{source:'qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json',kind:'CANDIDATE_REPAIR',records:[...replacements.values()]}]:[]),
  {source:r28Path,kind:'CANDIDATE_REPAIR',records:r28.records.map(r=>({id:r.id,previous_sha256:r.previous_hash,candidate_sha256:r.hash,reason_codes:blockers.find(b=>b.id===r.id).reason_codes}))}
 ];
}


 // The catalog fixes the macro denominator; only the existing RDG index supplies
 // current semantic evidence. Missing observations are UNKNOWN, never zero PASS.
export function macroProjection(rows,fronts,indexes,liveCells,globalInventory){
 const modes=['clasificar','quiz','construir'], quotas={principiante:30,intermedio:50,avanzado:70};
 const key=r=>JSON.stringify([r.mode,r.level]), groups=new Map(),ids=new Set();
 for(const r of rows){
  const k=scopeKey(r),cell=key(r);
  need(modes.includes(r.mode)&&Object.hasOwn(quotas,r.level)&&r.target===quotas[r.level],'invalid macro quota');
  need(Number.isInteger(r.available)&&r.available>=0,'invalid technical count');
  if(!groups.has(k))groups.set(k,{scope:{area:r.area,topic:r.topic,subtopic:r.subtopic},cells:new Map(),front:null,index:null});
  const g=groups.get(k);need(!g.cells.has(cell),'duplicate macro cell');
  g.cells.set(cell,{mode:r.mode,level:r.level,target:r.target,technical_records:r.available,selected:0,current_positions:0,confirmed_minimum:0,status:'UNKNOWN'});
 }
 need(groups.size===90&&rows.length===810&&[...groups.values()].every(g=>g.cells.size===9),'macro catalog must contain 90 subtopics and 810 cells');
 // Check the full technical inventory before accepting any local ID as unique.
 const globalOwners=new Map();
 need(Array.isArray(globalInventory)&&globalInventory.length===rows.length,'missing global ID inventory');
 const inventoryCells=new Set();
 for(const g of globalInventory){
  const scope=groups.get(scopeKey({area:g.area,topic:g.tema,subtopic:g.subtema}));
  const cell=scope?.cells.get(key({mode:g.juego,level:g.nivel}));
  const ck=JSON.stringify([g.area,g.tema,g.subtema,g.juego,g.nivel]);
  need(cell&&!inventoryCells.has(ck)&&g.matches===true&&g.ids.length===cell.technical_records&&new Set(g.ids).size===g.ids.length,'invalid global inventory cell');
  inventoryCells.add(ck);
  for(const id of g.ids){
   need(typeof id==='string'&&id.trim(),'invalid global inventory ID');
   if(!globalOwners.has(id))globalOwners.set(id,[]);
   globalOwners.get(id).push(ck);
  }
 }
 for(const f of fronts){
  const g=groups.get(scopeKey(f.scope));
  need(g&&!g.front,'unknown or duplicate macro front');
  g.front=f;
 }
 for(const i of indexes){
  const g=groups.get(scopeKey(i.scope));
  need(g?.front&&g.front.block_id===i.block_id&&!g.index&&g.front.phase==='P2'&&g.front.rdg_status==='RDG_READY','invalid macro index front');
  g.index=i;
  const locations=liveCells.get(scopeKey(i.scope));need(locations instanceof Map,'missing live cell mapping');
  let counted=0;
  for(const e of i.entries){
   need(!ids.has(e.id),'duplicate selected ID across macro fronts');ids.add(e.id);
   const cell=g.cells.get(locations.get(e.id));
   if(!cell){need(e.queue==='REVALIDACION','unmapped current evidence');continue;}
   cell.selected++;need(cell.selected<=cell.target,'selected IDs exceed cell quota');
   const expectedOwner=JSON.stringify([g.scope.area,g.scope.topic,g.scope.subtopic,cell.mode,cell.level]);
   const owners=globalOwners.get(e.id);
   const current=hex(e.live_content_sha256)&&owners?.length===1&&owners[0]===expectedOwner;
   need(['EVIDENCIA_VIGENTE','REVALIDACION','REVISION_SEMANTICA'].includes(e.queue),'invalid macro evidence queue');
   if(current)cell.current_positions++;
   if(e.queue==='EVIDENCIA_VIGENTE'){
    need(hex(e.content_sha256)&&e.content_sha256===e.live_content_sha256&&Array.isArray(e.reasons)&&e.reasons.length===0&&e.ledger,'invalid current macro evidence');
    need(current,'current evidence has ambiguous global ID ownership');
    cell.confirmed_minimum++;counted++;
   }
  }
  need(i.counts.selected===i.entries.length&&i.counts.reusable===counted&&i.counts.new_pass===0,'macro index counts disagree');
  // A full frozen selection is not proof of complete current bank coverage.
  for(const c of g.cells.values())if(c.selected===c.target&&c.current_positions===c.target&&c.technical_records===c.target)c.status='OBSERVED';
 }
 const subtopics=[...groups.values()].map(g=>{
  const cells=[...g.cells.values()],minimum=cells.reduce((n,c)=>n+c.confirmed_minimum,0),known=cells.every(c=>c.status==='OBSERVED');
  return {...g.scope,block_id:g.front?.block_id??null,phase:g.front?.phase??'UNKNOWN',rdg_status:g.front?.rdg_status??'UNKNOWN',c09:g.front?.c09??'UNKNOWN',target:450,status:known?'OBSERVED':'UNKNOWN',confirmed_minimum:minimum,certified:known?minimum:null,cells};
 });
 const minimum=subtopics.reduce((n,s)=>n+s.confirmed_minimum,0),known=subtopics.every(s=>s.status==='OBSERVED');
 return {schema:1,authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',denominator:40500,subtopic_target:90,subtopics_observed:subtopics.filter(s=>s.status==='OBSERVED').length,
  inventory_positions:[...globalOwners.values()].reduce((n,v)=>n+v.length,0),unique_inventory_ids:globalOwners.size,shared_inventory_ids:[...globalOwners.values()].filter(v=>v.length>1).length,
  status:known?'OBSERVED':'UNKNOWN',certified:known?minimum:null,confirmed_minimum:minimum,percentage:known?minimum/40500*100:null,minimum_percentage:minimum/40500*100,
  remaining:known?40500-minimum:null,remaining_upper_bound:40500-minimum,subtopics,
  limitations:'Technical record counts are not certified IDs. Unobserved cells are not zero. C09, teacher, empirical and publication closure are not established by this projection.'};
}

// Compact metadata-only log receipt derived from the existing projection;
// never emit stimuli, keys, ID lists or a separate PASS ledger.
export function macroSummary(m){
 need(m.denominator===40500&&m.subtopics.length===90&&typeof m.checkout==='string'&&/^[a-f0-9]{40}$/.test(m.checkout),'invalid macro summary identity');
 const areas=new Map();
 for(const sub of m.subtopics){
  const a=areas.get(sub.area)??{area:sub.area,target:0,confirmed_minimum:0,subtopics:0,observed:0};
  a.target+=sub.target;a.confirmed_minimum+=sub.confirmed_minimum;a.subtopics++;
  if(sub.status==='OBSERVED')a.observed++;
  areas.set(sub.area,a);
 }
 const list=[...areas.values()].sort((a,b)=>a.area.localeCompare(b.area));
 need(list.reduce((n,a)=>n+a.target,0)===m.denominator&&list.reduce((n,a)=>n+a.confirmed_minimum,0)===m.confirmed_minimum&&list.reduce((n,a)=>n+a.observed,0)===m.subtopics_observed,'macro summary totals disagree');
 return {authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',checkout:m.checkout,denominator:m.denominator,status:m.status,certified:m.certified,confirmed_minimum:m.confirmed_minimum,subtopics_observed:m.subtopics_observed,subtopic_target:m.subtopic_target,inventory_positions:m.inventory_positions,unique_inventory_ids:m.unique_inventory_ids,shared_inventory_ids:m.shared_inventory_ids,areas:list};
}

// STEM-08: local productivity view over observed windows. PASS netos,
// integrados y publicados remain separate; candidates and green CI never add.
// Reconcile the reviewed pace.py snapshot with live ledger identities. Never
// count a waiting checkout or infer publication from a complete selection.
export function cellGamesPace(front,proof,pages){
 const review={action:'MEASURE',scope:'NATURALES-01/JUEGOS',published:null,eligible_to_published:null,
  authority:'OBSERVATION_ONLY_NO_DISPATCH',new_pass:0};
 if(!proof||hash(JSON.stringify(proof))!=='355f5e3b16a5eedfea8f11d543338a281ed4e408653aedf0d6ee5ef00a7ac505'||
    front?.block_id!=='NATURALES-01'||!Array.isArray(front.entries)||
    front.entries.some(r=>r.queue!=='EVIDENCIA_VIGENTE'||r.live_content_sha256!==r.content_sha256))return review;
 const binding=front.entries.map(r=>[r.id,r.content_sha256,r.ledger]).sort();
 if(hash(JSON.stringify(binding))!==proof.receipts.at(-1).accepted_sha256)return review;
 const verified=pages&&hash(JSON.stringify(pages))==='3336b66faa88aaef1f0982ad9b711a8e3e77ee8d7fc28b743283aa1506f6ccc3'&&
  hash(JSON.stringify(binding))===pages.accepted_sha256;
 const d=verified?pages.diagnosis:proof.diagnosis;
 return {...review,...(verified?{published:pages.pages.at(-1).published,eligible_to_published:1,
  observed_checkout:d.after_sha,live_verified_now:false}:{}),action:d.decision,signals:d.signals,windows_observed:d.comparable_windows,
  historical_through:d.after_sha,net_semantic_pass:d.net,revoked:d.revoked,integrated:d.accepted_count,
  denominator:d.denominator,active_hours:null,wall_hours:d.wall_hours};
}

export function productivityReview({windows=[],current=null}={}){
 if(current===null&&Array.isArray(windows)&&!windows.length)return {
  authority:'PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS',status:'MEASURE',windows_observed:0,
  net_semantic_pass:null,integrated:null,published:null,eligible_to_published:null,
  consecutive_windows_without_advance:null,intervention_required:null,new_pass:0};
 need(Array.isArray(windows),'Invalid productivity windows');
 const row=(value,label)=>{
  need(value&&typeof value==='object'&&!Array.isArray(value),'Invalid productivity '+label);
  for(const k of ['integrated','published'])need(Number.isSafeInteger(value[k])&&value[k]>=0,'Invalid productivity '+k);
  for(const k of ['candidates','ci_green'])if(value[k]!==undefined&&value[k]!==null)need(Number.isSafeInteger(value[k])&&value[k]>=0,'Invalid productivity '+k);
  const {eligible,eligible_published,eligible_admitted,revoked=0}=value;
  need(Number.isSafeInteger(revoked)&&revoked>=0,'Invalid productivity revocations');
  // pace.py records additions minus revocations. A loss needs matching withdrawals.
  const net=value.net_semantic_pass;
  need(Number.isSafeInteger(net)&&net>=-revoked&&Number.isSafeInteger(net+revoked),
   'Invalid productivity net_semantic_pass');
  const measured=eligible!==undefined||eligible_published!==undefined;
  if(measured)need(Number.isSafeInteger(eligible)&&Number.isSafeInteger(eligible_published)&&
   eligible>=eligible_published&&eligible_published>=0&&eligible_published<=value.published,'Invalid productivity conversion');
  if(eligible_admitted!==undefined)need(measured&&Number.isSafeInteger(eligible_admitted)&&
   eligible_published<=eligible_admitted&&eligible_admitted<=eligible,'Invalid productivity admission conversion');
  const {active_seconds,window_id,comparison_scope}=value;
  // A missing duration must not bypass identity or cohort checks.
  // Preserve historical anonymous counts, never infer their rate.
  if(active_seconds!=null||window_id!==undefined||comparison_scope!==undefined){
   need((active_seconds==null||(Number.isFinite(active_seconds)&&active_seconds>0))&&
    typeof window_id==='string'&&window_id.trim()&&window_id===window_id.trim()&&typeof comparison_scope==='string'&&comparison_scope.trim()&&comparison_scope===comparison_scope.trim(),
    'Invalid productivity window identity or duration');
  }
  return {window_id,comparison_scope,rate:active_seconds==null?null:net*3600/active_seconds,
   eligible,eligible_admitted,eligible_published,revoked,eligible_to_published:measured&&eligible>0?eligible_published/eligible:null,
   net_semantic_pass:value.net_semantic_pass,integrated:value.integrated,published:value.published,
   candidates:value.candidates??null,ci_green:value.ci_green??null,checkout:typeof value.checkout==='string'&&/^[a-f0-9]{40}$/.test(value.checkout)?value.checkout:null};
 };
 const history=windows.map((w,i)=>row(w,'window '+i)),observed=row(current,'current');
 const sequence=[...history,observed];
 let trailing=0;
 for(let i=sequence.length-1;i>=0;i--){
  const w=sequence[i];if(w.net_semantic_pass>0)break;trailing++;
 }
 // A rate is comparable only inside a single reviewed cohort. Legacy
 // observations still contribute to the existing no-progress check.
 const identified=sequence.filter(w=>w.window_id!==undefined);
 const measured=identified.filter(w=>w.rate!==null);
 need(new Set(identified.map(w=>w.window_id)).size===identified.length&&
  new Set(identified.map(w=>w.comparison_scope)).size<=1&&measured.every(w=>Number.isFinite(w.rate)),
  'Invalid productivity duplicate or mixed windows');
 // Match pace.py: choose the last three gains BEFORE checking durations.
 // Never substitute an older timed observation for a missing active clock.
 const prior=history.filter(w=>w.net_semantic_pass>0).slice(-3);
 const median=prior.length===3&&prior.every(w=>w.rate!==null)
  ?prior.map(w=>w.rate).sort((a,b)=>a-b)[1]:null;
 const slow=median!==null&&observed.rate!==null?observed.rate<0.7*median:null;
 const status=observed.revoked>0||trailing>=2||slow?'INTERVENTION_REQUIRED':sequence.length<2?'MEASURE':'CONTINUE';
 return {authority:'PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS',net_semantic_pass:observed.net_semantic_pass,
  ...(identified.length?{rate_action:slow===null?'MEASURE_AND_CONTINUE':slow?'DIAGNOSE':'CONTINUE',
   net_pass_per_active_hour:observed.rate,prior_positive_median:median,below_70_percent:slow}:{}),
  ...(observed.eligible_admitted!==undefined?{
   eligible_to_admitted:observed.eligible?observed.eligible_admitted/observed.eligible:null,
   admitted_to_published:observed.eligible_admitted?observed.eligible_published/observed.eligible_admitted:null}:{}),
  revoked:observed.revoked,eligible_to_published:observed.eligible_to_published,
  integrated:observed.integrated,published:observed.published,candidates:observed.candidates,
  ci_green:observed.ci_green,candidates_included_in_pass:false,ci_green_included_in_pass:false,
  windows_observed:sequence.length,consecutive_windows_without_advance:trailing,status,
  intervention_required:status==='INTERVENTION_REQUIRED',new_pass:0};
}

// Let module evaluation finish before a scoped ledger imports this index.
// A top-level await here would wait on its own module during IP-03 admission.
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)void runIndex();
// The full 24-front report exceeds V8's single-string limit. Emit the same
// JSON object in order, keeping only one front serialized at a time.
export async function writeQueue(report,output=process.stdout){
 const send=chunk=>new Promise((resolve,reject)=>{
  output.write(chunk,error=>error?reject(error):resolve());
 });
 await send('{');
 let prefix='';
 for(const [key,value] of Object.entries(report)){
  if(key==='fronts'){
   if(!Array.isArray(value))throw TypeError('Expected queue fronts');
   await send(prefix+'"fronts":[');
   for(const [i,front] of value.entries()){
    await send((i?',':'')+(JSON.stringify(front)??'null'));
   }
   await send(']');
  }else{
   const encoded=JSON.stringify(value);
   if(encoded===undefined)continue;
   await send(prefix+JSON.stringify(key)+':'+encoded);
  }
  prefix=',';
 }
 await send('}\n');
}

async function runIndex(){
 try{
  const checkpoint=currentCheckpoint();
  const [{coverageRows},{inventoryItems}]=await Promise.all([import('../../../src/lib/coverage.ts'),import('../../../scripts/inventory-items.mjs')]);
  const liveCells=new Map(),operationsModels=new Map();
  const executed=await runFronts(checkpoint.fronts.filter(f=>f.phase==='P2'),async f=>{
   const locations=new Map(),models=f.block_id==='MAT-ARIT-01'?operationsModels:new Map();liveCells.set(scopeKey(f.scope),locations);
   const index=await loadOperationalFront(f,locations,models);
   const {current:context,historical}=currentAdjudicationContexts(f.block_id,JSON.parse(readFileSync(f.contract_path,'utf8')).dependency_hashes);
   const prior=f.block_id==='MAT-ARIT-01'?[...operationsReceipts(historical),...operationsR99Receipts(historical),...operationsR113Receipts(historical),...operationsR126Receipts(historical),...operationsR127Receipts(historical),...operationsR130Receipts(historical),...operationsR134Receipts(historical),...operationsR138Receipts(historical,models),...operationsR155Receipts(index,models,historical)]:
    f.scope.subtopic==='Porcentajes'?(await import('./percentages-selection.mjs')).percentageReceipts(context):
    f.scope.subtopic==='Fracciones'?(await import('./fractions-selection.mjs')).fractionReceipts(context):
    f.scope.subtopic==='Proporciones'?(await import('./proportions-selection.mjs')).proportionsReceipts(context):[];
   const initial=assembleDossiers(index,prior,context);
   const b_execution=f.block_id==='MAT-ARIT-01'?executeOperationsB(index,models,initial,context):null;
   const h=f.block_id==='MAT-ARIT-01'?operationsR157Receipts(index,models,historical,initial):[];
   const verified=b_execution?assembleDossiers(index,[...prior,...b_execution.receipts,...h],context):initial;
   const ce=f.block_id==='MAT-ARIT-01'?operationsR159Receipts(index,models,historical,verified):[];
   const g=f.block_id==='MAT-ARIT-01'?[...operationsR161Receipts(index,models,historical),...operationsR166Receipts(index,models,historical)]:[];
   const combined=b_execution?[...prior,...b_execution.receipts,...h,...ce,...g]:prior;
   const beforeCE=b_execution?assembleDossiers(index,combined,context):initial;
   const classificationCE=f.block_id==='MAT-ARIT-01'?operationsR167Receipts(index,models,historical,beforeCE):[];
   const r223=f.r222_selection_path?operationsR223Receipts(index,models,historical):[];
   const allReceipts=b_execution?[...combined,...classificationCE,...r223]:prior;
   const adjudication=b_execution?assembleDossiers(index,allReceipts,context):initial;
   // R161 admitted receipts are now persisted; no repeated generation or log flood.
   need(index.counts.registered_pass===(f.registered_pass??0),'registered ledger and canonical checkpoint disagree');
   const work_queue=prioritizePending(index,loadRepairGroups(f));
   const criterionReviewContext=bindCriterionImpactContext(index,context);
   const readCriterionDependency=path=>{
    const expected=criterionReviewContext.dependencies[path];
    return expected
     ?scopedReviewDependency(f.block_id,path,expected,readFileSync)
     :readFileSync(path);
   };
   let stem11;
   const production_batches=playBatches(index,work_queue,adjudication,models,{
    receipts:allReceipts,context:criterionReviewContext,readDependency:readCriterionDependency,
    readSource:readFileSync,
    location:id=>JSON.parse(locations.get(id)),observeWork:receipt=>{stem11=receipt}
   });
   const criterion_evidence_index=production_batches.criterion_impact?.criterion_evidence_index??[];
   const criterionEvidenceById=new Map(criterion_evidence_index.map(row=>[row.id,row.criteria]));
   const indexed={...index,criterion_evidence_index,
    entries:index.entries.map(entry=>({...entry,criterion_evidence:criterionEvidenceById.get(entry.id)??null}))};
   return {block_id:f.block_id,...indexed,work_queue,adjudication,b_execution,production_batches,stem11};
  });
  const result=executed.results;
  if(executed.errors.length){
   console.error('STEM_FRONT_ERRORS '+JSON.stringify(executed.errors));
   await writeQueue({scope:'partial native observations; global validation failed',fronts:result,front_errors:executed.errors,front_timings:executed.timings,macro:null});
   throw Error('Independent front validation failed; successful observations retained');
  }
  const inventory=inventoryItems();
  const coverage=coverageRows();
  const macro={...macroProjection(coverage,checkpoint.fronts,result,liveCells,inventory.groups),checkout:inventory.sha};
  const dispatch=productionDispatch(checkpoint.fronts,result);
  const productivity=productivityReview(checkpoint.productivity_observations);
  const operations=result.find(f=>f.block_id==='MAT-ARIT-01');
  const criterion_dependency_evidence=operations?observeOperationsDependencyEvidence(
   operations,operations.b_execution,inventory.sha,
   path=>execFileSync('git',['show',inventory.sha+':'+path])
  ):null;
  if(criterion_dependency_evidence){
   const changed=execFileSync('git',['diff','--name-only','--no-ext-diff',inventory.sha,'--','src/lib/','qa/certification/rdg/','scripts/inventory-items.mjs','qa/certification/batch-state.json'],{encoding:'utf8'});
   criterion_dependency_evidence.individual_b_recheck=observeOperationsBReceipts(
    operations,operationsModels,criterion_dependency_evidence,!changed.trim()
   );
  }
  const cell=result.find(f=>f.block_id==='NATURALES-01'&&f.scope.subtopic==='Célula');
  const matrix=JSON.parse(readFileSync('qa/certification/stem-adm-matrix-2026-12-16.json'));
  const proof=matrix.cells.find(c=>c.mechanism==='STEM-08')?.receipts?.cell_games_pace;
  productivity.cell_games=cellGamesPace(cell,proof,matrix.cells.find(c=>c.mechanism==='STEM-08')?.receipts?.cell_games_pages);
  let cell_ce01_dependency_evidence=null;
  if(cell&&checkpoint.fronts.some(f=>f.block_id===cell.block_id&&f.ce01_admission_path)){
   try{
    const evidence=JSON.parse(execFileSync(process.execPath,[
     '--import','./scripts/ts-resolve.mjs','qa/certification/rdg/cell-ce01-dependency-evidence.mjs'
    ],{encoding:'utf8'}));
    const current=new Map(cell.entries.map(row=>[row.id,row.live_content_sha256]));
    const admission=checkpoint.fronts.find(f=>f.block_id===cell.block_id&&f.ce01_admission_path);
    const lineage=JSON.parse(readFileSync(admission.ce01_admission_path)).lineage;
    checkFreshCE01(evidence.fresh_recheck,current,lineage);
    const retained=evidence.node_identity?.retained_assertions;
    if(retained!==undefined){
     need(retained?.reference?.authority==='NODE_IDENTITY_OBSERVATION_ONLY'&&
      retained.reference.same_runtime===true&&retained.reference.publication_authorized===false&&
      evidence.producer?.job==='verificar','invalid CE01 observation');
     checkFreshCE01(retained,current,lineage);
    }
    need(evidence.checkout===inventory.sha&&evidence.records.every(row=>current.get(row.id)===row.content_sha256),
     'CE01 dependency report differs from live index');
    cell_ce01_dependency_evidence=evidence;
   }catch(error){
    cell_ce01_dependency_evidence={checkout:inventory.sha,checkout_status:'UNBOUND',
     authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',reason:error.message,
     revalidation:'FULL_PENDING_REVIEWED_TRANSITIVE_RECEIPT'};
   }
  }
  // STEM-06 consumes the same in-memory queue. A missing observation does
  // not grant, revoke or replace the independent native adjudication.
  let continuity;
  try{
   const {reconcileContinuity,validationInputs}=await import('./validate.mjs');
   const inputs=await validationInputs(coverage);
   continuity=await reconcileContinuity(inputs,
    {macro,dispatch,fronts:result},readFileSync,{currentCheckpoint,productionDispatch});
   continuity.stem14=await reviewSuccessors(checkpoint,inputs);
  }catch(error){
   continuity={authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',checkout:inventory.sha,
    status:'REVIEW_REQUIRED',reason:error.message,new_pass:0};
  }
  continuity.sac=productivity.cell_games;
  const stem15=paceSelection(matrix.stem15_performance?.projection,result,dispatch,checkpoint.continuity_attempt,inventory.sha);
  console.error('STEM_PLAY_MACRO '+JSON.stringify(macroSummary(macro)));
  await writeQueue({stem05:planStem05Review(inventory.sha,result),stem04:observeNativeM0(inventory.sha),stem03:planStem03Overlap(inventory.sha,result.flatMap(front=>front.entries)),scope:'existing evidence index; no new adjudication',fronts:result,front_timings:executed.timings,dispatch,macro,continuity,productivity,stem15,criterion_dependency_evidence,cell_ce01_dependency_evidence});
 }catch(e){console.error(e.message);process.exitCode=1;}
}

// Public capability projection. The plan, item identities and answers stay in Play.
export function cellProviderProjection(bytes,pool){
 const plan=JSON.parse(bytes),[route]=plan.route_specs;
 need(plan.block_id==='NATURALES-01'&&plan.route_specs.length===1,'unexpected Cell plan');
 const objectives=new Set(route.objectives.map(o=>o.id)),seen=new Set(),families=new Set();
 need(objectives.size===4&&route.activities.every(a=>a.feedback)&&
  [...objectives].every(id=>[route.activities,route.transfer_tasks,route.games].every(rows=>
   rows.some(row=>row.objective_ids.includes(id)))),'incomplete Cell mapping');
 // Export only curricular links and counts. No prompts, answers or item IDs.
 const mapping=Array.from(objectives,id=>{
  const guided=route.activities.filter(a=>a.objective_ids.includes(id)).map(a=>a.id).sort();
  need(guided.length&&guided.every(x=>typeof x==='string'&&x.trim())&&new Set(guided).size===guided.length,'missing guided activity');
  return {objective:id,guided,transfer:route.transfer_tasks.filter(t=>t.objective_ids.includes(id)).length};
 });
 // The nine CE01 corrections have reviewed model bytes; the remaining
 // classifications are independently reconstructed from visible observations.
 const proof=readFileSync(new URL('./evidence/NATURALES-01-CE01-current-revalidation.json',import.meta.url));
 need(createHash('sha256').update(proof).digest('hex')==='4f34cbc435751dc016653ad2c868fbbda700e1bf2fbe11b0f6bebc4bd0e5b262','unreviewed CE01 evidence');
 const reviewed=new Map(JSON.parse(proof).records.map(r=>[r.id,r.content_sha256]));
 const remaining=new Set(reviewed.keys());
 const checks={quiz_options:0,construction_choices:0,classification_statements:0,classification_feedback:0};
 const feedback=(texts,choices)=>{
  need(Array.isArray(choices)&&choices.length>1&&Array.isArray(texts)&&texts.length===choices.length&&
   Array.from(texts).every(x=>typeof x==='string'&&x.trim()),'missing choice feedback');
  return texts.length;
 };
 const coverage=route.games.map(({level,mode})=>{
  const rows=pool('Biología','Célula',level,mode);
  need(rows.length===({principiante:30,intermedio:50,avanzado:70})[level],'Cell capacity drift');
  for(const row of rows){
   need(row.id&&!seen.has(row.id)&&row.level===level&&row.mode===mode&&row.family&&
    typeof row.explanation==='string'&&row.explanation.trim(),'invalid Cell provider or feedback');
   if(mode==='quiz')checks.quiz_options+=feedback(row.causalFeedback?.optionExplanations,row.options);
   else if(mode==='construir'){
    const texts=row.causalFeedback?.stepOptionExplanations;
    need(Array.isArray(texts)&&row.steps.length>0&&texts.length===row.steps.length,'missing step feedback');
    for(const [i,step] of row.steps.entries())checks.construction_choices+=feedback(texts[i],step.choices);
   }else{
    need(mode==='clasificar'&&row.assertions.length>0&&Array.from(row.assertions).every(a=>a?.text?.trim()&&typeof a.truth==='boolean'),'invalid classification');
    if(reviewed.has(row.id)){
     need(createHash('sha256').update(JSON.stringify(row)).digest('hex')===reviewed.get(row.id),'CE01 classification feedback drift');
     remaining.delete(row.id);
    }else{
     need(assessCellR147(row).oracle_status==='VERIFIED','unverified classification feedback');
    }
    checks.classification_feedback++;
    checks.classification_statements+=row.assertions.length;
   }
   seen.add(row.id);families.add(row.family);
  }
  return [mode,level,rows.length];
 });
 need(remaining.size===0,'missing CE01 classification');
 need(seen.size===450&&coverage.length===9&&new Set(coverage.map(x=>x.slice(0,2).join('/'))).size===9,'Cell coverage drift');
 return {version:3,mapping,checks,plan_sha256:createHash('sha256').update(bytes).digest('hex'),
  objectives:objectives.size,families:families.size,feedback:seen.size,coverage};
}

// STEM-15. A prior pace diagnosis is a baseline, never a second observation
// of the current checkout. Match the complete cohort before selecting work.
function paceDigest(value){return createHash('sha256').update(JSON.stringify(value)).digest('hex');}
export function selectSacWork(projection,binding,checkout,writers,scope,ids){
 const base={checkout,authority:'DIAGNOSTIC_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH',
  new_pass:0,active_hours:null,savings_seconds:null,measurement:'MEASURE_AND_CONTINUE'};
 const hold={...base,action:'RECOVER_EVIDENCE',ids:[]};
 if(!projection||paceDigest(projection)!=='28a92d1f68dba0e19eeed3787e703c89c10a3a26994e50434f07ed9bff44d3c9'||
    projection.binding!==binding||!/^[a-f0-9]{40}$/.test(checkout)||!Array.isArray(ids)||
    ids.some(id=>typeof id!=='string'||!id.trim())||new Set(ids).size!==ids.length||
    !ids.length||!scope||!writers||typeof writers!=='object'||Array.isArray(writers))return hold;
 const {advice,window}=projection;
 const observed={...base,source_run:projection.run,through:window.after_sha,signals:advice.signals,
  cohort:window.cohort_sha256,decision:window.decision,advice:advice.action,scope};
 const occupied=[scope,...ids.map(id=>'id:'+id)].some(key=>Object.hasOwn(writers,key));
 if(occupied)return {...observed,action:'WAIT',recovery:'RECOVER_EXISTING',ids:[]};
 if(advice.action==='INVESTIGATE'&&window.decision==='DIAGNOSE'&&ids.length===window.denominator)
  return {...observed,action:'INVESTIGATE',ids};
 if(advice.action==='CONTINUE'&&window.decision==='COMPLETE_COHORT')
  return {...observed,action:'MEASURE_AND_CONTINUE',ids};
 return hold;
}

export function paceSelection(projection,fronts,dispatch,attempt,checkout){
 const cohort=fronts.filter(f=>f.block_id==='MAT-ARIT-01'&&f.scope.subtopic==='Operaciones');
 const rows=cohort.length===1?cohort[0].entries:[];
 const binding=paceDigest(rows.map(r=>[r.id,r.live_content_sha256,r.queue]).sort());
 const lane=dispatch.lanes.find(l=>l.semantic_eligible&&l.block_id!=='MAT-ARIT-01');
 const next=lane&&fronts.find(f=>scopeKey(f.scope)===scopeKey(lane.scope));
 const ids=next?.entries.filter(r=>r.queue!=='EVIDENCIA_VIGENTE').map(r=>r.id)??[];
 return selectSacWork(projection,binding,checkout,attempt?.writers??{},lane?.block_id,ids);
}
