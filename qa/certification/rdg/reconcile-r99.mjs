// Produce native successor manifests from a reviewed cohort, without mutating
// live selections or the semantic ledger. The caller supplies independent quotas.
const need=(v,m)=>{if(!v)throw Error(m)};
const hash=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
export function reconcileSelectionBatch(manifests,records,live,projected,passed,quota){
 const {selected,reviewed,eligible:expectedEligible,revision}=quota;
 need([selected,reviewed,expectedEligible].every(Number.isSafeInteger)&&selected>0&&reviewed>=0&&expectedEligible>=0&&expectedEligible<=reviewed&&reviewed<=selected&&/^R[0-9]+$/.test(revision),"invalid independent quota");
 need(records.length===reviewed&&new Set(records.map(r=>r.id)).size===reviewed,"invalid decisions");
 need(live.size===selected&&projected.size===selected,"invalid bank size");
 for(const r of records)need(live.has(r.id)&&["ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION","REPAIR_BEFORE_ACTIVATION"].includes(r.activation_decision),"unknown decision "+r.id);
 const eligible=new Map(records.filter(r=>r.activation_decision==="ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION").map(r=>[r.id,r]));
 need(eligible.size===expectedEligible,"invalid eligible count");
 const seen=new Set(),changes=[],paths=new Set();
 const out=manifests.map(({path,data})=>{
  need(typeof path==="string"&&path.endsWith(".json")&&!paths.has(path),"invalid manifest path");paths.add(path);
  return {path:path.replace(/\.json$/,"-"+revision+".json"),data:{...data,items:data.items.map(item=>{
   need(!seen.has(item.id)&&hash(item.content_sha256)&&live.get(item.id)===item.content_sha256,"stale or duplicate predecessor "+item.id);seen.add(item.id);
   const r=eligible.get(item.id);
   if(!r){need(projected.get(item.id)===item.content_sha256,"unexpected successor "+item.id);return item;}
   need(!passed.has(item.id)&&r.previous_sha256===item.content_sha256&&hash(r.candidate_sha256)&&r.candidate_sha256!==item.content_sha256&&r.candidate_sha256===projected.get(item.id)&&r.oracle_status==="VERIFIED"&&r.semantic_status==="REVIEW"&&r.rubric&&Object.keys(r.rubric).sort().join("")==="ABCDEFGH"&&Object.values(r.rubric).every(v=>Number.isInteger(v.score)&&v.score>=3&&v.score<=4&&typeof v.reason==="string"&&v.reason.trim())&&Array.isArray(r.local?.exact)&&r.local.exact.length===0&&Array.isArray(r.bilateral?.exact)&&r.bilateral.exact.length===0&&Array.isArray(r.objectives)&&r.objectives.length>0&&new Set(r.objectives).size===r.objectives.length,"ineligible activation "+item.id);
   changes.push(item.id);return {...item,content_sha256:r.candidate_sha256,objective_ids:r.objectives};
  })}};
 });
 need(seen.size===selected&&changes.length===eligible.size,"incomplete activation cohort");
 for(const id of passed)need(seen.has(id)&&live.get(id)===projected.get(id),"certified item changed or missing "+id);
 return {manifests:out,changes,new_pass:0,publication_authorized:false};
}
export function reconcileR99Selections(manifests,records,live,projected,passed){
 return reconcileSelectionBatch(manifests,records,live,projected,passed,{selected:450,reviewed:62,eligible:54,revision:"R99"});
}
