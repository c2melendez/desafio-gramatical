import {currentAdjudicationContexts,readNativeLedger} from '../qa/certification/rdg/incremental-index.mjs';
import {assembleDossiers} from '../qa/certification/rdg/adjudication.mjs';
import {proportionsReceipts} from '../qa/certification/rdg/proportions-selection.mjs';
import {currentCheckpoint,loadOperationalFront} from '../qa/certification/rdg/incremental-index.mjs';
import {evaluateVisibleB} from '../qa/certification/rdg/operations-b-executor.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {scienceCE01FullCandidatePool} from '../src/lib/science-cell-ce01-provider.ts';
import {mathM3R197CandidatePool} from '../src/lib/math-m3.ts';
import {projectPriceRepairs} from '../qa/certification/rdg/proportions-price-repairs.mjs';
import {notation} from '../src/notation.mjs';
function mathSignal(q){
  function scan(x){
    if(typeof x==='string'){
      const parts=notation(x);
      assert.equal(parts.map(p=>p.raw).join(''),x,q.id);
      return parts.some(p=>p.math);
    }
    return !!x&&typeof x==='object'&&Object.values(x).map(scan).some(Boolean);
  }
  return scan([q.prompt,q.explanation,q.formula,q.assertions,q.assertionExplanations,q.steps,
    q.options,q.optionExplanations,q.stepOptionExplanations,q.feedbackConcept,q.causalFeedback]);
}
const byId=([a],[b])=>a<b?-1:a>b?1:0;
const sha=s=>createHash('sha256').update(s).digest('hex');
const digest=x=>sha(JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
 Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v));
const read=p=>JSON.parse(readFileSync(p));
const {topics}=read('qa/certification/adm92-c09.json');
const {fronts}=currentCheckpoint();

// Reopen only the candidate presentation in memory. The selected records
// and the admission ledger remain immutable. Never synthesize a current score.
async function reviewContent(front,native){
 const {current:ctx}=currentAdjudicationContexts(front.block_id,read(front.contract_path).dependency_hashes);
 const entries=native.entries.map(e=>{
   assert.equal(e.queue,'EVIDENCIA_VIGENTE',e.id);
   assert.equal(e.live_content_sha256,e.content_sha256,e.id);
   assert(!e.reasons.length&&e.ledger);
   return {...e,queue:'REVISION_SEMANTICA'};
 });
 const receipts=[];
 if(front.scope.subtopic==='Proporciones'){
   for(const r of proportionsReceipts(ctx))if(r.criterion!=='H')receipts.push(r);
 }else{
   const sources=new Map();
   for(const path of new Set(entries.map(e=>e.ledger))){
     const source_sha256=sha(readFileSync(path));
     const ce=path===front.ce01_admission_path;
     const records=ce?read(path).dossier.records:(await readNativeLedger(path)).records;
     const byId=new Map();
     for(const row of records){
       if(!ce&&row.semantic_status!=='PASS_SEMANTIC')continue;
       assert(!byId.has(row.id),row.id);
       byId.set(row.id,row);
     }
     sources.set(path,{source_sha256,byId,ce});
   }
   for(const e of entries){
     const {ce,source_sha256,byId}=sources.get(e.ledger);
     const row=byId.get(e.id);
     assert.equal(ce?row.content_sha256:row.content_hash,e.content_sha256,e.id);
     if(ce)assert.equal(row.decision,'SUBMIT_NATIVE_ADJUDICATION');
     else for(const [p,h] of Object.entries(ctx.dependencies))assert.equal(row.dependency_hashes[p],h,e.id);
     for(const k of 'ABCDEFG'){
       const c=ce?row.criteria[k]:row.rubric[k];
       const revision=ce?c.criteria_revision:row.criterion_revisions?.[k]??row.criteria_revision;
       receipts.push({id:e.id,receipt_id:e.id+'/'+k,content_sha256:e.content_sha256,
         repository:ctx.repository,scope:ctx.scope,criteria_revision:revision,dependencies:ctx.dependencies,
         kind:'INDIVIDUAL_CRITERION',criterion:k,source_ref:e.ledger,source_sha256,
         score:c.score,reason:c.reason,...(k==='B'?{oracle_status:ce?c.oracle_status:row.oracle_status}:{})});
     }
   }
 }
 const run=rows=>assembleDossiers({entries},rows,ctx);
 const result=run(receipts);
 assert.equal(result.new_pass,0);
 assert.equal(result.publication_authorized,false);
 const checks=new Map();
 for(const row of result.records){
   assert.equal(row.decision,'COMPLETE_CRITERIA',row.id);
   assert.equal(row.semantic_status,'REVIEW');
   assert.equal(row.criteria.B.oracle_status,'VERIFIED');
   assert(row.pending.includes('H')&&!row.insufficient.length&&!row.conflicts.length);
   // A 7.9 F/G receipt may be stale under 7.11. Report it, never upgrade it.
   assert(row.pending.every(k=>'FGH'.includes(k)),row.id);
   checks.set(row.id,{pending:row.pending,review_digest:digest(row)});
 }
 const wrong=receipts.map(r=>r.criterion==='B'?{...r,content_sha256:'0'.repeat(64)}:r);
 assert(run(wrong).records.every(r=>r.pending.includes('B')));
 assert(run(receipts.filter(r=>r.criterion!=='A')).records.every(r=>r.pending.includes('A')));
 console.log('ADM92_NATIVE_CONTENT',front.scope.subtopic,JSON.stringify(result.records.reduce((a,r)=>{
   const key=r.pending.join('');a[key]=(a[key]??0)+1;return a;
 },{})),'new_pass=0');
 return checks;
}

const evidence=[];
const games=[];
for(const [name,spec] of Object.entries(topics)){
 const front=fronts.find(f=>f.scope.subtopic===name);
 assert.equal(front.c09,'PASS');
 assert.equal(front.rdg_status,'RDG_READY');
 assert.equal(digest(front.c09_integral_receipt),spec.receipt_sha256);
 assert.equal(sha(readFileSync(spec.plan)),spec.plan_sha256);
 execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs',spec.plan,'--uni'],{stdio:'inherit'});
 const route=read(spec.plan).route_specs[0];
 const objectives=Object.fromEntries(route.objectives.map(({id})=>[id,{
   lessons:route.activities.filter(a=>a.objective_ids.includes(id)).map(a=>a.id),
   transfer_positions:route.transfer_tasks.flatMap((a,i)=>a.objective_ids.includes(id)?[i+1]:[])
 }]));
 assert.deepEqual(objectives,spec.objectives);
 for(const bank of Object.values(spec.banks))assert.deepEqual(Object.keys(bank.coverage).sort(),Object.keys(objectives).sort());
 const items=[];
 if(name==='Proporciones')items.push(...projectPriceRepairs().map(x=>x.model));
 else for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['clasificar','quiz','construir'])
   items.push(...(name==='Célula'?scienceCE01FullCandidatePool('Biología',name,level,mode):mathM3R197CandidatePool('Aritmética',name,level,mode)));
 // Read historical authority on the unpatched checkout only. A candidate
 // changes presentation and has its own H observation, never a copied PASS.
 const native=await loadOperationalFront(front);
 const checks=await reviewContent(front,native);
 const records=new Map(native.entries.map(e=>[e.id,e]));
 assert.equal(records.size,items.length);
 const selections=front.selection_paths.flatMap(p=>read(p).items);
 const ids=new Map(selections.map(q=>[q.id,q]));
 assert.equal(selections.length,items.length);
 const index=[],coverage={},families=[],math=[];
 for(const q of items){
   const sel=ids.get(q.id);
   assert(ids.delete(q.id),q.id);
   const hash=sha(JSON.stringify(q));
   assert.equal(hash,sel.content_sha256,q.id);
   const e=records.get(q.id);
   assert.equal(e.queue,'EVIDENCIA_VIGENTE',q.id);
   assert.equal(e.live_content_sha256,hash,q.id);
   assert.equal(e.content_sha256,hash,q.id);
   assert(e.ledger && !e.reasons.length,q.id);
   if(name==='Operaciones'){
     const b=evaluateVisibleB(q,{currentConstruction:true,currentResidual:true});
     assert.equal(b.status,'VERIFIED',q.id+' '+b.reason);
   }
   evidence.push({id:q.id,hash,ledger:e.ledger,manifest:e.manifest,plan:spec.plan_sha256,
     B:name==='Operaciones'?'VISIBLE_ORACLE_VERIFIED':'NATIVE_VERIFIED',candidate:'REVIEW',...checks.get(q.id)});
   // The historical index preserves repeated tags. Coverage counts distinct IDs.
   const objectivesForGame=[...new Set(sel.objective_ids)].sort();
   assert(objectivesForGame.length && q.operation,q.id);
   families.push([q.id,q.operation,q.level,objectivesForGame]);
   if(mathSignal(q))math.push(q.id);
   for(const id of objectivesForGame){
     assert(objectives[id]?.lessons.length && objectives[id].transfer_positions.length);
     coverage[id]=(coverage[id]??0)+1;
   }
   index.push([q.id,hash,q.level,[...sel.objective_ids].sort()]);
   games.push([name,q]);
 }
 assert.equal(ids.size,0);
 assert.deepEqual({size:index.length,index:digest(index.sort(byId)),coverage,
   family_level_index:digest(families.sort(byId)),math_ids:digest(math.sort())},spec.banks.juegos);
}
assert.equal(new Set(games.map(([,q])=>q.id)).size,1350);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(games));
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(evidence));
console.log('ADM92_NATIVE_PLAY',{native:evidence.length,visibleB:evidence.filter(r=>r.B==='VISIBLE_ORACLE_VERIFIED').length,new_pass:0});
console.log('ADM92_C09_PLAY',games.length);
