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
     B:name==='Operaciones'?'VISIBLE_ORACLE_VERIFIED':'NATIVE_VERIFIED',candidate:'REVIEW'});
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
