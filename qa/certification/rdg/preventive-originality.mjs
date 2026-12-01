// Candidate-only identity screen; never an activation decision or criterion G.
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const norm=s=>s.normalize('NFKC').replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim();
const skeleton=s=>norm(s).replace(/\d+/g,'#');
export function universalIdentity(text){
 const m=/^En otro cálculo, la expresión (.+) es equivalente a (.+) para todo entero □\.$/.exec(text);
 need(m,'unsupported candidate decision');
 const pair=m.slice(1).map(s=>norm(s).replace(/\s/g,''));
 need(pair.every(s=>/^[\d□()+×-]+$/.test(s)),'unsupported expression');
 const exact=hash(JSON.stringify([...pair].sort())),structure=hash(JSON.stringify(pair.map(skeleton).sort()));
 return {exact,structure,operation:'UNIVERSAL_INTEGER_IDENTITY'};
}
const visible=q=>q.mode==='clasificar'?q.assertions.map(a=>a.text):[q.prompt,...(q.mode==='construir'?q.steps.map(s=>s.label):[])];
export function candidateScreen(active,candidates,selected){
 const bank=new Map(active.map(q=>[q.id,q]));need(bank.size===active.length&&selected.size===active.length,'invalid active scope');
 need(active.every(q=>selected.get(q.id)===hash(JSON.stringify(q))),'manifest mismatch');
 const ids=new Set(),records=[];
 for(const q of candidates){
  const old=bank.get(q.id);need(old&&!ids.has(q.id)&&q.mode==='clasificar'&&q.level==='avanzado','invalid isolated successor');
  ids.add(q.id);
  need(old.prompt===q.prompt&&old.assertions.length===q.assertions.length,'unexpected successor scope');
  const changed=q.assertions.map((a,i)=>a.text!==old.assertions[i].text?i:-1).filter(i=>i>=0);
  need(changed.length===1,'candidate must change one decision');
  const i=changed[0],s=q.assertions[i].text,identity=universalIdentity(s);
  const signals=[];
  for(const a of active){
   if(a.id===q.id)continue; // same predecessor is intentional, not a new exercise.
   for(const [decision,t] of visible(a).entries()){
    if(norm(t)===norm(s))signals.push({id:a.id,decision,kind:'EXACT_VISIBLE_DECISION'});
    else if(skeleton(t)===skeleton(s))signals.push({id:a.id,decision,kind:'NUMERIC_SKELETON_REVIEW'});
   }
  }
  records.push({id:q.id,decision:i,previous_sha256:selected.get(q.id),candidate_sha256:hash(JSON.stringify(q)),visible_sha256:hash(norm(s)),...identity,
   family:q.family,declared_operation:q.operation??null,signals,semantic_status:'REVIEW'});
 }
 for(const r of records)for(const other of records)if(r.id!==other.id){
  if(r.exact===other.exact)r.signals.push({id:other.id,decision:other.decision,kind:'EXACT_SYMMETRIC_IDENTITY'});
  else if(r.structure===other.structure)r.signals.push({id:other.id,decision:other.decision,kind:'STRUCTURAL_IDENTITY_REVIEW'});
 }
 const family_counts=new Map();
 for(const r of records){const k=r.family;need(typeof k==='string'&&k,'missing family');family_counts.set(k,(family_counts.get(k)??0)+1);}
 return {authority:'PREVENTIVE_SCREEN_ONLY_NO_PASS',active:active.length,candidates:records.length,records,
   family_counts:[...family_counts].map(([family,count])=>({family,count})),semantic_pass:0,activation_authorized:false,
   limitations:'Local identity and numeric structure only. Bilateral comparison requires current Sim scope; same family or operation is not evidence of a duplicate or absence of originality.'};
}
