// Native dossier work batching: no ledger writes, no semantic promotion.
import {planCriterionImpact} from './criterion-impact.mjs';

const need=(v,m)=>{if(!v)throw Error(m)};
const hex=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const criteria=[...'ABCDEFGH'];
const stages=['SUBMIT_NATIVE_ADJUDICATION','COMPLETE_CRITERIA','REPAIR','RESOLVE_CONFLICT','RESOLVE_BLOCKERS','REVALIDATE','RECONCILE_CANDIDATE'];
// Total order: locale collation may equate distinct group keys or IDs.
const textOrder=(a,b)=>a.localeCompare(b)||(a<b?-1:a>b?1:0);
const familyOrder=(a,b)=>String(a).localeCompare(String(b))||(a===b?0:a===null?-1:b===null?1:textOrder(a,b));
// Each ID has one active task. A batch shares a work operation, not a score.
// An explicit family label is a scheduling hint only, never acceptance evidence.
export function buildBatches(tasks,limit=450){
 need(Array.isArray(tasks)&&Number.isSafeInteger(limit)&&limit>0&&limit<=450,'invalid batch limit');
 const seen=new Set(),groups=new Map();
 for(const t of tasks){
  need(typeof t.id==='string'&&t.id&&!seen.has(t.id)&&hex(t.hash)&&typeof t.scope==='string'&&t.scope&&stages.includes(t.stage),'invalid task identity/stage');
  seen.add(t.id);
  need(Array.isArray(t.criteria)&&new Set(t.criteria).size===t.criteria.length&&t.criteria.every(c=>criteria.includes(c)),'invalid criterion set');
  need(t.stage!=='COMPLETE_CRITERIA'||t.criteria.length>0,'missing review criterion');
  need(t.stage!=='SUBMIT_NATIVE_ADJUDICATION'||t.criteria.length===0,'incomplete submission');
  const family=typeof t.family==='string'&&t.family.trim()?t.family:null;
  const key=JSON.stringify([t.scope,t.stage,family,[...t.criteria].sort()]);
  if(!groups.has(key))groups.set(key,{scope:t.scope,stage:t.stage,family,criteria:[...t.criteria].sort(),items:[]});
  groups.get(key).items.push({id:t.id,content_sha256:t.hash});
 }
 const ordered=[...groups.values()].sort((a,b)=>stages.indexOf(a.stage)-stages.indexOf(b.stage)||textOrder(a.scope,b.scope)||familyOrder(a.family,b.family)||textOrder(a.criteria.join(''),b.criteria.join('')));
 const batches=ordered.flatMap(g=>{
  g.items.sort((a,b)=>textOrder(a.id,b.id));
  const out=[];for(let i=0;i<g.items.length;i+=limit)out.push({...g,items:g.items.slice(i,i+limit)});
  return out;
 });
 return {authority:'WORK_BATCHES_ONLY_NO_PASS_NO_REUSE',unique_ids:seen.size,batch_limit:limit,batches,new_pass:0};
}

// One eligibility predicate for batching and operational admission dispatch.
// Reuse the existing native submission contract, never infer semantic PASS.
export function nativeAdmissionCandidate(e,r){
 return !!(e&&r&&r.decision==='SUBMIT_NATIVE_ADJUDICATION'&&e.id===r.id&&
  e.queue==='REVISION_SEMANTICA'&&hex(r.content_sha256)&&e.content_sha256===r.content_sha256&&e.live_content_sha256===r.content_sha256&&r.live_current===true&&
  [r.blockers,r.conflicts,r.insufficient,r.pending].every(x=>Array.isArray(x)&&x.length===0)&&
  criteria.every(k=>{
   const c=r.criteria?.[k];
   return c?.status==='ASSESSED_SUFFICIENT'&&Number.isInteger(c.score)&&c.score>=3&&c.score<=4&&
    typeof c.reason==='string'&&c.reason.trim().length>0&&Array.isArray(c.evidence)&&
    c.evidence.some(v=>v?.kind==='INDIVIDUAL_CRITERION'&&v.reason===c.reason&&
     typeof v.receipt_id==='string'&&v.receipt_id.trim()&&typeof v.source_ref==='string'&&v.source_ref.trim()&&hex(v.source_sha256));
  })&&
  r.criteria.B.oracle_status==='VERIFIED');
}
// The producer, batch planner and dispatch consumer share one exact routing
// rule. This is not a new adjudicator; it cannot turn stale evidence into work
// ready for native admission or silently remove an invalidation obligation.
const queueActions=['PRESERVAR_EVIDENCIA','REVALIDAR','RECONCILIAR_CANDIDATO','RESOLVER_BLOQUEO','ADJUDICAR_SUCESOR','REVISION_ORDINARIA'];
export function nativeWorkAction(entry,repair=null){
 need(entry&&typeof entry.id==='string'&&entry.id&&hex(entry.content_sha256)&&
      ['EVIDENCIA_VIGENTE','REVISION_SEMANTICA','REVALIDACION'].includes(entry.queue),'invalid native work entry');
 if(repair!==null){
  need(repair.id===entry.id&&typeof repair.source==='string'&&repair.source.trim()&&hex(repair.previous_sha256)&&
       ['CANDIDATE_REPAIR','KNOWN_REVIEW_BLOCKER'].includes(repair.kind),'invalid work repair identity');
  if(repair.kind==='CANDIDATE_REPAIR')need(hex(repair.candidate_sha256)&&repair.previous_sha256!==repair.candidate_sha256,'invalid work successor');
 }
 if(entry.queue==='EVIDENCIA_VIGENTE'){
  need(entry.live_content_sha256===entry.content_sha256&&typeof entry.ledger==='string'&&entry.ledger.trim()&&
       Array.isArray(entry.reasons)&&entry.reasons.length===0,'invalid preserved native evidence');
  return 'PRESERVAR_EVIDENCIA';
 }
 if(entry.queue==='REVALIDACION')return 'REVALIDAR';
 need(entry.live_content_sha256===entry.content_sha256,'stale native review');
 if(!repair)return 'REVISION_ORDINARIA';
 if(repair.kind==='CANDIDATE_REPAIR'&&entry.content_sha256===repair.candidate_sha256)return 'ADJUDICAR_SUCESOR';
 if(entry.content_sha256===repair.previous_sha256)return repair.kind==='CANDIDATE_REPAIR'?'RECONCILIAR_CANDIDATO':'RESOLVER_BLOQUEO';
 return 'REVALIDAR';
}
export function validateWorkQueue(index,queue){
 need(queue&&queue.new_pass===0&&queue.publication_authorized===false&&Array.isArray(queue.entries)&&Array.isArray(index.entries),'invalid native work queue authority');
 const rows=new Map(index.entries.map(e=>[e.id,e])),work=new Map(),counts=Object.fromEntries(queueActions.map(a=>[a,0]));
 need(rows.size===index.entries.length&&queue.entries.length===rows.size,'native work cohort mismatch');
 for(const q of queue.entries){
  const row=rows.get(q.id);
  need(row&&!work.has(q.id)&&q.content_sha256===row.content_sha256&&q.manifest===row.manifest,'native work identity mismatch');
  need(Object.hasOwn(q,'repair')&&q.action===nativeWorkAction(row,q.repair),'native work action mismatch');
  work.set(q.id,q);counts[q.action]++;
 }
 need(queue.counts&&queueActions.every(a=>queue.counts[a]===counts[a]),'native work count mismatch');
 return work;
}
export function playBatches(index,queue,dossiers,models=new Map(),criterionReview){
 need(dossiers.authority==='DOSSIER_ASSEMBLY_ONLY_NO_PASS_NO_REUSE'&&dossiers.new_pass===0&&queue.new_pass===0,'invalid native authority');
 const work=validateWorkQueue(index,queue),rows=new Map(index.entries.map(e=>[e.id,e]));
 need(work.size===queue.entries.length&&rows.size===index.entries.length&&work.size===rows.size&&dossiers.records.length===rows.size,'cohort mismatch');
 let scopedReview=new Map(),criterion_impact=null;
 if(criterionReview){
  const {receipts,context,readDependency,readSource=readDependency}=criterionReview;
  need(context.scope===dossiers.scope&&context.repository===dossiers.repository&&
    context.criteria_revision===dossiers.criteria_revision,'criterion review context mismatch');
  criterion_impact=planCriterionImpact(index,receipts,context,readDependency,dossiers.records,readSource);
  // The planner's revalidation set is authoritative even when no compatible
  // criterion survives; in that case it deliberately returns the broad set.
  scopedReview=new Map(criterion_impact.records.map(row=>[row.id,row.revalidation_candidates]));
 }
 const seen=new Set(),tasks=[];
 for(const r of dossiers.records){
  const e=rows.get(r.id),q=work.get(r.id);
  need(e&&q&&!seen.has(r.id)&&e.content_sha256===r.content_sha256&&q.content_sha256===r.content_sha256,'dossier hash mismatch');
  seen.add(r.id);
  if(e.queue==='EVIDENCIA_VIGENTE'){need(r.decision==='PRESERVE_NATIVE_LEDGER','preservation mismatch');continue;}
  let stage=r.decision,missing=r.pending;
  if(q.action==='REVALIDAR'){
   stage='REVALIDATE';
   // Use full revalidation unless the explicit review proved narrower impact.
   const liveContentHold=Array.isArray(e.reasons)&&(
    e.reasons.includes('LIVE_ID_MISSING')||
    (e.reasons.includes('LIVE_CONTENT_CHANGED')&&e.live_content_sha256===e.content_sha256));
   missing=liveContentHold?[]:(scopedReview.has(r.id)?scopedReview.get(r.id):r.pending);
  }
  else if(q.action==='RECONCILIAR_CANDIDATO'){stage='RECONCILE_CANDIDATE';missing=[];}
  else if(q.action==='RESOLVER_BLOQUEO'&&stage!=='REPAIR'){stage='RESOLVE_BLOCKERS';missing=[];}
  else if(stage==='REPAIR')missing=r.insufficient;
  else if(stage==='RESOLVE_CONFLICT')missing=r.conflicts;
  else if(stage==='SUBMIT_NATIVE_ADJUDICATION'){
   need(nativeAdmissionCandidate(e,r),'submission not complete');
   missing=[];
  }
  tasks.push({id:r.id,hash:r.content_sha256,scope:dossiers.scope,stage,criteria:missing,family:models.get(r.id)?.operation});
 }
 const result=buildBatches(tasks);
 if(criterionReview?.observeWork){
  criterionReview.observeWork(reconcileWork(tasks,result,dossiers.records,criterionReview.location).receipt);
 }
 return {...result,preserved:rows.size-tasks.length,criterion_impact};
}
// Independent native work: preserve successful observations even if a sibling
// fails, but never treat a partial result as a successful global validation.
export function scopeKey(s){
 const parts=[s?.area,s?.topic,s?.subtopic];
 need(parts.every(v=>typeof v==='string'&&v.trim()),'invalid curricular scope');
 return JSON.stringify(parts);
}

export async function runFronts(fronts,execute){
 need(new Set(fronts.map(f=>scopeKey(f.scope))).size===fronts.length,'duplicate front');
 const settled=await Promise.allSettled(fronts.map(async f=>{
  const start=performance.now();
  const value=await execute(f);
  return {value,elapsed_ms:Math.round(performance.now()-start)};
 }));
 return {results:settled.flatMap(s=>s.status==='fulfilled'?[s.value.value]:[]),
  timings:settled.flatMap((s,i)=>s.status==='fulfilled'?[{block_id:fronts[i].block_id,scope:fronts[i].scope,elapsed_ms:s.value.elapsed_ms}]:[]),
  errors:settled.flatMap((s,i)=>s.status==='rejected'?[{block_id:fronts[i].block_id,scope:fronts[i].scope,reason:s.reason instanceof Error?s.reason.message:'front failed'}]:[])};
}
const SHA40=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
// Reconcile the native snapshot before any observation, claim or transition.
// OBSERVED moves the checkout without consuming a moment or writer version.
function matchesHistory(state){
 const owners=new Map();
 let version=1,count=0,last;
 for(const event of state.history){
  if(event?.event==='WRITER_CLAIMED'){
   const {scope,writer,resources,expectedVersion}=event;
   const clean=x=>typeof x==='string'&&x.length>0&&x===x.trim();
   if(expectedVersion!==version||!clean(scope)||!clean(writer)||
    !Array.isArray(resources)||resources[0]!==scope||new Set(resources).size!==resources.length)return false;
   let added=false;
   for(const key of resources){
    if(!clean(key)||(owners.has(key)&&owners.get(key)!==writer))return false;
    if(!owners.has(key))added=true;
    owners.set(key,writer);
   }
   if(!added)return false;
   version++;
   continue;
  }
  if(event?.attempt!==state.attempt||event.restarted!==false||!SHA40(event.checkout)||
   typeof event.branch!=='string'||!event.branch.trim())return false;
  last=event;
  if(event.event==='OBSERVED')continue;
  const moment=state.moments[count++];
  if(!moment||event.event!=='MOMENT_'+moment.kind||
   event.checkout!==moment.checkout||event.branch!==moment.branch)return false;
  version++;
 }
 return count===state.moments.length&&version===state.version&&
  (!last||(last.checkout===state.checkout&&last.branch===state.branch))&&
  owners.size===Object.keys(state.writers).length&&
  Object.entries(state.writers).every(([key,owner])=>owners.get(key)===owner);
}
export const validAttempt=state=>state&&state.repository==='c2melendez/desafio-gramatical'&&state.authority==='CONTINUITY_ATTEMPT_ONLY_NO_PASS'&&
 typeof state.scope==='string'&&state.scope.trim()&&Number.isSafeInteger(state.attempt)&&state.attempt>0&&
 SHA40(state.checkout)&&typeof state.branch==='string'&&state.branch.trim()&&
 Array.isArray(state.moments)&&state.moments.length<=2&&
 state.moments.every((moment,index)=>moment?.kind===(index===0?'M1':'M2')&&
  moment.attempt===state.attempt&&SHA40(moment.checkout)&&
  typeof moment.branch==='string'&&moment.branch.trim())&&
 Number.isSafeInteger(state.version)&&state.version>state.moments.length&&
 state.writers&&typeof state.writers==='object'&&!Array.isArray(state.writers)&&Array.isArray(state.history)&&matchesHistory(state);
// One logical attempt survives branch/SHA changes and waiting; it has exactly
// two ordinary moments (M1/M2) and no new attempt is opened by observation.
export function createContinuityAttempt({scope,checkout,branch,attempt=1}={}){
 need(typeof scope==='string'&&scope.trim()&&SHA40(checkout)&&typeof branch==='string'&&branch.trim()&&Number.isSafeInteger(attempt)&&attempt>0,'invalid continuity attempt');
 return {authority:'CONTINUITY_ATTEMPT_ONLY_NO_PASS',repository:'c2melendez/desafio-gramatical',scope,attempt,checkout,branch,moments:[],writers:{},version:1,history:[]};
}
export function observeContinuity(state,{checkout,branch}={}){
 need(validAttempt(state)&&SHA40(checkout)&&typeof branch==='string'&&branch.trim(),'invalid continuity observation');
 return {...state,checkout,branch,history:[...state.history,{event:'OBSERVED',checkout,branch,attempt:state.attempt,restarted:false}]};
}
export function recordMoment(state,{checkout,branch,kind}={}){
 need(validAttempt(state)&&SHA40(checkout)&&typeof branch==='string'&&branch.trim(),'invalid continuity moment');
 const expected=state.moments.length===0?'M1':'M2';
 need(kind===expected,'continuity moment must be '+expected);
 need(state.moments.length<2,'continuity attempt already has its two ordinary moments');
 return {...state,checkout,branch,version:state.version+1,moments:[...state.moments,{kind,checkout,branch,attempt:state.attempt}],history:[...state.history,{event:'MOMENT_'+kind,checkout,branch,attempt:state.attempt,restarted:false}]};
}
export function claimWriter(state,{scope,writer,expectedVersion,ids=[],files=[]}={}){
 need(validAttempt(state)&&typeof scope==='string'&&scope.trim()&&typeof writer==='string'&&writer.trim()&&Number.isSafeInteger(expectedVersion),'invalid writer claim');
 need(state.version===expectedVersion,'concurrent writer claim rejected: stale version');
 const resources=(values,prefix)=>{
  need(Array.isArray(values)&&values.every(x=>typeof x==='string'&&x&&x===x.trim()&&
   (prefix!=='file'||(!x.includes('\\')&&x.split('/').every(p=>p&&p!=='.'&&p!=='..')))),'invalid writer resource');
  return values.map(x=>prefix+':'+x);
 };
 need(scope===scope.trim()&&writer===writer.trim(),'invalid writer scope');
 const keys=[...new Set([scope,...resources(ids,'id'),...resources(files,'file')])];
 const writers={...state.writers};
 for(const key of keys){
  if(Object.hasOwn(writers,key)&&writers[key]!==writer)throw Error('concurrent writer claim rejected: scope owned');
 }
 if(keys.every(k=>Object.hasOwn(writers,k)))return state;
 return {...state,version:state.version+1,writers:{...writers,...Object.fromEntries(keys.map(k=>[k,writer]))},
  history:[...state.history,{event:'WRITER_CLAIMED',scope,writer,expectedVersion,resources:keys}]};
}

// Reconcile the ungrouped work decisions against every native batch, including
// deferred writer lanes. A recovered row skips preparation only, never a gate.
import {createHash as batchHash} from 'node:crypto';
export function reconcileWork(tasks,plan,records,location,prior=[]){
 const started=performance.now();
 const sha=value=>batchHash('sha256').update(JSON.stringify(value)).digest('hex');
 need(plan.authority==='WORK_BATCHES_ONLY_NO_PASS_NO_REUSE'&&plan.new_pass===0&&
  Number.isSafeInteger(plan.batch_limit)&&plan.batch_limit>0&&plan.batch_limit<=450,'invalid work authority');
 const dossiers=new Map(records.map(r=>[r.id,r])),pending=new Map(tasks.map(t=>[t.id,t]));
 need(dossiers.size===records.length&&pending.size===tasks.length&&tasks.length===plan.unique_ids,'duplicate or missing work');
 const resumed=new Map(prior.map(r=>[r.id,r.fingerprint]));
 need(resumed.size===prior.length,'duplicate recovery');
 const prepared=new Map(),rows=[],partitions=[],decisions=[];
 for(const b of plan.batches){
  need(b.items.length>0&&b.items.length<=plan.batch_limit,'invalid batch size');
  const operation=JSON.stringify([b.scope,b.stage,b.family,b.criteria]);
  for(const {id,content_sha256:hash} of b.items){
   const t=pending.get(id),r=dossiers.get(id);
   need(t&&hex(hash)&&t.hash===hash&&r&&(r.content_sha256??r.content_hash)===hash&&
    typeof r.decision==='string'&&r.decision.length>0,'foreign, stale or repeated ID');
   pending.delete(id);
   const family=typeof t.family==='string'&&t.family.trim()?t.family:null;
   need(operation===JSON.stringify([t.scope,t.stage,family,[...t.criteria].sort()]),'incompatible work');
   const [mode,level]=location(id);
   need([mode,level].every(v=>typeof v==='string'&&v.trim()),'missing partition');
   const decision=[id,hash,b.scope,b.stage,b.family,b.criteria,mode,level,r.decision];
   const fingerprint=sha(decision);
   decisions.push(decision);
   rows.push({id,fingerprint});
   if(resumed.has(id)){
    need(resumed.get(id)===fingerprint,'stale recovery');
    resumed.delete(id);
    continue;
   }
   // Only the checklist is shared. Never coalesce writer or dossier decisions.
   const key=JSON.stringify([operation,mode,level]);
   let group=prepared.get(key);
   if(!group||group.size===plan.batch_limit){
    group={mode,level,criteria:[...b.criteria],size:0,ids:[]};
    partitions.push(group);
    prepared.set(key,group);
   }
   group.ids.push(id);group.size++;
  }
 }
 need(!pending.size&&!resumed.size,'incomplete union or foreign recovery');
 return {rows,receipt:{authority:'PREPARATION_ONLY_NO_PASS_NO_REUSE',new_pass:0,
  shared_decisions:false,unique_ids:rows.length,recovered:prior.length,
  decisions_sha256:sha(decisions),partitions,elapsed_ms:performance.now()-started}};
}
