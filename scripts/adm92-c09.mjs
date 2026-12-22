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

// Segunda lectura ADM 7.11 de los estímulos seleccionados en 96725eb6.
// El índice fija qué razones individuales y qué versiones fueron revisadas.
// Cada decisión requiere el oráculo visible, la progresión y la rotación propias.
function reviewOperations(rows,items,original,previous,run,ctx){
 const pins={
  "raiz": [
    21,
    "c5eee0de9dbf051de9d0b25b26485d0e16e0a3a6a559e061c5725db8c3a85279"
  ],
  "radical": [
    30,
    "d8d986b9c79d9fa796efa4c2789f54c8c2915435454a8f63db60221acaede7dc"
  ],
  "modelo": [
    44,
    "509fe7739ab8a53139794d682febbf8e2bf7b7774ce40cc1f8bf6659beb535a8"
  ],
  "orden": [
    42,
    "f6affefbb3e4f0e661c442f7126bae213e584dfbb57cf92d68712af546d8e2a8"
  ],
  "signos": [
    7,
    "0784377ea0b226b4b884f91cd64a11486206dd86c3dfcae3602c50ab58b14f53"
  ],
  "cambio": [
    23,
    "86594c543d844fc65b36cbf09dcb667f813f19e6668a35b3a95ef0f4e434c60a"
  ],
  "anidada": [
    52,
    "467aa3f368c8d0191b1e057e96063f3e07c420cb89475bc852305ab52655fa71"
  ],
  "inversa": [
    67,
    "94221ae548a34c2925b6bbc5c3149479ee3d4345ee8a5f5b909720ce8b115c7d"
  ]
};
 const progression={
  signos:'Interpretar desplazamientos o signos sin reconstruir un dato oculto.',
  orden:'Aplicar directamente la precedencia o una agrupación con los operandos dados.',
  raiz:'Combinar la raíz principal con otra operación y conservar la unidad numérica.',
  cambio:'Actualizar dos componentes antes de evaluar la expresión solicitada.',
  modelo:'Distinguir cantidades de grupos y unidades al construir el cálculo contextual.',
  inversa:'Aislar el dato oculto y comprobar por sustitución la igualdad completa.',
  radical:'Coordinar una raíz con varias operaciones respetando signos y agrupación.',
  anidada:'Conservar el alcance de la resta al combinar resultados de expresiones agrupadas.'
 };
 const classify=x=>x.nivel==='principiante'?(/ascensor|−\(−|Calcula −/.test(x.stimulus.split('\n')[0])?'signos':'orden'):x.nivel==='intermedio'?x.stimulus.startsWith('Calcula')?'raiz':/aumenta|disminuye|reduce/.test(x.stimulus.split('\n')[0])?'cambio':'modelo':x.stimulus.includes('□')?'inversa':x.stimulus.includes('√')?'radical':'anidada';
 const visible=new Map(items.map(q=>[q.id,q]));
 const key=x=>x.stimulus.normalize('NFC').toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,'').split('¿')[0];
 const groups=new Map(), assessed=[];
 for(const d of previous.records){
  if(!d.pending.includes('F')&&!d.pending.includes('G'))continue;
  assert.deepEqual(d.pending,observedH?['F','G']:['F','G','H']);
  const x=rows.get(d.id),q=visible.get(d.id);
  assert.equal(x.criteria_revision,'7.9');
  assert.equal(x.content_hash,sha(JSON.stringify(q)));
  assert.equal(evaluateVisibleB(q,{currentConstruction:true,currentResidual:true}).status,'VERIFIED');
  assert.equal(q.level,x.nivel);
  assert.equal(q.mode,x.modalidad);
  assert.equal([...rows.values()].filter(y=>key(y)===key(x)).length,1);
  assert(/sesi[oó]n|ronda|rotaci|partida|selector|distribu|aparici|celda|escenarios/i.test(x.rubric.G.reason));
  const group=classify(x);
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push([x.id,x.content_hash,x.nivel,x.modalidad,x.stimulus,x.pagina_seccion,x.rubric.F.reason,x.rubric.G.reason]);
  for(const k of ['G','F']){
   const old=original.find(r=>r.id===d.id&&r.criterion===k);
   assert.equal(old.criteria_revision,'7.9');
   assert.equal(old.score,3);
   assert.equal(old.reason,x.rubric[k].reason);
   const finding=k==='F'?progression[group]:
    'Consolidación paramétrica. Se recalcula con los datos indicados, sin duplicar la tarea completa. Mantener la rotación documentada y separar la transferencia.';
   assessed.push({...old,receipt_id:d.id+'/adm92/'+k,criteria_revision:ctx.criteria_revision,
    source_ref:'scripts/adm92-c09.mjs',source_sha256:sha(readFileSync('scripts/adm92-c09.mjs')),
    reason:[x.pagina_seccion,x.nivel,x.modalidad,q.operation,x.stimulus,finding,old.reason,old.source_ref,old.source_sha256].join(' | ')});
  }
 }
 assert.equal(groups.size,Object.keys(pins).length);
 for(const [name,list] of groups)assert.deepEqual([list.length,sha(JSON.stringify(list.sort(byId)))],pins[name],name);
 const revised=run([...original,...assessed]);
 assert(revised.records.every(r=>r.pending.join('')===(observedH?'':'H')&&!r.conflicts.length&&!r.insufficient.length));
 for(const k of ['F','G']){
  const lost=run([...original,...assessed.map(r=>r.criterion===k?{...r,content_sha256:'0'.repeat(64)}:r)]);
  assert.equal(lost.records.filter(r=>r.pending.includes(k)).length,assessed.length/2);
 }
 assert.equal(revised.new_pass,0);
 assert.equal(revised.publication_authorized,false);
 console.log('ADM92_OP_FG',assessed.length/2,'individual reviews');
 return revised;
}

// The browser supplies evidence only after comparison against the unpatched view.
const observedH=process.argv[4]?read(process.argv[4]):null;
const observations=new Map(observedH?.rows.map(x=>[x.id,x]));
// Reviewed routing only, from the M4 comparison in Actions 50973340953.
// Bind scope independently of counts. Never reuse a physical observation
// across builds or treat browser input as a device receipt.
function physicalScope(report){
 const pending=['navigation','touch','screen_reader'];
 const roster=[],groups=new Map(),ids=new Set();
 function bind(id,component,action,paths,view,content){
   assert(!ids.has(id));
   ids.add(id);
   assert.match(view,/^[a-f0-9]{64}$/);
   roster.push([id,component,action,paths]);
   if(!groups.has(component))groups.set(component,[]);
   groups.get(component).push(digest([report.bundle,component,id,action,paths,view,content]));
 }
 for(const r of report.rows)bind(r.id,r.H.component,r.H.mode,r.paths,r.visible_hash,r.hash);
 for(const r of report.reviewChecks){
   assert.equal(r.production,'NO_APLICA');
   bind(r.id,r.component,r.kind,r.paths,r.digest,null);
 }
 assert.equal(digest(roster.sort()),'2e5d20eea0433f31284d393dfd3f0a2ff1e97e597957c8f997ea095279e67d3a','changed activity routing');
 assert.deepEqual(Object.keys(report.physical).sort(),[...groups.keys()].sort());
 const scopes=[];
 for(const [component,bindings] of groups){
   assert.deepEqual(report.physical[component],{version:report.bundle,pending,count:bindings.length});
   scopes.push([component,bindings.length,digest(bindings.sort())]);
 }
 return scopes;
}
// M4 is a browser observation. A physical follow-up is tracked separately.
// Reuse the existing driver only at the reviewed source versions.
const mandate='e6a8b504050cfc3818e4a6a7b150a5ebf0d73f8d';
function validateTechnical(report){
 assert.deepEqual(report.defects??[],[]);
 assert.equal(report.new_pass,0);
 assert.equal(report.before.hash,report.after.hash);
 assert.match(report.after.hash,/^[a-f0-9]{64}$/);
 assert.deepEqual(report.after.reflow,{tasks:14,overflow:[]});
 assert.deepEqual([report.after.games,report.after.lessons,report.after.transfer,report.after.paths],[1350,46,30,6826]);
 assert.deepEqual(report.after.mathByTopic,Object.fromEntries(Object.entries(topics).map(([k,t])=>[k,t.banks.juegos.math_ids])));
 const files=[...readFileSync('qa/certification/adm92-preview.patch','utf8').matchAll(/^\+\+\+ b\/(.+)$/gm)].map(m=>m[1]);
 assert.deepEqual(Object.keys(report.dependencies).sort(),[...files,'src/Natural.tsx','src/notation.mjs','src/vendor/temml.mjs'].sort());
 for(const [file,v] of Object.entries(report.dependencies)){
   assert.equal(sha(readFileSync(file)),v.original);
   assert.match(v.candidate,/^[a-f0-9]{64}$/);
 }
 for(const [topic,scope] of Object.entries(report.coverage)){
   const visible=report.rows.filter(r=>r.plan===topics[topic].plan_sha256).map(r=>[r.id,r.visible_hash,r.paths]);
   assert.equal(visible.length,450);
   assert.equal(sha(JSON.stringify(visible.sort(byId))),scope.visible_index);
 }
 assert.deepEqual(Object.keys(report.coverage).sort(),Object.keys(topics).sort());
}
if(observedH){
 assert.equal(sha(readFileSync('scripts/audit-adm92-browser.mjs')),'88abc2c679e22257a360e0566e8526d25d3fecdc003efbafe71d4115467b73ef');
 assert.equal(sha(readFileSync('scripts/probe-adm92.tsx')),'4515252e4d275abb5e5bfa09095cf03115d673ecfc206c2b8299239ebbf891d5');
 assert.equal(sha(readFileSync('qa/certification/adm92-preview.patch')),'55e32cf069f031cc6943dcc48ff3ba94d4acddba1e8a723ff8437dafcfc84b3d');
 validateTechnical(observedH);
 assert.throws(()=>validateTechnical({...observedH,defects:['focus']}));
 assert.throws(()=>validateTechnical({...observedH,after:{...observedH.after,paths:0}}));
 assert.throws(()=>validateTechnical({...observedH,coverage:{}}));
 assert.equal(observedH.checkout,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
 assert.equal(observations.size,1350);
 const scopes=physicalScope(observedH);
 const swapped=structuredClone(observedH);
 const a=swapped.reviewChecks.find(r=>r.component==='ReviewActivity');
 const b=swapped.reviewChecks.find(r=>r.component==='CellReviewR4');
 [a.component,b.component]=[b.component,a.component];
 assert.throws(()=>physicalScope(swapped),/changed activity routing/);
 const stale=structuredClone(observedH);
 stale.physical.CandidateCard.version='expired';
 assert.throws(()=>physicalScope(stale));
 const missing=structuredClone(observedH);
 missing.physical.ReviewActivity.pending.pop();
 assert.throws(()=>physicalScope(missing));
 for(const scope of scopes)console.log('ADM92_PHYSICAL_SCOPE',...scope,'physical=PENDING new_pass=0');
 assert.equal(observedH.rows.length,observations.size);
 assert.equal(observedH.dependencies['src/notation.mjs'].original,sha(readFileSync('src/notation.mjs')));
}
async function reviewContent(front,native,items){
 const rows=new Map();
 const {current:ctx}=currentAdjudicationContexts(front.block_id,read(front.contract_path).dependency_hashes);
 const entries=native.entries.map(e=>{
   assert.equal(e.queue,'EVIDENCIA_VIGENTE');
   assert.equal(e.live_content_sha256,e.content_sha256);
   assert(!e.reasons.length&&e.ledger);
   return {...e,queue:'REVISION_SEMANTICA'};
 });
 const receipts=[];
 const contextH=new Map();
 if(front.scope.subtopic==='Proporciones'){
   for(const r of proportionsReceipts(ctx))if(r.criterion==='H')contextH.set(r.id,r);else receipts.push(r);
 }else{
   const sources=new Map();
   for(const path of new Set(entries.map(e=>e.ledger))){
     const source_sha256=sha(readFileSync(path));
     const ce=path===front.ce01_admission_path;
     const records=ce?read(path).dossier.records:(await readNativeLedger(path)).records;
     const byId=new Map();
     for(const row of records){
       if(!ce&&row.semantic_status!=='PASS_SEMANTIC')continue;
       assert(!byId.has(row.id));
       byId.set(row.id,row);
     }
     sources.set(path,{source_sha256,byId,ce});
   }
   for(const e of entries){
     const {ce,source_sha256,byId}=sources.get(e.ledger);
     const row=byId.get(e.id);
     rows.set(e.id,row);
     assert.equal(ce?row.content_sha256:row.content_hash,e.content_sha256);
     if(ce)assert.equal(row.decision,'SUBMIT_NATIVE_ADJUDICATION');
     else for(const [p,h] of Object.entries(ctx.dependencies))assert.equal(row.dependency_hashes[p],h);
     contextH.set(e.id,ce?row.criteria.H:row.rubric.H);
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
 if(observedH){
   const checks=entries.map(e=>{
     const r=observations.get(e.id);
     assert(observations.delete(e.id));
     assert.equal(r.hash,e.content_sha256);
     assert.equal(r.H.status,'PARTIAL');
     assert.equal(r.H.production,'NO_APLICA');
     assert.deepEqual(r.H.physical,['navigation','touch','screen_reader']);
     assert.equal(r.H.version,observedH.bundle);
     assert.match(r.H.version,/^[a-f0-9]{64}$/);
     assert.match(r.visible_hash,/^[a-f0-9]{64}$/);
     assert.equal(r.paths,r.H.mode==='construir'?7:4);
     assert(r.id.includes('-'+r.H.mode+'-'));
     const context=contextH.get(e.id);
     assert(context.score>=3&&context.reason.trim(),e.id);
     assert.equal(r.plan,topics[front.scope.subtopic].plan_sha256);
     return {id:e.id,receipt_id:e.id+'/9.2/H/'+r.visible_hash,content_sha256:r.hash,
       repository:ctx.repository,scope:ctx.scope,criteria_revision:ctx.criteria_revision,
       dependencies:ctx.dependencies,kind:'INDIVIDUAL_CRITERION',criterion:'H',score:3,
       source_ref:'m4-rdg-shared-candidate-evidence/adm92.json#'+r.id,source_sha256:sha(JSON.stringify(r)),
       reason:[r.H.component,r.H.mode,r.paths+' recorridos con texto y corrección conservados',
         'Chromium, foco, teclado, toque emulado, representación y recuperación. Pruebas físicas complementarias sin acreditar.',r.H.version,mandate,context.reason].join(' / ')};
   });
   const stale=run(checks.map((r,i)=>({...r,content_sha256:checks[(i+1)%checks.length].content_sha256})));
   assert(stale.records.every(r=>r.criteria.H.evidence.length===0));
   receipts.push(...checks);
 }
 const initial=run(receipts);
 const result=front.scope.subtopic==='Operaciones'?reviewOperations(rows,items,receipts,initial,run,ctx):initial;
 assert.equal(result.new_pass,0);
 assert.equal(result.publication_authorized,false);

 for(const row of result.records){
   if(observedH){
     assert.equal(row.criteria.H.status,'ASSESSED_SUFFICIENT');
     assert.equal(row.criteria.H.evidence.length,1);
     assert.equal(row.criteria.H.evidence[0].kind,'INDIVIDUAL_CRITERION');
     assert.equal(row.criteria.H.score,3);
   }
   assert.equal(row.decision,observedH?'SUBMIT_NATIVE_ADJUDICATION':'COMPLETE_CRITERIA');
   assert.equal(row.semantic_status,'REVIEW');
   assert.equal(row.criteria.B.oracle_status,'VERIFIED');
   assert.deepEqual(row.pending,observedH?[]:['H']);
   assert(!row.insufficient.length&&!row.conflicts.length);
   // A 7.9 F/G receipt may be stale under 7.11. Report it, never upgrade it.
   assert(row.pending.every(k=>'FGH'.includes(k)));

 }
 if(front.scope.subtopic==='Proporciones')assert(result.records.every(r=>r.pending.join('')===(observedH?'':'H')));
 if(observedH){
   // Revalidate only existing admissions. Match the reviewed identity set
   // independently of browser execution order. Never add a second PASS.
   const topic=front.scope.subtopic;
   const reviewed=read('qa/certification/adm92-pages.json');
   const visible=new Map(observedH.rows.map(r=>[r.id,r]));
   const decisions=result.records.map(d=>{
     const r=visible.get(d.id);
     assert.equal(r.hash,d.content_sha256);
     assert(d.live_current&&!d.blockers.length&&d.decision==='SUBMIT_NATIVE_ADJUDICATION');
     assert([...('ABCDEFGH')].every(k=>[3,4].includes(d.criteria[k].score)));
     return [d.id,sha(JSON.stringify([r.id,r.hash,r.visible_hash,r.plan,r.paths,r.H.component]))];
   }).sort(byId);
   assert.equal(decisions.length,450);
   assert.equal(sha(JSON.stringify(decisions)),reviewed.retained[topic]);
   console.log('ADM92_RETAIN_NATIVE',topic,decisions.length,reviewed.retained[topic],'new_pass=0');
 }
 const wrong=receipts.map(r=>r.criterion==='B'?{...r,content_sha256:'0'.repeat(64)}:r);
 assert(run(wrong).records.every(r=>r.pending.includes('B')));
 assert(run(receipts.filter(r=>r.criterion!=='A')).records.every(r=>r.pending.includes('A')));
 console.log('ADM92_NATIVE_CONTENT',front.scope.subtopic,JSON.stringify(result.records.reduce((a,r)=>{
   const key=r.pending.join('')||'SUBMIT_NATIVE_ADJUDICATION';a[key]=(a[key]??0)+1;return a;
 },{})),'new_pass=0');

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
 await reviewContent(front,native,items);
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
if(observedH){
 assert.equal(observations.size,0);
 console.log('ADM92_H_TECHNICAL_READY',observedH.rows.length,'76 review activities, physical complementary, native adjudication required, new_pass=0');
}else if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(games));
if(!observedH&&process.argv[3])writeFileSync(process.argv[3],JSON.stringify(evidence));
console.log('ADM92_NATIVE_PLAY',{native:evidence.length,visibleB:evidence.filter(r=>r.B==='VISIBLE_ORACLE_VERIFIED').length,new_pass:0});
console.log('ADM92_C09_PLAY',games.length);
