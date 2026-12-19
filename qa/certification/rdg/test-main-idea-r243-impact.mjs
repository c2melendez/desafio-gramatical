import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observeIdeaImpact,verifyIdeaImpact,buildSelectionCandidate,verifySelectionCandidate,simulateIdeaPool,sha256Json,successorCandidates,PATHS} from './main-idea-r243-impact.mjs';

const selection=JSON.parse(readFileSync(PATHS.selection,'utf8'));
const impact=observeIdeaImpact({selection});

test('Idea principal R243 impacto por ID y huella: 36 sucesores, 138 visibles cambian, sin PASS ni activación',()=>{
 const summary=verifyIdeaImpact(impact,{selection});
 assert.deepEqual(summary,{quiz_items:150,base_items:45,m2_items:55,m3_items:50,baseline_reproduced:150,successors:36,successor_key_changed:19,successor_key_preserved:17,successor_passage_changed:0,base_live_changed:36,base_live_unchanged:9,m2_live_changed:53,m2_live_unchanged:2,m3_live_changed:49,m3_live_unchanged:1,visible_changed:138,visible_unchanged:12,designs_total:45,designs_review_required:19,designs_reusable:17,new_pass:0,active:false});
 for(const r of impact.records){
  assert.equal(r.changed_live,r.before_live_hash!==r.after_live_hash,r.id);
  assert.equal(r.changed_visible,r.before_visible_sha256!==r.after_visible_sha256,r.id);
  if(r.mode!=='BASE')assert.equal(r.changed_live,r.touched_roots.length>0,r.id);
  if(!r.changed_live)assert.deepEqual(r.changed_fields,[],r.id);
 }
 for(const r of impact.successors){
  assert.equal(r.level,impact.records.find(x=>x.id===r.id).level);
  assert.notEqual(r.predecessor_sha256,r.successor_sha256,r.id);
  if(r.key_changed)assert.ok(r.changed_fields.includes('options'),r.id);
 }
 assert.equal(impact.successors.filter(r=>r.passage_changed).length,0);
});

test('Idea principal R243 selección candidata: 36 huellas sucesoras, contrato y objetivos intactos, selección activa sin tocar',()=>{
 const candidate=buildSelectionCandidate({impact,selection});
 assert.deepEqual(verifySelectionCandidate(candidate,{impact,selection}),{items:36,changed:36,active_selection_untouched:true});
 assert.deepEqual(candidate.rdg_contract,selection.rdg_contract);
 assert.deepEqual(candidate.subtopic_scope,selection.subtopic_scope);
 assert.deepEqual(candidate.items.map(x=>x.id),selection.items.map(x=>x.id));
 assert.deepEqual(candidate.items.map(x=>x.objective_ids),selection.items.map(x=>x.objective_ids));
 assert.equal(candidate.previous_selection,PATHS.selection);
 const successors=new Map(impact.successors.map(r=>[r.id,r]));
 for(const item of candidate.items)assert.equal(item.content_sha256,successors.get(item.id).successor_sha256,item.id);
 // La selección activa conserva las huellas predecesoras: la vista previa no se cableó.
 const active=JSON.parse(readFileSync(PATHS.selection,'utf8'));
 for(const item of active.items)assert.equal(item.content_sha256,successors.get(item.id).predecessor_sha256,item.id);
});

test('Idea principal R243: rechaza omisión, PASS, activación, huella vieja, visible falso y contrato alterado',()=>{
 const clone=()=>structuredClone(impact);
 let bad=clone();bad.records.pop();
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|Conteo/);
 bad=clone();bad.summary.active=true;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/PASS o activación|no coincide/);
 bad=clone();bad.summary.new_pass=1;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/PASS o activación|no coincide/);
 bad=clone();bad.successors[0].successor_sha256=bad.successors[0].predecessor_sha256;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|idéntico/);
 bad=clone();bad.successors[0].changed_fields=[];
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|sin cambio material/);
 bad=clone();bad.successors[0].passage_changed=true;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|pasaje/);
 bad=clone();bad.records[0].changed_visible=!bad.records[0].changed_visible;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|visible/);
 bad=clone();bad.summary.m2_live_changed=55;
 assert.throws(()=>verifyIdeaImpact(bad,{selection}),/no coincide|M2/);
 const candidate=buildSelectionCandidate({impact,selection});
 let x=structuredClone(candidate);
 x.items[0].content_sha256=impact.successors.find(r=>r.id===x.items[0].id).predecessor_sha256;
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no coincide/);
 x=structuredClone(candidate);x.items[1].content_sha256=x.items[0].content_sha256;
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no coincide/);
 x=structuredClone(candidate);x.items.pop();
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no coincide/);
 x=structuredClone(candidate);x.items[0].objective_ids=['IP-01'];
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no coincide|Objetivos/);
 x=structuredClone(candidate);x.rdg_contract.route_path='src/routes/index.tsx';
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no coincide|Contrato/);
 x=structuredClone(candidate);x.applied=true;
 assert.throws(()=>verifySelectionCandidate(x,{impact,selection}),/no puede aplicar/);
});

test('Idea principal R243: el detector reacciona a un cambio material de un sucesor',()=>{
 const pool=new Map(successorCandidates().map(q=>[q.id,q]));
 const row=impact.successors.find(r=>r.key_changed);
 const changed=new Map([[row.id,{...pool.get(row.id),question:pool.get(row.id).question+' Cambio material de prueba.'}]]);
 const before=simulateIdeaPool(new Map()),after=simulateIdeaPool(changed);
 const bmap=new Map(before.map(q=>[q.id,sha256Json(q)])),amap=new Map(after.map(q=>[q.id,sha256Json(q)]));
 const material=impact.records.filter(r=>bmap.get(r.id)!==amap.get(r.id));
 assert.ok(material.length>0,'el detector debe reaccionar a un cambio material');
 assert.ok(material.every(r=>r.id===row.id||r.sources.includes(row.id)));
 assert.ok(material.length<=impact.summary.quiz_items);
});
