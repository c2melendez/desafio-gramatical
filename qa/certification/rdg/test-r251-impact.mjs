import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {observeR251Impact,verifyR251Impact,simulateLivePool,sha256Json} from './vocabulary-r251-impact.mjs';
import {verifyR3Preview,buildR3Preview,PATHS,stringifyJson} from './vocabulary-r251-r3.mjs';
import {projectR251} from './vocabulary-r251.mjs';
import {verifyR251Activation,observeR251Activation} from './vocabulary-r251-activation.mjs';

test('R251 impacto nativo por ID y huella: 36 admitidos, 29 content_hash cambian, 0 visible; R3 preview sin PASS ni activación',()=>{
 const checkpoint=JSON.parse(readFileSync('qa/certification/rdg/continuity-v242.json'));
 const front=checkpoint.fronts.find(f=>f.scope.subtopic==='Vocabulario en contexto');
 const baseline=JSON.parse(readFileSync(front.r236_path));
 const rows=projectR251(baseline);
 const impact=JSON.parse(readFileSync(front.r251_impact_path));
 const preview=JSON.parse(readFileSync(front.r3_preview_path));
 const manifests={
  base:JSON.parse(readFileSync(PATHS.base_candidate)),
  m2:JSON.parse(readFileSync(PATHS.m2_candidate)),
  m3:JSON.parse(readFileSync(PATHS.m3_candidate))
 };
 const summary=verifyR251Impact(impact,{rows,r236:baseline});
 assert.deepEqual(summary,{quiz_items:150,m2_items:55,m3_items:50,base_items:45,baseline_reproduced:150,r242_ledger_matched:36,admitted:36,admitted_m2:15,admitted_m3:21,edited_roots:5,coincident_roots:2,base_live_changed:5,admitted_live_changed:29,admitted_live_unchanged:7,admitted_visible_changed:0,admitted_visible_unchanged:36,all_quiz_live_changed:34,new_pass:0,active:false});
 assert.deepEqual(verifyR3Preview(preview,{manifests,impact,rows}),{selected:43,entries_live_changed:34,entries_live_preserved:9,base_successors_updated:5,base_coincident_preserved:2,m2_updated:12,m3_updated:17,visible_hashes_changed:0,new_pass:0,active:false});
 assert.deepEqual(buildR3Preview({impact,selectionBaseline:preview.selection_baseline,rows}).preview,preview);
 // Los 29 afectados tienen huella viva nueva y huella visible idéntica; los 7 restantes conservan ambas.
 for(const r of impact.records){
  assert.equal(r.changed_live,r.before_live_hash!==r.after_live_hash,r.id);
  assert.equal(r.changed_visible,false,r.id);
  assert.equal(r.before_visible_sha256,r.after_visible_sha256,r.id);
  assert.equal(r.changed_live,r.touched_roots.length>0,r.id);
  if(r.changed_live)assert.deepEqual(r.changed_fields,['explanation','options'],r.id);
  const item=manifests.m2.items.find(x=>x.id===r.id)??manifests.m3.items.find(x=>x.id===r.id);
  assert.ok(item,'sin entrada R3 '+r.id);
  assert.equal(item.content_sha256,r.after_live_hash,r.id);
 }
 // Base: solo los 5 sucesores editados cambian; los 2 coincidentes conservan la huella R2.
 assert.equal(manifests.base.items.length,7);
 for(const item of manifests.base.items){
  const succ=impact.base_successors.find(x=>x.id===item.id);
  const coinc=impact.coincident_roots.find(x=>x.id===item.id);
  if(succ){assert.equal(item.content_sha256,succ.after_live_hash);assert.notEqual(succ.before_live_hash,succ.after_live_hash);}
  else {assert.ok(coinc);assert.equal(item.content_sha256,coinc.before_live_hash);}
 }
 // Contrato y objective_ids nativos preservados; IDs y cuentas intactas.
 for(const [key,file] of [['base','base_previous'],['m2','m2_previous'],['m3','m3_previous']]){
  const prev=JSON.parse(readFileSync(PATHS[file]));
  const cur=manifests[key];
  assert.deepEqual(cur.rdg_contract,prev.rdg_contract);
  assert.deepEqual(cur.subtopic_scope,prev.subtopic_scope);
  assert.deepEqual(cur.items.map(x=>x.id),prev.items.map(x=>x.id));
  assert.deepEqual(cur.items.map(x=>x.objective_ids),prev.items.map(x=>x.objective_ids));
  assert.ok(cur.batch_id.includes('-R3-'));
  assert.equal(cur.selection_baseline,'3fe7aaa379a18948363ce5a5ae73c765e86eb7f0');
  assert.equal(cur.previous_selection,PATHS[file]);
  const entry=preview.manifests.find(x=>x.path===PATHS[key+'_candidate']);
  assert.equal(entry.sha256,createHash('sha256').update(stringifyJson(cur)).digest('hex'));
  assert.equal(entry.sha256,createHash('sha256').update(readFileSync(PATHS[key+'_candidate'])).digest('hex'));
 }
 // R251 activación: solo la selección base R3 queda cableada; M2/M3 conservan R240/R241
 // porque las composiciones admitidas no cambian en el pool servido.
 assert.deepEqual(front.selection_paths,[PATHS.base_candidate,PATHS.m2_previous,PATHS.m3_previous]);
 assert.ok(preview.proposed_selection_paths.filter(p=>p!==PATHS.base_candidate).every(p=>!front.selection_paths.includes(p)));
 assert.deepEqual(verifyR251Activation(JSON.parse(readFileSync(front.r251_activation_path))),{quiz_items:150,activated:5,coincident_not_activated:2,base_unchanged:40,m2_unchanged:55,m3_unchanged:50,admitted_compositions_changed:0,new_pass:0,registered_pass:36});
 assert.equal(front.registered_pass,36);assert.equal(front.selected,43);assert.equal(front.remaining,7);
 assert.equal(preview.applied,false);
 assert.deepEqual(preview.decisions,{pass:0,activation:false,ledger_updated:false,selection_paths_updated:false});
 // El detector no es vacío: cambiar la pregunta de una base R251 sí altera composiciones que la leen.
 const edited=rows.filter(r=>r.candidate_sha256!==r.r236_sha256);
 const changed=new Map(edited.map(r=>[r.id,{...r.candidate,question:r.candidate.question+' Cambio material de prueba.'}]));
 const before=simulateLivePool(new Map()),after=simulateLivePool(changed);
 const bmap=new Map(before.map(x=>[x.live.id,sha256Json(x.live)])),amap=new Map(after.map(x=>[x.live.id,sha256Json(x.live)]));
 const material=impact.records.filter(r=>bmap.get(r.id)!==amap.get(r.id));
 assert.ok(material.length>0,'el detector debe reaccionar a un cambio material');
 assert.ok(material.every(r=>r.sources.some(s=>changed.has(s))));
 assert.ok(material.length<=impact.summary.admitted);
 // Negativos de impacto: omisión, activación, huella vieja, visible alterado, campos falsos.
 let bad=structuredClone(impact);bad.records.pop();
 assert.throws(()=>verifyR251Impact(bad,{rows,r236:baseline}),/no coincide|Universo|Conteo/);
 let mut=structuredClone(impact);mut.summary.active=true;
 assert.throws(()=>verifyR251Impact(mut,{rows,r236:baseline}),/PASS o activación|no coincide/);
 mut=structuredClone(impact);mut.records[0].after_live_hash=mut.records[0].before_live_hash;
 assert.throws(()=>verifyR251Impact(mut,{rows,r236:baseline}),/no coincide/);
 mut=structuredClone(impact);mut.records[0].changed_visible=true;
 assert.throws(()=>verifyR251Impact(mut,{rows,r236:baseline}),/no coincide/);
 mut=structuredClone(impact);mut.records[0].changed_fields=['passage'];
 assert.throws(()=>verifyR251Impact(mut,{rows,r236:baseline}),/no coincide/);
 // Negativos de selección R3: huella vieja R2/R236, manifiesto omitido, PASS o activación.
 const clone=()=>({manifests:structuredClone(manifests),preview:structuredClone(preview)});
 let x=clone();
 x.manifests.base.items.find(i=>i.id==='reading-principiante-2-3--quiz').content_sha256=impact.base_successors.find(s=>s.id==='reading-principiante-2-3--quiz').before_live_hash;
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/Manifiesto R3 no coincide/);
 x=clone();const aff=impact.records.find(r=>r.changed_live);
 x.manifests.m2.items.find(i=>i.id===aff.id).content_sha256=aff.before_live_hash;
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/Manifiesto R3 no coincide/);
 x=clone();x.manifests.m3.items.pop();
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/Manifiesto R3 no coincide/);
 x=clone();x.preview.authority='ACTIVE';
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/Autoridad/);
 for(const mutate of [p=>{p.applied=true;},p=>{p.decisions.pass=1;},p=>{p.decisions.activation=true;},p=>{p.decisions.ledger_updated=true;},p=>{p.decisions.selection_paths_updated=true;}]){
  x=clone();mutate(x.preview);
  assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/no puede aplicar|no coincide/);
 }
 x=clone();x.preview.summary.entries_live_changed=29;
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/no coincide/);
 x=clone();x.preview.pending=x.preview.pending.filter(t=>!t.includes('H y rúbrica'));
 assert.throws(()=>verifyR3Preview(x.preview,{manifests:x.manifests,impact,rows}),/no coincide|Pendientes/);
});

test('R251 activación: cinco bases servidas, composiciones intactas, sin PASS ni admisión',async()=>{
 const {readingPool}=await import('../../../src/lib/reading.ts');
 const record=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-activation.json'));
 const impact=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-impact.json'));
 const selection=JSON.parse(readFileSync(PATHS.base_candidate));
 assert.deepEqual(observeR251Activation({impact,selection}),record);
 assert.deepEqual(record.not_activated,['reading-avanzado-8-3--quiz','reading-intermedio-5-3--quiz']);
 const served=new Map(['principiante','intermedio','avanzado'].flatMap(l=>readingPool(l,'Vocabulario en contexto','quiz').map(q=>[q.id,sha256Json(q)])));
 for(const r of impact.records)assert.equal(served.get(r.id),r.before_live_hash,r.id);
 for(const a of record.activated)assert.equal(served.get(a.id),impact.base_successors.find(b=>b.id===a.id).after_live_hash,a.id);
 // Negativos: selección con predecesora, recibo con PASS o admisión, cohorte ampliada.
 const stale=structuredClone(selection);
 stale.items.find(i=>i.id===record.activated[0].id).content_sha256=record.activated[0].predecessor_sha256;
 assert.throws(()=>observeR251Activation({impact,selection:stale}),/no apunta al sucesor/);
 const coinc=structuredClone(selection);
 coinc.items.find(i=>i.id===record.not_activated[0]).content_sha256='0'.repeat(64);
 assert.throws(()=>observeR251Activation({impact,selection:coinc}),/coincidente alterada/);
 for(const mutate of [r=>{r.summary.new_pass=1;},r=>{r.decisions.admission=true;},r=>{r.activated.pop();},r=>{r.authority='PASS';}]){
  const bad=structuredClone(record);mutate(bad);
  assert.throws(()=>verifyR251Activation(bad,{impact,selection}),/Autoridad|no coincide|PASS/);
 }
 const ghost=structuredClone(impact);ghost.base_successors[0].after_live_hash='0'.repeat(64);
 assert.throws(()=>observeR251Activation({impact:ghost,selection}),/no coincide con R251/);
});
