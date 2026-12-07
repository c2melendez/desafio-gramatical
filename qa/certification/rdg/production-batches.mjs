// Native dossier work batching: no ledger writes, no semantic promotion.
const need=(v,m)=>{if(!v)throw Error(m)};
const hex=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const criteria=[...'ABCDEFGH'];
const stages=['SUBMIT_NATIVE_ADJUDICATION','COMPLETE_CRITERIA','REPAIR','RESOLVE_CONFLICT','RESOLVE_BLOCKERS','REVALIDATE','RECONCILE_CANDIDATE'];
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
 const ordered=[...groups.values()].sort((a,b)=>stages.indexOf(a.stage)-stages.indexOf(b.stage)||a.scope.localeCompare(b.scope)||String(a.family).localeCompare(String(b.family))||a.criteria.join('').localeCompare(b.criteria.join('')));
 const batches=ordered.flatMap(g=>{
  g.items.sort((a,b)=>a.id.localeCompare(b.id));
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
export function playBatches(index,queue,dossiers,models=new Map()){
 need(dossiers.authority==='DOSSIER_ASSEMBLY_ONLY_NO_PASS_NO_REUSE'&&dossiers.new_pass===0&&queue.new_pass===0,'invalid native authority');
 const work=new Map(queue.entries.map(e=>[e.id,e])),rows=new Map(index.entries.map(e=>[e.id,e]));
 need(work.size===queue.entries.length&&rows.size===index.entries.length&&work.size===rows.size&&dossiers.records.length===rows.size,'cohort mismatch');
 const seen=new Set(),tasks=[];
 for(const r of dossiers.records){
  const e=rows.get(r.id),q=work.get(r.id);
  need(e&&q&&!seen.has(r.id)&&e.content_sha256===r.content_sha256&&q.content_sha256===r.content_sha256,'dossier hash mismatch');
  seen.add(r.id);
  if(e.queue==='EVIDENCIA_VIGENTE'){need(r.decision==='PRESERVE_NATIVE_LEDGER','preservation mismatch');continue;}
  let stage=r.decision,missing=r.pending;
  if(q.action==='REVALIDAR'){
   stage='REVALIDATE';
   // Only a current stimulus with dependency-only drift may retain a scoped
   // 7.11 assessment. Full/uncertain invalidation remains an unscoped task.
   const dependencyOnly=dossiers.criteria_revision==='7.11'&&e.queue==='REVALIDACION'&&e.live_content_sha256===e.content_sha256&&r.live_current===true&&Array.isArray(r.blockers)&&r.blockers.length>0&&r.blockers.every(x=>x==='DEPENDENCY_CHANGED')&&Array.isArray(e.changed_dependencies)&&e.changed_dependencies.length>0;
   missing=dependencyOnly?r.pending:[];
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
 return {...result,preserved:rows.size-tasks.length};
}
// Independent native work: preserve successful observations even if a sibling
// fails, but never treat a partial result as a successful global validation.
export async function runFronts(fronts,execute){
 need(new Set(fronts.map(f=>f.block_id)).size===fronts.length,'duplicate front');
 const settled=await Promise.allSettled(fronts.map(async f=>{
  const start=performance.now();
  const value=await execute(f);
  return {value,elapsed_ms:Math.round(performance.now()-start)};
 }));
 return {results:settled.flatMap(s=>s.status==='fulfilled'?[s.value.value]:[]),
  timings:settled.flatMap((s,i)=>s.status==='fulfilled'?[{block_id:fronts[i].block_id,elapsed_ms:s.value.elapsed_ms}]:[]),
  errors:settled.flatMap((s,i)=>s.status==='rejected'?[{block_id:fronts[i].block_id,reason:s.reason instanceof Error?s.reason.message:'front failed'}]:[])};
}
