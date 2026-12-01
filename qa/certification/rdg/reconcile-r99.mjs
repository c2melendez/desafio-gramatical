// Prepare actual native successor selection manifests without mutating the live
// ledger or predecessor evidence. All selected IDs must be version-bound.
const need=(v,m)=>{if(!v)throw Error(m)};
export function reconcileR99Selections(manifests,records,live,projected,passed){
 need(records.length===62&&new Set(records.map(r=>r.id)).size===62,'invalid R99 decisions');
 const eligible=new Map(records.filter(r=>r.activation_decision==='ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION').map(r=>[r.id,r]));
 need(eligible.size===54,'invalid R99 eligible count');
 const seen=new Set(),changes=[];
 const out=manifests.map(({path,data})=>({path:path.replace(/\.json$/,'-R99.json'),data:{...data,items:data.items.map(item=>{
  need(!seen.has(item.id)&&live.get(item.id)===item.content_sha256,'stale or duplicate predecessor '+item.id);seen.add(item.id);
  const r=eligible.get(item.id);
  if(!r){need(projected.get(item.id)===item.content_sha256,'unexpected successor '+item.id);return item;}
  need(!passed.has(item.id)&&r.previous_sha256===item.content_sha256&&r.candidate_sha256===projected.get(item.id)&&r.oracle_status==='VERIFIED'&&r.semantic_status==='REVIEW'&&Object.keys(r.rubric).sort().join('')==='ABCDEFGH'&&Object.values(r.rubric).every(v=>Number.isInteger(v.score)&&v.score>=3&&v.score<=4&&v.reason.trim())&&r.local.exact.length===0&&r.bilateral.exact.length===0,'ineligible activation '+item.id);
  changes.push(item.id);return {...item,content_sha256:r.candidate_sha256,objective_ids:r.objectives};
 })}}));
 need(seen.size===450&&changes.length===eligible.size&&projected.size===450,'incomplete activation cohort');
 return {manifests:out,changes,new_pass:0,publication_authorized:false};
}
