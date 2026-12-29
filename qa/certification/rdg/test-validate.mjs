import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectPlan,validateArchitecture,validatePlan,validateUniReview,sha} from './validate.mjs';
const schema=n=>JSON.parse(readFileSync(new URL(n+'.schema.json',import.meta.url),'utf8'));
const schemas={arch:schema('architecture'),plan:schema('plan')},h='a'.repeat(64);
const scope={area:'fixture',topic:'fixture',subtopic:'fixture'},ctx={catalogHash:h,sourceHash:h,archHash:h,rows:[{...scope,mode:'quiz',level:'principiante'}],documents:[{id:'s',sha256:h,pages:2,role:'official-primary'}]};
function fixture(){
 const a={schema_version:'7.8',catalog_sha256:h,source_manifest_sha256:h,components:[{id:'c',decision:'REUSE',purpose:'fixture',acceptance:'fixture'}],blocks:[{block_id:'b',reason:'fixture',depends_on:[],subtopics:[scope]}]};
 const p={schema_version:'7.8',block_id:'b',architecture_sha256:h,catalog_sha256:h,source_manifest_sha256:h,route_specs:[{scope,sources:[{source_id:'s',sha256:h,pages:[1],finding:'fixture'}],didactic_evidence:[{url:'https://example.invalid',accessed_at:'fixture',finding:'fixture',limitations:'fixture'}],objectives:[{id:'o',statement:'fixture',operation:'fixture',depth:'fixture',source_refs:['s'],classification:'PHUMA'}],foundations:['fixture'],bridges:['fixture'],common_errors:['fixture'],activities:[{id:'a',objective_ids:['o'],function:'fixture',interaction:'fixture',representation:'fixture',prompt:'fixture',expected_reasoning:'fixture',feedback:'fixture',help:'fixture',acceptance:'fixture'}],worked_examples:['fixture'],transfer_tasks:[{prompt:'fixture',solution:'fixture',oracle:'fixture',objective_ids:['o']}],games:[{mode:'quiz',level:'principiante',objective_ids:['o'],operation:'fixture'}],acceptance:['fixture']}]};
 const external={status:'CALIBRACION_CUALITATIVA',searches:[{query:'fixture',date:'2026-11-25',channel:'fixture',results_reviewed:2,finding:'fixture'}],resources:['r1','r2'].map(id=>({id,url:'https://example.invalid/'+id,title:'fixture',producer:id,lineage:id,kind:'SIMULACRO',scope:'PHUMA',access:'CONSULTADO',locator:'fixture',finding:'fixture',quality:'fixture',limitations:'fixture',decision:'REFUERZA'})),coverage_note:'fixture',stop_reason:'fixture',limitations:'fixture',profiles:['principiante','intermedio','avanzado'].map(level=>({level,official_anchor_ids:['s'],external_resource_ids:['r1'],operation:'fixture',reasoning_steps:'fixture',prerequisites:'fixture',representations:'fixture',reading_load:'fixture',distractors:'fixture',format:'fixture',autonomy:'fixture',time_basis:'estimate fixture',phuma_relation:level==='avanzado'?'COMPARABLE':'PREPARATORIO',original_example:'fixture',decision:'fixture'})),decisions:[{objective_ids:['o'],resource_ids:['r1'],official_anchor_ids:['s'],action:'REFUERZA',rationale:'fixture'}]};
 p.route_specs[0].external_research=external;
 return {a,p};
}
test('synthetic valid plan',()=>{const {a,p}=fixture();assert.equal(validatePlan(p,a,ctx,schemas),true)});
test('stale source',()=>{const {a,p}=fixture();p.source_manifest_sha256='b'.repeat(64);assert.throws(()=>validatePlan(p,a,ctx,schemas),/stale/)});
test('incomplete catalog',()=>{const {a}=fixture();assert.throws(()=>validateArchitecture(a,{...ctx,rows:[...ctx.rows,{...scope,subtopic:'other'}]},schemas),/exactly/)});
test('empty design',()=>{const {a,p}=fixture();p.route_specs=[];assert.throws(()=>validatePlan(p,a,ctx,schemas))});
test('unknown objective',()=>{const {a,p}=fixture();p.route_specs[0].activities[0].objective_ids=['missing'];assert.throws(()=>validatePlan(p,a,ctx,schemas),/unknown objective/)});
test('missing transfer',()=>{const {a,p}=fixture();p.route_specs[0].transfer_tasks=[];assert.throws(()=>validatePlan(p,a,ctx,schemas))});
test('invalid source page',()=>{const {a,p}=fixture();p.route_specs[0].sources[0].pages=[3];assert.throws(()=>validatePlan(p,a,ctx,schemas),/source/)});
test('incomplete games',()=>{const {a,p}=fixture();p.route_specs[0].games[0].mode='other';assert.throws(()=>validatePlan(p,a,ctx,schemas),/mapping/)});
test('missing dependency',()=>{const {a}=fixture();a.blocks[0].depends_on=['missing'];assert.throws(()=>validateArchitecture(a,ctx,schemas),/dependency/)});
test('rejects absent complementary research',()=>{const {a,p}=fixture();delete p.route_specs[0].external_research;assert.throws(()=>validatePlan(p,a,ctx,schemas),/external_research/)});
test('rejects inaccessible calibration source',()=>{const {a,p}=fixture();p.route_specs[0].external_research.resources[0].access='SIN_ACCESO';assert.throws(()=>validatePlan(p,a,ctx,schemas),/inaccessible/)});
test('rejects copied lineages as independent',()=>{const {a,p}=fixture();p.route_specs[0].external_research.resources[1].lineage='r1';assert.throws(()=>validatePlan(p,a,ctx,schemas),/lineages/)});
test('accepts documented limited evidence',()=>{const {a,p}=fixture();const r=p.route_specs[0].external_research;r.status='LIMITADA';r.resources=[];for(const x of r.profiles)x.external_resource_ids=[];r.decisions[0].resource_ids=[];assert.equal(validatePlan(p,a,ctx,schemas),true)});
test('rejects missing difficulty level',()=>{const {a,p}=fixture();p.route_specs[0].external_research.profiles.pop();assert.throws(()=>validatePlan(p,a,ctx,schemas),/three levels/)});
test('rejects ungrounded official anchor',()=>{const {a,p}=fixture();p.route_specs[0].external_research.profiles[0].official_anchor_ids=['r1'];assert.throws(()=>validatePlan(p,a,ctx,schemas),/official anchors/)});
test('rejects external decision for unknown objective',()=>{const {a,p}=fixture();p.route_specs[0].external_research.decisions[0].objective_ids=['other'];assert.throws(()=>validatePlan(p,a,ctx,schemas),/unknown objective/)});

// Validate the actual P0 candidate against the repository catalog and source bytes, not synthetic fixtures.
import {execFileSync} from 'node:child_process';
test('P0 actual architecture and MAT-ARIT-01 plan',()=>{
 for(const path of ['--architecture','qa/certification/rdg/plans/MAT-ARIT-01.json']){
  const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs',path],{encoding:'utf8'}));
  assert.equal(result.status,'PASS_STRUCTURAL');
  console.log(JSON.stringify(result));
 }
});

test('independent route does not weaken legacy full-block validation',()=>{
 const {a,p}=fixture(),other={...scope,subtopic:'other'},context={...ctx,rows:[...ctx.rows,{...other,mode:'quiz',level:'principiante'}]};
 a.blocks[0].subtopics.push(other);
 assert.throws(()=>validatePlan(p,a,context,schemas),/cover block exactly/);
 p.route_scope=scope;assert.equal(validatePlan(p,a,context,schemas),true);
 p.route_scope=other;assert.throws(()=>validatePlan(p,a,context,schemas),/declared independent route exactly/);
 p.route_scope={...scope,subtopic:'outside'};assert.throws(()=>validatePlan(p,a,context,schemas),/outside block/);
 p.route_scope=scope;p.route_specs.push({...p.route_specs[0],scope:other});
 assert.throws(()=>validatePlan(p,a,context,schemas),/declared independent route exactly/);
 p.route_specs.pop();p.route_specs[0].games=[];
 assert.throws(()=>validatePlan(p,a,context,schemas));
});
test('P0 actual independent subtopic candidates; no block completion claim',()=>{
 for(const path of ['qa/certification/rdg/plans/ESPANOL-01-Idea-principal.json','qa/certification/rdg/plans/ESPANOL-01-Inferencias.json','qa/certification/rdg/plans/NATURALES-01-Celula.json','qa/certification/rdg/plans/ESPANOL-01-Lectura-critica.json','qa/certification/rdg/plans/NATURALES-01-Genetica.json']){
  const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs',path],{encoding:'utf8'}));
  assert.equal(result.status,'PASS_STRUCTURAL');assert.equal(result.subtopics,1);
  assert.match(result.scope,/block not certified/);console.log(JSON.stringify(result));
 }
});

test('UNI candidate covers four actual Cell objectives; historical plan is not modified or promoted',()=>{
 const p=JSON.parse(readFileSync('qa/certification/rdg/plans/NATURALES-01-Celula-R3-UNI-candidate.json','utf8')),r=p.route_specs[0];
 assert.equal(validateUniReview(r).profiles,4);
 const historical=JSON.parse(readFileSync('qa/certification/rdg/plans/NATURALES-01-Celula.json','utf8'));
 const {uni_review,...original}=r;assert.deepEqual(original,historical.route_specs[0]);
 assert.equal(uni_review.research[0].status,'NOT_VERIFIED');
 for(const mutate of [
  r=>delete r.uni_review,
  r=>r.uni_review.profiles.pop(),
  r=>r.uni_review.profiles[0].alternatives.pop(),
  r=>r.uni_review.profiles[0].links=[],
  r=>r.uni_review.profiles[0].sequence.pop(),
  r=>r.uni_review.profiles[0].accessibility.keyboard='',
  r=>r.uni_review.research[0].status='CONSULTED'
 ]){const q=structuredClone(r);mutate(q);assert.throws(()=>validateUniReview(q),/UNI/);}
 const out=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs','qa/certification/rdg/plans/NATURALES-01-Celula-R3-UNI-candidate.json','--uni'],{encoding:'utf8'}));
 assert.equal(out.uni[0].profiles,4);assert.match(out.uni[0].scope,/no learning/);
});
test('UNI normative scope remains the entire existing 90-route catalog',()=>{
 const a=JSON.parse(readFileSync('qa/certification/rdg/architecture.json','utf8'));
 const rows=a.blocks.flatMap(b=>b.subtopics);
 assert.equal(rows.length,90);assert.equal(new Set(rows.map(r=>JSON.stringify([r.area,r.topic,r.subtopic]))).size,90);
 assert.deepEqual(Object.fromEntries([...new Set(rows.map(r=>r.area))].map(area=>[area,rows.filter(r=>r.area===area).length])),{matematicas:22,espanol:21,naturales:19,sociales:20,blandas:8});
});

test('Proporciones independent candidate: structural UNI profile and no block completion claim',()=>{
 const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs','qa/certification/rdg/plans/MATEMATICAS-01-Proporciones.json','--uni'],{encoding:'utf8'}));
 assert.equal(result.status,'PASS_STRUCTURAL');assert.equal(result.subtopics,1);assert.equal(result.uni[0].profiles,7);
});

// Existing UNI validator: readiness of the published route is separate from C09 or item admission.
test('Genética: eight UNI objectives and exact published route contract dependencies',async()=>{
 const {scopedReviewDependency}=await import('./route-scope-compatibility.mjs');
 const p=JSON.parse(readFileSync('qa/certification/rdg/plans/NATURALES-01-Genetica.json','utf8'));
 assert.equal(validateUniReview(p.route_specs[0]).profiles,8);
 const c=JSON.parse(readFileSync('qa/certification/rdg/contracts/NATURALES-01-Genetica-R1.json','utf8'));
 assert.deepEqual(c.objective_ids,p.route_specs[0].objectives.map(o=>o.id));
 assert.equal(c.status,'RDG_READY');assert.equal(c.teacher_status,'PENDING');assert.equal(c.empirical_status,'NOT_RUN');
 for(const [path,digest] of Object.entries(c.dependency_hashes)){
  const bytes=(path===c.route_path||path==="src/components/review/ReviewEntry.tsx")?scopedReviewDependency(c.block_id,path,digest):readFileSync(path);
  assert.equal(sha(bytes),digest,path);
 }
 const bytes=readFileSync(c.evidence_ref),e=JSON.parse(bytes);
 assert.equal(sha(bytes),c.gate_evidence.observed_browser_evidence_sha256);
 assert.equal(e.checkout,c.gate_evidence.pages_sha);assert.equal(e.publication.marker,e.checkout);
 assert.equal(e.G.records.length,27);assert.ok(e.G.records.every(r=>r.signals.length===0));
 assert.equal(e.G.comparisons,27*(40500+2093+144-1));
 assert.equal(e.M4.records.length,4);assert.ok(e.M4.records.every(r=>r.guided===8&&r.transfer===8&&!r.answerPersistence&&r.resume));
 assert.equal(e.new_pass,0);
});

test('STEM-06 reconciles scoped native gates and isolates mismatched evidence',async()=>{
 const {validationInputs,reconcileContinuity}=await import('./validate.mjs');
 const {currentCheckpoint}=await import('./incremental-index.mjs');
 const inputs=await validationInputs();
 const {fronts}=currentCheckpoint();
 const checkpoint=JSON.parse(readFileSync('qa/certification/batch-state.json')).rdg_continuity.current_checkpoint;
 const observe=(list,files={})=>reconcileContinuity(inputs,null,p=>
  p===checkpoint?Buffer.from(JSON.stringify({fronts:list})):files[p]??readFileSync(p));
 const report=await observe(fronts);
 assert.equal(report.results.length+report.errors.length,fronts.length);
 assert.equal(report.registered+report.unregistered,report.catalog);
 assert.equal(report.new_pass,0);
 assert.equal(report.queue_checked,false);
 const historical=JSON.parse(readFileSync('qa/certification/rdg/continuity-v234.json')).fronts;
 const vocab=historical.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const idea=historical.find(f=>f.scope.subtopic==='Idea principal');
 const c=JSON.parse(readFileSync(vocab.contract_path));
 const p0={block_id:vocab.block_id,scope:vocab.scope,phase:'P0'};
 const initial=await observe([p0,idea]);
 const wrong=await observe([{...p0,block_id:'NATURALES-01'},idea]);
 assert.equal(wrong.errors.length,1);
 assert.deepEqual(wrong.results.map(r=>r.scope),[idea.scope]);
 assert.equal(initial.results[0].plan,'UNKNOWN');
 assert.equal(initial.results[0].route,'UNKNOWN');
 assert.equal(initial.results[1].publication,'HISTORICAL_ONLY');
 assert.equal(initial.results[1].selection,'NOT_INDEXED');
 for(const edit of [
  {phase:'P3'},{phase:'P1'},{rdg_status:'PENDING'},{selection_paths:[]},
  {contract_path:idea.contract_path},{plan_path:idea.plan_path}
 ]){
  const r=await observe([{...vocab,...edit},idea]);
  assert.equal(r.errors.length,1);
  assert.deepEqual(r.errors[0].scope,vocab.scope);
  assert.deepEqual(r.results.map(x=>x.scope),[idea.scope]);
 }
 for(const files of [
  {[c.evidence_ref]:Buffer.from('{}')},
  {[c.data_path]:Buffer.from('changed')},
  {[vocab.contract_path]:Buffer.from(JSON.stringify({...c,gate_evidence:{...c.gate_evidence,pages_run:0}}))},
 ]){
  const r=await observe([vocab],files);
  assert.equal(r.errors.length,1);
  assert.equal(r.new_pass,0);
 }
 await assert.rejects(observe([vocab,vocab]),/duplicate front/);
 await assert.rejects(reconcileContinuity(inputs,{macro:{checkout:'0'.repeat(40)}}),/foreign queue/);
});

test('STEM-06 distinguishes recovered P0, missing scopes and isolated plan drift',async()=>{
 const {validationInputs,reconcileContinuity,key}=await import('./validate.mjs');
 const {currentCheckpoint}=await import('./incremental-index.mjs');
 const inputs=await validationInputs();
 const pointer=JSON.parse(readFileSync('qa/certification/batch-state.json')).rdg_continuity.current_checkpoint;
 const p0=JSON.parse(readFileSync('qa/certification/rdg/continuity-v235.json')).fronts.filter(f=>f.plan_origin);
 const observe=fronts=>reconcileContinuity(inputs,null,p=>p===pointer?Buffer.from(JSON.stringify({fronts})):readFileSync(p));
 const real=await reconcileContinuity(inputs);
 const catalog=new Set(inputs.ctx.rows.map(key));
 const registered=currentCheckpoint().fronts.map(f=>key(f.scope));
 assert.deepEqual(new Set([...registered,...real.unregistered_scopes.map(r=>key(r.scope))]),catalog);
 assert.equal(real.unregistered_scopes.length+registered.length,catalog.size);
 assert.ok(real.unregistered_scopes.every(r=>r.phase==='UNKNOWN'&&r.action==='RECOVER_EVIDENCE'));
 const recovered=await observe(p0);
 assert.deepEqual(recovered.errors,[]);
 assert.equal(recovered.results.length,4);
 for(const r of recovered.results){
  assert.equal(r.plan,'STRUCTURAL_ONLY');
  assert.equal(r.design_gate,'REVIEW_REQUIRED');
  assert.equal(r.route,'UNKNOWN');
  assert.equal(r.selection,'NOT_INDEXED');
  assert.equal(r.plan_sha256,p0.find(f=>key(f.scope)===key(r.scope)).plan_sha256);
 }
 assert.equal(recovered.results.filter(r=>r.calibration==='LIMITADA').length,2);
 for(const patch of [{plan_sha256:'0'.repeat(64)},{plan_sha256:null},{plan_path:null},{plan_path:p0[1].plan_path}]){
  const result=await observe([{...p0[0],...patch},...p0.slice(1)]);
  assert.equal(result.errors.length,1);
  assert.deepEqual(result.results,recovered.results.slice(1));
  assert.deepEqual(result.unregistered_scopes,recovered.unregistered_scopes);
  assert.equal(result.new_pass,0);
 }
 const legacy={...p0[0]};delete legacy.plan_origin;delete legacy.plan_sha256;
 assert.equal((await observe([legacy])).results[0].plan,'STRUCTURAL_ONLY');
});

test('STEM-07: reject broken Cell provider subdecisions and missing guided links',async()=>{
 const {cellProviderProjection}=await import('./incremental-index.mjs');
 const {scienceCE01FullCandidatePool:pool}=await import('../../../src/lib/science-cell-ce01-provider.ts');
 const bytes=readFileSync('qa/certification/rdg/plans/NATURALES-01-Celula.json');
 const projection=cellProviderProjection(bytes,pool);
 assert.deepEqual(projection.checks,{quiz_options:600,construction_choices:1200,classification_statements:450,classification_feedback:150});
 for(const mode of ['quiz','construir','clasificar']){
  const corrupt=(...args)=>pool(...args).map(q=>q.mode===mode?{...q,assertions:[],causalFeedback:null}:q);
  assert.throws(()=>cellProviderProjection(bytes,corrupt),/feedback|classification/);
 }
 const plan=JSON.parse(bytes);
 plan.route_specs[0].activities[0].id='';
 assert.throws(()=>cellProviderProjection(JSON.stringify(plan),pool),/guided/);
});

test('STEM-14: ordinary structural validity cannot substitute for explicit UNI evidence',async()=>{
 const {currentCheckpoint,reviewSuccessors}=await import('./incremental-index.mjs');
 const inputs=await (await import('./validate.mjs')).validationInputs();
 const run=read=>reviewSuccessors(currentCheckpoint(),inputs,read);
 const rows=await run();
 assert.deepEqual(rows.map(x=>x.reason||x.profiles),[4,8]);
 assert.deepEqual(rows.map(x=>x.impacted.length),[2,0]);
 assert.equal(rows[1].bridge_before_prediction,false);
 assert.ok(rows.every(x=>!x.same_plan&&!x.promotion_authorized&&x.new_pass===0));
 for(const file of [rows[0].contract,rows[0].evidence,rows[0].plan]){
  const [bad,good]=await run(path=>path===file?Buffer.concat([readFileSync(path),Buffer.from(' ')]):readFileSync(path));
  assert.match(bad.reason,/foreign|unreviewed/);
  assert.deepEqual(good,rows[1]);
 }
 const {p,a}=fixture();
 assert.deepEqual([...inspectPlan(p,a,ctx,schemas).values()],[null]);
 assert.throws(()=>inspectPlan(p,a,ctx,schemas,true),/UNI profile required/);
 p.route_specs[0].uni_review={policy:'wrong'};
 assert.throws(()=>inspectPlan(p,a,ctx,schemas),/UNI/);
});

test('UNI: tres identificadores de un mismo diseño no son tres alternativas',()=>{
 const plan=JSON.parse(readFileSync('qa/certification/rdg/plans/NATURALES-01-Celula-R3-UNI-candidate.json','utf8'));
 const route=plan.route_specs[0],family=route.uni_review.profiles[0];
 const [a,b,c]=family.alternatives;
 assert.equal(validateUniReview(route).profiles,4);
 const alias={...a,id:c.id,design:'  '+a.design.toUpperCase().normalize('NFD').replaceAll(' ','  ')+' '};
 family.alternatives=[a,b,alias];
 assert.throws(()=>validateUniReview(route),/UNI distinct designs/);
 family.alternatives=[a,b,c,{...alias,id:'extra'}];
 assert.equal(validateUniReview(route).profiles,4);
 family.alternatives=[a,b,c].map(x=>({...x,simulation:true}));
 assert.throws(()=>validateUniReview(route),/UNI non-simulation/);
});

test('Fracciones independent candidate: structural UNI profile and no block completion claim',()=>{
 const result=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','qa/certification/rdg/validate.mjs','qa/certification/rdg/plans/MATEMATICAS-01-Fracciones.json','--uni'],{encoding:'utf8'}));
 assert.equal(result.status,'PASS_STRUCTURAL');assert.equal(result.subtopics,1);assert.equal(result.uni[0].profiles,6);
});

import {buildBatches,reconcileWork} from './production-batches.mjs';
test('STEM-11: reconcile separate decisions and resume without duplicate work',()=>{
 const tasks11=Array.from({length:901},(_,i)=>({id:'op-'+i,hash:'a'.repeat(64),scope:'x',family:'op',stage:'COMPLETE_CRITERIA',criteria:['B']}));
 const plan11=buildBatches(tasks11),records=tasks11.map(t=>({id:t.id,content_sha256:t.hash,decision:t.id==='op-1'?'HOLD':'REVIEW'}));
 const run11=(p=plan11,prior=[])=>reconcileWork(tasks11,p,records,()=>['quiz','basico'],prior);
 assert.deepEqual(plan11.batches.map(b=>b.items.length),[450,450,1]);
 assert.throws(()=>buildBatches([...tasks11,tasks11[0]]),/identity/);
 assert.throws(()=>buildBatches(tasks11,451),/batch limit/);
 const full=run11(),resume=run11(plan11,full.rows.slice(0,451));
 assert.deepEqual(full.receipt.partitions.map(p=>p.size),[450,450,1]);
 assert.deepEqual(resume.rows,full.rows);
 assert.equal(resume.receipt.recovered,451);
 assert.deepEqual(resume.receipt.partitions.map(p=>p.size),[450]);
 assert.equal(full.receipt.new_pass,0);
 assert.equal(full.receipt.shared_decisions,false);
 assert.throws(()=>run11(plan11,[full.rows[0],full.rows[0]]),/duplicate/);
 assert.throws(()=>run11(plan11,[{...full.rows[0],fingerprint:'bad'}]),/stale/);
 const bad=structuredClone(plan11);
 bad.batches[0].family='other';
 assert.throws(()=>run11(bad),/incompatible/);
 assert.throws(()=>run11({...plan11,batches:plan11.batches.slice(1)}),/union/);
 const split=reconcileWork(tasks11,plan11,records,id=>['quiz',id==='op-1'?'alto':'basico']);
 assert.equal(split.receipt.partitions.filter(p=>p.level==='alto')[0].size,1);
 assert.equal(split.rows.filter((r,i)=>r.fingerprint!==full.rows[i].fingerprint).length,1);
});
