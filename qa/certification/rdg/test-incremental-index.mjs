import test from 'node:test';
import './test-criterion-source-binding.mjs';
import './test-r251-impact.mjs';
import './test-main-idea-r243-remaining.mjs';
import './test-main-idea-r244.mjs';
import './test-vocabulary-r252.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexEvidence,loadFront,prioritizePending,loadRepairGroups,macroProjection,macroSummary,productionDispatch} from './incremental-index.mjs';
const h='a'.repeat(64),other='b'.repeat(64),scope={area:'fixture',topic:'fixture',subtopic:'fixture'};
const fixture=()=>({scope,manifests:[{path:'s',data:{subtopic_scope:scope,items:[{id:'x',content_sha256:h},{id:'y',content_sha256:other}]}}],ledgers:[{path:'l',data:{records:[{id:'x',area:'fixture',tema:'fixture',subtema:'fixture',content_hash:h,semantic_status:'PASS_SEMANTIC',criteria_revision:'7.9',oracle_status:'VERIFIED',rubric:Object.fromEntries([... 'ABCDEFGH'].map(k=>[k,{score:3,reason:'fixture'}])),reason_codes:[],dependency_hashes:{p:h},evidence_fingerprint:{id:'x',hash:h}}]}}],dependencies:{p:h},currentDependencies:{p:h},currentItems:new Map([['x',h],['y',other]])});
test('existing PASS reused; no new PASS from index',()=>assert.deepEqual(indexEvidence(fixture()).counts,{selected:2,registered_pass:1,reusable:1,revalidation:0,review:1,new_pass:0}));
for(const [name,mutate] of [
 ['stale content',x=>x.manifests[0].data.items[0].content_sha256=other],
 ['stale dependency',x=>x.currentDependencies.p=other],
 ['missing criterion',x=>delete x.ledgers[0].data.records[0].rubric.E],
 ['weak criterion',x=>x.ledgers[0].data.records[0].rubric.F.score=2],
 ['oracle inconclusive',x=>x.ledgers[0].data.records[0].oracle_status='INCONCLUSIVE'],
 ['stale fingerprint',x=>x.ledgers[0].data.records[0].evidence_fingerprint.hash=other],
 ['blocked',x=>x.ledgers[0].data.records[0].reason_codes=['BLOCK']],
 ['wrong scope',x=>x.ledgers[0].data.records[0].area='other']
])test(name+' requires revalidation',()=>{const x=fixture();mutate(x);assert.equal(indexEvidence(x).counts.reusable,0);assert.equal(indexEvidence(x).counts.revalidation,name==='stale dependency'?2:1)});
test('duplicate approval fails closed',()=>{const x=fixture();x.ledgers[0].data.records.push(x.ledgers[0].data.records[0]);assert.throws(()=>indexEvidence(x),/duplicate PASS/)});
test('duplicate selection fails closed',()=>{const x=fixture();x.manifests[0].data.items.push(x.manifests[0].data.items[0]);assert.throws(()=>indexEvidence(x),/duplicate selection/)});
test('wrong manifest scope fails closed',()=>{const x=fixture();x.manifests[0].data.subtopic_scope={...scope,area:'other'};assert.throws(()=>indexEvidence(x),/outside scope/)});
test('candidate route cannot enter P2',async()=>assert.rejects(loadFront({rdg_status:'CANDIDATE_NOT_READY'}),/not RDG_READY/));
test('live content drift reopens PASS even when frozen ledger matches',()=>{const x=fixture();x.currentItems.set('x',other);const r=indexEvidence(x);assert.equal(r.counts.reusable,0);assert.equal(r.counts.revalidation,1);assert.ok(r.entries[0].reasons.includes('LIVE_CONTENT_CHANGED'));});
test('missing live ID with no PASS is blocked from review queue',()=>{const x=fixture();x.currentItems.delete('y');const r=indexEvidence(x);assert.equal(r.counts.revalidation,1);assert.equal(r.counts.review,0);assert.ok(r.entries[1].reasons.includes('LIVE_ID_MISSING'));});
test('missing inventory cannot authorize evidence reuse',()=>{const x=fixture();delete x.currentItems;assert.throws(()=>indexEvidence(x),/live inventory required/);});
test('stale dependencies block unadjudicated IDs as well',()=>{const x=fixture();x.currentDependencies.p=other;const r=indexEvidence(x);assert.equal(r.counts.revalidation,2);assert.equal(r.counts.review,0);});
const repair=(records)=>[{source:'candidate.json',kind:'CANDIDATE_REPAIR',records}];
test('repair candidate consumes only matching pending predecessor, never PASS',()=>{
 const result=prioritizePending(indexEvidence(fixture()),repair([{id:'y',previous_sha256:other,candidate_sha256:h}]));
 assert.equal(result.counts.PRESERVAR_EVIDENCIA,1);assert.equal(result.counts.RECONCILIAR_CANDIDATO,1);assert.equal(result.counts.REVISION_ORDINARIA,0);assert.equal(result.new_pass,0);assert.equal(result.publication_authorized,false);
});
test('exact integrated successor goes to individual adjudication, not PASS',()=>{
 const result=prioritizePending(indexEvidence(fixture()),repair([{id:'y',previous_sha256:h,candidate_sha256:other}]));
 assert.equal(result.counts.ADJUDICAR_SUCESOR,1);assert.equal(result.counts.REVALIDAR,0);assert.equal(result.new_pass,0);
});
test('stale repair predecessor is routed to revalidation',()=>{
 const result=prioritizePending(indexEvidence(fixture()),repair([{id:'y',previous_sha256:h,candidate_sha256:'c'.repeat(64)}]));
 assert.equal(result.counts.REVALIDAR,1);assert.equal(result.counts.RECONCILIAR_CANDIDATO,0);
});
test('known blocker does not enter ordinary review',()=>{
 const result=prioritizePending(indexEvidence(fixture()),[{source:'ledger.json',kind:'KNOWN_REVIEW_BLOCKER',records:[{id:'y',previous_sha256:other,reason_codes:['BLOCK']}]}]);
 assert.equal(result.counts.RESOLVER_BLOQUEO,1);assert.equal(result.counts.REVISION_ORDINARIA,0);
});
test('duplicate or unknown repairs fail closed',()=>{
 const r={id:'y',previous_sha256:other,candidate_sha256:h};
 assert.throws(()=>prioritizePending(indexEvidence(fixture()),repair([r,r])),/duplicate repair ID/);
 assert.throws(()=>prioritizePending(indexEvidence(fixture()),repair([{...r,id:'absent'}])),/unknown repair ID/);
});
test('existing revalidation cannot be bypassed by candidate',()=>{
 const x=fixture();x.currentItems.delete('y');
 const result=prioritizePending(indexEvidence(x),repair([{id:'y',previous_sha256:other,candidate_sha256:h}]));
 assert.equal(result.counts.REVALIDAR,1);assert.equal(result.counts.RECONCILIAR_CANDIDATO,0);
});
test('real repository index and preserved legacy continuity',async()=>{
 const state=JSON.parse(readFileSync('qa/certification/batch-state.json','utf8')),checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v80.json','utf8'));
 assert.equal(state.active_prompt_version,'8.0');assert.equal(state.batch_policy.criteria_revision,'7.9');assert.equal(checkpoint.fronts.length,3);
 const f=checkpoint.fronts.find(x=>x.block_id==='MAT-ARIT-01');
 assert.deepEqual(f.r56_previous_selection_paths??f.selection_paths,state.rdg_continuity.selection_paths);
 if(f.r56_previous_selection_paths){
  const r56=f.r64_previous_selection_paths??f.selection_paths;
  assert.equal(r56.length,f.r56_previous_selection_paths.length);
  for(let i=0;i<r56.length;i++){
   const current=JSON.parse(readFileSync(r56[i],'utf8')),previous=JSON.parse(readFileSync(f.r56_previous_selection_paths[i],'utf8'));
   assert.equal(current.previous_selection,f.r56_previous_selection_paths[i]);
   assert.deepEqual(current.items.map(x=>x.id),previous.items.map(x=>x.id));
  }
 }
 if(f.r64_previous_selection_paths){
  assert.equal(f.selection_paths.length,f.r64_previous_selection_paths.length);
  for(let i=0;i<f.selection_paths.length;i++){const current=JSON.parse(readFileSync(f.selection_paths[i],'utf8')),prior=JSON.parse(readFileSync(f.r64_previous_selection_paths[i],'utf8'));assert.equal(current.previous_selection,f.r64_previous_selection_paths[i]);assert.deepEqual(current.items.map(x=>x.id),prior.items.map(x=>x.id));}
 }assert.deepEqual(f.ledger_paths,state.rdg_continuity.v79_semantic_pass_paths);
 const result=await loadFront(f);
 assert.equal(result.counts.selected,450);assert.equal(result.counts.registered_pass,state.rdg_continuity.semantic_pass_ids);assert.equal(result.counts.new_pass,0);assert.equal(result.counts.reusable+result.counts.revalidation+result.counts.review,result.counts.selected);
 assert.ok(result.counts.reusable<=result.counts.registered_pass);assert.ok(result.entries.every(x=>x.queue!=='EVIDENCIA_VIGENTE'||x.live_content_sha256===x.content_sha256));console.log('RDG_V80_INCREMENTAL '+JSON.stringify(result.counts));
 const queue=prioritizePending(result,loadRepairGroups(f));
 assert.equal(Object.values(queue.counts).reduce((a,b)=>a+b,0),result.counts.selected);
 assert.equal(queue.counts.PRESERVAR_EVIDENCIA,result.counts.reusable);
 // R30 introduced 62 successors; current PASS may consume those repairs.
 const repairs=new Set(loadRepairGroups(f).flatMap(g=>g.records.map(r=>r.id)));
 const resolved=result.entries.filter(e=>repairs.has(e.id)&&e.queue==='EVIDENCIA_VIGENTE').length;
 const pendingR63=f.r63_repair_path?JSON.parse(readFileSync(f.r63_repair_path,'utf8')).records:[];
 const expectedRepairs=62+(f.r64_repair_path?51:0)+pendingR63.length;
 assert.equal(repairs.size,expectedRepairs);
 assert.equal(queue.counts.RECONCILIAR_CANDIDATO,pendingR63.length);
 assert.equal(queue.counts.ADJUDICAR_SUCESOR,expectedRepairs-resolved-pendingR63.length);
 assert.equal(queue.counts.REVALIDAR,0);
 assert.equal(queue.counts.PRESERVAR_EVIDENCIA,f.registered_pass);
 assert.equal(queue.counts.REVISION_ORDINARIA,450-f.registered_pass-(expectedRepairs-resolved));
 for(const candidate of pendingR63){
  const entry=queue.entries.find(e=>e.id===candidate.id);
  assert.equal(entry.action,'RECONCILIAR_CANDIDATO');
  assert.equal(entry.content_sha256,candidate.previous_sha256);
  assert.equal(entry.repair.candidate_sha256,candidate.candidate_sha256);
  assert.notEqual(entry.content_sha256,candidate.candidate_sha256);
 }
 assert.equal(queue.new_pass,0);assert.equal(queue.publication_authorized,false);
 assert.ok(queue.entries.every(e=>e.action!=='REVISION_ORDINARIA'||e.repair===null));
 console.log('RDG_STEM05_QUEUE '+JSON.stringify(queue.counts));
});

const macroFixture=()=>{
 const rows=Array.from({length:90},(_,n)=>['clasificar','quiz','construir'].flatMap(mode=>Object.entries({principiante:30,intermedio:50,avanzado:70}).map(([level,target])=>({area:'fixture',topic:'fixture',subtopic:'s'+n,mode,level,target,available:target})))).flat();
 const f={block_id:'one',scope:{area:'fixture',topic:'fixture',subtopic:'s0'},phase:'P2',rdg_status:'RDG_READY'};
 const index={block_id:'one',scope:f.scope,entries:[{id:'x',queue:'EVIDENCIA_VIGENTE',content_sha256:h,live_content_sha256:h,reasons:[],ledger:'l'}],counts:{selected:1,reusable:1,new_pass:0}};
 const inventory=rows.map(r=>({area:r.area,tema:r.topic,subtema:r.subtopic,juego:r.mode,nivel:r.level,matches:true,ids:Array.from({length:r.available},(_,n)=>r.subtopic==='s0'&&r.mode==='quiz'&&r.level==='principiante'&&n===0?'x':JSON.stringify([r.subtopic,r.mode,r.level,n]))}));
 return {rows,inventory,fronts:[f],indexes:[index],cells:new Map([[scopeKey(f.scope),new Map([['x',JSON.stringify(['quiz','principiante'])]])]])};
};
test('macro preserves 40500 denominator and unobserved subtopics are unknown',()=>{
 const x=macroFixture(),r=macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory);
 assert.equal(r.denominator,40500);assert.equal(r.confirmed_minimum,1);assert.equal(r.certified,null);assert.equal(r.remaining,null);assert.equal(r.remaining_upper_bound,40499);
 assert.equal(r.subtopics.length,90);assert.equal(r.subtopics[1].certified,null);assert.equal(r.subtopics[0].cells.find(c=>c.mode==='quiz'&&c.level==='principiante').confirmed_minimum,1);
});
test('macro refuses shortened catalog and invalid quotas',()=>{
 const x=macroFixture();assert.throws(()=>macroProjection(x.rows.slice(9),x.fronts,x.indexes,x.cells,x.inventory),/90 subtopics/);
 x.rows[0].target=31;assert.throws(()=>macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),/invalid macro quota/);
});
test('macro refuses stale evidence and duplicate selected ID',()=>{
 const x=macroFixture();x.indexes[0].entries[0].live_content_sha256=other;assert.throws(()=>macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),/invalid current macro evidence/);
 x.indexes[0].entries[0].live_content_sha256=h;x.indexes[0].entries.push(x.indexes[0].entries[0]);assert.throws(()=>macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),/duplicate selected ID/);
});
test('macro does not count an unmapped missing ID in revalidation',()=>{
 const x=macroFixture();x.indexes[0].entries[0].queue='REVALIDACION';x.indexes[0].counts.reusable=0;x.cells.get(scopeKey(x.fronts[0].scope)).clear();
 assert.equal(macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory).confirmed_minimum,0);
});

test('macro refuses an ID reused outside an observed subtopic',()=>{
 const x=macroFixture();x.inventory.find(g=>g.subtema==='s1').ids[0]='x';
 assert.throws(()=>macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),/ambiguous global ID ownership/);
});
test('macro validates complete technical inventory and reports unique counts',()=>{
 const x=macroFixture(),r=macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory);
 assert.equal(r.inventory_positions,40500);assert.equal(r.unique_inventory_ids,40500);assert.equal(r.shared_inventory_ids,0);
 x.inventory.pop();assert.throws(()=>macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),/missing global ID inventory/);
});

test('macro full selection does not hide missing or ambiguous live positions',()=>{
 const x=macroFixture(),f=x.inventory.find(g=>g.subtema==='s0'&&g.juego==='quiz'&&g.nivel==='principiante');
 for(const id of f.ids.slice(1)){
  x.indexes[0].entries.push({id,queue:'REVISION_SEMANTICA',content_sha256:h,live_content_sha256:h,reasons:['NO_PASS_RECORD']});
  x.cells.get(scopeKey(x.fronts[0].scope)).set(id,JSON.stringify(['quiz','principiante']));
 }
 x.indexes[0].counts.selected=30;
 const cell=r=>r.subtopics[0].cells.find(c=>c.mode==='quiz'&&c.level==='principiante');
 assert.equal(cell(macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory)).status,'OBSERVED');
 const stale=x.indexes[0].entries[1];stale.queue='REVALIDACION';stale.live_content_sha256=null;
 assert.equal(cell(macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory)).status,'UNKNOWN');
 stale.live_content_sha256=h;
 x.inventory.find(g=>g.subtema==='s1').ids[0]=stale.id;
 assert.equal(cell(macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory)).status,'UNKNOWN');
});

test('macro full selection does not hide surplus technical positions',()=>{
 const x=macroFixture(),f=x.inventory.find(g=>g.subtema==='s0'&&g.juego==='quiz'&&g.nivel==='principiante');
 for(const id of f.ids.slice(1)){
  x.indexes[0].entries.push({id,queue:'REVISION_SEMANTICA',content_sha256:h,live_content_sha256:h,reasons:['NO_PASS_RECORD']});
  x.cells.get(scopeKey(x.fronts[0].scope)).set(id,JSON.stringify(['quiz','principiante']));
 }
 x.indexes[0].counts.selected=30;
 f.ids.push('extra-unobserved');x.rows.find(r=>r.subtopic==='s0'&&r.mode==='quiz'&&r.level==='principiante').available++;
 const cell=macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory).subtopics[0].cells.find(c=>c.mode==='quiz'&&c.level==='principiante');
 assert.equal(cell.current_positions,30);assert.equal(cell.technical_records,31);assert.equal(cell.status,'UNKNOWN');
});

test('macro summary reports only aggregate metadata and checks totals',()=>{
 const x=macroFixture(),m={...macroProjection(x.rows,x.fronts,x.indexes,x.cells,x.inventory),checkout:'a'.repeat(40)};
 const r=macroSummary(m);
 assert.equal(r.confirmed_minimum,1);assert.equal(r.certified,null);assert.equal(r.areas[0].target,40500);
 assert.equal(r.areas[0].subtopics,90);assert.equal(r.authority,'OBSERVATION_ONLY_NO_PASS_NO_REUSE');
 assert.equal(Object.hasOwn(r,'subtopics'),false);assert.equal(Object.hasOwn(r,'entries'),false);
 assert.throws(()=>macroSummary({...m,confirmed_minimum:2}),/totals disagree/);
 assert.throws(()=>macroSummary({...m,checkout:'a'.repeat(39)}),/identity/);
});

const dispatchFront={block_id:'one',scope,phase:'P2',rdg_status:'RDG_READY'};
const preflight={block_id:'reading',scope:{...scope,area:'reading'},phase:'P0',rdg_status:'CANDIDATE_NOT_READY',plan_path:'reading.json',next_action:'review calibration'};
function dispatchIndex(groups=[],input=fixture()){
 const index=indexEvidence(input);return {block_id:'one',...index,work_queue:prioritizePending(index,groups)};
}
test('dispatch keeps independent route preparation visible and prioritizes current successors without awarding PASS',()=>{
 const d=productionDispatch([dispatchFront,preflight],[dispatchIndex(repair([{id:'y',previous_sha256:h,candidate_sha256:other}]))]);
 assert.equal(d.authority,'DISPATCH_ONLY_NO_PASS_NO_REUSE');assert.equal(d.new_pass,0);assert.equal(d.publication_authorized,false);
 assert.deepEqual(d.first_wave,[{block_id:'one',scope,action:'ADJUDICAR_SUCESOR',count:1},{block_id:'reading',scope:preflight.scope,action:'PREPARAR_O_VERIFICAR_RUTA'}]);
 assert.equal(d.lanes[0].preserved,1);assert.equal(d.lanes[1].semantic_eligible,false);
 assert.deepEqual(d.lanes[0].groups[0].items,[{id:'y',content_sha256:other}]);
});
test('dispatch exposes pending C09 after all selected IDs are preserved without awarding PASS or hiding independent work',()=>{
 const input=fixture();input.manifests[0].data.items.pop();input.currentItems.delete('y');
 for(const c09 of ['OPEN',undefined,'PASS']){
  const d=productionDispatch([{...dispatchFront,c09,next_action:'verify bilateral transfer'},preflight],[dispatchIndex([],input)]);
  const lane=d.lanes[0],pending=c09!=='PASS';
  assert.equal(lane.c09_status,c09??'UNKNOWN');assert.equal(lane.c09_verification_pending,pending);
  assert.equal(lane.state,pending?'VERIFICACION_C09_PENDIENTE':'SIN_TRABAJO_PENDIENTE');
  assert.equal(lane.semantic_eligible,false);assert.equal(lane.preserved,1);
  assert.equal(d.first_wave.some(x=>x.block_id==='one'&&x.action==='VERIFICAR_C09'),pending);
  assert.equal(d.first_wave.some(x=>x.block_id==='reading'&&x.action==='PREPARAR_O_VERIFICAR_RUTA'),true);
  assert.equal(d.new_pass,0);assert.equal(d.publication_authorized,false);
 }
 const pending=productionDispatch([{...dispatchFront,c09:'OPEN'}],[dispatchIndex()]);
 assert.equal(pending.lanes[0].c09_verification_pending,true);
 assert.equal(pending.first_wave[0].action,'REVISION_ORDINARIA');
});
test('exception in one front does not remove independent preparation',()=>{
 const d=productionDispatch([dispatchFront,preflight],[dispatchIndex(repair([{id:'y',previous_sha256:other,candidate_sha256:h}]))]);
 assert.equal(d.lanes[0].state,'EXCEPCIONES_PENDIENTES');assert.equal(d.lanes[0].review_candidates,0);assert.equal(d.lanes[0].exceptions,1);
 assert.equal(d.first_wave[1].block_id,'reading');
});
test('dispatch refuses fabricated actions, hash drift, duplicate IDs and unready P2',()=>{
 for(const mutate of [
  x=>x.work_queue.entries[1].content_sha256=h,
  x=>x.work_queue.entries[1].action='PASS_SEMANTIC',
  x=>x.work_queue.entries[1].id='x',
  x=>x.work_queue.counts.REVISION_ORDINARIA=0,
  x=>x.entries[1].live_content_sha256=h,
  x=>x.work_queue.publication_authorized=true
 ]){
  const x=dispatchIndex();mutate(x);assert.throws(()=>productionDispatch([dispatchFront],[x]));
 }
 assert.throws(()=>productionDispatch([{...dispatchFront,rdg_status:'CANDIDATE_NOT_READY'}],[dispatchIndex()]),/missing eligible P2/);
 assert.throws(()=>productionDispatch([dispatchFront],[]),/missing eligible P2/);
});
test('dispatch lists every pending group, never caps work or counts current PASS as new',()=>{
 const input=fixture();input.manifests[0].data.items.push({id:'z',content_sha256:h});input.currentItems.set('z',h);
 const d=productionDispatch([dispatchFront],[dispatchIndex(repair([{id:'y',previous_sha256:h,candidate_sha256:other}]),input)]);
 assert.deepEqual(d.lanes[0].groups.map(g=>[g.action,g.count]),[['ADJUDICAR_SUCESOR',1],['REVISION_ORDINARIA',1]]);
 assert.equal(d.lanes[0].review_candidates,2);assert.equal(d.new_pass,0);
});


import {assembleDossiers,operationsReceipts,admitReviewedRecords} from './adjudication.mjs';
const adjContext={scope:'fixture',repository:'fixture/play',criteria_revision:'7.9',dependencies:{p:h}};
const receipt=(criterion,extra={})=>({receipt_id:'y:'+criterion,id:'y',content_sha256:other,repository:adjContext.repository,scope:adjContext.scope,criteria_revision:'7.9',dependencies:{p:h},criterion,kind:'INDIVIDUAL_CRITERION',score:3,source_ref:'fixture',source_sha256:h,reason:'individual fixture',...(criterion==='B'?{oracle_status:'VERIFIED'}:{}),...extra});
test('A-H dossier submits complete individual evidence to native adjudication, never grants PASS',()=>{
 const x=assembleDossiers(indexEvidence(fixture()),[...'ABCDEFGH'].map(c=>receipt(c)),adjContext);
 assert.equal(x.counts.SUBMIT_NATIVE_ADJUDICATION,1);assert.equal(x.counts.PRESERVE_NATIVE_LEDGER,1);
 assert.equal(x.new_pass,0);assert.equal(x.publication_authorized,false);
 assert.equal(x.records.find(r=>r.id==='y').semantic_status,'REVIEW');
});
test('A-H dossier separates partial subcheck, missing criteria and insufficient F',()=>{
 const partial=receipt('B',{kind:'SUBCHECK'});delete partial.score;delete partial.oracle_status;
 const x=assembleDossiers(indexEvidence(fixture()),[partial,receipt('F',{score:2})],adjContext).records.find(r=>r.id==='y');
 assert.equal(x.criteria.B.status,'PARTIAL');assert.equal(x.criteria.B.score,null);assert.deepEqual(x.insufficient,['F']);assert.equal(x.decision,'REPAIR');
 assert.deepEqual(x.pending,['A','B','C','D','E','G','H']);
});
test('A-H dossier rejects cross-product and false complete subcheck; detects stale hashes and conflict',()=>{
 assert.throws(()=>assembleDossiers(indexEvidence(fixture()),[receipt('A',{repository:'fixture/sim'})],adjContext),/cross-product/);
 assert.throws(()=>assembleDossiers(indexEvidence(fixture()),[receipt('B',{kind:'SUBCHECK'})],adjContext),/subcheck/);
 assert.throws(()=>assembleDossiers(indexEvidence(fixture()),[receipt('B',{oracle_status:'INCONCLUSIVE'})],adjContext),/verified independent/);
 const x=assembleDossiers(indexEvidence(fixture()),[receipt('A',{content_sha256:h}),receipt('F'),receipt('F',{receipt_id:'second',score:2})],adjContext).records.find(r=>r.id==='y');
 assert.equal(x.criteria.A.status,'MISSING');assert.equal(x.stale_receipts.length,1);assert.equal(x.criteria.F.status,'CONFLICT');assert.equal(x.decision,'RESOLVE_CONFLICT');
});
test('A-H dossier refuses reuse after dependency or live content drift',()=>{
 const input=fixture();input.currentItems.set('y',h);
 const x=assembleDossiers(indexEvidence(input),[receipt('F')],adjContext).records.find(r=>r.id==='y');
 assert.equal(x.decision,'REVALIDATE');assert.equal(x.criteria.F.status,'MISSING');assert.equal(x.stale_receipts.length,1);
 const y=assembleDossiers(indexEvidence(fixture()),[receipt('F',{dependencies:{p:other}})],adjContext).records.find(r=>r.id==='y');
 assert.equal(y.criteria.F.status,'MISSING');assert.equal(y.stale_receipts.length,1);
});
test('A-H real R76/R78/R79/R81 evidence cohort yields 51 verified B, 39 sufficient F, 12 repairs and no promotion',()=>{
 const f=JSON.parse(readFileSync('qa/certification/rdg/continuity-v80.json','utf8')).fronts.find(x=>x.block_id==='MAT-ARIT-01');
 const context={scope:f.block_id,repository:'c2melendez/desafio-gramatical',criteria_revision:'7.9',dependencies:JSON.parse(readFileSync(f.contract_path,'utf8')).dependency_hashes};
 const receipts=operationsReceipts(context);
 assert.equal(receipts.length,562);
 const selected=new Map(f.selection_paths.flatMap(p=>JSON.parse(readFileSync(p,'utf8')).items).map(x=>[x.id,x.content_sha256]));
 const ids=[...new Set(receipts.map(r=>r.id))];assert.equal(ids.length,51);
 for(const r of receipts)assert.equal(r.content_sha256,selected.get(r.id),'frozen identity '+r.id);
 const index={entries:ids.map(id=>({id,content_sha256:selected.get(id),live_content_sha256:selected.get(id),queue:'REVISION_SEMANTICA',reasons:['NO_PASS_RECORD']}))};
 const result=assembleDossiers(index,receipts,context);
 assert.equal(result.counts.REPAIR,12);assert.equal(result.counts.COMPLETE_CRITERIA,5);assert.equal(result.counts.SUBMIT_NATIVE_ADJUDICATION,34);assert.equal(result.new_pass,0);
 assert.ok(result.records.every(r=>r.criteria.B.status==='ASSESSED_SUFFICIENT'&&r.criteria.B.score===4&&r.criteria.B.oracle_status==='VERIFIED'));
 assert.equal(result.records.filter(r=>r.criteria.G.status==='ASSESSED_SUFFICIENT').length,34);
 assert.ok(result.records.filter(r=>r.decision==='SUBMIT_NATIVE_ADJUDICATION').every(r=>r.pending.length===0&&r.insufficient.length===0&&r.semantic_status==='REVIEW'&&!r.new_pass));
 assert.ok(result.records.filter(r=>r.decision!=='SUBMIT_NATIVE_ADJUDICATION').every(r=>r.pending.includes('G')));
 assert.equal(result.records.filter(r=>r.criteria.A.status==='ASSESSED_SUFFICIENT').length,36);
 assert.equal(result.records.filter(r=>r.criteria.D.status==='ASSESSED_SUFFICIENT').length,51);
 assert.equal(result.records.filter(r=>r.criteria.H.status==='ASSESSED_SUFFICIENT').length,51);
 assert.equal(result.records.filter(r=>r.criteria.E.status==='ASSESSED_SUFFICIENT').length,48);
 assert.equal(result.records.filter(r=>r.criteria.C.status==='ASSESSED_SUFFICIENT').length,36);
 console.log('ADM_AH_PILOT '+JSON.stringify({ids:51,receipts:receipts.length,verified_B:51,counts:result.counts,new_pass:0}));
});
test('A-H real evidence rejects changed immutable blob',()=>{
 const context={...adjContext,scope:'MAT-ARIT-01',repository:'c2melendez/desafio-gramatical'};
 assert.throws(()=>operationsReceipts(context,p=>Buffer.concat([readFileSync(p),Buffer.from(' ')])),/changed evidence source/);
});

import {candidateScreen,universalIdentity} from './preventive-originality.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
test('preventive symmetric identity preserves signs and distinguishes structural coincidence',()=>{
 const claim=(a,b)=>'En otro cálculo, la expresión '+a+' es equivalente a '+b+' para todo entero □.';
 const a=universalIdentity(claim('3×(□+1)','3×□+3')),b=universalIdentity(claim('3×□+3','3×(□+1)'));
 assert.equal(a.exact,b.exact);
 const c=universalIdentity(claim('5×(□+2)','5×□+10'));
 assert.notEqual(a.exact,c.exact);assert.equal(a.structure,c.structure);
 assert.notEqual(a.exact,universalIdentity(claim('3×(□-1)','3×□+3')).exact);
 assert.throws(()=>universalIdentity('calcula 3+4'),/unsupported/);
});
test('preventive successor screen rejects stale manifest and duplicate candidate, excludes own predecessor',()=>{
 const q={id:'old',mode:'clasificar',level:'avanzado',family:'test',prompt:'fixture',assertions:[{text:'old'}]};
 const cand={...q,assertions:[{text:'En otro cálculo, la expresión 3×(□+1) es equivalente a 3×□+3 para todo entero □.'}]};
 const selection=new Map([[q.id,createHash('sha256').update(JSON.stringify(q)).digest('hex')]]);
 const r=candidateScreen([q],[cand],selection);
 assert.equal(r.records[0].signals.length,0);assert.equal(r.semantic_pass,0);assert.equal(r.activation_authorized,false);
 assert.throws(()=>candidateScreen([q],[cand,cand],selection),/isolated successor/);
 assert.throws(()=>candidateScreen([q],[cand],new Map([[q.id,'a'.repeat(64)]])),/manifest mismatch/);
});
test('preventive real Play screen reconciles 450 active items and 12 isolated R79 successors',()=>{
 const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','scripts/phuma-pair-preventive-candidates.mjs'],{encoding:'utf8'}));
 assert.equal(result.active,450);assert.equal(result.candidates,12);assert.equal(result.semantic_pass,0);
 assert.equal(result.activation_authorized,false);
 assert.ok(result.records.every(r=>r.previous_sha256!==r.candidate_sha256&&r.semantic_status==='REVIEW'));
 assert.equal(new Set(result.records.map(r=>r.id)).size,12);
 console.log('PLAY_PREVENTIVE '+JSON.stringify({checkout:result.checkout,active:result.active,candidates:result.candidates,signal_ids:result.records.filter(r=>r.signals.length).length,families:result.family_counts,new_pass:0}));
});


import {buildBatches,playBatches,runFronts,scopeKey} from './production-batches.mjs';
test('production closes completed dossiers first and never reschedules preserved evidence',()=>{
 const i=indexEvidence(fixture()),d=assembleDossiers(i,[...'ABCDEFGH'].map(c=>receipt(c)),adjContext);
 const r=playBatches(i,prioritizePending(i,[]),d);
 assert.equal(r.preserved,1);assert.equal(r.unique_ids,1);assert.equal(r.batches[0].stage,'SUBMIT_NATIVE_ADJUDICATION');
 assert.equal(r.new_pass,0);assert.deepEqual(r.batches[0].criteria,[]);
 d.records.find(x=>x.id==='y').criteria.B.oracle_status='INCONCLUSIVE';
 assert.throws(()=>playBatches(i,prioritizePending(i,[]),d),/submission not complete/);
});
test('production routes incomplete criteria only and isolates repairs or obsolete candidates',()=>{
 const i=indexEvidence(fixture()),q=prioritizePending(i,[]),d=assembleDossiers(i,[receipt('F')],adjContext);
 assert.deepEqual(playBatches(i,q,d).batches[0].criteria,['A','B','C','D','E','G','H']);
 const repair=assembleDossiers(i,[receipt('F',{score:2})],adjContext);
 assert.equal(playBatches(i,q,repair).batches[0].stage,'REPAIR');
 assert.deepEqual(playBatches(i,q,repair).batches[0].criteria,['F']);
 const stale=prioritizePending(i,[{kind:'CANDIDATE_REPAIR',source:'candidate',records:[{id:'y',previous_sha256:other,candidate_sha256:h}]}]);
 assert.equal(playBatches(i,stale,d).batches[0].stage,'RECONCILE_CANDIDATE');
});
test('production batches do not truncate a cohort and reject duplicate ID',()=>{
 const t=Array.from({length:901},(_,i)=>({id:String(i),hash:h,scope:'x',stage:'COMPLETE_CRITERIA',criteria:['A']}));
 const partition=buildBatches(t);
 assert.deepEqual(partition.batches.map(x=>x.items.length),[450,450,1]);
 assert.deepEqual(partition,buildBatches([...t].reverse()));
 const pairs=['é','e\u0301'].map(id=>({...t[0],id}));
 assert.deepEqual(buildBatches(pairs),buildBatches([...pairs].reverse()));
 assert.deepEqual(new Set(partition.batches.flatMap(b=>b.items.map(x=>x.id))),new Set(t.map(x=>x.id)));
 assert.throws(()=>buildBatches([...t,t[0]]),/identity/);
});
test('native independent fronts retain successful results on sibling failure',async()=>{
 const begun=[];
 const result=await runFronts([{block_id:'a',scope},{block_id:'b',scope:preflight.scope}],async f=>{
  begun.push(f.block_id);await Promise.resolve();
  assert.equal(begun.length,2);
  if(f.block_id==='a')throw Error('blocked');return f.block_id;
 });
 assert.deepEqual(result.results,['b']);assert.equal(result.errors[0].block_id,'a');
 assert.equal(result.timings[0].block_id,'b');
});

import {evaluateVisibleB,executeOperationsB} from './operations-b-executor.mjs';
test('native B executes visible keys independently and fails closed on ambiguous options or unsupported steps',()=>{
 const quiz={id:'quiz',mode:'quiz',operation:'sum',prompt:'Calcula 3+4. ¿Cuál es el resultado?',options:['7','8','6','9'],answerIndex:0};
 assert.equal(evaluateVisibleB(quiz).status,'VERIFIED');
 assert.equal(evaluateVisibleB({...quiz,answerIndex:1}).status,'REVIEW');
 assert.equal(evaluateVisibleB({...quiz,options:['7','14/2','6','9']}).status,'REVIEW');
 assert.equal(evaluateVisibleB({...quiz,mode:'construir'}).status,'PARTIAL');
 assert.equal(evaluateVisibleB({...quiz,prompt:'Completa □×□=4. ¿Qué entero sustituye □?'}).status,'REVIEW');
 const cls={mode:'clasificar',assertions:[{text:'La expresión 2+3 vale 5.',truth:true},{text:'La expresión 4×2 vale 7.',truth:false},{text:'La expresión 9−3 vale 6.',truth:true}]};
 assert.equal(evaluateVisibleB(cls).status,'VERIFIED');
 assert.equal(evaluateVisibleB({...cls,assertions:cls.assertions.map(a=>({...a,truth:!a.truth}))}).status,'REVIEW');
});
test('native B receipts are isolated by live hash and do not reschedule complete B or PASS',()=>{
 const q={id:'new',mode:'quiz',operation:'sum',prompt:'Calcula 3+4. ¿Cuál es el resultado?',options:['7','8','6','9'],answerIndex:0};
 const digest=createHash('sha256').update(JSON.stringify(q)).digest('hex');
 const context={scope:'MAT-ARIT-01',repository:'c2melendez/desafio-gramatical',criteria_revision:'7.9',dependencies:{p:h}};
 const index={entries:[{id:q.id,content_sha256:digest,live_content_sha256:digest,queue:'REVISION_SEMANTICA',reasons:['NO_PASS_RECORD']}]};
 const models=new Map([[q.id,q]]);
 const before=assembleDossiers(index,[],context),run=executeOperationsB(index,models,before,context);
 assert.equal(run.counts.verified,1);assert.equal(run.new_pass,0);
 const after=assembleDossiers(index,run.receipts,context);
 assert.equal(after.records[0].criteria.B.status,'ASSESSED_SUFFICIENT');
 assert.equal(after.records[0].pending.length,7);assert.equal(after.new_pass,0);
 assert.equal(executeOperationsB(index,models,after,context).counts.attempted,0);
 assert.throws(()=>executeOperationsB(index,new Map([[q.id,{...q,answerIndex:1}]]),before,context),/live model hash/);
});

test('R87 native admission: exact live ID, independent A–H decisions, historical union and mutation rejection',async()=>{
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v80.json','utf8'));
 const f=checkpoint.fronts.find(x=>x.block_id==='MAT-ARIT-01');
 const ledger=JSON.parse(readFileSync('qa/certification/rdg/evidence/MAT-ARIT-01-R87-pass.json','utf8'));
 const context={scope:f.block_id,repository:'c2melendez/desafio-gramatical',criteria_revision:'7.9',dependencies:JSON.parse(readFileSync(f.contract_path,'utf8')).dependency_hashes};
 const before=await loadFront({...f,ledger_paths:f.r87_prior_ledger_paths});
 assert.equal(before.counts.registered_pass,193);assert.equal(before.counts.reusable,193);
 const dossier=assembleDossiers(before,operationsReceipts(context),context);
 const admission=admitReviewedRecords(before,dossier,ledger.records,ledger.publication_evidence,context);
 assert.equal(admission.new_pass,34);assert.equal(admission.total_pass,227);
 const after=await loadFront(f);
 assert.equal(after.counts.registered_pass,227);assert.equal(after.counts.reusable,227);assert.equal(after.counts.revalidation,0);assert.equal(after.counts.review,223);
 assert.equal(new Set(ledger.records.map(r=>r.id)).size,34);
 const row=ledger.records[0],proof=ledger.publication_evidence;
 assert.throws(()=>admitReviewedRecords(before,dossier,[{...row,content_hash:'0'.repeat(64)}],proof,context),/identity/);
 assert.throws(()=>admitReviewedRecords(before,dossier,[{...row,rubric:{...row.rubric,G:{score:2,reason:'insufficient'}}}],proof,context),/rubric/);
 assert.throws(()=>admitReviewedRecords(before,dossier,[row,row],proof,context),/identity/);
 assert.throws(()=>admitReviewedRecords(before,dossier,[row],{...proof,production_ci_status:'IN_PROGRESS'},context),/publication proof/);
 assert.throws(()=>admitReviewedRecords(before,dossier,[row],{...proof,published_sha:'1'.repeat(40)},context),/publication/);
 assert.throws(()=>admitReviewedRecords(before,dossier,[{...row,dependency_hashes:{}}],proof,context),/dependencies/);
 assert.equal(after.entries.filter(e=>e.queue==='EVIDENCIA_VIGENTE').length,227);
 console.log('ADM_R87_NATIVE_ADMISSION '+JSON.stringify({prior:193,admitted:34,registered:227,reusable:227,remaining:223,teacher_approved:0,empirical:0}));
});


test('R107 native admission: 54 published exact successors, no automatic family credit, 281 current PASS',async()=>{
 const prior=JSON.parse(readFileSync('qa/certification/rdg/continuity-v103.json','utf8')).fronts[0];
 const front=JSON.parse(readFileSync('qa/certification/rdg/continuity-v107.json','utf8')).fronts[0];
 const ledger=JSON.parse(readFileSync('qa/certification/rdg/evidence/MAT-ARIT-01-R107-pass.json','utf8'));
 const context={scope:prior.block_id,repository:'c2melendez/desafio-gramatical',criteria_revision:'7.9',dependencies:JSON.parse(readFileSync(prior.contract_path,'utf8')).dependency_hashes};
 const {operationsR99Receipts}=await import('./adjudication.mjs');
 const before=await loadFront(prior);assert.equal(before.counts.reusable,227);
 const dossiers=assembleDossiers(before,operationsR99Receipts(context),context);
 const admission=admitReviewedRecords(before,dossiers,ledger.records,ledger.publication_evidence,context);
 assert.equal(admission.new_pass,54);assert.equal(admission.total_pass,281);
 const after=await loadFront(front);assert.equal(after.counts.registered_pass,281);assert.equal(after.counts.reusable,281);assert.equal(after.counts.revalidation,0);assert.equal(after.counts.review,169);
 const q=ledger.records[0],p=ledger.publication_evidence;
 assert.throws(()=>admitReviewedRecords(before,dossiers,[q],{...p,render_status:'BUILD_IN_PROGRESS'},context),/publication proof/);
 assert.throws(()=>admitReviewedRecords(before,dossiers,[{...q,content_hash:'0'.repeat(64)}],p,context),/identity/);
 assert.throws(()=>admitReviewedRecords(before,dossiers,[{...q,rubric:{...q.rubric,G:{score:2,reason:'insufficient'}}}],p,context),/rubric/);
 assert.throws(()=>admitReviewedRecords(before,dossiers,[q,q],p,context),/identity/);
 console.log('ADM_R107_NATIVE_ADMISSION '+JSON.stringify({prior:227,admitted:54,registered:281,reusable:281,remaining:169,teacher_approved:0,empirical:0}));
});

test('ADM 7.11: a UI dependency change preserves exact B evidence, reopens only H',()=>{
 const input=fixture(),index=indexEvidence(input),context={...adjContext,criteria_revision:'7.11',dependencies:{p:h,ui:other},criterion_dependencies:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,k==='H'?['p','ui']:['p']]))};
 const receipts=[...'ABCDEFGH'].map(k=>receipt(k,{criteria_revision:'7.11',dependencies:k==='H'?{p:h,ui:h}:{p:h}}));
 const row=assembleDossiers(index,receipts,context).records.find(r=>r.id==='y');
 assert.deepEqual(row.pending,['H']);assert.equal(row.criteria.B.oracle_status,'VERIFIED');assert.equal(row.stale_receipts.length,1);assert.equal(row.decision,'COMPLETE_CRITERIA');
 const repaired=receipts.map(r=>r.criterion==='H'?{...r,dependencies:{p:h,ui:other}}:r);
 assert.equal(assembleDossiers(index,repaired,context).counts.SUBMIT_NATIVE_ADJUDICATION,1);
 const missing=repaired.map(r=>r.criterion==='H'?{...r,dependencies:{p:h}}:r);
 assert.deepEqual(assembleDossiers(index,missing,context).records.find(r=>r.id==='y').pending,['H']);
 const unknown=repaired.map(r=>r.criterion==='B'?{...r,dependencies:{p:h,unknown:h}}:r);
 assert.deepEqual(assembleDossiers(index,unknown,context).records.find(r=>r.id==='y').pending,['B']);
 const drift=fixture();drift.currentItems.set('y',h);
 assert.equal(assembleDossiers(indexEvidence(drift),repaired,context).records.find(r=>r.id==='y').decision,'REVALIDATE');
 assert.throws(()=>assembleDossiers(index,repaired,{...context,criterion_dependencies:{...context.criterion_dependencies,H:[]}}),/dependency scope/);
});
test('ADM 7.11: historical full-contract receipts cannot silently shed dependencies',()=>{
 const context={...adjContext,criteria_revision:'7.11',dependencies:{p:h,ui:other},criterion_dependencies:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,['p']]))};
 const row=assembleDossiers(indexEvidence(fixture()),[receipt('B')],context).records.find(r=>r.id==='y');
 assert.equal(row.criteria.B.status,'MISSING');
});

test('R225 closes scoped C09 while preserving historical selection, native ledger and macro indexing',()=>{
 const old=JSON.parse(readFileSync(new URL('./continuity-v224.json',import.meta.url),'utf8'));
 const next=JSON.parse(readFileSync(new URL('./continuity-v225.json',import.meta.url),'utf8'));
 const o=old.fronts.find(f=>f.block_id==='MAT-ARIT-01'),n=next.fronts.find(f=>f.block_id==='MAT-ARIT-01'),r=n.c09_integral_receipt;
 assert.equal(o.c09,'OPEN');assert.equal(n.c09,'PASS');assert.equal(n.phase,'P2');assert.equal(n.registered_pass,450);assert.equal(n.remaining,0);
 assert.deepEqual(n.selection_paths,o.selection_paths);assert.deepEqual(n.ledger_paths,o.ledger_paths);assert.equal(n.contract_path,o.contract_path);
 assert.deepEqual(next.fronts.filter(f=>f.block_id!==n.block_id),old.fronts.filter(f=>f.block_id!==o.block_id));
 assert.equal(r.decision,'PASS');assert.equal(r.bilateral.signals,0);assert.deepEqual(r.bilateral.counts,{games:450,study:150,simulacro:24,repaso_stimuli:46});assert.equal(r.study.retained+r.study.successors,r.study.pass);assert.equal(r.new_pass,0);assert.equal(r.teacher_status,'PENDING');assert.equal(r.empirical_status,'NOT_RUN');assert.equal(r.simulacro.global_exam_enabled,false);
});

test('DEP-04: dependency-only block identifies exact drift even without a prior PASS',()=>{
 const x=fixture();x.dependencies.ui=h;x.currentDependencies.ui=other;x.ledgers[0].data.records[0].dependency_hashes.ui=h;
 const index=indexEvidence(x),row=index.entries.find(e=>e.id==='y');
 assert.deepEqual(row.changed_dependencies,['ui']);
 assert.deepEqual(row.reasons,['NO_PASS_RECORD','DEPENDENCY_CHANGED']);
 assert.equal(index.counts.reusable,0);assert.equal(index.counts.revalidation,2);
 const context={...adjContext,criteria_revision:'7.11',dependencies:{p:h,ui:other},criterion_dependencies:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,k==='H'?['p','ui']:['p']])),criterion_dependency_policy_complete:true,criterion_dependency_policy_mode:'EXPLICIT_TEST_FIXTURE'};
 const receipts=[...'ABCDEFGH'].map(k=>receipt(k,{criteria_revision:'7.11',dependencies:k==='H'?{p:h,ui:h}:{p:h}}));
 const dossier=assembleDossiers(index,receipts,context).records.find(e=>e.id==='y');
 assert.deepEqual(dossier.pending,['H']);assert.equal(dossier.criteria.B.oracle_status,'VERIFIED');
 assert.equal(dossier.decision,'REVALIDATE');assert.equal(dossier.new_pass,false);
 const batches=playBatches(index,prioritizePending(index,[]),assembleDossiers(index,receipts,context));
 const affected=batches.batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.equal(affected.stage,'REVALIDATE');assert.deepEqual(affected.criteria,['H']);assert.equal(batches.new_pass,0);
 const dispatch=productionDispatch([dispatchFront],[dispatchIndex([],x)]);
 assert.deepEqual(dispatch.lanes[0].groups[0].items.map(i=>i.changed_dependencies),[['ui'],['ui']]);
 x.currentItems.set('y',h);
 const changed=indexEvidence(x),changedDossiers=assembleDossiers(changed,receipts,context);
 const invalid=changedDossiers.records.find(e=>e.id==='y');
 assert.equal(invalid.criteria.B.status,'MISSING');
 const broad=playBatches(changed,prioritizePending(changed,[]),changedDossiers).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.equal(broad.stage,'REVALIDATE');assert.deepEqual(broad.criteria,invalid.pending);
 const legacyContext={...adjContext,criteria_revision:'7.10',dependencies:{p:h,ui:other}};
 const legacyDossiers=assembleDossiers(index,[],legacyContext);
 assert.deepEqual(playBatches(index,prioritizePending(index,[]),legacyDossiers).batches.find(b=>b.items.some(i=>i.id==='y')).criteria,[...'ABCDEFGH']);
});
test('DEP-04: per-ID ledger dependency drift remains distinct from live contract drift',()=>{
 const x=fixture();x.ledgers[0].data.records[0].dependency_hashes.p=other;
 const index=indexEvidence(x);
 assert.deepEqual(index.stale_dependencies,[]);
 assert.deepEqual(index.entries[0].changed_dependencies,['p']);
 assert.equal(index.entries[0].queue,'REVALIDACION');
 assert.equal(index.entries[1].queue,'REVISION_SEMANTICA');
 assert.equal(index.counts.new_pass,0);
});

function reviewedCriterionFixture(){
 const current={p:'base source',ui:'new UI',source:'source receipt',oracle:'independent oracle',runtime:'node version'};
 const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
 const dependencies=Object.fromEntries(Object.entries(current).map(([path,bytes])=>[path,digest(bytes)]));
 const historical={...dependencies,ui:digest('old UI')};
 const x=fixture();
 x.dependencies=historical;x.currentDependencies=dependencies;
 x.ledgers[0].data.records[0].dependency_hashes=historical;
 const criterion_dependencies={A:['p','source'],B:['p','oracle','runtime'],C:['p'],D:['p'],E:['p'],F:['p'],G:['p'],H:['p','ui','runtime']};
 const context={...adjContext,criteria_revision:'7.11',dependencies,criterion_dependencies,criterion_dependency_policy_complete:true,criterion_dependency_policy_mode:'EXPLICIT_TEST_FIXTURE'};
 const receipts=[...'ABCDEFGH'].map(k=>{
  const source_ref={A:'source',B:'oracle',H:'ui'}[k]??'p';
  return receipt(k,{criteria_revision:'7.11',source_ref,source_sha256:historical[source_ref],
   dependencies:Object.fromEntries(criterion_dependencies[k].map(path=>[path,historical[path]]))});
 });
 return {x,context,receipts,current,readDependency:path=>current[path],digest};
}

test('DEP-04 integration: actual queue feeds source-bound 7.11 planner without promoting any item',async()=>{
 const {planCriterionImpact}=await import('./criterion-impact.mjs');
 const {x,context,receipts,readDependency,digest,current}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 const pendingDossiers=assembleDossiers(index,receipts,context);
 const pendingRecord=pendingDossiers.records.find(r=>r.id==='y');
 assert.deepEqual(pendingRecord.pending,['H']);
 // Without a compatible criterion review, keep the dossier's full pending scope.
 const unreviewed=playBatches(index,prioritizePending(index,[]),pendingDossiers);
 const unreviewedBatch=unreviewed.batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(unreviewedBatch.criteria,pendingRecord.pending);
 // An incomplete dependency snapshot is not permission to narrow the same queue.
 const incompleteIndex={...index,current_dependency_hashes:{}};
 const incompleteDossiers=assembleDossiers(incompleteIndex,receipts,context);
 const incomplete=playBatches(incompleteIndex,prioritizePending(incompleteIndex,[]),incompleteDossiers,new Map(),{receipts,context,readDependency});
 const incompleteBatch=incomplete.batches.find(b=>b.items.some(i=>i.id==='y'));
 const incompleteImpact=planCriterionImpact(incompleteIndex,receipts,context,readDependency,incompleteDossiers.records);
 const broadCriteria=incompleteImpact.records.find(r=>r.id==='y').revalidation_candidates;
 assert.deepEqual(broadCriteria,[...'ABCDEFGH']);
 assert.deepEqual(incompleteBatch.criteria,broadCriteria);
 const result=planCriterionImpact(index,receipts,context,readDependency),row=result.records.find(e=>e.id==='y');
 assert.deepEqual(row.compatible_review_candidates,[...'ABCDEFG']);assert.deepEqual(row.revalidation_candidates,['H']);
 assert.equal(row.native_decision,'REVALIDATE');assert.equal(result.new_pass,0);assert.equal(result.publication_authorized,false);
 assert.equal(result.reuse_authorized,false);
 const evidence=result.criterion_evidence_index.find(e=>e.id==='y').criteria;
 assert.deepEqual(Object.keys(evidence),[...'ABCDEFGH']);
 for(const k of 'ABCDEFG'){
  assert.equal(evidence[k].status,'BOUND_7_11');
  assert.match(evidence[k].content_sha256,/^[a-f0-9]{64}$/);
  assert.match(evidence[k].source_sha256,/^[a-f0-9]{64}$/);
  assert.match(evidence[k].dependency_sha256,/^[a-f0-9]{64}$/);
  assert.match(evidence[k].evidence_sha256,/^[a-f0-9]{64}$/);
 }
 assert.equal(evidence.H.status,'STALE_7_11');
 assert.equal(evidence.H.source_sha256,null);
 assert.equal(result.criterion_evidence_index_sha256.length,64);
 // Refreshing receipt hashes alone does not prove the invalidated criterion ran.
 const refreshed=receipts.map(r=>r.criterion==='H'?{...r,source_sha256:context.dependencies.ui,dependencies:Object.fromEntries(context.criterion_dependencies.H.map(p=>[p,context.dependencies[p]]))}:r);
 const refreshedDossiers=assembleDossiers(index,refreshed,context);
 assert.equal(refreshedDossiers.records.find(r=>r.id==='y').criteria.H.status,'ASSESSED_SUFFICIENT');
 const refreshedImpact=planCriterionImpact(index,refreshed,context,readDependency,refreshedDossiers.records);
 assert.deepEqual(refreshedImpact.records.find(r=>r.id==='y').revalidation_candidates,['H']);
 const refreshedBatches=playBatches(index,prioritizePending(index,[]),refreshedDossiers,new Map(),{receipts:refreshed,context,readDependency});
 const refreshedBatch=refreshedBatches.batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(refreshedBatch.criteria,['H']);
 assert.ok(refreshedBatches.criterion_impact);
 assert.equal(refreshedBatches.criterion_impact.new_pass,0);
 assert.equal(refreshedBatches.criterion_impact.reuse_authorized,false);
 const refreshedEvidence=refreshedBatches.criterion_impact.criterion_evidence_index.find(e=>e.id==='y').criteria;
 assert.equal(refreshedEvidence.H.status,'BOUND_7_11');
 assert.match(refreshedEvidence.H.evidence_sha256,/^[a-f0-9]{64}$/);
 const legacy=receipts.map(r=>({...r,criteria_revision:'7.10',dependencies:x.dependencies}));
 const legacyImpact=planCriterionImpact(index,legacy,context,readDependency);
 assert.equal(legacyImpact.compatible_review_candidates,0);
 const legacyA=legacyImpact.criterion_evidence_index.find(e=>e.id==='y').criteria.A;
 assert.equal(legacyA.status,'HISTORICAL_ONLY');
 assert.deepEqual(legacyA.historical_revisions,['7.10']);
 assert.equal(legacyA.source_sha256,null);
 assert.equal(legacyA.evidence_sha256,null);
 const bad=receipts.map(r=>r.criterion==='B'?{...r,source_sha256:other}:r);
 assert.throws(()=>planCriterionImpact(index,bad,context,readDependency),/source not bound/);
 for(const [path,expected] of [['source',['A','H']],['oracle',['B','H']],['runtime',['B','H']]]){
  const changed={...current,[path]:'changed bytes'};
  const dependencies={...context.dependencies,[path]:digest(changed[path])};
  const changedIndex=indexEvidence({...x,currentDependencies:dependencies});
  assert.throws(()=>planCriterionImpact(changedIndex,receipts,context,p=>changed[p]),/dependency has changed/);
  const scoped=planCriterionImpact(changedIndex,receipts,{...context,dependencies},p=>changed[p]);
  assert.deepEqual(scoped.records.find(r=>r.id==='y').revalidation_candidates,expected);
 }
 const unclassified=structuredClone(index);
 unclassified.entries[1].changed_dependencies.push('unclassified');
 assert.equal(planCriterionImpact(unclassified,receipts,context,readDependency).compatible_review_candidates,0);
});

test('DEP-04 binds source bytes even when the receipt source is outside route dependencies',async()=>{
 const {planCriterionImpact}=await import('./criterion-impact.mjs');
 const {x,context,receipts,readDependency,digest}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 const sourceRef='qa/certification/rdg/selections/ADM-external-source.json';
 const sourceBytes='frozen independent evidence source';
 const sourceHash=digest(sourceBytes);
 const external=receipts.map(r=>r.criterion==='A'?{...r,source_ref:sourceRef,source_sha256:sourceHash}:r);
 const read=path=>path===sourceRef?sourceBytes:readDependency(path);
 const result=planCriterionImpact(index,external,context,read);
 assert.equal(result.new_pass,0);
 const evidence=result.criterion_evidence_index.find(row=>row.id==='y').criteria.A;
 assert.equal(evidence.source_ref,sourceRef);
 assert.equal(evidence.source_sha256,sourceHash);
 const bad=external.map(r=>r.criterion==='A'?{...r,source_sha256:other}:r);
 const badEvidence=planCriterionImpact(index,bad,context,read).criterion_evidence_index.find(row=>row.id==='y').criteria.A;
 assert.equal(badEvidence.status,'STALE_7_11');assert.equal(badEvidence.source_sha256,null);
 const changedEvidence=planCriterionImpact(index,external,context,path=>path===sourceRef?'changed bytes':readDependency(path)).criterion_evidence_index.find(row=>row.id==='y').criteria.A;
 assert.equal(changedEvidence.status,'STALE_7_11');assert.equal(changedEvidence.source_sha256,null);
 const forged=external.map(r=>r.criterion==='A'?{...r,dependencies:{...r.dependencies,[sourceRef]:sourceHash}}:r);
 const forgedEvidence=planCriterionImpact(index,forged,context,path=>path===sourceRef?'changed bytes':readDependency(path)).criterion_evidence_index.find(row=>row.id==='y').criteria.A;
 assert.equal(forgedEvidence.status,'STALE_7_11');assert.equal(forgedEvidence.source_sha256,null);
 const unavailable=planCriterionImpact(index,external,context,read,undefined,path=>{
  if(path===sourceRef){const error=new Error('source unavailable');error.code='ENOENT';throw error;}
  return readDependency(path);
 }).criterion_evidence_index.find(row=>row.id==='y').criteria.A;
 assert.equal(unavailable.status,'STALE_7_11');assert.equal(unavailable.source_sha256,null);
 assert.equal(unavailable.source_read_failure_count,1);assert.equal(unavailable.source_read_failures[0].code,'ENOENT');
 const unsafe=external.map(r=>r.criterion==='A'?{...r,source_ref:'../../outside.json'}:r);
 assert.throws(()=>planCriterionImpact(index,unsafe,context,read),/invalid scoped receipt source/);
});

test('STEM-05: production context binds per-criterion hashes conservatively when no contract map exists',async()=>{
 const {bindCriterionImpactContext,planCriterionImpact}=await import('./criterion-impact.mjs');
 const {x,context,receipts,readDependency}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 const unscoped={...context};delete unscoped.criterion_dependencies;
 const bound=bindCriterionImpactContext(index,unscoped);
 assert.equal(bound.criterion_dependency_policy_mode,'BROAD_ALL_CURRENT_DEPENDENCIES');
 assert.equal(bindCriterionImpactContext(index,context).criterion_dependency_policy_mode,'EXPLICIT_CONTRACT_MAP');
 assert.equal(bound.criterion_dependency_policy_complete,true);
 const paths=Object.keys(index.current_dependency_hashes).sort();
 for(const k of 'ABCDEFGH')assert.deepEqual(bound.criterion_dependencies[k],paths);
 const impact=planCriterionImpact(index,receipts,bound,readDependency);
 assert.equal(impact.new_pass,0);assert.equal(impact.reuse_authorized,false);
 const y=impact.criterion_evidence_index.find(e=>e.id==='y');
 assert.equal(y.criteria.A.status,'STALE_7_11');
 assert.equal(y.criteria.A.stale_receipt_count,1);
 assert.equal(y.criteria.A.source_sha256,null);
 assert.match(y.criteria.A.dependency_sha256,/^[a-f0-9]{64}$/);
 assert.equal(y.criteria.A.evidence_sha256,null);
});

test('STEM-05: planner reads the same scope-compatible dependency preimages as the native index',async()=>{
 const {createHash}=await import('node:crypto');
 const {currentCheckpoint}=await import('./incremental-index.mjs');
 const {scopedReviewDependency}=await import('./route-scope-compatibility.mjs');
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const checkpoint=currentCheckpoint();
 let checked=0,normalized=0;
 for(const front of checkpoint.fronts.filter(f=>f.phase==='P2')){
  const contract=JSON.parse(readFileSync(front.contract_path,'utf8'));
  for(const path of ['src/routes/index.tsx','src/components/review/ReadingCellCandidateShell.tsx']){
   const expected=contract.dependency_hashes[path];
   if(!expected)continue;
   const actualHash=hash(readFileSync(path));
   const resolvedHash=hash(scopedReviewDependency(front.block_id,path,expected,readFileSync));
   assert.equal(resolvedHash,expected,front.block_id+' '+path+' must resolve the contract preimage');
   if(actualHash!==expected){assert.notEqual(resolvedHash,actualHash);normalized++;}
   checked++;
  }
 }
 assert.ok(checked>=2);
 assert.ok(normalized>=2);
});
test('DEP-04: additional declared receipt inputs cannot be refreshed or dropped to evade impact',async()=>{
 const {planCriterionImpact}=await import('./criterion-impact.mjs');
 const {x,context,receipts,readDependency}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 const extra=receipts.map(r=>r.criterion==='A'?{...r,dependencies:{...r.dependencies,ui:context.dependencies.ui}}:r);
 const project=rs=>planCriterionImpact(index,rs,context,readDependency).records.find(r=>r.id==='y');
 assert.deepEqual(project(receipts).revalidation_candidates,['H']);
 // A sufficient freshly hashed receipt still declares the changed UI input.
 assert.equal(assembleDossiers(index,extra,context).records.find(r=>r.id==='y').criteria.A.status,'ASSESSED_SUFFICIENT');
 assert.deepEqual(project(extra).revalidation_candidates,['A','H']);
 // A successor must not silently erase a previously declared dependency.
 const prior={...extra.find(r=>r.criterion==='A'),receipt_id:'y:A:prior',dependencies:{...extra.find(r=>r.criterion==='A').dependencies,ui:x.dependencies.ui}};
 const successor=[...receipts,prior];
 assert.deepEqual(project(successor).revalidation_candidates,['A','H']);
 // An extra dependency not in the current native snapshot is unresolved.
 const unknown={...receipts.find(r=>r.criterion==='C'),receipt_id:'y:C:prior',dependencies:{...receipts.find(r=>r.criterion==='C').dependencies,untracked:x.dependencies.p}};
 assert.deepEqual(project([...successor,unknown]).revalidation_candidates,['A','C','H']);
 // Native batch consumption retains the affected criteria, without promotion.
 const dossiers=assembleDossiers(index,successor,context);
 const batch=playBatches(index,prioritizePending(index,[]),dossiers,new Map(),{receipts:successor,context,readDependency}).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(batch.criteria,['A','H']);
 assert.equal(dossiers.new_pass,0);assert.equal(dossiers.publication_authorized,false);
});

test('ADM v1.8 prioritizes exact complete dossiers before new content and retains independent route preparation',()=>{
 const x=dispatchIndex();
 x.adjudication=assembleDossiers(x,[...'ABCDEFGH'].map(k=>receipt(k)),adjContext);
 const d=productionDispatch([dispatchFront,preflight],[x]);
 assert.equal(d.adm_operational.admission_candidates,1);assert.equal(d.adm_operational.proposal_allowed_in_observed_scope,false);
 assert.equal(d.adm_operational.eligible_fronts,2);assert.equal(d.adm_operational.front_gap,3);
 assert.equal(d.first_wave[0].action,'ADMITIR_NATIVO');assert.equal(d.first_wave[0].items[0].id,'y');
 assert.equal(d.first_wave[1].block_id,'reading');assert.equal(d.new_pass,0);assert.equal(d.publication_authorized,false);
 x.adjudication.records.find(r=>r.id==='y').criteria.B.oracle_status='INCONCLUSIVE';
 assert.throws(()=>productionDispatch([dispatchFront,preflight],[x]),/invalid ADM admission candidate/);
});


test('STEM-01/06 admission dispatch and work batching share the exact native eligibility predicate',()=>{
 const fresh=()=>{const x=dispatchIndex();x.adjudication=assembleDossiers(x,[...'ABCDEFGH'].map(k=>receipt(k)),adjContext);return x};
 const run=x=>productionDispatch([dispatchFront,preflight],[x]);
 const d=fresh();
 assert.equal(run(d).adm_operational.admission_candidates,1);
 assert.equal(playBatches(d,d.work_queue,d.adjudication).batches.find(b=>b.items.some(j=>j.id==='y')).stage,'SUBMIT_NATIVE_ADJUDICATION');
 for(const change of [
  r=>{r.blockers=['UNRESOLVED']},r=>{r.conflicts=['G']},
  r=>{r.live_current=false},r=>{r.criteria.H.score=5},
  r=>{r.criteria.H.score=3.5},r=>{r.criteria.B.oracle_status='INCONCLUSIVE'},
  r=>{r.criteria.H.reason=' '},r=>{r.criteria.H.evidence=[]},
  r=>{r.criteria.H.evidence=r.criteria.H.evidence.map(e=>({...e,kind:'SUBCHECK'}))},
  r=>{r.criteria.H.evidence=r.criteria.H.evidence.map(e=>({...e,source_sha256:'invalid'}))},
  r=>{r.criteria.H.evidence=r.criteria.H.evidence.map(e=>({...e,reason:'different decision'}))}
 ]){
  const x=fresh(),record=x.adjudication.records.find(r=>r.id==='y');change(record);
  assert.throws(()=>run(x),/invalid ADM admission candidate/);
  assert.throws(()=>playBatches(x,x.work_queue,x.adjudication),/submission not complete/);
 }
 const duplicate=fresh();duplicate.adjudication.records.push(duplicate.adjudication.records.find(r=>r.id==='y'));
 assert.throws(()=>run(duplicate),/invalid ADM admission candidate identity/);
 const held=fresh();
 held.work_queue=prioritizePending(held,repair([{id:'y',previous_sha256:other,candidate_sha256:h}]));
 const result=run(held);
 assert.equal(result.adm_operational.admission_candidates,0);
 assert.equal(result.first_wave[0].action,'RECONCILIAR_CANDIDATO');
 assert.equal(result.first_wave[1].block_id,'reading');
 assert.equal(playBatches(held,held.work_queue,held.adjudication).batches.find(b=>b.items.some(j=>j.id==='y')).stage,'RECONCILE_CANDIDATE');
 assert.equal(result.new_pass,0);
});

import {currentAdjudicationContexts} from './incremental-index.mjs';
test('STEM-01: all current fronts use 7.11, historical adapters retain exact 7.10 context',()=>{
 for(const scope of ['MAT-ARIT-01','NATURALES-01','LECTURA-01','OTHER']){
  const {current,historical}=currentAdjudicationContexts(scope,{p:h});
  assert.equal(current.criteria_revision,'7.11');assert.equal(historical.criteria_revision,'7.10');
  assert.equal(current.scope,historical.scope);assert.equal(current.dependencies,historical.dependencies);
 }
 const {current}=currentAdjudicationContexts(adjContext.scope,{p:h});
 const ctx={...current,repository:adjContext.repository};
 const i=indexEvidence(fixture()),rs=[...'ABCDEFGH'].map(k=>receipt(k,{criteria_revision:'7.10'}));
 const projected=assembleDossiers(i,rs,ctx);
 assert.equal(projected.counts.SUBMIT_NATIVE_ADJUDICATION,1);
 assert.equal(projected.counts.PRESERVE_NATIVE_LEDGER,1);
 assert.equal(projected.records.find(x=>x.id==='y').criteria.G.criteria_revision,'7.10');
 const insufficient=rs.map(r=>r.criterion==='G'?{...r,score:2}:r);
 const candidate=assembleDossiers(i,insufficient,ctx).records.find(x=>x.id==='y');
 assert.ok(candidate.pending.includes('G'));assert.equal(candidate.criteria.G.status,'MISSING');
 assert.equal(candidate.decision,'COMPLETE_CRITERIA');assert.equal(candidate.new_pass,false);
 const code=readFileSync(new URL('./incremental-index.mjs',import.meta.url),'utf8');
 assert.ok(code.includes('const {current:context,historical}=currentAdjudicationContexts(f.block_id'));
 assert.ok(code.includes('operationsR223Receipts(index,models,historical)'));
 assert.ok(code.includes('executeOperationsB(index,models,initial,context)'));
});

test('STEM-05 native evidence work consumers reject changed actions, repairs and partition counts',()=>{
 const make=()=>dispatchIndex(repair([{id:'y',previous_sha256:other,candidate_sha256:h}]));
 const run=x=>productionDispatch([dispatchFront],[x]);
 const batches=x=>playBatches(x,x.work_queue,assembleDossiers(x,[],adjContext));
 const good=make();
 assert.equal(run(good).first_wave[0].action,'RECONCILIAR_CANDIDATO');
 assert.equal(batches(good).batches[0].stage,'RECONCILE_CANDIDATE');
 for(const mutate of [
  x=>{const q=x.work_queue.entries[1];q.action='REVISION_ORDINARIA';x.work_queue.counts.RECONCILIAR_CANDIDATO--;x.work_queue.counts.REVISION_ORDINARIA++},
  x=>{x.work_queue.entries[1].repair.id='x'},
  x=>{x.work_queue.entries[1].repair.previous_sha256=h},
  x=>{x.work_queue.entries[1].manifest='another'},
  x=>{x.work_queue.counts.RECONCILIAR_CANDIDATO=0},
  x=>{x.entries[0].ledger=null},
  x=>{x.entries[0].live_content_sha256=other},
  x=>{x.entries[0].reasons=['DEPENDENCY_CHANGED']},
  x=>{x.entries[1].queue='UNKNOWN'}
 ]){
  const x=make();mutate(x);assert.throws(()=>run(x));assert.throws(()=>batches(x));
 }
 const index=indexEvidence(fixture());
 const q=prioritizePending(index,repair([{id:'y',previous_sha256:other,candidate_sha256:h,kind:'KNOWN_REVIEW_BLOCKER',source:'spoofed'}]));
 assert.equal(q.entries[1].repair.kind,'CANDIDATE_REPAIR');assert.equal(q.entries[1].repair.source,'candidate.json');
 assert.equal(q.entries[1].action,'RECONCILIAR_CANDIDATO');
});
test('STEM-05 dependency-only batching retains insufficient and conflicting criteria in the complete repair lot',()=>{
 const {x,context,receipts,readDependency}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 receipts.find(r=>r.criterion==='F').score=2;
 receipts.push({...receipts.find(r=>r.criterion==='G'),receipt_id:'y:G:conflict',reason:'different individual decision'});
 const d=assembleDossiers(index,receipts,context);
 const batch=playBatches(index,prioritizePending(index,[]),d).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.equal(batch.stage,'REVALIDATE');assert.deepEqual(batch.criteria,d.records.find(r=>r.id==='y').pending);
 const review={receipts,context,readDependency};
 const plan=()=>playBatches(index,prioritizePending(index,[]),d,new Map(),review).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(plan().criteria,['F','G','H']);
 const newerReview=receipts.filter(r=>r.receipt_id!=='y:G:conflict').map(r=>r.criterion==='F'?{...r,score:3}:r);
 const mismatched=playBatches(index,prioritizePending(index,[]),d,new Map(),{...review,receipts:newerReview});
 assert.deepEqual(mismatched.batches.find(b=>b.items.some(i=>i.id==='y')).criteria,[...'ABCDEFGH']);
 // The same criterion evidence is not enough if native row provenance differs.
 for(const patch of [{blockers:['DEPENDENCY_CHANGED','LIVE_CONTENT_CHANGED']},{conflicts:['A']},{live_current:false}]){
  const different={...d,records:d.records.map(r=>r.id==='y'?{...r,...patch}:r)};
  const full=playBatches(index,prioritizePending(index,[]),different,new Map(),review).batches.find(b=>b.items.some(i=>i.id==='y'));
  assert.deepEqual(full.criteria,[...'ABCDEFGH']);
 }
 assert.throws(()=>playBatches(index,prioritizePending(index,[]),d,new Map(),{...review,context:{...context,scope:'different'}}),/context mismatch/);
 assert.equal(d.new_pass,0);
 // A dossier cannot narrow an actual content or scope blocker to a dependency-only task.
 const row=index.entries.find(e=>e.id==='y');row.reasons.push('LIVE_CONTENT_CHANGED');
 const full=plan();
 assert.deepEqual(full.criteria,[]);
});

test('STEM-05 batches require the dependency snapshot observed by the native index',()=>{
 const {x,context,receipts,readDependency,digest,current}=reviewedCriterionFixture();
 const changed={...current,oracle:'new independent oracle'};
 const dependencies={...context.dependencies,oracle:digest(changed.oracle)};
 const index=indexEvidence({...x,currentDependencies:dependencies});
 const queue=prioritizePending(index,[]);
 const batch=(nativeIndex,reviewContext,read)=>{
  const dossiers=assembleDossiers(nativeIndex,receipts,reviewContext);
  const review={receipts,context:reviewContext,readDependency:read};
  return playBatches(nativeIndex,queue,dossiers,new Map(),review).batches.find(b=>b.items.some(i=>i.id==='y'));
 };
 assert.deepEqual(index.entries.find(e=>e.id==='y').changed_dependencies,['oracle','ui']);
 assert.deepEqual(batch(index,context,readDependency).criteria,[...'ABCDEFGH']);
 const liveContext={...context,dependencies};
 assert.deepEqual(batch(index,liveContext,path=>changed[path]).criteria,['B','H']);
 // A review with one extra, previously unobserved dependency must not narrow work.
 const expandedBytes={...changed,extra:'new runtime dependency'};
 const expandedContext={...liveContext,dependencies:{...dependencies,extra:digest(expandedBytes.extra)}};
 assert.deepEqual(batch(index,expandedContext,path=>expandedBytes[path]).criteria,[...'ABCDEFGH']);
 // Even identical snapshots cannot narrow a review with an unmapped dependency.
 const expandedIndex=indexEvidence({...x,dependencies:{...x.dependencies,extra:digest(expandedBytes.extra)},currentDependencies:expandedContext.dependencies});
 const expandedDossiers=assembleDossiers(expandedIndex,receipts,expandedContext);
 const expandedBatch=playBatches(expandedIndex,prioritizePending(expandedIndex,[]),expandedDossiers,new Map(),{receipts,context:expandedContext,readDependency:path=>expandedBytes[path]}).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(expandedBatch.criteria,[...'ABCDEFGH']);
 // A narrowed review that omits an indexed dependency must fail closed too.
 const partialContext={...liveContext,dependencies:Object.fromEntries(Object.entries(dependencies).filter(([path])=>path!=='runtime'))};
 // An internally inconsistent policy must be rejected by the native assembler.
 assert.throws(()=>batch(index,partialContext,path=>changed[path]),/invalid criterion dependency scope B/);
 // A structurally valid smaller policy still cannot claim the native snapshot.
 const partialPolicy=Object.fromEntries(Object.entries(context.criterion_dependencies).map(([k,paths])=>[k,paths.filter(path=>path!=='runtime')]));
 const smallerContext={...partialContext,criterion_dependencies:partialPolicy};
 const smallerReceipts=receipts.map(r=>({...r,dependencies:Object.fromEntries(Object.entries(r.dependencies).filter(([path])=>path!=='runtime'))}));
 const smallerDossiers=assembleDossiers(index,smallerReceipts,smallerContext);
 const smallerBatch=playBatches(index,queue,smallerDossiers,new Map(),{receipts:smallerReceipts,context:smallerContext,readDependency:path=>changed[path]}).batches.find(b=>b.items.some(i=>i.id==='y'));
 assert.deepEqual(smallerBatch.criteria,[...'ABCDEFGH']);
 const legacy={...index};
 delete legacy.current_dependency_hashes;
 assert.deepEqual(batch(legacy,liveContext,path=>changed[path]).criteria,[...'ABCDEFGH']);
});

test('STEM-05 accepts only the exact reviewed workflow plus focused-test variant',async()=>{
 const {reviewedM4Pair,reviewedStem05TestPair}=await import('./criterion-impact.mjs');
 assert.ok(reviewedM4Pair('6d4edf140d014bb758605ba27c731173af952b193bb890c0238e833bb891c8f1',
  'd936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4'));
 assert.ok(reviewedM4Pair('6d4edf140d014bb758605ba27c731173af952b193bb890c0238e833bb891c8f1',
  '89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087'));
 assert.ok(reviewedStem05TestPair('d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4',
  '9abad4e6d438533f798ce1a81b8e376ef771a18cadeaf78a7e324be0853de1bd'));
 assert.ok(reviewedStem05TestPair('d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4',
  'c9ca65331fe00acbb499f5942f290441c4031bac3f1f8b900a6b0262055a977c'));
 assert.ok(reviewedStem05TestPair('d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4',
  '89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087'));
 assert.ok(!reviewedStem05TestPair('6d4edf140d014bb758605ba27c731173af952b193bb890c0238e833bb891c8f1',
  '9abad4e6d438533f798ce1a81b8e376ef771a18cadeaf78a7e324be0853de1bd'));
 assert.ok(!reviewedStem05TestPair('d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4','0'.repeat(64)));
 const workflow=readFileSync('.github/workflows/ci.yml','utf8');
 const focusedCommand="run: node --import ./scripts/ts-resolve.mjs --test --test-name-pattern='^(DEP-04|STEM-05)' qa/certification/rdg/test-criterion-source-binding.mjs qa/certification/rdg/test-incremental-index.mjs";
 assert.ok(workflow.includes(focusedCommand),'focused CI command must be exact and quoted');
 assert.ok(!workflow.includes('onrender.com'),'ADM CI must not probe retired Render');
 assert.equal((workflow.match(/if: always\(\) && github\.ref == 'refs\/heads\/main'/g)??[]).length,40,
  'main-only evidence archives must not fail PR runs when their main-only producers are skipped');
 assert.ok(!workflow.includes('(?! CE01 graph stays)'));
});
test('STEM-05 publishes the reviewed Operations graph against the exact checkout and attempt',async()=>{
 const {observeOperationsDependencyEvidence}=await import('./criterion-impact.mjs');
 const checkout='a'.repeat(40);
 const env={GITHUB_ACTIONS:'true',GITHUB_SHA:checkout,GITHUB_REPOSITORY:'c2melendez/desafio-gramatical',
  GITHUB_JOB:'verificar',GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'2'};
 const index={current_dependency_hashes:{}};
 const execution={counts:{attempted:0,verified:0,partial:0,review:0}};
 const check=(readTree=readFileSync,read=readFileSync,producer=env)=>
  observeOperationsDependencyEvidence(index,execution,checkout,readTree,read,producer);
 const evidence=check();
 assert.equal(evidence.graph_status,'REVIEWED');
 assert.equal(evidence.checkout_status,'CI_CHECKOUT_MATCH');
 assert.deepEqual(evidence.producer,{repository:env.GITHUB_REPOSITORY,run_id:'123',attempt:'2',job:'verificar'});
 assert.equal(evidence.imports[evidence.root].length,2);
 assert.equal(evidence.missing_index_bindings.length,6);
 assert.equal(evidence.observed_execution_counts.verified,0);
 assert.deepEqual(check(readFileSync,readFileSync,{...env,GITHUB_SHA:'b'.repeat(40)}).producer,null);
 assert.equal(check(readFileSync,readFileSync,{...env,GITHUB_RUN_ATTEMPT:''}).checkout_status,'UNBOUND');
 const changed=path=>path===evidence.imports[evidence.root][0]?Buffer.from('modified oracle'):readFileSync(path);
 assert.equal(check(readFileSync,changed).graph_status,'CHECKOUT_MISMATCH');
 assert.equal(check(readFileSync,changed).checkout_status,'UNBOUND');
 assert.equal(check(changed,changed).graph_status,'REVIEW_REQUIRED');
 assert.equal(check(readFileSync,readFileSync,{}).checkout_status,'LOCAL_CHECKOUT_MATCH');
});

test('STEM-05 binds six operational hashes and rechecks only exact live models',async()=>{
 const {createHash}=await import('node:crypto');
 const {bindOperationsIndex,observeOperationsDependencyEvidence,observeOperationsBReceipts}=await import('./criterion-impact.mjs');
 const quiz={id:'quiz',mode:'quiz',operation:'sum',prompt:'Calcula 3+4. ¿Cuál es el resultado?',options:['7','8','6','9'],answerIndex:0};
 const wrong={...quiz,id:'wrong',answerIndex:1};
 const models=new Map([['quiz',quiz],['wrong',wrong],['stale',{...quiz,id:'stale'}]]);
 const entry=(model)=>({id:model.id,content_sha256:createHash('sha256').update(JSON.stringify(model)).digest('hex')});
 const entries=[entry(quiz),entry(wrong),entry(models.get('stale'))].map(e=>({...e,live_content_sha256:e.content_sha256}));
 entries[2].live_content_sha256='b'.repeat(64);
 const native={entries,current_dependency_hashes:{route:'c'.repeat(64)},counts:{reusable:3,new_pass:0}};
 const bound=bindOperationsIndex(native);
 const evidence=observeOperationsDependencyEvidence(bound,{counts:{}},'a'.repeat(40),readFileSync,readFileSync,{});
 assert.equal(Object.keys(bound.current_dependency_hashes).length,7);
 assert.deepEqual(native.current_dependency_hashes,{route:'c'.repeat(64)});
 assert.equal(bound.counts,native.counts);
 assert.deepEqual(evidence.missing_index_bindings,[]);
 assert.throws(()=>bindOperationsIndex({...native,current_dependency_hashes:{[evidence.root]:'d'.repeat(64)}}),/dependency conflict/);
 const report=observeOperationsBReceipts(bound,models,evidence,true);
 assert.deepEqual(report.counts,{VERIFIED:1,REVIEW:1,CONTENT_UNVERIFIED:1});
 assert.match(report.records[0].observation_sha256,/^[0-9a-f]{64}$/);
 assert.deepEqual(Object.keys(report.records[0]),['id','content_sha256','status','observation_sha256']);
 for(const change of [{checkout_status:'UNBOUND'},{graph_status:'REVIEW_REQUIRED'},{missing_index_bindings:[evidence.root]}]){
  assert.equal(observeOperationsBReceipts(bound,models,{...evidence,...change},true).status,'REVIEW_REQUIRED');
 }
 assert.deepEqual(observeOperationsBReceipts(bound,models,evidence,false).records,[]);
});

test('STEM-05 independently rechecks the remaining construction intermediates',async()=>{
 const {currentCheckpoint,loadOperationalFront}=await import('./incremental-index.mjs');
 const models=new Map();
 const front=currentCheckpoint().fronts.find(f=>f.block_id==='MAT-ARIT-01');
 const index=await loadOperationalFront(front,null,models);
 const pending=index.entries.map(row=>models.get(row.id))
  .filter(model=>evaluateVisibleB(model).status==='PARTIAL');
 assert.ok(pending.length>=54);
 for(const model of pending){
  assert.equal(evaluateVisibleB(model,{currentConstruction:true}).status,'VERIFIED',model.id);
  for(const position of [0,1]){
   const steps=model.steps.map((step,i)=>i===position?{...step,answerIndex:(step.answerIndex+1)%4}:step);
   assert.equal(evaluateVisibleB({...model,steps},{currentConstruction:true}).status,'REVIEW',model.id);
  }
 }
});

test('STEM-05 proves equations structurally and rejects invalid domains',async()=>{
 const {solveVisibleAffineEquation,equivalentVisibleAffine}=await import('./operations-b-executor.mjs');
 assert.equal(solveVisibleAffineEquation('Completa 8÷2 + 2×□ = 16. ¿Qué entero sustituye □?').value,'6');
 assert.equal(solveVisibleAffineEquation('Completa 4×(□−2) = 2×□ + 6. El mismo entero sustituye ambos cuadros. ¿Cuál es?').value,'7');
 assert.equal(solveVisibleAffineEquation('Completa 2×□ = 3. ¿Qué número sustituye □?').value,'3/2');
 for(const [stmt,pattern] of [
  ['Completa 2×□ = 3. ¿Qué entero sustituye □?',/integer domain/],
  ['Completa □+1 = □+1. El mismo entero sustituye ambos cuadros. ¿Cuál es?',/unique/],
  ['Completa □+1 = □+2. El mismo entero sustituye ambos cuadros. ¿Cuál es?',/unique/],
  ['Completa 9÷(4−□) = 3. ¿Qué entero sustituye □?',/denominator/],
  ['Completa √(□+1) = 4. ¿Qué entero sustituye □?',/variable under root/],
  ['Completa □×□ = 4. El mismo entero sustituye ambos cuadros. ¿Cuál es?',/nonlinear/],
  ['Completa □+□ = 4. ¿Qué entero sustituye □?',/ambiguous/]
 ])assert.throws(()=>solveVisibleAffineEquation(stmt),pattern);
 assert.equal(equivalentVisibleAffine('(□+3)×2','2×□+6'),true);
 assert.equal(equivalentVisibleAffine('(□+3)×2','2×□+5'),false);
 assert.throws(()=>equivalentVisibleAffine('□×(□−1)×(□−2)+□','□'),/nonlinear/);
});

test('STEM-05 verifies the residual live classifications and equations independently',async()=>{
 const {currentCheckpoint,loadOperationalFront}=await import('./incremental-index.mjs');
 const models=new Map();
 const front=currentCheckpoint().fronts.find(f=>f.block_id==='MAT-ARIT-01');
 const index=await loadOperationalFront(front,null,models);
 const preserved={clasificar:0,quiz:0,construir:0};
 const baseline={currentConstruction:true},current={...baseline,currentResidual:true};
 for(const entry of index.entries){
  const model=models.get(entry.id),old=evaluateVisibleB(model,baseline),result=evaluateVisibleB(model,current);
  if(old.status==='VERIFIED'){assert.deepEqual(result,old,model.id);continue;}
  assert.equal(result.status,'VERIFIED',model.id);
  preserved[model.mode]++;
  if(model.mode==='clasificar'){
   for(const pos of [0,1,2]){
    const assertions=model.assertions.map((a,i)=>i===pos?{...a,truth:!a.truth}:a);
    assert.equal(evaluateVisibleB({...model,assertions},current).status,'REVIEW',model.id);
   }
  }else if(model.mode==='quiz'){
   assert.equal(evaluateVisibleB({...model,answerIndex:(model.answerIndex+1)%4},current).status,'REVIEW',model.id);
  }else{
   for(const pos of [0,1]){
    const steps=model.steps.map((step,i)=>i===pos?{...step,answerIndex:(step.answerIndex+1)%4}:step);
    assert.equal(evaluateVisibleB({...model,steps},current).status,'REVIEW',model.id);
   }
  }
 }
 assert.deepEqual(preserved,{clasificar:73,quiz:35,construir:35});
});

test('STEM-05 Operations cannot narrow without the actual B executor and oracle inputs',async()=>{
 const {observedCriterionRuntime}=await import('./criterion-impact.mjs');
 const {x,context,receipts,current,digest}=reviewedCriterionFixture();
 const paths=['qa/certification/rdg/operations-b-executor.mjs','qa/certification/rdg/visible-operation-oracle.mjs','src/lib/math-operations-r41-visible-oracle.ts','scripts/ts-resolve.mjs','.github/workflows/ci.yml','package.json'];
 const real={scope:'MAT-ARIT-01',repository:'c2melendez/desafio-gramatical'};
 const run=(included,owner='B',runtime)=>{
  const bytes={...current,...Object.fromEntries(included.map(p=>[p,readFileSync(p)]))};
  const added=Object.fromEntries(included.map(p=>[p,digest(bytes[p])]));
  const dependencies={...context.dependencies,...added};
  const policy={...context.criterion_dependencies,[owner]:[...context.criterion_dependencies[owner],...included]};
  const ctx={...context,...real,dependencies,criterion_dependencies:policy};
  const rs=receipts.map(r=>({...r,...real,dependencies:{...r.dependencies,...(r.criterion===owner?added:{})},...(r.criterion==='B'&&runtime!==undefined?{runtime_sha256:runtime}:{})}));
  const index=indexEvidence({...x,dependencies:{...x.dependencies,...added},currentDependencies:dependencies});
  const dossiers=assembleDossiers(index,rs,ctx);
  const batch=playBatches(index,prioritizePending(index,[]),dossiers,new Map(),{receipts:rs,context:ctx,readDependency:p=>bytes[p]}).batches.find(b=>b.items.some(i=>i.id==='y'));
  return batch.criteria;
 };
 assert.deepEqual(run([]),[...'ABCDEFGH']);
 assert.deepEqual(run(paths.slice(0,2)),[...'ABCDEFGH']);
 for(const omitted of paths.slice(3))assert.deepEqual(run(paths.filter(p=>p!==omitted)),[...'ABCDEFGH']);
 assert.deepEqual(run(paths,'A'),[...'ABCDEFGH']);
 assert.deepEqual(run(paths),['B','H']);
 assert.deepEqual(run(paths,'B','0'.repeat(64)),['B','H']);
 // A matching self-declared hash is not an authenticated execution receipt.
 assert.deepEqual(run(paths,'B',observedCriterionRuntime()),['B','H']);
});

test('STEM-05 CE01 witness cohort retains full review without independently established dependency provenance',async()=>{
 const {planCriterionImpact}=await import('./criterion-impact.mjs');
 const {x,context,receipts,readDependency}=reviewedCriterionFixture();
 const index=indexEvidence(x);
 const real={scope:'NATURALES-01',repository:'c2melendez/desafio-gramatical'};
 const ctx={...context,...real};
 for(const level of ['principiante','intermedio','avanzado']){
  for(let n=0;n<3;n++){
   const id='science-m1-biologia-celula-clasificar-'+level+'-'+n;
   const scoped={...index,entries:index.entries.map(e=>e.id==='y'?{...e,id}:e)};
   const rs=receipts.map(r=>({...r,...real,id:r.id==='y'?id:r.id}));
   const dossiers=assembleDossiers(scoped,rs,ctx);
   const impact=planCriterionImpact(scoped,rs,ctx,readDependency,dossiers.records);
   const row=impact.records.find(r=>r.id===id);
   assert.deepEqual(row.revalidation_candidates,[...'ABCDEFGH']);
   assert.equal(row.dependency_only,false);
   assert.equal(row.held_cell_witness,true);
   const evidence=impact.criterion_evidence_index.find(r=>r.id===id);
   assert.equal(evidence.held_cell_witness,true);
   assert.equal(evidence.criteria.A.status,'DEPENDENCY_POLICY_INCOMPLETE');
   assert.equal(evidence.criteria.A.evidence_sha256,null);
  }
 }
 // Do not transfer the CE01-specific restriction to unrelated IDs.
 const otherId='science-m1-biologia-celula-clasificar-principiante-3';
 const scoped={...index,entries:index.entries.map(e=>e.id==='y'?{...e,id:otherId}:e)};
 const rs=receipts.map(r=>({...r,...real,id:r.id==='y'?otherId:r.id}));
 const dossiers=assembleDossiers(scoped,rs,ctx);
 const impact=planCriterionImpact(scoped,rs,ctx,readDependency,dossiers.records);
 const row=impact.records.find(r=>r.id===otherId);
 assert.deepEqual(row.revalidation_candidates,['H']);
 assert.equal(row.held_cell_witness,false);
 assert.equal(impact.criterion_evidence_index.find(r=>r.id===otherId).held_cell_witness,false);
});


test('STEM-05 CE01 graph stays unbound until every transitive runtime import has a historical pin',async()=>{
 const {execFileSync}=await import('node:child_process');
 const {bindCellCE01Graph}=await import('./cell-ce01-dependency-evidence.mjs');
 const report=JSON.parse(execFileSync(process.execPath,[
  '--import','./scripts/ts-resolve.mjs','qa/certification/rdg/cell-ce01-dependency-evidence.mjs'
 ],{encoding:'utf8'}));
 assert.equal(report.checkout,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
 assert.equal(report.authority,'OBSERVATION_ONLY_NO_PASS_NO_REUSE');
 assert.equal(report.checkout_status,'UNBOUND');
 assert.equal(report.historical_bindings_complete,false);
 assert.ok(report.missing_historical_bindings.length>0);
 assert.equal(report.records.length,0);
 assert.ok(Object.values(report.files).every(file=>file.sha256===file.checkout_sha256));
 assert.ok(report.imports['src/lib/science-cell-ce01-provider.ts'].includes('src/lib/science-cell-r229-provider.ts'));
 assert.ok(report.imports['src/lib/science-cell-r147-candidate.ts'].includes('src/lib/science-m3.ts'));
 assert.ok(report.missing_historical_bindings.includes('src/lib/science-m3.ts'));
 assert.ok(!report.missing_historical_bindings.includes('src/lib/science-cell-r147-oracle.ts'));
 assert.equal(report.revalidation,'FULL_PENDING_REVIEWED_TRANSITIVE_RECEIPT');
 // The prior receipt binds the old manifest. Never project it onto a changed runner.
 assert.equal(report.current_revalidation,null);
 const cellGraphModule=await import('./cell-ce01-dependency-evidence.mjs');
 const fresh=report.fresh_recheck;
 // Missing historical pins prevent a fresh aggregate recheck; no graph or
 // per-claim records may be promoted from an incomplete transitive runtime.
 assert.equal(fresh,null);
 const compare=(g,f)=>cellGraphModule.currentCellGraph(g,f,report.runtime_sha256);
 const reviewedRuntime='a889f4edc948a5e3341a728d87d1e5d43bceb6d71704f0d809dd7e48c925e78d';
 // Keep 17949974604 tied to its exact manifest. The new lint tool cannot inherit it.
 const originalFiles=structuredClone(report.files);
 const baselineHash='745698910a5f8334be367a584363300d064bc574009901a80a3f450f6c2ff556';
 assert.equal(report.files['package.json'].sha256,'7da2a55d51366b66418b4fbc57dbde46a0011bce62176e1f0f3c74c53d9fe22a');
 const priorManifest=readFileSync('package.json','utf8').replace('11.0.25','11.0.10');
 originalFiles['package.json']={sha256:baselineHash,checkout_sha256:baselineHash,
  blob:execFileSync('git',['hash-object','--stdin'],{input:priorManifest,encoding:'utf8'}).trim()};
 assert.equal(cellGraphModule.currentCellGraph(report.imports,report.files,reviewedRuntime),null);
 const exact=cellGraphModule.currentCellGraph(report.imports,originalFiles,reviewedRuntime);
 assert.equal(exact?.artifact,17949974604);
 assert.equal(exact.publication_authorized,false);
 assert.equal(exact.reuse_authorized,false);
 assert.equal(exact.new_pass,0);
 for(const path of ['.github/workflows/ci.yml','src/lib/science-cell-r147-oracle.ts','src/lib/science-m3.ts']){
  const drift=structuredClone(originalFiles);
  drift[path].sha256='0'.repeat(64);
  assert.equal(cellGraphModule.currentCellGraph(report.imports,drift,reviewedRuntime),null);
 }
 if(report.producer&&report.node_identity&&compare(report.imports,report.files)&&report.runtime_sha256===reviewedRuntime){
  const scoped=report.node_identity.retained_assertions;
  assert.deepEqual(scoped.reference,exact);
  assert.equal(scoped.scope,'RETAINED_ASSERTIONS_ONLY');
  assert.equal(scoped.records.length,9);
  assert.ok(scoped.records.every(row=>row.independently_rechecked_claims===2));
 }else assert.equal(report.node_identity?.retained_assertions,undefined);
 const observation=compare(report.imports,report.files);
 if(observation){
  assert.equal(observation.authority,'NODE_IDENTITY_OBSERVATION_ONLY');
  assert.equal(observation.new_pass,0);
  assert.equal(observation.reuse_authorized,false);
  assert.equal(observation.publication_authorized,false);
  assert.equal(observation.records,undefined);
 }
 assert.ok(compare({...report.imports,extra:[]},report.files)==null);
 for(const path of report.missing_historical_bindings){
  const altered=structuredClone(report.files);
  altered[path].checkout_sha256='0'.repeat(64);
  assert.ok(compare(report.imports,altered)==null);
  delete altered[path];
  assert.ok(compare(report.imports,altered)==null);
 }
 assert.ok(cellGraphModule.currentCellGraph(report.imports,report.files,'0'.repeat(64))==null);
 const {observeCurrentCE01Revalidation}=await import('./cell-ce01-dependency-evidence.mjs');
 const receipt=JSON.parse(readFileSync('qa/certification/rdg/evidence/NATURALES-01-CE01-current-revalidation.json','utf8'));
 const manifest=execFileSync('git',['show',receipt.checkout+':package.json']);
 // Retain the exact CE01 baseline. Only the Vite patch, jsdom parser and lint-only minimatch pins differ.
 const expectedManifest=manifest.toString()
  .replace('"@typescript-eslint/typescript-estree>minimatch": "11.0.10"','"@typescript-eslint/typescript-estree>minimatch": "11.0.25"')
  .replace('"vite": "8.1.6"','"vite": "8.1.7"')
  .replace('"overrides": {','"overrides": {\n    "parse5": "8.1.1",');
 assert.equal(expectedManifest,readFileSync('package.json','utf8'));
 const workflow='.github/workflows/ci.yml';
 const historicalCI=execFileSync('git',['show',receipt.checkout+':'+workflow]);
 const {beforeGenetics}=await import('./route-scope-compatibility.mjs');
 const read=path=>path==='package.json'?manifest:path===workflow?historicalCI:beforeGenetics(path,readFileSync(path));
 const {scienceCE01FullCandidatePool}=await import('../../../src/lib/science-cell-ce01-provider.ts');
 const {SCIENCE_LEVELS}=await import('../../../src/lib/science-m1.ts');
 const live=new Map(SCIENCE_LEVELS.flatMap(level=>scienceCE01FullCandidatePool('Biología','Célula',level,'clasificar')).map(q=>[q.id,q]));
 const lineage=JSON.parse(readFileSync('qa/certification/rdg/evidence/NATURALES-01-CE01-pass.json')).lineage;
 const historical=new Map(lineage.map(row=>[row.id,row]));
 const input={files:bindCellCE01Graph(report.imports,read,read),historicalBlob:report.historical_receipt_blob,
  missing:report.missing_historical_bindings,read,live,historical};
 const {observeCE01NodeIdentity}=await import('./cell-ce01-dependency-evidence.mjs');
 const {reviewedNodeManifestPair}=await import('./criterion-impact.mjs');
 const bytes=readFileSync('qa/certification/rdg/evidence/NATURALES-01-CE01-current-revalidation.json');
 const current={...input,files:report.files,read:readFileSync};
 const proof=JSON.parse(bytes),sha256=value=>createHash('sha256').update(value).digest('hex');
 const reviewInputs=['src/test/rdg-cell-ce01-classification.test.ts','src/test/rdg-cell-r2-c09-bidirectional.test.ts',
  'src/test/rdg-uni-bridge-successors.test.tsx','src/components/games/ScienceExerciseCard.tsx',
  'src/components/games/LearningFeedback.tsx','src/routes/naturales.tsx','scripts/inventory-items.mjs'];
 const {reviewedM4Pair}=await import('./criterion-impact.mjs');
 assert.equal(report.historical_receipt_blob,proof.historical_receipt_blob);
 assert.deepEqual(report.missing_historical_bindings,proof.missing_historical_bindings);
 assert.deepEqual([...Object.keys(current.files),...reviewInputs].sort(),Object.keys(proof.dependencies).sort());
 assert.ok(reviewedNodeManifestPair(proof.dependencies['package.json'],current.files['package.json'].sha256));
 for(const path of Object.keys(proof.dependencies)){
  const actual=sha256(beforeGenetics(path,readFileSync(path)));
  const expected=path==='package.json'?current.files[path].sha256:proof.dependencies[path];
  if(path==='.github/workflows/ci.yml')assert.ok(reviewedM4Pair(expected,actual));
  else assert.equal(actual,expected,path);
  if(!reviewInputs.includes(path))assert.equal(current.files[path]?.checkout_sha256,actual,path);
 }
 for(const row of proof.records){
  assert.ok(live.has(row.id));
  assert.equal(sha256(JSON.stringify(live.get(row.id))),row.content_sha256,row.id);
  assert.equal(historical.get(row.id)?.successor,row.content_sha256,row.id);
 }
 for(const target of ['src/routes/naturales.tsx','scripts/inventory-items.mjs','src/lib/science-ge-provider.ts']){
  assert.equal(observeCE01NodeIdentity(bytes,{...current,read:p=>p===target?Buffer.from('changed'):readFileSync(p)}),null);
 }
 const nodeOnly=observeCE01NodeIdentity(bytes,current);
 assert.equal(nodeOnly.matching_models,9);
 assert.equal(nodeOnly.new_pass,0);
 assert.equal(nodeOnly.reuse_authorized,false);
 assert.equal(nodeOnly.publication_authorized,false);
 // A PR/local observation cannot populate the producer-bound projection.
 if(report.node_identity){
  assert.equal(report.node_identity.authority,'NODE_IDENTITY_OBSERVATION_ONLY');
  assert.equal(report.node_identity.new_pass,0);
  assert.equal(report.node_identity.reuse_authorized,false);
  assert.equal(report.node_identity.publication_authorized,false);
  assert.equal(report.node_identity.records,undefined);
 }
 assert.equal(reviewedNodeManifestPair(nodeOnly.current_manifest,nodeOnly.baseline_manifest),false);
 assert.equal(reviewedNodeManifestPair(nodeOnly.baseline_manifest,'0'.repeat(64)),false);
 assert.equal(observeCE01NodeIdentity(Buffer.concat([bytes,Buffer.from(' ')]),current),null);
 assert.equal(observeCE01NodeIdentity(bytes,{...current,live:new Map()}),null);
 assert.equal(observeCE01NodeIdentity(bytes,{...current,missing:[]}),null);
 const drift=structuredClone(report.files);
 drift['package.json'].checkout_sha256='0'.repeat(64);
 assert.equal(observeCE01NodeIdentity(bytes,{...current,files:drift}),null);
 const edited=p=>p==='src/lib/science-m3.ts'?Buffer.from('changed'):readFileSync(p);
 assert.equal(observeCE01NodeIdentity(bytes,{...current,read:edited}),null);
 // Restoring the manifest alone cannot authenticate the M4 successor.
 const mixed=p=>p===workflow?readFileSync(p):read(p);
 assert.equal(observeCurrentCE01Revalidation(receipt,{...input,read:mixed,files:bindCellCE01Graph(report.imports,mixed,mixed)}),null);
 const prior=observeCurrentCE01Revalidation(receipt,input);
 assert.equal(prior.records.length,9);
 assert.equal(prior.positions,450);
 for(const alter of [
  p=>{p.ci.job=1;},p=>{p.ci.queue_sha256='0'.repeat(64);},p=>{p.pages.run=1;},
  p=>{p.checkout=p.pages.checkout='0'.repeat(40);},p=>{p.repository='foreign';},
  p=>{p.records[0].scores[0]=p.records[0].scores[0]===4?3:4;},
 ]){
  const foreign=structuredClone(receipt);
  alter(foreign);
  assert.equal(observeCurrentCE01Revalidation(foreign,input),null);
  const replaced=path=>path.endsWith('CE01-current-revalidation.json')?Buffer.from(JSON.stringify(foreign)):read(path);
  assert.equal(observeCurrentCE01Revalidation(foreign,{...input,read:replaced}),null);
 }
 const absent=path=>{
  if(path.endsWith('CE01-current-revalidation.json'))throw Object.assign(Error('missing'),{code:'ENOENT'});
  return read(path);
 };
 assert.equal(observeCurrentCE01Revalidation(receipt,{...input,read:absent}),null);
 assert.equal(prior.new_pass,0);
 assert.ok(prior.records.every(row=>row.oracle_status==='VERIFIED'&&row.ui_paths===8));
 assert.equal(observeCurrentCE01Revalidation(receipt,{...input,files:report.files,read:readFileSync}),null);
 const mutated=structuredClone(receipt);
 mutated.dependencies['src/lib/science-m3.ts']='0'.repeat(64);
 assert.equal(observeCurrentCE01Revalidation(mutated,input),null);
 const graph={'src/lib/science-m3.ts':[]},p='src/lib/science-m3.ts';
 const changed=bindCellCE01Graph(graph,()=>Buffer.from('committed'),path=>Buffer.from(path===p?'different':'committed'));
 assert.notEqual(changed[p].sha256,changed[p].checkout_sha256);
 assert.equal(changed['package.json'].sha256,changed['package.json'].checkout_sha256);
});

test('Vocabulario R2 keeps its published dependencies after the independent Cell R4 dispatch', async () => {
 const contractPath='qa/certification/rdg/contracts/ESPANOL-01-Vocabulario-en-contexto-R2.json';
 const routePath='src/routes/index.tsx';
 const contract=JSON.parse(readFileSync(contractPath));
 const front={
  block_id:contract.block_id,
  scope:contract.subtopic_scope,
  rdg_status:contract.status,
  contract_path:contractPath,
  selection_paths:['qa/certification/rdg/selections/ESPANOL-01-Vocabulario-en-contexto-R2-base-quiz.json'],
  ledger_paths:[],
 };
 const inventory=async()=>new Map();
 // The dispatch is the test input; other dependency drift is evaluated by loadFront.
 const actual=execFileSync('git',['show','7f4b7e4932e95d7505c4b4c1f5fa949fbb219dd0:'+routePath],{encoding:'utf8'});
 const readWithRoute=route=>path=>path===routePath?Buffer.from(route):readFileSync(path);
 const current=await loadFront(front,readWithRoute(actual),inventory);
 assert.equal(current.current_dependency_hashes[routePath],contract.dependency_hashes[routePath]);
 assert.ok(!current.stale_dependencies.includes(routePath));
 assert.equal(current.counts.new_pass,0);

 const mutated=actual.replace('return <selectedCandidate.Preview','return <selectedCandidate.ChangedPreview');
 assert.notEqual(mutated,actual);
 const changed=await loadFront(front,readWithRoute(mutated),inventory);
 assert.ok(changed.stale_dependencies.includes(routePath));
 assert.notEqual(changed.current_dependency_hashes[routePath],contract.dependency_hashes[routePath]);
 assert.equal(changed.counts.new_pass,0);
});

test('ESPANOL-01 keeps Idea principal independent of the seven Vocabulario Quiz',async()=>{
 // Preserve the P1 × P2 negative control at the last checkpoint before IP-03 selection.
 const {coverageRows}=await import('../../../src/lib/coverage.ts');
 const {inventoryItems}=await import('../../../scripts/inventory-items.mjs');
 const contract_path='qa/certification/rdg/contracts/ESPANOL-01-Vocabulario-en-contexto-R2.json';
 const contract=JSON.parse(readFileSync(contract_path));
 const idea=JSON.parse(readFileSync('qa/certification/rdg/continuity-v237.json')).fronts.find(f=>f.scope.subtopic==='Idea principal');
 const vocab={block_id:contract.block_id,scope:contract.subtopic_scope,phase:'P2',rdg_status:contract.status,contract_path,
  selection_paths:['qa/certification/rdg/selections/ESPANOL-01-Vocabulario-en-contexto-R2-base-quiz.json'],ledger_paths:[]};
 const historicalVC=async(scope)=> (await import('./incremental-index.mjs')).liveInventory(scope,null,null,false,'VC-R242');
 const live=await loadFront(vocab,undefined,historicalVC);
 assert.deepEqual(live.stale_dependencies,[]);
 assert.equal(live.counts.revalidation,0);assert.equal(live.counts.review,7);
 const previewPath='src/components/review/ReviewEntry.tsx';
 const preview=readFileSync(previewPath,'utf8');
 const changedPreview=preview.replace('rdg:', 'different-progress-namespace:');
 assert.notEqual(changedPreview,preview);
 const {scopedReviewDependency}=await import('./route-scope-compatibility.mjs');
 const changedBytes=Buffer.from(changedPreview);
 assert.equal(scopedReviewDependency(contract.block_id,previewPath,contract.dependency_hashes[previewPath],()=>changedBytes),changedBytes);
 assert.equal(live.counts.new_pass,0);
 const currentDispatch=productionDispatch([idea,vocab],[{block_id:vocab.block_id,...live,work_queue:prioritizePending(live,[])}]);
 assert.deepEqual(currentDispatch.first_wave.map(x=>x.scope),[idea.scope,vocab.scope]);
 assert.equal(currentDispatch.lanes[1].review_candidates,7);
 // Preserve exact historical bytes; reject any material mutation to the
 // current data (not just arbitrary changes in the shared dispatcher).
 const data=readFileSync(contract.data_path,'utf8');
 const previous=execFileSync('git',['show','080c152e9a43fcb958675854cf0944e670b8839a:'+contract.data_path]);
 assert.deepEqual(scopedReviewDependency(contract.block_id,contract.data_path,contract.dependency_hashes[contract.data_path]),previous);
 for(const mutation of [data.replace('El aviso del concierto','Otro aviso'),data.replace('Después del apagón','Durante el apagón'),data+'\n// unexpected material drift']){
  assert.notEqual(mutation,data);const altered=Buffer.from(mutation);
  assert.deepEqual(scopedReviewDependency(contract.block_id,contract.data_path,contract.dependency_hashes[contract.data_path],()=>altered),altered);
 }
 const originalBytes=Buffer.from(data);
 assert.deepEqual(scopedReviewDependency('NATURALES-01',contract.data_path,contract.dependency_hashes[contract.data_path],()=>originalBytes),originalBytes);
 // Compare with the existing historical seven-item control; no new bank or selection.
 const {liveInventory}=await import('./incremental-index.mjs');
 const original=execFileSync('git',['show','012450e94a4c5893da130d65866907fec3151854:'+contract.data_path]);
 const locations=new Map();
 const index=await loadFront(vocab,path=>path===contract.data_path?original:readFileSync(path),
  scope=>liveInventory(scope,locations,null,false,'VC-R242'));
 assert.deepEqual(index.stale_dependencies,[]);
 const i={block_id:vocab.block_id,...index,work_queue:prioritizePending(index,[])};
 const fronts=[idea,vocab],rows=coverageRows(),inventory=inventoryItems().groups;
 const cells=new Map([[JSON.stringify([vocab.scope.area,vocab.scope.topic,vocab.scope.subtopic]),locations]]);
 const d=productionDispatch(fronts,[i]);
 assert.deepEqual(d.first_wave.map(x=>x.scope),[idea.scope,vocab.scope]);
 assert.equal(d.lanes[1].review_candidates,7);
 const macro=macroProjection(rows,fronts,[i],cells,inventory);
 assert.equal(macro.subtopics.find(s=>s.subtopic===vocab.scope.subtopic).cells.reduce((n,c)=>n+c.selected,0),7);
 const crossed={...i,scope:idea.scope};
 assert.throws(()=>productionDispatch(fronts,[crossed]),/outside P2/);
 assert.throws(()=>macroProjection(rows,fronts,[crossed],cells,inventory),/invalid macro index/);
 assert.throws(()=>productionDispatch([...fronts,vocab],[i]),/duplicate dispatch front/);
 assert.throws(()=>macroProjection(rows,[...fronts,vocab],[i],cells,inventory),/duplicate macro front/);
 const parallel=await runFronts(fronts,async f=>f.scope);
 assert.deepEqual(parallel.results,[idea.scope,vocab.scope]);
 await assert.rejects(runFronts([idea,idea],async()=>{}),/duplicate front/);
});

test('admission cannot suppress another route in the same block or accept a crossed block',()=>{
 const i=dispatchIndex();
 i.adjudication=assembleDossiers(i,[...'ABCDEFGH'].map(k=>receipt(k)),adjContext);
 const sibling={...preflight,block_id:dispatchFront.block_id};
 const d=productionDispatch([dispatchFront,sibling],[i]);
 assert.deepEqual(d.first_wave.map(x=>[x.action,x.scope]),[
  ['ADMITIR_NATIVO',scope],['PREPARAR_O_VERIFICAR_RUTA',sibling.scope]
 ]);
 assert.throws(()=>productionDispatch([dispatchFront],[{...i,block_id:'other'}]),/block mismatch/);
 assert.throws(()=>productionDispatch([dispatchFront],[i,i]),/duplicate dispatch index/);
 assert.throws(()=>productionDispatch([dispatchFront,{...sibling,phase:'P2',rdg_status:'RDG_READY'}],
  [i,{...i,scope:sibling.scope}]),/duplicate dispatch ID/);
});


test('CE01 runtime evidence fails closed when any transitive import lacks a historical pin',async()=>{
 const {cellCE01HistoricalBindingCoverage}=await import('./cell-ce01-dependency-evidence.mjs');
 const graph={root:['dependency'],dependency:[]};
 const files={root:{blob:'a'},dependency:{blob:'b'}};
 assert.deepEqual(cellCE01HistoricalBindingCoverage(graph,{root:'a'},files),
  {complete:false,missing:['dependency']});
 assert.deepEqual(cellCE01HistoricalBindingCoverage(graph,{root:'a',dependency:'b'},files),
  {complete:true,missing:[]});
 assert.deepEqual(cellCE01HistoricalBindingCoverage(graph,{root:'a',dependency:'wrong'},files),
  {complete:false,missing:['dependency']});
});

test('R236 reproduce los siete Quiz, las dos alineaciones y la cascada sin activar derivados',async()=>{
 const {project,receipt,contrast,checkGap,impact}=await import('./vocabulary-r236.mjs');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v236.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const snapshot=JSON.parse(readFileSync(front.r236_path));
 assert.deepEqual(receipt(),snapshot);
 const [group]=loadRepairGroups(front);
 assert.deepEqual(group.records.map(r=>r.candidate_sha256).sort(),snapshot.records.filter(r=>r.contrast).map(r=>r.candidate_sha256).sort());
 assert.equal(new Set(snapshot.impact.map(x=>x.id)).size,42);
 const {readingSeedPool}=await import("../../../src/lib/reading.ts");
 const {createHash}=await import("node:crypto");
 const live=new Map(["principiante","intermedio","avanzado"].flatMap(level=>["quiz","clasificar","construir"].flatMap(mode=>readingSeedPool(level,front.scope.subtopic,mode))).map(item=>[item.id,createHash("sha256").update(JSON.stringify(item)).digest("hex")]));
 assert.equal(live.size,450);
 assert.deepEqual(impact([]),[]);
 for(const r of [...snapshot.records,...snapshot.impact]){
  assert.ok(live.has(r.id),r.id);
  assert.equal(live.get(r.id),r.before??r.predecessor_sha256,r.id);
 }
 const {prepareAvanzado6SiblingAlignments}=await import('./vocabulary-quiz-ce.ts');
 for(const legacy of prepareAvanzado6SiblingAlignments())assert.equal(live.has(legacy.id),false);
 assert.throws(()=>impact(project().filter(r=>r.id==='reading-avanzado-7-3--quiz')),/Arrastre/);
 const {prepareVocabularyQuizRepairs}=await import('./vocabulary-quiz-ce.ts');
 assert.throws(()=>checkGap(prepareVocabularyQuizRepairs()[4].candidate),/Brecha/);
 for(const {candidate:c} of project().filter(x=>x.contrast)){
  assert.throws(()=>contrast({...c,answer:(c.answer+1)%4}),/Respuesta/);
  assert.throws(()=>contrast({...c,passage:''}),/Evidencia/);
  assert.throws(()=>contrast({...c,explanation:''}),/Feedback/);
  assert.throws(()=>contrast({...c,options:Array(4).fill(c.options[c.answer])}),/Respuesta/);
 }
 for(const change of [{active:true},{new_pass:1},{records:snapshot.records.slice(1)}]){
  assert.throws(()=>loadRepairGroups(front,p=>p===front.r236_path?JSON.stringify({...snapshot,...change}):readFileSync(p)),/receipt drift/);
 }
});

test('R237 elimina la señal de longitud sin transferir decisiones a M2/M3',async()=>{
 const {projectCompositions,verify}=await import('./vocabulary-r237.mjs');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v237.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const baseline=JSON.parse(readFileSync(front.r236_path));
 const receipt=JSON.parse(readFileSync(front.r237_path));
 const rows=projectCompositions(baseline);
 assert.deepEqual(rows.map(({candidate,...metadata})=>metadata),receipt.records);
 assert.equal(rows.filter(x=>x.baseline.longest).length,26);
 const originals=new Map();
 const {liveInventory}=await import('./incremental-index.mjs');
 await liveInventory(front.scope,null,originals,false,'VC-R242');
 const {project}=await import('./vocabulary-r236.mjs');
 for(const x of project())originals.set(x.id,x.candidate);
 for(const {candidate:c,sourceIds} of rows){
  const clauses=c.options[c.answer].split('; ');
  sourceIds.forEach((key,i)=>{
   const source=originals.get(key);
   assert.equal(clauses[i].replace(/^[^:]+: /u,''),source.options[source.answer],c.id);
  });
 }

 assert.equal(rows.filter(x=>x.observed.spread!==0).length,0);
 assert.equal(new Set(rows.map(x=>[...x.sourceIds].sort().join('|'))).size,36);
 const [group]=loadRepairGroups(front);
 assert.deepEqual(group.records.map(x=>x.candidate_sha256).sort(),baseline.records.filter(x=>x.contrast).map(x=>x.candidate_sha256).sort());
 for(const {candidate:c} of rows){
  for(const patch of [
   {answer:(c.answer+1)%4},{passage:''},{explanation:''},
   {options:c.options.map((s,i)=>i===c.answer?s+' extra':s)},
   {options:[c.options[1],...c.options.slice(1)]},
   {sourceIds:[...c.sourceIds].reverse()}
  ])assert.throws(()=>verify({...c,...patch}),/Contraste R237/);
 }
 for(const patch of [{active:true},{new_pass:1},{records:receipt.records.slice(1)}]){
  assert.throws(()=>loadRepairGroups(front,p=>p===front.r237_path?JSON.stringify({...receipt,...patch}):readFileSync(p)),/R237 receipt drift/);
 }
});

test('R238: selección IP-03 por hash y separación de Vocabulario en ESPANOL-01',async()=>{
 const {readingPoolR243:readingPool}=await import('../../../src/lib/reading.ts');
 const {selectFrozen}=await import('../select-frozen.mjs');
 const {createHash}=await import('node:crypto');
 const hash=item=>createHash('sha256').update(JSON.stringify(item)).digest('hex');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v238.json'));
 const {MAIN_IDEA_CHOICE_CASES}=await import('../../../src/lib/main-idea-choice-cases.ts');
 // Reconstruye el pool del corte v238 para las bases de Idea principal: la
 // activación R243 cambió el pool vivo, no la identidad histórica del test.
 const historical=new Map(MAIN_IDEA_CHOICE_CASES.map(q=>[q.id,q]));
 const fronts=checkpoint.fronts.filter(f=>f.block_id==='ESPANOL-01'&&f.phase==='P2');
 const indexes=[];
 for(const f of fronts){
  const manifest=JSON.parse(readFileSync(f.selection_paths[0]));
  const rows=['principiante','intermedio','avanzado'].flatMap(level=>
   readingPool(level,f.scope.subtopic,'quiz').map(item=>({item:historical.get(item.id)??item,row:{...f.scope,level,mode:'quiz'}})));
  const inventory=new Map(rows.map(({item})=>[item.id,hash(item)]));
  const index=await loadFront(f,undefined,()=>inventory);
  assert.deepEqual(index.stale_dependencies,[]);
  assert.equal(index.counts.review,f.selected);
  assert.equal(index.counts.new_pass,0);
  indexes.push({block_id:f.block_id,...index,work_queue:prioritizePending(index,[])});
  if(f.scope.subtopic!=='Idea principal')continue;
  const selected=selectFrozen(rows,manifest,hash);
  assert.equal(selected.length,36);
  assert.ok(manifest.items.every(x=>x.objective_ids.join()==='IP-03'));
  assert.deepEqual(selected.map(x=>x.item.id),rows.filter(x=>x.item.id.startsWith('reading-main-quiz-v1-')).map(x=>x.item.id));
  const altered=structuredClone(manifest);
  altered.items[0].content_sha256='0'.repeat(64);
  assert.throws(()=>selectFrozen(rows,altered,hash),/Hash obsoleto/);
  assert.throws(()=>selectFrozen(rows,{...manifest,items:[...manifest.items,manifest.items[0]]},hash),/duplicado/);
 }
 const d=productionDispatch(fronts,indexes);
 assert.deepEqual(d.lanes.map(l=>l.review_candidates),[36,7]);
 assert.throws(()=>productionDispatch(fronts,indexes.slice(1)),/missing|index|P2/);
});

test('IP-03: contraste privado de las 105 composiciones sin sustituir sus fuentes',async()=>{
 const {readingSeedPool:readingPool}=await import('../../../src/lib/reading.ts');
 const {m2ReadingPool}=await import('../../../src/lib/m2-reading.ts');
 const {m3ReadingPool}=await import('../../../src/lib/m3-reading.ts');
 const {createHash}=await import('node:crypto');
 const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const receipt=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-composiciones.json'));
 assert.equal(receipt.active,false);
 assert.equal(receipt.new_pass,0);
 const designs=new Map(receipt.designs.map(p=>[p.id,p]));
 assert.equal(designs.size,45);
 assert.equal(receipt.designs.length,45);
 const selected=JSON.parse(readFileSync('qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-quiz.json'));
 for(const item of selected.items)assert.equal(designs.get(item.id).content_sha256,item.content_sha256);
 const records=[],used=new Set();
 const shortest={m2:[],m3:[]};
 const words=s=>s.trim().split(/\s+/u).length;
 const uniqueMin=q=>q.options.every((v,i)=>i===q.answer||words(v)>words(q.options[q.answer]));
 assert.equal(uniqueMin({answer:0,options:['abc','a b','c d','e f']}),true);
 assert.equal(uniqueMin({answer:0,options:['abc','def','c d','e f']}),false);
 const uniqueMax=q=>q.options.every((v,i)=>i===q.answer||v.length<q.options[q.answer].length);
 for(const level of ['principiante','intermedio','avanzado']){
  const live=readingPool(level,receipt.scope,'quiz'),before=hash(live);
  const sources=new Map(live.filter(q=>!q.sourceIds).map(q=>[q.id,q]));
  // Only the two alternatives consumed by the native composers are reviewed.
  const inputs=Array.from(sources.values(),q=>{
   const p=designs.get(q.id);
   assert.equal(hash(q),p.content_sha256);
   const options=q.options.with((q.answer+1)%4,p.contrast);
   return {...q,options,explanation:p.reason};
  });
  const m2=m2ReadingPool(level,receipt.scope,'quiz',inputs);
  const m3=m3ReadingPool(level,receipt.scope,'quiz',[...inputs,...m2]);
  for(const q of [...m2,...m3]){
   const old=live.find(x=>x.id===q.id);
   const n=q.sourceIds.length;
   assert.equal(n,q.id.startsWith('m2-')?2:3);
   assert.equal(new Set(q.sourceIds).size,n);
   const verify=item=>{
    assert.deepEqual({...item,options:old.options,explanation:old.explanation},old);
    assert.equal(item.options[item.answer],old.options[old.answer]);
    assert.equal(new Set(item.options.map(s=>s.length)).size,1);
    assert.equal(new Set(item.options).size,4);
    const parts=item.options.map(s=>s.split('; '));
    for(const row of parts)assert.equal(row.length,n);
    for(const [j,id] of item.sourceIds.entries()){
     const source=sources.get(id),design=designs.get(id);
     assert.ok(item.passage.includes(source.passage));
     assert.ok(item.explanation.includes(design.reason));
     const prefix=(n===3?'Fuente ':j?'lectura ':'Lectura ')+'ABC'[j]+': ';
     for(const text of [source.options[source.answer],design.contrast])
      assert.equal(parts.filter(row=>row[j]===prefix+text).length,2);
     // M3 remains open: every projection onto two columns is injective.
     const omitted=new Set(parts.map(row=>JSON.stringify(row.filter((_,k)=>k!==j))));
     assert.equal(omitted.size,n===3?4:2);
    }
   };
   verify(q);
   for(const patch of [{answer:(q.answer+1)%4},{passage:''},{explanation:''},
    {options:q.options.with((q.answer+1)%4,q.options[q.answer])}])
    assert.throws(()=>verify({...q,...patch}),assert.AssertionError);
   if(uniqueMin(q))shortest[n===2?'m2':'m3'].push(q.id);
   q.sourceIds.forEach(id=>used.add(id));
   records.push({id:q.id,level,sourceIds:q.sourceIds,prior:hash(old),candidate:hash(q),
    before_unique_max:uniqueMax(old),after_unique_max:uniqueMax(q),
    equal:new Set(q.options.map(s=>s.length)).size===1,semantic_status:'REVIEW'});
  }
  assert.equal(hash(live),before);
 }
 // Report residual IDs without making their count an acceptance rule.
 console.log('ADM_IP03_WORD_REVIEW '+JSON.stringify({shortest,new_pass:0}));
 assert.deepEqual(used,new Set(designs.keys()));
 assert.equal(new Set(records.map(r=>r.id)).size,105);
 assert.deepEqual(records,receipt.records);
});

test('R239: la estructura visible no identifica la clave en los siete subtemas',async()=>{
 const {readingSeedPool:readingPool,READING_SUBTOPICS}=await import('../../../src/lib/reading.ts');
 const {projectReadingOrder}=await import('./reading-composition-review.mjs');
 const {order_review:r}=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-composiciones.json'));
 assert.equal(r.active,false);
 assert.equal(r.new_pass,0);
 const observed=[];
 // Independent observer: for each fragment in row zero, which other row repeats it?
 const signature=q=>{
  const parts=q.options.map(s=>s.split(/; (?:lectura B|Fuente B|Fuente C): /));
  assert.ok(parts.every(row=>row.length===q.sourceIds.length));
  return parts[0].map((v,i)=>{
   const other=parts.slice(1).flatMap((row,j)=>row[i]===v?[j+1]:[]);
   assert.equal(other.length,1);
   return other[0];
  }).join('');
 };
 for(const subtopic of READING_SUBTOPICS)for(const mode of ['m2','m3']){
  const before=new Map(),after=new Set(),counts=[0,0,0,0];
  const rows=['principiante','intermedio','avanzado'].flatMap(level=>readingPool(level,subtopic,'quiz')).filter(q=>q.id.startsWith(mode+'-'));
  for(const q of rows){
   const original=structuredClone(q),pattern=signature(q);
   if(before.has(pattern))assert.equal(before.get(pattern),q.answer);
   before.set(pattern,q.answer);
   const candidate=projectReadingOrder(q);
   assert.deepEqual(q,original);
   assert.deepEqual({...candidate,options:q.options},q);
   assert.deepEqual([...candidate.options].sort(),[...q.options].sort());
   assert.equal(candidate.options[q.answer],q.options[q.answer]);
   after.add(signature(candidate));counts[candidate.answer]++;
   assert.throws(()=>projectReadingOrder({...q,options:q.options.with(1,q.options[0])}),/unexpected contrasts/);
  }
  assert.equal(before.size,4);assert.equal(after.size,1);assert.ok(counts.every(Boolean));
  observed.push({subtopic,mode,items:rows.length,before:before.size,after:after.size,position_counts:counts});
 }
 assert.deepEqual(observed,r.risk);
 assert.equal(observed.reduce((n,x)=>n+x.items,0),735);
});

test('R239: IP-03 separa 36 sucesores docentes, 55 pares y 50 tríos',async()=>{
 const {ideaCompositions,resolveVisiblePair}=await import('./reading-composition-review.mjs');
 const {createHash}=await import('node:crypto');
 const digest=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
 const {order_review:r}=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-composiciones.json'));
 const teachers=[];
 for(const level of ['basic','intermediate','advanced']){
  const provider=await import('../../../src/lib/main-idea-'+level+'-choice-repair.ts');
  for(const q of provider[level+'MainIdeaChoiceCandidates']()){
   teachers.push({id:q.id,content_sha256:digest(q),unique_longest:q.options.every((v,i)=>i===q.answer||v.length<q.options[q.answer].length)});
  }
 }
 assert.deepEqual(teachers,r.teacher_successors);
 assert.equal(teachers.length,36);
 const {predecessors,semantic_status,new_pass}=r.teacher_length_repair;
 assert.equal(semantic_status,'REVIEW');
 assert.equal(new_pass,0);
 assert.equal(predecessors.length,11);
 assert.equal(new Set(predecessors.map(row=>row.id)).size,11);
 for(const prior of predecessors){
  const current=teachers.find(row=>row.id===prior.id);
  assert.equal(prior.unique_longest,true);
  assert.notEqual(current.content_sha256,prior.content_sha256);
  assert.equal(current.unique_longest,false,prior.id);
 }
 const records=ideaCompositions().map(({candidate:q,...row})=>{
  const visible={passage:q.passage,options:q.options};
  const pair=q.sourceIds.length===2;
  const result=pair?resolveVisiblePair(visible):{anchors:[]};
  if(pair){
   assert.equal(result.expected,q.options[q.answer]);
   assert.equal(resolveVisiblePair({...visible,options:[...q.options].reverse()}).expected,result.expected);
   assert.throws(()=>resolveVisiblePair({...visible,passage:''}));
   assert.throws(()=>resolveVisiblePair({...visible,options:Array(4).fill(result.expected)}));
   for(const cue of result.anchors)
    assert.throws(()=>resolveVisiblePair({...visible,passage:q.passage.toLowerCase().replaceAll(cue,'…')}));
  }else assert.throws(()=>resolveVisiblePair(visible));
  return {...row,level:q.level,anchors:result.anchors,semantic_status:'REVIEW'};
 });
 assert.deepEqual(records,r.records);
 assert.equal(records.filter(x=>x.anchors.length===2).length,55);
});

import {identityIndex,classifyIdentityPair} from '../../../scripts/phuma-pair-identity.mjs';
import {createContinuityAttempt,observeContinuity,recordMoment,claimWriter} from './production-batches.mjs';
import {productivityReview} from './incremental-index.mjs';
test('STEM-03 Play: identity index blocks exact/permuted duplicate and allows parametric G consolidation',()=>{
 const base={id:'a',area:'matematicas',topic:'Aritmética',subtopic:'Porcentajes',level:'basico',familyId:'porcentaje-parte',prompt:'Calcula 20% de 80.',options:['12','16','18','20'],correct:1};
 const same={...base,id:'b'};
 const permuted={...base,id:'c',options:['12','20','18','16'],correct:3};
 const variant={...base,id:'d',prompt:'Calcula 30% de 200.',options:['50','60','70','80'],correct:1};
 assert.equal(classifyIdentityPair(base,same).decision,'BLOCK_EXACT_DUPLICATE');
 assert.equal(classifyIdentityPair(base,permuted).decision,'BLOCK_OPTION_PERMUTATION');
 assert.equal(classifyIdentityPair(base,variant).decision,'ALLOW_PARAMETRIC_CONSOLIDATION_G');
 const idx=identityIndex({checkout:'1'.repeat(40),version:'active-game-models',items:[base,same,permuted,variant]});
 assert.equal(idx.authority,'IDENTITY_INDEX_ONLY_NO_PASS');assert.equal(idx.new_pass,0);
 assert.equal(idx.records.length,4);assert.equal(idx.duplicate_groups.length,1);assert.deepEqual(idx.duplicate_groups[0].ids,['a','b','c']);
 const serialized=JSON.stringify(idx);
 assert.ok(!serialized.includes('Calcula 20%')&&idx.records.every(r=>!Object.hasOwn(r,'options')&&!Object.hasOwn(r,'correct')&&!Object.hasOwn(r,'prompt')));
 assert.throws(()=>identityIndex({checkout:'bad',version:'v',items:[base]}),/checkout/);
});
test('STEM-06 Play: branch/SHA wait keeps attempt and M1/M2; concurrent writer claim fails closed',()=>{
 const state=createContinuityAttempt({scope:'naturales:Célula',checkout:'1'.repeat(40),branch:'b1'});
 const branchChange=observeContinuity(state,{checkout:'2'.repeat(40),branch:'b2'});
 assert.equal(branchChange.attempt,state.attempt);assert.equal(branchChange.history.at(-1).restarted,false);assert.deepEqual(branchChange.moments,[]);
 const m1=recordMoment(branchChange,{checkout:'2'.repeat(40),branch:'b2',kind:'M1'});
 const m2=recordMoment(m1,{checkout:'3'.repeat(40),branch:'b3',kind:'M2'});
 assert.equal(m2.attempt,state.attempt);assert.equal(m2.moments.length,2);
 assert.throws(()=>recordMoment(m2,{checkout:'3'.repeat(40),branch:'b3',kind:'M1'}),/two ordinary moments|moment must/);
 const claimed=claimWriter(m2,{scope:'naturales:Célula',writer:'writer-a',expectedVersion:m2.version});
 assert.equal(claimed.writers['naturales:Célula'],'writer-a');
 assert.throws(()=>claimWriter(claimed,{scope:'naturales:Célula',writer:'writer-b',expectedVersion:m2.version}),/stale version/);
 assert.throws(()=>claimWriter(claimed,{scope:'naturales:Célula',writer:'writer-b',expectedVersion:claimed.version}),/scope owned/);
});
test('STEM-08 Play: productivity separates net/integrated/published and candidates or green CI never add',()=>{
 const baseline=productivityReview({windows:[],current:{net_semantic_pass:0,integrated:0,published:0,candidates:5,ci_green:9}});
 assert.equal(baseline.authority,'PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS');assert.equal(baseline.status,'MEASURE');
 assert.equal(baseline.net_semantic_pass,0);assert.equal(baseline.candidates_included_in_pass,false);assert.equal(baseline.ci_green_included_in_pass,false);
 const intervention=productivityReview({windows:[{net_semantic_pass:0,integrated:0,published:0,candidates:12,ci_green:4}],current:{net_semantic_pass:0,integrated:0,published:0,candidates:20,ci_green:8}});
 assert.equal(intervention.status,'INTERVENTION_REQUIRED');assert.equal(intervention.intervention_required,true);
 assert.equal(intervention.net_semantic_pass,0);assert.equal(intervention.candidates,20);
 const progress=productivityReview({windows:[{net_semantic_pass:1,integrated:0,published:0}],current:{net_semantic_pass:0,integrated:1,published:0}});
 assert.equal(progress.status,'CONTINUE');
 assert.throws(()=>productivityReview({current:{net_semantic_pass:-1,integrated:0,published:0}}),/Invalid productivity/);
});

test('STEM-06: reject overlapping writers across scopes, files and repositories',()=>{
 const start=createContinuityAttempt({scope:'cell',branch:'main',checkout:'a'.repeat(40)});
 const state=claimWriter(start,{scope:'one',writer:'A',ids:['x'],files:['qa/a'],expectedVersion:1});
 const other={scope:'two',writer:'B',expectedVersion:state.version};
 for(const overlap of [{ids:['x']},{files:['qa/a']}])assert.throws(()=>claimWriter(state,{...other,...overlap}),/owned/);
 assert.throws(()=>claimWriter({...state,repository:'foreign'},other),/invalid/);
 assert.throws(()=>claimWriter(state,{...other,files:['qa/./a']}),/resource/);
 assert.equal(claimWriter(state,{...other,ids:['y'],files:['qa/b']}).writers['id:y'],'B');
});
test('STEM-08: unknown windows, revocation and conversion stay distinct from net gain',()=>{
 const w={net_semantic_pass:0,integrated:3,published:2,eligible:4,eligible_published:2};
 const result=productivityReview({windows:[w],current:w});
 assert.equal(result.status,'INTERVENTION_REQUIRED');
 assert.equal(result.eligible_to_published,0.5);
 assert.equal(productivityReview().net_semantic_pass,null);
 assert.equal(productivityReview({current:{...w,revoked:1}}).intervention_required,true);
 assert.throws(()=>productivityReview({current:{...w,eligible_published:3}}),/conversion/);
});

test('STEM-07: public Cell capabilities agree with live games and Repaso without item data',async()=>{
 const {cellProviderProjection}=await import('./incremental-index.mjs');
 const {scienceCE01FullCandidatePool:pool}=await import('../../../src/lib/science-cell-ce01-provider.ts');
 const plan=readFileSync('qa/certification/rdg/plans/NATURALES-01-Celula.json');
 assert.deepEqual(cellProviderProjection(plan,pool),JSON.parse(readFileSync('qa/stem/cell-provider.json')));
 assert.throws(()=>cellProviderProjection(plan,(...args)=>pool(...args).map(q=>({...q,explanation:''}))),/feedback/);
 const replaceCause=id=>(...args)=>pool(...args).map(q=>q.id===id?{...q,explanation:'Sin causa.'}:q);
 const rows=pool('Biología','Célula','principiante','clasificar');
 const reviewed=new Set(JSON.parse(readFileSync('qa/certification/rdg/evidence/NATURALES-01-CE01-current-revalidation.json')).records.map(r=>r.id));
 assert.throws(()=>cellProviderProjection(plan,replaceCause(rows.find(q=>reviewed.has(q.id)).id)),/CE01 classification feedback drift/);
 assert.throws(()=>cellProviderProjection(plan,replaceCause(rows.find(q=>!reviewed.has(q.id)).id)),/wrong causal feedback/);
});

test('Review selector preserves only the exact inventory label change (#464)',async()=>{
 const {scopedReviewDependency,OLD_ROUTE,OPERATIONS_R5_INDEX_SHA}=await import('./route-scope-compatibility.mjs');
 const path='src/routes/index.tsx',actual=readFileSync(path);
 const sha=b=>createHash('sha256').update(b).digest('hex');
 const published='f5abb7d712ff306f44c967986f01cac7d0a778e3006a86190f8c87805cff669b';
 for(const [scope,expected] of [['ESPANOL-01',published],['MATEMATICAS-01',published],['NATURALES-01',published],
   ['ESPANOL-01',OLD_ROUTE],['NATURALES-01',OLD_ROUTE],
   ['MAT-ARIT-01',OPERATIONS_R5_INDEX_SHA],['ESPANOL-01','ec6ff34858babcd38944fc53430b64e495c9d287ca091d177771f0988428717b']]){
  const read=b=>scopedReviewDependency(scope,path,expected,()=>b);
  assert.equal(sha(read(actual)),expected);
  for(const token of ['return <selectedCandidate.Preview','<CellReviewR4','availableCount>=targetCount']){
   const mutated=Buffer.from(actual.toString().replace(token,'altered'));
   assert.notDeepEqual(mutated,actual);
   assert.notEqual(sha(read(mutated)),expected);
  }
 }
});

test('R240: solo quince sustituciones exactas en 450 plazas, M4 y PC por ID',async()=>{
 const {readingSeedPool}=await import('../../../src/lib/reading.ts');
 const {liveInventory}=await import('./incremental-index.mjs');
 const {reviewVocabularyWords,reviewOrchardAgreement,verifyVocabularyWords}=await import('./vocabulary-r237.mjs');
 const read=p=>JSON.parse(readFileSync(p));
 const front=read('qa/certification/rdg/continuity-v240.json').fronts.find(f=>f.r240_selection_path);
 const {records}=read(front.r240_path);
 const selected=read(front.r240_selection_path).items;
 const models=new Map(),current=await liveInventory(front.scope,null,models,false,'VC-R242');
 const rows=(await reviewVocabularyWords(read(front.r236_path))).filter(x=>x.id.startsWith('m2-'));
 assert.equal(records.length,15);
 assert.equal(selected.length,15);
 assert.equal(current.size,450);
 const changed=[];
 for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['quiz','clasificar','construir']){
  for(const q of readingSeedPool(level,front.scope.subtopic,mode)){
   assert.ok(models.has(q.id));
   if(JSON.stringify(q)!==JSON.stringify(models.get(q.id)))changed.push(q.id);
  }
 }
 assert.deepEqual(changed.filter(id=>id.startsWith('m2-')).sort(),rows.map(r=>r.id).sort());
 assert.equal(changed.filter(id=>!id.startsWith('m2-')).length,21);
 for(const r of rows){
  const {id,candidate:q,candidate_sha256:h}=r.candidate.sourceIds.includes('reading-principiante-1-3--quiz')?reviewOrchardAgreement(r):r;
  const {sourceContrast,...base}=models.get(id);
  assert.deepEqual({...base,...sourceContrast},q);
  const d=records.find(x=>x.id===id);
  assert.equal(d.visible_sha256,h);
  assert.equal(d.content_hash,current.get(id));
  assert.deepEqual(selected.find(x=>x.id===id),{id,content_sha256:d.content_hash,objective_ids:d.objective_ids});
  assert.deepEqual(verifyVocabularyWords(q).omittable,[]);
  assert.equal(d.oracle_status,'VERIFIED');
  assert.ok(d.PC&&d.objective_ids.length);
  assert.equal(Object.keys(d.rubric).sort().join(''),'ABCDEFGH');
  for(const c of Object.values(d.rubric))assert.ok(c.score>=3&&c.score<=4&&c.reason.trim());
  assert.deepEqual(d.paths.map(p=>p.profile).sort(),['desktop','mobile']);
  for(const p of d.paths){
   assert.equal(p.content_sha256,h);
   assert.deepEqual(p.paths,q.options.map((_,option)=>({option,correct:option===q.answer})));
  }
 }
});

test('R241: tres decisiones antes de ver las combinaciones, sin crédito parcial',async()=>{
 const {readingPoolR243:readingPool,readingSeedPool}=await import('../../../src/lib/reading.ts');
 const {sourceColumns,sourceQuestions,gradeSources}=await import('../../../src/lib/vocabulary-source-check.ts');
 const {reviewVocabularyWords,reviewOrchardAgreement}=await import('./vocabulary-r237.mjs');
 const read=p=>JSON.parse(readFileSync(p));
 const front=read('qa/certification/rdg/continuity-v240.json').fronts.find(f=>f.r240_path);
 const rows=(await reviewVocabularyWords(read(front.r236_path))).filter(x=>x.id.startsWith('m3-'));
 const delivered=new Map();
 for(const level of ['principiante','intermedio','avanzado']){
  const seed=readingSeedPool(level,front.scope.subtopic,'quiz');
  for(const item of readingPool(level,front.scope.subtopic,'quiz')){
   if(item.sourceContrast&&item.id.startsWith("m3-"))delivered.set(item.id,item);
   else if(!item.id.startsWith('m2-'))assert.deepEqual(item,seed.find(s=>s.id===item.id));
  }
 }
 assert.equal(delivered.size,21);
 let before=0,after=0,paths=0,hits=0;
 for(const row of rows){
  const {candidate:q,observed}=row.candidate.sourceIds.includes('reading-principiante-1-3--quiz')?reviewOrchardAgreement(row):row;
  before+=observed.omittable.length;
  const {sourceContrast:c,...item}=delivered.get(q.id);
  assert.deepEqual({...item,...c},q);
  const tasks=sourceQuestions(item.question,c.options),key=sourceColumns(c.options[item.answer]);
  for(let i=0;i<3;i++){
   assert.equal(tasks[i].choices.length,2);
   const omitted=key.with(i,'');
   if(gradeSources(omitted,item.answer,c,item.answer).correct)after++;
   assert.deepEqual(gradeSources(key.with(i,tasks[i].choices.find(x=>x!==key[i])),item.answer,c,item.answer),{errors:['ABC'[i]],correct:false});
  }
  for(let mask=0;mask<8;mask++)for(let choice=0;choice<4;choice++){
   const answers=tasks.map((t,j)=>t.choices[(mask>>j)&1]);
   const result=gradeSources(answers,choice,c,item.answer);
   assert.equal(result.correct,choice===item.answer&&answers.every((x,j)=>x===key[j]));
   paths++;if(result.correct)hits++;
  }
 }
 assert.deepEqual({before,after,paths,hits},{before:63,after:0,paths:672,hits:21});
 assert.throws(()=>sourceColumns('Fuente A: aislada'));
});

test('R242: trazabilidad bidireccional y admisión individual con Pages exacta',async()=>{
 const {prepareVocabulary,verifyPublication}=await import('./vocabulary-r242.mjs');
 const read=p=>JSON.parse(readFileSync(p));
 const front=read('qa/certification/rdg/continuity-v242.json').fronts.find(f=>f.r242_path);
 const receipt=read(front.r242_path),coverage=read(front.r242_c09_path);
 const prepared=await prepareVocabulary();
 const records=front.ledger_paths.flatMap(p=>read(p).records);
 assert.deepEqual(records,verifyPublication(prepared,receipt).records);
 assert.equal(coverage.status,'OPEN');
 assert.deepEqual(coverage.unmapped,[]);
 assert.equal(new Set(coverage.objectives.map(o=>o.objective)).size,5);
 for(const o of coverage.objectives){
  assert.ok(o.cells.some(c=>c.ids.length));
  for(const c of o.cells){
   const ids=records.filter(r=>r.level===c.level&&r.family===c.family&&r.objective_ids.includes(o.objective)).map(r=>r.id);
   assert.deepEqual(c.ids,ids);
  }
 }
 for(const r of records)for(const link of r.links){
  const o=coverage.objectives.find(o=>o.objective===link.objective);
  assert.equal(o.lesson,link.lesson);
  assert.equal(o.transfer,link.transfer);
  assert.ok(o.cells.some(c=>c.level===r.level&&c.family===r.family&&c.ids.includes(r.id)));
 }
 for(const mutation of [{revision_docente:'0'.repeat(40)},{deploy_status:'IN_PROGRESS'},{production_ci_status:'FAILURE'},{build_status:'FAILURE'},{provider:'render'}]){
  assert.throws(()=>verifyPublication(prepared,{...receipt,publication_evidence:{...receipt.publication_evidence,...mutation}}));
 }
 const cross=coverage.paa.rows;
 assert.equal(new Set(cross.map(r=>r.id)).size,14);
 assert.equal(cross.filter(r=>r.private_successor).length,6);
 for(const r of cross){
  const o=coverage.objectives.find(o=>o.objective===r.objective);
  assert.ok(o.paa_references.includes(r.id));
  assert.equal(o.lesson,r.lesson);
  assert.equal(o.transfer,r.transfer);
 }
 for(const key of ['content_hash','oracle_status','PC']){
  const invalid={...prepared,records:structuredClone(prepared.records)};
  invalid.records.at(-1)[key]='';
  assert.throws(()=>verifyPublication(invalid,receipt));
 }
 const bad=structuredClone(receipt);
 bad.observations.at(-1).profiles[0].paths.at(-1).correct=true;
 assert.throws(()=>verifyPublication(prepared,bad));
 const index=await loadFront(front,undefined,async scope=>(await import('./incremental-index.mjs')).liveInventory(scope,null,null,false,'VC-R242'));
 assert.deepEqual(index.counts,{selected:43,registered_pass:36,reusable:36,revalidation:0,review:7,new_pass:0});
});

test('STEM-08: reconcile losses with recorded revocations and exclude missing counts',()=>{
 const loss={net_semantic_pass:-1,revoked:2,integrated:0,published:0};
 const observation=productivityReview({current:loss});
 assert.equal(observation.net_semantic_pass,-1);
 assert.equal(observation.status,'INTERVENTION_REQUIRED');
 assert.equal(observation.candidates,null);
 assert.throws(()=>productivityReview({current:{...loss,net_semantic_pass:-3}}),/Invalid productivity/);
});
test('STEM-06: validate recovered moments before continuing a lease',()=>{
 const location={branch:'main',checkout:'a'.repeat(40)};
 const start=createContinuityAttempt({...location,scope:'cell'});
 const first=recordMoment(start,{...location,kind:'M1'});
 const recovered=JSON.parse(JSON.stringify(first));
 const moved=observeContinuity(recovered,{branch:'next',checkout:'b'.repeat(40)});
 assert.equal(moved.attempt,first.attempt);
 for(const change of [{kind:'M2'},{attempt:2},{checkout:'unknown'},{branch:''}]){
  const invalid={...recovered,moments:[{...first.moments[0],...change}]};
  assert.throws(()=>observeContinuity(invalid,location),/invalid continuity/);
  assert.throws(()=>claimWriter(invalid,{scope:'cell',writer:'B',expectedVersion:invalid.version}),/invalid writer/);
 }
});

test('STEM-06: recover ownership and version from the same attempt history',()=>{
 const loc={branch:'main',checkout:'a'.repeat(40)};
 const initial=createContinuityAttempt({...loc,scope:'cell'});
 const locked=claimWriter(initial,{scope:'cell',writer:'A',expectedVersion:1,ids:['x'],files:['qa/a']});
 const first=recordMoment(locked,{...loc,kind:'M1'});
 const moved={branch:'next',checkout:'b'.repeat(40)};
 const wait=observeContinuity(JSON.parse(JSON.stringify(first)),moved);
 assert.equal(wait.version,first.version);
 const rival={scope:'other',writer:'B',expectedVersion:wait.version,ids:['x']};
 assert.throws(()=>claimWriter(wait,rival),/owned/);
 for(const patch of [{writers:{}},{version:8},{history:wait.history.slice(1)},
  {moments:[{...first.moments[0],branch:'unrelated'}]},{checkout:loc.checkout}]){
  assert.throws(()=>claimWriter({...wait,...patch},rival),/invalid writer/);
 }
 const next=claimWriter(wait,{...rival,ids:['y']});
 const done=recordMoment(JSON.parse(JSON.stringify(next)),{...moved,kind:'M2'});
 assert.equal(observeContinuity(done,moved).attempt,initial.attempt);
});

test('STEM-06: read a shared RDG attempt without treating the diagnostic as ownership',async()=>{
 const {currentCheckpoint}=await import('./incremental-index.mjs');
 const path='qa/certification/rdg/continuity-v242.json';
 const read=checkpoint=>name=>JSON.stringify(name===path?checkpoint:{rdg_continuity:{current_checkpoint:path}});
 const legacy={fronts:[{}],stem06:{action:'RECOVER_EVIDENCE'}};
 assert.equal(currentCheckpoint(read(legacy)).continuity_attempt,undefined);
 const initial=createContinuityAttempt({scope:'ADM-PLAY-RDG',branch:'main',checkout:'a'.repeat(40)});
 const attempt=claimWriter(initial,{scope:'cell',writer:'A',expectedVersion:1,ids:['x']});
 const recover=value=>currentCheckpoint(read({...legacy,continuity_attempt:value}));
 assert.deepEqual(recover(attempt).continuity_attempt,attempt);
 for(const invalid of [null,{...attempt,writers:{}},{...attempt,scope:'foreign'}])
  assert.throws(()=>recover(invalid),/invalid RDG continuity attempt/);
});

test('STEM-06 CAS: independent processes cannot both claim the same writer scope on a shared branch',async()=>{
 const {execFileSync,spawn}=await import('node:child_process');
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join,resolve}=await import('node:path');
 const {createContinuityAttempt}=await import('./production-batches.mjs');
 const {readSharedAttempt,casClaimWriter,publishCas}=await import('./continuity-cas.mjs');
 const env={...process.env,GIT_AUTHOR_NAME:'t',GIT_AUTHOR_EMAIL:'t@invalid',GIT_COMMITTER_NAME:'t',GIT_COMMITTER_EMAIL:'t@invalid'};
 const g=(cwd,...a)=>execFileSync('git',a,{cwd,env,encoding:'utf8'}).trim();
 const root=mkdtempSync(join(tmpdir(),'stem06-cas-'));
 try{
  const remote=join(root,'remote.git'),seed=join(root,'seed'),path='qa/certification/rdg/continuity-v999.json';
  g(root,'init','--quiet','--bare',remote);g(root,'init','--quiet',seed);
  g(seed,'checkout','--quiet','-b','main');
  execFileSync('mkdir',['-p',join(seed,'qa/certification/rdg')]);
  const attempt=createContinuityAttempt({scope:'ADM-PLAY-RDG',branch:'main',checkout:'a'.repeat(40)});
  writeFileSync(join(seed,path),JSON.stringify({fronts:[{block_id:'X'}],continuity_attempt:attempt},null,2)+'\n');
  g(seed,'add','.');g(seed,'commit','--quiet','-m','seed');g(seed,'remote','add','origin',remote);g(seed,'push','--quiet','origin','main');
  const clone=name=>{const d=join(root,name);g(root,'clone','--quiet',remote,d);return d};
  const [a,b,c]=['a','b','c'].map(clone);
  const base=readSharedAttempt({cwd:a,branch:'main',path});
  // Two independent OS processes race from the same observed tip for the same ID.
  const cli=resolve('qa/certification/rdg/continuity-cas.mjs');
  const run=(cwd,writer)=>new Promise(done=>{
   const p=spawn(process.execPath,[cli,'claim','--branch','main','--path',path,'--scope','cell','--writer',writer,'--id','x','--expect-head',base.head],{cwd,env});
   let out='';p.stdout.on('data',d=>out+=d);p.on('close',code=>done({code,...JSON.parse(out.trim().split('\n').pop())}));
  });
  const results=await Promise.all([run(a,'A'),run(b,'B')]);
  const won=results.filter(r=>r.status==='CLAIMED'),lost=results.filter(r=>r.status==='CAS_REJECTED');
  assert.equal(won.length,1);assert.equal(lost.length,1);assert.equal(lost[0].code,3);
  const after=readSharedAttempt({cwd:c,branch:'main',path});
  const winner=results[0].status==='CLAIMED'?'A':'B',loser=winner==='A'?'B':'A';
  assert.equal(after.head,won[0].head);assert.equal(after.attempt.writers['id:x'],winner);
  assert.equal(after.attempt.version,base.attempt.version+1);assert.equal(after.attempt.attempt,base.attempt.attempt);
  assert.equal(g(c,'rev-parse',after.head+'^'),base.head);
  // The loser re-reads: the same ID stays owned; a disjoint ID is claimed on top, keeping history.
  assert.throws(()=>casClaimWriter({cwd:winner==='A'?b:a,branch:'main',path,claim:{scope:'cell',writer:loser,ids:['x']}}),/scope owned/);
  const disjoint=casClaimWriter({cwd:c,branch:'main',path,claim:{scope:'cell-2',writer:loser,ids:['y']}});
  assert.equal(disjoint.status,'CLAIMED');assert.equal(disjoint.attempt.writers['id:y'],loser);assert.equal(disjoint.attempt.writers['id:x'],winner);
  assert.equal(g(c,'rev-parse',disjoint.head+'^'),after.head);
  // A writer holding a stale observation is rejected by the remote, not overwritten.
  const stale=publishCas({cwd:a,branch:'main',path,parent:base.head,text:after.text,message:'stale'});
  assert.equal(stale.status,'CAS_REJECTED');
  assert.equal(readSharedAttempt({cwd:c,branch:'main',path}).head,disjoint.head);
  assert.equal(casClaimWriter({cwd:a,branch:'main',path,expectHead:base.head,claim:{scope:'cell-3',writer:'C',ids:['z']}}).status,'CAS_REJECTED');
  // Re-claiming what one already owns publishes nothing.
  assert.equal(casClaimWriter({cwd:c,branch:'main',path,claim:{scope:'cell-2',writer:loser,ids:['y']}}).status,'UNCHANGED');
  // Forged or foreign shared state fails closed before any publication.
  const forged=JSON.parse(after.text);forged.continuity_attempt={...forged.continuity_attempt,writers:{}};
  publishCas({cwd:c,branch:'main',path,parent:disjoint.head,text:JSON.stringify(forged),message:'forged'});
  assert.throws(()=>readSharedAttempt({cwd:c,branch:'main',path}),/invalid shared continuity attempt/);
  assert.throws(()=>casClaimWriter({cwd:c,branch:'main',path,claim:{scope:'cell-4',writer:'D',ids:['w']}}),/invalid shared continuity attempt/);
  for(const bad of [{branch:'-x'},{path:'../x'},{path:'/abs'}])
   assert.throws(()=>readSharedAttempt({cwd:c,branch:'main',path,...bad}),/invalid shared continuity location/);
  // seed + winner + disjoint + forged: rejected writers left no commit on the branch.
  assert.equal(g(c,'rev-list','--count','refs/stem-cas/observed'),'4');
 }finally{rmSync(root,{recursive:true,force:true,maxRetries:5,retryDelay:100})}
});

test('STEM-08: complete Cell selection is not a stalled open cohort; invalidate the scoped observation on drift',async()=>{
 const {cellGamesPace,currentCheckpoint,loadOperationalFront}=await import('./incremental-index.mjs');
 const front=currentCheckpoint().fronts.find(f=>f.scope.subtopic==='Célula');
 const index=await loadOperationalFront(front);
 const proof=JSON.parse(readFileSync('qa/certification/stem-adm-matrix-2026-12-16.json')).cells.find(c=>c.mechanism==='STEM-08').receipts.cell_games_pace;
 const input={...index,block_id:front.block_id};
 const pages=JSON.parse(readFileSync('qa/certification/stem-adm-matrix-2026-12-16.json')).cells.find(c=>c.mechanism==='STEM-08').receipts.cell_games_pages;
 const observed=cellGamesPace(input,proof,pages);
 assert.equal(observed.published,450);
 assert.equal(observed.eligible_to_published,1);
 assert.equal(observed.live_verified_now,false);
 assert.equal(cellGamesPace(input,proof,{...pages,pages:[]}).published,null);
 assert.equal(cellGamesPace({...input,entries:input.entries.slice(1)},proof,pages).published,null);
 const result=cellGamesPace(input,proof);
 assert.equal(result.action,'COMPLETE_COHORT');
 assert.equal(result.net_semantic_pass,0);
 assert.equal(result.published,null);
 assert.deepEqual(cellGamesPace(input,proof),result);
 assert.equal(cellGamesPace(input,{...proof,receipts:[]}).action,'MEASURE');
 for(const edit of [{queue:'REVIEW'},{live_content_sha256:h},{ledger:'different'}]){
  const entries=[{...input.entries[0],...edit},...input.entries.slice(1)];
  assert.equal(cellGamesPace({...input,entries},proof).action,'MEASURE');
 }
});

test('STEM-06: canonical RDG writer checks one real frozen selection before CAS',async()=>{
 const {execFileSync}=await import('node:child_process');
 const {mkdtempSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {claimRdgWriter}=await import('./continuity-cas.mjs');
 const {currentCheckpoint}=await import('./incremental-index.mjs');
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
 const root=mkdtempSync(join(tmpdir(),'rdg-cas-'));
 try{
  const remote=join(root,'review.git'),branch='isolated',expectHead=git('rev-parse','HEAD');
  git('clone','--quiet','--bare','--shared','.',remote);
  git('--git-dir='+remote,'update-ref','refs/heads/'+branch,expectHead);
  const readAt=rev=>p=>execFileSync('git',['show',rev+':'+p],{maxBuffer:32*1024*1024});
  const read=readAt(expectHead);
  const before=currentCheckpoint(read);
  const selected=before.fronts.filter(f=>f.phase==='P2').map(f=>JSON.parse(read(f.selection_paths[0])).items[0].id);
  const args={remote,branch,expectHead,ids:selected.slice(0,1),writer:'isolated'};
  if(!before.continuity_attempt)await assert.rejects(claimRdgWriter(args),/recover/);
  await assert.rejects(claimRdgWriter({...args,ids:selected.slice(0,2),openFirst:true}),/outside/);
  const result=await claimRdgWriter({...args,openFirst:true});
  assert.equal(result.status,'CLAIMED');
  const after=currentCheckpoint(readAt(result.head));
  assert.deepEqual(after.fronts,before.fronts);
  assert.equal(after.continuity_attempt.writers['id:'+selected[0]],args.writer);
  assert.deepEqual(after.continuity_attempt.moments,before.continuity_attempt?.moments??[]);
  assert.equal((await claimRdgWriter({...args,writer:'other'})).status,'CAS_REJECTED');
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('STEM-15: compare three positive windows, never count CI or duplicate time',async()=>{
 const {selectSacWork}=await import('./incremental-index.mjs');
 const {readFileSync:read}=await import('node:fs');
 const {projection:p}=JSON.parse(read('qa/certification/stem-adm-matrix-2026-12-16.json')).stem15_performance;
 const ids=Array.from({length:18},(_,i)=>'test-'+i);
 const select=(input=p,writers={},work=ids,binding=p.binding)=>selectSacWork(input,binding,'a'.repeat(40),writers,'ESPANOL-01',work);
 assert.equal(select().action,'MEASURE_AND_CONTINUE');
 assert.deepEqual(select().ids,ids);
 assert.equal(select().active_hours,null);
 assert.equal(select(p,{'id:test-3':'owner'}).action,'WAIT');
 assert.deepEqual(select(p,{'ESPANOL-01':'owner'}).ids,[]);
 assert.equal(select(p,{},[...ids,ids[0]]).action,'RECOVER_EVIDENCE');
 assert.equal(select(p,{},ids,'0'.repeat(64)).action,'RECOVER_EVIDENCE');
 for(const change of [{repository:'other'},{cohort_sha256:'0'.repeat(64)},{end:p.window.start},{rate_active:0}]){
  assert.equal(select({...p,window:{...p.window,...change}}).action,'RECOVER_EVIDENCE');
 }
 assert.equal(select({...p,advice:{...p.advice,action:'UNKNOWN'}}).action,'RECOVER_EVIDENCE');
 const row=(window_id,n)=>({window_id,comparison_scope:'cell/one-bank/reviewed',net_semantic_pass:n,
  active_seconds:1800,integrated:0,published:0,ci_green:50});
 const windows=[row('a',10),row('b',12),row('c',9)];
 const report=productivityReview({windows,current:row('d',6)});
 assert.equal(report.net_pass_per_active_hour,12);
 assert.equal(report.prior_positive_median,20);
 assert.equal(report.intervention_required,true);
 assert.equal(productivityReview({windows,current:row('d',7)}).intervention_required,false);
 const untimed={...row('d',0),active_seconds:null};
 assert.equal(productivityReview({windows,current:untimed}).net_pass_per_active_hour,null);
 assert.throws(()=>productivityReview({windows:[untimed],current:untimed}),/duplicate/);
 const cohort={...untimed,eligible:4,eligible_admitted:2,eligible_published:1,published:1};
 const rates=productivityReview({current:cohort});
 assert.equal(rates.eligible_to_admitted,0.5);
 assert.equal(rates.admitted_to_published,0.5);
 assert.equal(productivityReview({current:{...cohort,eligible_admitted:0,eligible_published:0}}).admitted_to_published,null);
 for(const current of [{...untimed,window_id:'a'},{...untimed,comparison_scope:'other'},
  {...cohort,eligible_admitted:0},{...cohort,eligible_admitted:5},row('a',3),{...row('d',3),comparison_scope:'other'},{...row('d',3),active_seconds:0}])
  assert.throws(()=>productivityReview({windows,current}),/Invalid productivity/);
});

test('M4 isolation preserves only the reviewed direction of the Node observation',async()=>{
 const {reviewedM4Pair}=await import('./criterion-impact.mjs');
 const old='6d4edf140d014bb758605ba27c731173af952b193bb890c0238e833bb891c8f1';
 const now='d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4';
 assert.ok(reviewedM4Pair(old,now));
 assert.ok(!reviewedM4Pair(now,old));
 assert.ok(!reviewedM4Pair(old,'0'.repeat(64)));
});

test('STEM-15: missing active time cannot silently select an older baseline',()=>{
 const row=(window_id,net_semantic_pass=10,active_seconds=3600)=>({
  window_id,comparison_scope:'cell/reviewed',net_semantic_pass,active_seconds,integrated:0,published:0});
 const windows=[row('a'),row('b'),row('c'),row('d',2,null)];
 const check=current=>productivityReview({windows,current});
 const gap=check(row('e',1));
 assert.equal(gap.prior_positive_median,null);
 assert.equal(gap.below_70_percent,null);
 assert.equal(gap.rate_action,'MEASURE_AND_CONTINUE');
 assert.equal(gap.intervention_required,false);
 assert.equal(check({...row('e',1),revoked:1}).intervention_required,true);
 windows.push(row('e',0,null));
 assert.equal(check(row('f',0)).intervention_required,true);
 windows.push(row('f'),row('g'),row('h'));
 assert.equal(check(row('i',6)).rate_action,'DIAGNOSE');
 assert.equal(check(row('i',7)).rate_action,'CONTINUE');
 assert.equal(check(row('i',7,null)).rate_action,'MEASURE_AND_CONTINUE');
});

test('STEM-05 CE01 rejects partial, foreign and repeated fresh observations',async()=>{
 const {checkFreshCE01}=await import('./incremental-index.mjs');
 const {lineage}=JSON.parse(readFileSync('qa/certification/rdg/evidence/NATURALES-01-CE01-pass.json'));
 const current=new Map(lineage.map(r=>[r.id,r.successor]));
 current.set('other','a'.repeat(64));
 const fresh={criterion:'B',scope:'RETAINED_ASSERTIONS_ONLY',reference:{reuse_authorized:false,new_pass:0},
  records:lineage.map(r=>({id:r.id,content_sha256:r.successor,independently_rechecked_claims:2,
   historical_first_claim:'EXACT_REVIEWED_IDENTITY',retained_decisions_sha256:'b'.repeat(64)}))};
 const check=f=>checkFreshCE01(f,current,lineage);
 check(null);check(fresh);
 for(const mutate of [f=>f.records.pop(),f=>f.records=[],f=>f.records[0]=f.records[1],
  f=>Object.assign(f.records[0],{id:'other',content_sha256:current.get('other')}),
  f=>f.reference.reuse_authorized=true,f=>f.criterion='A',f=>f.records[0].retained_decisions_sha256='']){
  const copy=structuredClone(fresh);mutate(copy);
  assert.throws(()=>check(copy),/fresh recheck/);
 }
});

test('Pages conserva los 43 sucesores de lectura por identidad sin sustituir las selecciones activas',async()=>{
 const {freezeReadingPreview}=await import('./reading-composition-review.mjs');
 const {project}=await import('./vocabulary-r236.mjs');
 const {basicMainIdeaChoiceCandidates}=await import('../../../src/lib/main-idea-basic-choice-repair.ts');
 const {intermediateMainIdeaChoiceCandidates}=await import('../../../src/lib/main-idea-intermediate-choice-repair.ts');
 const {advancedMainIdeaChoiceCandidates}=await import('../../../src/lib/main-idea-advanced-choice-repair.ts');
 const {readingPoolR243:readingPool}=await import('../../../src/lib/reading.ts');
 const idea=[...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
 const vocabulary=project().filter(r=>r.id.endsWith('--quiz')).map(r=>r.candidate);
 assert.deepEqual(freezeReadingPreview(idea,vocabulary),{idea,vocabulary});
 for(const rows of [idea,vocabulary]){
  const verify=changed=>rows===idea?freezeReadingPreview(changed,vocabulary):freezeReadingPreview(idea,changed);
  const [first,second,...rest]=rows;
  const {MAIN_IDEA_CHOICE_CASES}=await import('../../../src/lib/main-idea-choice-cases.ts');
  const predecessor=rows===idea?MAIN_IDEA_CHOICE_CASES.find(q=>q.id===first.id):readingPool(first.level,first.subtopic,'quiz').find(q=>q.id===first.id);
  assert.ok(predecessor);
  assert.throws(()=>verify([predecessor,second,...rest]),/Hash obsoleto/);
  assert.throws(()=>verify([{...first,explanation:first.explanation+'!'},second,...rest]),/Hash obsoleto/);
  assert.throws(()=>verify([second,first,...rest]),/preview order/);
  assert.throws(()=>verify([second,second,...rest]),/preview order/);
  assert.throws(()=>verify(rows.slice(1)),assert.AssertionError);
 }
});

 test('STEM-09 to STEM-15: native ADM matrix has 15 unique cells and no PASS transfer',()=>{
  const matrix=JSON.parse(readFileSync('qa/certification/stem-adm-matrix-2026-12-16.json','utf8'));
  assert.equal(matrix.cells.length,15);
  assert.deepEqual(matrix.cells.map(c=>c.mechanism),[...'01 02 03 04 05 06 07 08 09 10 11 12 13 14 15'.split(' ').map(n=>'STEM-'+n)]);
  for(const c of matrix.cells){
   assert.ok(c.instrument);
   assert.ok(c.consumer);
   assert.ok(c.evidence);
   assert.ok(c.next_action);
  }
  assert.equal(new Set(matrix.cells.map(c=>c.mechanism)).size,15);
 });

test('R251 retira la señal de longitud de los siete Quiz base sin tocar claves ni activar',async()=>{
 const {projectR251,receipt,apply,measure,edits}=await import('./vocabulary-r251.mjs');
 const {contrast}=await import('./vocabulary-r236.mjs');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v242.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const baseline=JSON.parse(readFileSync(front.r236_path));
 const snapshot=JSON.parse(readFileSync(front.r251_path));
 assert.deepEqual(receipt(),snapshot);
 assert.deepEqual({active:snapshot.active,new_pass:snapshot.new_pass,before:snapshot.sac.before,after:snapshot.sac.after},{active:false,new_pass:0,before:5,after:0});
 const rows=projectR251(baseline);
 const prior=new Map(baseline.records.filter(r=>r.contrast).map(r=>[r.id,r]));
 assert.equal(rows.length,7);
 for(const r of rows){
  const c=r.candidate,b=prior.get(r.id);
  assert.equal(r.r236_sha256,b.candidate_sha256,r.id);
  assert.equal(r.semantic_status,'REVIEW');
  assert.equal(r.active,false);
  assert.equal(c.options[c.answer],b.contrast.meaning,r.id);
  assert.equal(r.candidate_sha256===b.candidate_sha256,!(r.id in edits),r.id);
  const m=measure(c);
  for(const unit of ['chars','words'])assert.deepEqual([m[unit].longest,m[unit].shortest],[false,false],r.id+unit);
  // Negativos: la clave no se puede reescribir y la señal previa sigue detectable.
  assert.throws(()=>apply(c,[[c.options[c.answer],'x',null]]),/distractor ausente/);
  assert.throws(()=>contrast({...c,answer:(c.answer+1)%4}),/Respuesta/);
 }
 assert.equal(rows.filter(r=>{const m=r.baseline;return m.chars.longest||m.chars.shortest||m.words.longest||m.words.shortest;}).length,5);
 const drift={...baseline,records:baseline.records.map(r=>r.contrast?{...r,candidate_sha256:'0'.repeat(64)}:r)};
 assert.throws(()=>projectR251(drift),/deriva R236/);
 assert.throws(()=>projectR251({...baseline,records:baseline.records.slice(1)}),/incompleta/);
});

test('R251 H visible recuperada del M4 coincide por huella y rechaza omisión, duplicado, activación y cruce de huellas',async()=>{
 const {verifyR251M4}=await import('./vocabulary-r251-m4.mjs');
 const {projectR251}=await import('./vocabulary-r251.mjs');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v242.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const baseline=JSON.parse(readFileSync(front.r236_path));
 const frozen=JSON.parse(readFileSync(front.r251_path));
 const evidence=JSON.parse(readFileSync(front.r251_m4_path));
 const rows=projectR251(baseline);
 assert.deepEqual(verifyR251M4(evidence,{rows,frozen}),{successors:5,successor_rows:10,successor_choices:40,base_rows:14,base_choices:56,coincident_ids:2,candidates_with_h:7,counted_once:7,new_pass:0,active:false});
 assert.deepEqual(evidence.candidates.coincident.map(x=>x.id),['reading-intermedio-5-3--quiz','reading-avanzado-8-3--quiz']);
 for(const c of evidence.candidates.coincident)for(const r of evidence.witness.base.records.filter(x=>x.id===c.id))assert.equal(r.content_sha256,c.candidate_sha256);
 assert.equal(new Set(evidence.witness.successors.records.map(r=>r.id)).size,5);
 const clone=()=>structuredClone(evidence);
 // Omisión y duplicado.
 let bad=clone(); bad.witness.successors.records.pop();
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/incompleto/);
 bad=clone(); bad.witness.successors.records[1]={...bad.witness.successors.records[0]};
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/duplicado/);
 // Activación en evidencia, testigo, R251 congelada o candidato.
 for(const mutate of [e=>{e.active=true;},e=>{e.new_pass=1;},e=>{e.witness.successors.new_pass=1;}]){
  bad=clone(); mutate(bad);
  assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Activación|activación/);
 }
 assert.throws(()=>verifyR251M4(evidence,{rows,frozen:{...frozen,active:true}}),/R251 ausente o activa/);
 assert.throws(()=>verifyR251M4(evidence,{rows:rows.map(r=>({...r,active:true})),frozen}),/Activación en candidato/);
 // Cruce de huellas: vieja R236 en sucesor, nueva R251 en base y huella ajena.
 const changed=evidence.candidates.successors[0];
 bad=clone(); bad.witness.successors.records.find(r=>r.id===changed.id).content_sha256=changed.r236_sha256;
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Huella no corresponde successors/);
 bad=clone(); bad.witness.base.records.find(r=>r.id===changed.id).content_sha256=changed.candidate_sha256;
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Huella no corresponde base/);
 bad=clone(); bad.witness.successors.records.find(r=>r.id===changed.id).content_sha256='0'.repeat(64);
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Huella no corresponde successors/);
 // Un sucesor con huella coincidente no se admite en el testigo de sucesores.
 bad=clone(); const coin=bad.candidates.coincident[0],slot=bad.witness.successors.records[0];
 const baseCoin=bad.witness.base.records.find(r=>r.id===coin.id&&r.profile===slot.profile);
 bad.witness.successors.records[0]={...baseCoin};
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/no esperado/);
 // Clave visible incorrecta y procedencia alterada.
 bad=clone(); const rec=bad.witness.successors.records[0];
 const wrongIndex=(rec.paths.findIndex(p=>p.correct)+1)%4;
 rec.paths=rec.paths.map((p,i)=>({...p,correct:i===wrongIndex}));
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Clave visible/);
 bad=clone(); bad.provenance.checkout='0'.repeat(40);
 assert.throws(()=>verifyR251M4(bad,{rows,frozen}),/Procedencia M4/);
});

test('R251 expediente A–H por ID coincide con H y rechaza PASS, activación, criterio bajo, huella, H o PC alterados',async()=>{
 const {verifyR251Dossier}=await import('./vocabulary-r251-dossier.mjs');
 const {verifyR251M4}=await import('./vocabulary-r251-m4.mjs');
 const {projectR251}=await import('./vocabulary-r251.mjs');
 const {createHash}=await import('node:crypto');
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v242.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const baseline=JSON.parse(readFileSync(front.r236_path));
 const frozen=JSON.parse(readFileSync(front.r251_path));
 const m4=JSON.parse(readFileSync(front.r251_m4_path));
 const dossier=JSON.parse(readFileSync(front.r251_adjudication_path));
 const rows=projectR251(baseline);
 assert.deepEqual(verifyR251Dossier(dossier,{rows,frozen,m4}),{adjudicated:5,rubric_sufficient:5,pass:0,fail:0,review:5,new_pass:0,active:false});
 assert.ok(dossier.records.every(r=>r.criteria_scores==='33333333'&&Object.values(r.rubric).every(c=>c.score>=3)));
 assert.ok(dossier.records.every(r=>r.decision==='REVIEW_NO_PASS'&&r.semantic_status==='REVIEW'&&r.PF==='NO_APLICA_JUEGOS'&&r.teacher_status==='PENDING'&&r.empirical_status==='NOT_RUN'));
 assert.ok(dossier.records.find(r=>r.id==='reading-avanzado-6-3--quiz').rubric.A.reason.includes('selección R2 lista este ID como VC-01'));
 for(const [path,hash] of Object.entries(dossier.source_blobs))assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),hash,path);
 assert.equal(verifyR251Dossier(dossier,{rows,frozen,m4}).rubric_sufficient,verifyR251M4(m4,{rows,frozen}).successors);
 const clone=()=>structuredClone(dossier);
 let bad=clone(); bad.records.pop();
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/Inventario|IDs/);
 // Criterio bajo o ausente.
 bad=clone(); bad.records[0].rubric.C.score=2; bad.records[0].criteria_scores='33233333';
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/Criterio insuficiente/);
 bad=clone(); delete bad.records[0].rubric.H;
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/Rúbrica incompleta/);
 // PASS, activación y resumen alterado.
 for(const mutate of [d=>{d.records[0].decision='APTO';},d=>{d.records[0].semantic_status='PASS';},d=>{d.records[0].active=true;}]){
  bad=clone(); mutate(bad);
  assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/Decisión no permitida/);
 }
 for(const mutate of [d=>{d.summary.new_pass=1;},d=>{d.summary.pass=1;},d=>{d.summary.active=true;}]){
  bad=clone(); mutate(bad);
  assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/PASS o activación/);
 }
 // Huella, H, PC y PF.
 bad=clone(); bad.records[0].content_sha256='0'.repeat(64);
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/Huella del expediente/);
 bad=clone(); bad.records[1].m4_paths[0].paths[2].correct=false;
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/H del expediente/);
 bad=clone(); bad.records[2].PC='';
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/PC ausente/);
 bad=clone(); bad.records[2].PF='PENDIENTE';
 assert.throws(()=>verifyR251Dossier(bad,{rows,frozen,m4}),/PF de Juegos/);
});


test('Proporciones Pages: la selección exige identidad, decisión, objetivo y cobertura completa',async()=>{
 const {selectProportions,selection}=await import('./proportions-selection.mjs');
 const {projectPriceRepairs}=await import('./proportions-price-repairs.mjs');
 const rows=projectPriceRepairs(),manifest=JSON.parse(readFileSync(selection));
 assert.equal(selectProportions(rows,manifest).length,450);
 for(const mutate of [
  m=>m.items.pop(),m=>m.items[0]=m.items[1],m=>m.items[0].content_sha256=rows[0].previous_hash,
  m=>m.items[0].objective_ids=['PR-06'],m=>m.items[0].decision='REVIEW'
 ]){
  const m=structuredClone(manifest);
  mutate(m);
  assert.throws(()=>selectProportions(rows,m));
 }
});

test('Proporciones P2: las decisiones exactas requieren los expedientes publicados',async()=>{
 const {readNativeLedger}=await import('./incremental-index.mjs');
 const path='qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-P2-pass.json';
 const data=await readNativeLedger(path);
 assert.equal(data.records.length,450);
 assert.equal(new Set(data.records.map(r=>r.id)).size,450);
 assert.equal(data.c09,'OPEN');
 for(const change of [d=>d.decisions.pop(),d=>d.decisions[0][1]='0'.repeat(64),d=>d.publication_evidence.deploy_status='FAIL']){
  const d=JSON.parse(readFileSync(path));change(d);
  await assert.rejects(readNativeLedger(path,k=>k===path?JSON.stringify(d):readFileSync(k)),/admission drift/);
 }
 const source=Object.keys(data.source_pins)[0];
 await assert.rejects(readNativeLedger(path,k=>k===source?'[]':readFileSync(k)),/source drift/);
});

test('C09 Proporciones | cobertura bilateral por familia, nivel, objetivo e identidad',async()=>{
 const {readNativeLedger}=await import('./incremental-index.mjs');
 const {projectPriceRepairs}=await import('./proportions-price-repairs.mjs');
 const read=p=>JSON.parse(readFileSync(p));
 const front=read(read('qa/certification/batch-state.json').rdg_continuity.current_checkpoint).fronts.find(f=>f.scope.subtopic==='Proporciones');
 const plan=read(front.plan_path).route_specs[0];
 const {records}=await readNativeLedger(front.ledger_paths[0]);
 const byId=new Map(records.map(x=>[x.id,x]));
 const games=projectPriceRepairs();
 const {createHash}=await import('node:crypto');
 const sha=x=>createHash('sha256').update(x).digest('hex');
 const check=r=>{
  assert.equal(front.c09,'PASS');assert.equal(r.decision,'PASS');
  assert.equal(sha(readFileSync(front.plan_path)),r.play.plan_sha256);
  assert.equal(r.play.games_index,sha(JSON.stringify(records.map(x=>[x.id,x.content_hash]).sort((a,b)=>a[0]<b[0]?-1:1))));
  assert.equal(r.paa.pages.marker,r.paa.checkout);assert.equal(r.paa.ci.checkout,r.paa.checkout);
  assert.equal(r.paa.pages.conclusion,'success');assert.equal(r.paa.ci.conclusion,'success');
  assert.deepEqual([games.length,r.study,r.exam.length,new Set(r.exam.map(q=>q.id)).size],[450,150,24,24]);
  assert.equal(r.full_exam_enabled,false);assert.equal(r.teacher_status,'PENDING');assert.equal(r.empirical_status,'NOT_RUN');
  assert.deepEqual(r.coverage.map(m=>m.objective),plan.objectives.map(o=>o.id));
  const counts=[0,0,0];
  for(const m of r.coverage){
   assert.ok(plan.activities.find(t=>t.id===m.lesson).objective_ids.includes(m.objective));
   assert.equal(m.transfer,'PR-T'+Number(m.objective.slice(-2)));
   const local=games.filter(x=>x.objective===m.objective),remote=r.exam.filter(x=>x.objective===m.objective);
   for(const x of local){
    const rec=byId.get(x.id);
    assert.equal(rec.content_hash,x.candidate_hash);assert.ok(rec.objective_ids.includes(m.objective));
    assert.equal(x.lesson,m.lesson);assert.equal(x.transfer,m.transfer);
    assert.ok(m.profiles[0].families.includes(x.model.mode+' / '+x.model.operation));
   }
   for(const x of remote)assert.match(x.content_hash,/^[a-f0-9]{64}$/);
   for(const [i,level] of ['basico','intermedio','avanzado'].entries()){
    assert.equal(m.profiles[0].counts[i],local.filter(x=>x.model.level===(i?level:'principiante')).length);
    assert.equal(m.profiles[2].counts[i],remote.filter(x=>x.level===level).length);
    assert.ok(m.profiles[2].counts[i]>0);
   }
   m.profiles.forEach((p,i)=>{assert.ok(p.families.length&&p.counts.some(n=>n>0));counts[i]+=p.counts.reduce((a,b)=>a+b,0)});
  }
  assert.deepEqual(counts,[450,150,24]);
 };
 check(front.c09_integral_receipt);
 for(const change of [r=>r.coverage.pop(),r=>r.exam.pop(),r=>r.exam[0].objective='PR-06',r=>r.coverage[0].lesson='PR-A2',r=>r.paa.pages.marker='0'.repeat(40)]){
  const r=structuredClone(front.c09_integral_receipt);change(r);assert.throws(()=>check(r));
 }
});

test('Fracciones R6: seleccionar solo decisiones individuales y agotar cada estrato antes de repetir',async()=>{
 const {selectFractions,reviewedFractions}=await import('./fractions-selection.mjs');
 const {projectFractionFeedback}=await import('./fractions-game-candidates.mjs');
 const {emptyRotation,selectRotation,recordRotation}=await import('../../../src/lib/rotation.ts');
 const rows=projectFractionFeedback(),manifest=JSON.parse(readFileSync('qa/certification/rdg/selections/MATEMATICAS-01-Fracciones-R2.json'));
 const models=reviewedFractions(rows,indexEvidence);
 for(const mutate of [m=>m.items.pop(),m=>m.items[0]=m.items[1],m=>m.items[0].scores='33333332',
  m=>m.items[0].content_sha256=rows[0].previous_hash,m=>m.items[0].oracle_status='REVIEW',
  m=>m.items[0].objective_ids=['FR-06'],m=>m.items[0].decision='REVIEW']){
  const m=structuredClone(manifest); mutate(m); assert.throws(()=>selectFractions(rows,m));
 }
 const seen=new Set();
 for(const [level,count] of Object.entries({principiante:30,intermedio:50,avanzado:70})){
  for(const mode of ['quiz','clasificar','construir']){
   const pool=models.filter(q=>q.level===level&&q.mode===mode);
   assert.equal(pool.length,count);
   let state=emptyRotation();
   for(let i=0;i<count;i+=10){
    const game=selectRotation(pool,state,10);
    assert.equal(game.length,10);
    for(const q of game){
     assert(!seen.has(q.id));seen.add(q.id);
     state=recordRotation(state,q.id,false);
    }
   }
  }
 }
 assert.equal(seen.size,450);
});

test('Fracciones P2: recuperar las 450 decisiones publicadas y rechazar alteraciones',async()=>{
 const {currentCheckpoint,readNativeLedger,loadOperationalFront}=await import('./incremental-index.mjs');
 const f=currentCheckpoint().fronts.find(x=>x.scope.subtopic==='Fracciones');
 const [path]=f.ledger_paths;
 const data=await readNativeLedger(path);
 assert.equal(data.records.length,450);
 assert.equal(new Set(data.records.map(r=>r.evidence_fingerprint.round_position)).size,450);
 const {counts}=await loadOperationalFront(f);
 assert.deepEqual(counts,{selected:450,registered_pass:450,reusable:450,revalidation:0,review:0,new_pass:0});
 for(const mutate of [d=>d.decisions.pop(),d=>d.decisions[0][2]='33333332',d=>d.publication_evidence.deploy_status='FAIL']){
  const d=JSON.parse(readFileSync(path));mutate(d);
  await assert.rejects(readNativeLedger(path,k=>k===path?JSON.stringify(d):readFileSync(k)),/admission drift/);
 }
 await assert.rejects(readNativeLedger(path,k=>k===f.selection_paths[0]?'[]':readFileSync(k)),/source drift/);
});

test('Porcentajes P2 · reconstrucción por caso, contratos e identidad',async()=>{
 const {percentages}=await import('./percentages-games.mjs');
 const {inspect}=await import('./percentages-review.mjs');
 const {selectPercentages,reviewedPercentages}=await import('./percentages-selection.mjs');
 const rows=percentages();
 assert.equal(reviewedPercentages(indexEvidence).length,450);
 for(const {model:q} of rows){
  const altered=structuredClone(q);
  if(q.mode==='clasificar')altered.assertions[1].truth=!altered.assertions[1].truth;
  else if(q.mode==='construir')altered.steps[0].answerIndex=(q.steps[0].answerIndex+1)%4;
  else altered.expected='0';
  assert.throws(()=>inspect(altered));
 }
 rows[0].model.options[0]='0';
 assert.throws(()=>selectPercentages(rows));
});

test('Porcentajes P2: recuperar las 450 decisiones publicadas y rechazar alteraciones',async()=>{
 const {currentCheckpoint,readNativeLedger,loadOperationalFront}=await import('./incremental-index.mjs');
 const f=currentCheckpoint().fronts.find(x=>x.scope.subtopic==='Porcentajes');
 const [path]=f.ledger_paths;
 const data=await readNativeLedger(path);
 assert.equal(data.records.length,450);
 assert.equal(new Set(data.records.map(r=>r.evidence_fingerprint.round_position)).size,450);
 const {counts}=await loadOperationalFront(f);
 assert.deepEqual(counts,{selected:450,registered_pass:450,reusable:450,revalidation:0,review:0,new_pass:0});
 for(const mutate of [d=>d.decisions.pop(),d=>d.decisions[0][2]='33333332',d=>d.publication_evidence.deploy_status='FAIL']){
  const d=JSON.parse(readFileSync(path));mutate(d);
  await assert.rejects(readNativeLedger(path,k=>k===path?JSON.stringify(d):readFileSync(k)),/admission drift/);
 }
 await assert.rejects(readNativeLedger(path,k=>k===f.selection_paths[0]?'[]':readFileSync(k)),/source drift/);
});

test('STEM-02 visible B: novel stimuli, option permutations and stale keys',()=>{
 for(const [expression,expected] of [['18+25',43],['7×(8+3)',77],['92−35',57],['144÷12',12]]){
  const prompt='Calcula '+expression+'. ¿Cuál es el resultado?';
  for(let key=0;key<4;key++){
   const options=[expected-1,expected+1,expected+2].map(String);
   options.splice(key,0,String(expected));
   const item={id:'stem02-fixture',mode:'quiz',prompt,options,answerIndex:key};
   assert.equal(evaluateVisibleB(item).status,'VERIFIED',expression);
   assert.equal(evaluateVisibleB({...item,answerIndex:(key+1)%4}).status,'REVIEW');
   assert.equal(evaluateVisibleB({...item,prompt:'Calcula 90+90. ¿Cuál es el resultado?'}).status,'REVIEW');
   const duplicate=options.slice();
   duplicate[(key+1)%4]=String(expected*2)+'/2';
   assert.equal(evaluateVisibleB({...item,options:duplicate}).status,'REVIEW');
  }
 }
});

import {planStem03Overlap} from './criterion-impact.mjs';
test('STEM-03: bind workflow obligations to checkout and inventory',()=>{
 const run=(rows,read)=>planStem03Overlap('a'.repeat(40),rows,read);
 const item={id:'one',content_sha256:'b'.repeat(64)};
 const receipt=run([item,{...item,id:'two'}]);
 assert.equal(receipt.decision,'KEEP_DISTINCT_OBLIGATIONS');
 assert.equal(receipt.repeated_content_groups,1);
 assert.equal(new Set(receipt.jobs.map(j=>j.obligation)).size,2);
 assert.equal(receipt.reuse_authorized,false);
 assert.equal(receipt.new_pass,0);
 assert.throws(()=>run([item,item]),/identity/);
 assert.throws(()=>run([{...item,content_sha256:'stale'}]),/identity/);
 assert.notEqual(run([item]).inventory_sha256,run([{...item,id:'other'}]).inventory_sha256);
 for(const path of [".github/workflows/ci.yml", ".github/workflows/pages-docente.yml", "scripts/phuma-pair-identity.mjs", "scripts/phuma-pair-operations-index.mjs", "scripts/audit_stem_m0_overlap.py"]){
  const changed=run([item],p=>p===path?'changed':readFileSync(p));
  assert.equal(changed.decision,'REVIEW');
  assert.deepEqual(changed.changed,[path]);
 }
});

import {observeNativeM0} from './criterion-impact.mjs';
test('STEM-04: bind native M0 and reject stale, partial or substituted obligations',()=>{
 const checkout='a'.repeat(40);
 const shape=[
  ["build", null, ["bun", "run", "build"]],
  ["grafo", null, ["python3", "scripts/validate_modules.py"]],
  ["negativos_grafo", null, ["python3", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_validate_modules.py"]],
  ["inventario_tecnico", null, ["node", "scripts/test-inventory.mjs"]],
  ["inventario_individual", null, ["node", "--import", "./scripts/ts-resolve.mjs", "scripts/test-inventory-items.mjs"]],
  ["auditoria_seleccion", null, ["node", "scripts/test-selection-audit.mjs"]],
  ["oraculos_seleccion", null, ["node", "scripts/check-selection-oracles.mjs"]],
  ["negativos_runner", null, ["python3", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_qa_m0.py"]],
  ["negativos_verificador_estado", null, ["python3", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_verify_state.py"]],
  ["evidencia_baseline_estado", null, ["python3", "scripts/verify_state.py", "--baseline"]],
  ["contratos_y_mutaciones_fixtures", null, ["node", "scripts/test-content-contracts.mjs"]],
  ["trazabilidad_editorial", null, ["python3", "scripts/validate_editorial_review.py"]],
  ["negativos_editoriales", null, ["python3", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_editorial_review.py"]],
  ["familias", null, ["node", "scripts/check-family-evidence.mjs"]],
  ["cuarentena", null, ["node", "scripts/test-quarantine.mjs"]],
  ["lint", null, ["bunx", "eslint", ".", "--rule", "prettier/prettier: off"]],
  ["auditoria_contenido_existente", null, ["bun", "run", "audit:content"]],
  ["contratos_lock_negativos", null, ["python3", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_check_m0_contract_lock.py"]],
  ["estado_y_contratos", null, ["python3", "scripts/check_m0_contract_lock.py"]],
  ["inventario_por_item_y_calidad", null, ["node", "--import", "./scripts/ts-resolve.mjs", "scripts/test-audit-m0-baseline-quality.mjs"]],
  ["regresion_suite_existente", null, ["bun", "run", "test"]],
  ["regresion_y_funcional", "regresion_suite_existente", ["bun", "run", "test"]],
  ["mutaciones_m0_integracion_y_progreso", null, ["node", "--import", "./scripts/ts-resolve.mjs", "scripts/test-m0-critical-mutations.mjs"]],
  ["mutacion_critica", "mutaciones_m0_integracion_y_progreso", ["node", "--import", "./scripts/ts-resolve.mjs", "scripts/test-m0-critical-mutations.mjs"]],
  ["seguridad_estatica_cliente", null, ["node", "scripts/security-client-audit.mjs"]],
  ["privacidad_estatica_negativos", null, ["node", "scripts/privacy-m0-static.mjs", "--test"]],
  ["dependencias_produccion", null, ["bun", "audit", "--production"]],
  ["dependencias_completas", null, ["bun", "audit"]],
  ["seguridad_mutaciones_fixture", null, ["node", "scripts/security-client-audit.mjs", "--test"]],
  ["seguridad_y_privacidad", null, ["node", "scripts/privacy-m0-static.mjs"]],
  ["verificador_independiente_de_estado", null, ["python3", "scripts/verify_state.py", "--closure"]]
 ];
 const receipt={module:'M0',revision:checkout,version:3,status:'PASS',
  stages:shape.map(([name,origin,command])=>({name,required:true,status:'PASS',exit_code:0,command,
   seconds:origin?0:1,...(origin?{shared_execution_from:origin}:{})}))};
 const run=r=>observeNativeM0(checkout,()=>JSON.stringify(r));
 const failed=structuredClone(receipt);
 failed.status='FAIL';
 Object.assign(failed.stages[0],{status:'FAIL',exit_code:1,stderr:'private text src/test/reading.test.ts:9 src/test/reading.test.ts:8'});
 const diagnostic=run(failed);
 assert.equal(diagnostic.decision,'REVIEW_FULL_NATIVE_SCOPE');
 assert.equal(diagnostic.dispatch_authorized,false);
 assert.equal(diagnostic.reuse_authorized,false);
 assert.deepEqual(diagnostic.failed_stages,[{name:'build',code:1,files:['src/test/reading.test.ts']}]);
 assert.equal(run({...failed,revision:'b'.repeat(40)}).failed_stages,undefined);
 assert.equal(run({...failed,stages:failed.stages.slice(1)}).failed_stages,undefined);
 assert.equal(run(receipt).decision,'OBSERVED_NATIVE_M0');
 assert.equal(run(receipt).reuse_authorized,false);
 assert.equal(observeNativeM0(checkout,()=>{throw Error('unavailable')}).decision,'REVIEW_FULL_NATIVE_SCOPE');
 for(const mutate of [r=>r.revision='b'.repeat(40),r=>r.stages.pop(),r=>r.stages[1]=r.stages[0],
  r=>r.stages[0].status='FAIL',r=>r.stages[0].exit_code=1,r=>r.stages.find(x=>x.shared_execution_from).shared_execution_from='build',r=>r.stages[0].command=['other']]){
  const bad=structuredClone(receipt);
  mutate(bad);
  assert.equal(run(bad).decision,'REVIEW_FULL_NATIVE_SCOPE');
  assert.equal(run(bad).dispatch_authorized,false);
 }
});

import {createHash as stem05Crypto} from 'node:crypto';

import {planStem05Review} from './criterion-impact.mjs';
test('STEM-05: compare sources and dependencies without granting reuse',()=>{
 const checkout='b'.repeat(40);
 const h='a'.repeat(64);
 const sha=value=>stem05Crypto('sha256').update(JSON.stringify(value)).digest('hex');
 const row={id:'id',content_sha256:h,live_content_sha256:h,criteria:Object.fromEntries([...'ABCDEFGH'].map(k=>[k,
  {criteria_revision:'7.11',content_sha256:h,dependency_sha256:h,status:'MISSING_7_11',source_hashes:[],source_set_sha256:null}]))};
 const front={entries:[row],criterion_evidence_index:[row],current_dependency_hashes:{test:h}};
 const reference={repository:'c2melendez/desafio-gramatical',checkout:'5c0418c5133bc4f4e5c783d9a601ac11805a4593',reference:{artifact:123,sha256:'45083ef5324be15efacbc986b3aac575923633923c4eaa1f7e6a4ff810c38727'},
  groups:[Object.fromEntries([...'ABCDEFGH'].map(k=>[k,sha([['id',h,h,'MISSING_7_11',null,[]]])]))],
  dependency_sha256:sha([[['test',h]]])};
 const run=(f=front,r=reference)=>planStem05Review(checkout,[f],()=>JSON.stringify({stem_revalidation_20261227_05:r}));
 assert.equal(run().reason,'MATCHED_WITH_RESIDUALS');
 assert.equal(run().reuse_authorized,false);
 assert.equal(run().decision,'REVIEW_FULL_NATIVE_SCOPE');
 assert.equal(run(front,{...reference,dependency_sha256:h}).reason,'DEPENDENCY_CHANGED');
 assert.deepEqual(run(front,{...reference,groups:[{...reference.groups[0],B:h}]}).changed,[[0,'B']]);
 assert.equal(run(front,{...reference,checkout:checkout.replace(/b/g,'c')}).reason,'INVALID_OR_MISSING_EVIDENCE');
 for(const change of [f=>f.entries=[],f=>delete f.criterion_evidence_index[0].criteria.H,
  f=>{f.entries.push(row);f.criterion_evidence_index.push(row)},
  f=>f.criterion_evidence_index[0].criteria.A.source_hashes.push({source_ref:'test',source_sha256:h})]){
  const f=structuredClone(front);change(f);
  assert.equal(run(f).reason,'INVALID_OR_MISSING_EVIDENCE');
 }
});

test('STEM-14: queue preserves full and partial reports across bounded writes',async()=>{
 const {writeQueue}=await import('./incremental-index.mjs');
 const fronts=Array.from({length:24},(_,i)=>({id:i,text:'á"\n'.repeat(1024),review:false}));
 for(const report of [{fronts,macro:{n:10800},absent:undefined},{scope:'partial',fronts,front_errors:['error'],macro:null},{fronts:[]}]){
  const parts=[];
  await writeQueue(report,{write(chunk,done){parts.push(chunk);setImmediate(done)}});
  assert.equal(parts.join(''),JSON.stringify(report)+'\n');
  assert.ok(parts.every(part=>part.length<9000));
 }
 await assert.rejects(writeQueue({fronts:null},{write(_,cb){cb()}}),/Expected queue fronts/);
 await assert.rejects(writeQueue({fronts},{write(_,cb){cb(Error('write failed'))}}),/write failed/);
});
