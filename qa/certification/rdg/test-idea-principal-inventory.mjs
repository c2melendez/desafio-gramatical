import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observeInventory, verifyInventory, PATHS} from './idea-principal-inventory.mjs';

const inventory = JSON.parse(readFileSync(PATHS.evidence, 'utf8'));

test('Idea principal R243 inventario: 450 plazas, 9 celdas, 0 duplicados, 36 seleccionadas y 17 admitidas', () => {
  assert.deepEqual(verifyInventory(inventory), {
    cells: 9, positions: 450, unique_ids: 450, id_duplicates: 0,
    exact_hash_groups: 0, stimulus_groups: 0, target: 450,
    selected: 36, admitted: 17, pending: 414,
    objectives_selected: {'IP-01': 0, 'IP-02': 0, 'IP-03': 36},
    new_pass: 0, active: false
  });
  // C09 bidireccional observado: Repaso enseña IP-01..03 y el banco seleccionado solo evalúa IP-03.
  assert.deepEqual(inventory.c09.taught, ['IP-01', 'IP-02', 'IP-03']);
  assert.deepEqual(inventory.c09.gap, ['IP-01', 'IP-02']);
  assert.equal(inventory.c09.status, 'OPEN');
  // Reproducible en cualquier checkout: solo la procedencia del checkout difiere.
  const fresh = observeInventory();
  assert.deepEqual({...inventory, checkout: fresh.checkout}, fresh);
  assert.equal(inventory.cross_bank.status, 'DEPENDENCY_NOT_EXTRACTED');
  for (const cell of inventory.cells) {
    assert.equal(cell.positions, cell.target, cell.mode + ' ' + cell.level);
    assert.deepEqual(cell.modes_kinds, ['BASE', 'M2', 'M3']);
  }
  const quiz = inventory.cells.filter(c => c.mode === 'quiz');
  assert.deepEqual(quiz.map(c => c.selected), [7, 12, 17]);
  assert.deepEqual(quiz.map(c => c.admitted), [0, 0, 17]);
  assert.equal(new Set(inventory.records.map(r => r.id)).size, 450);
});

test('Idea principal R243 inventario: rechaza omisión, duplicado, PASS, activación, exclusividad inventada y admisión fuera de selección', () => {
  const clone = () => structuredClone(inventory);
  let bad = clone(); bad.records.pop();
  assert.throws(() => verifyInventory(bad), /distinto de 450|Celda|Celdas/);
  bad = clone(); bad.records[1].id = bad.records[0].id;
  assert.throws(() => verifyInventory(bad), /IDs únicos/);
  bad = clone(); bad.summary.new_pass = 1;
  assert.throws(() => verifyInventory(bad), /PASS o activación/);
  bad = clone(); bad.summary.active = true;
  assert.throws(() => verifyInventory(bad), /PASS o activación/);
  bad = clone(); bad.cross_bank.status = 'EXECUTED';
  assert.throws(() => verifyInventory(bad), /Exclusividad/);
  bad = clone(); bad.records.find(r => !r.selected).admitted = true;
  assert.throws(() => verifyInventory(bad), /Admitido fuera|Conteos/);
  bad = clone(); bad.records.find(r => r.selected && !r.admitted).selected = false;
  assert.throws(() => verifyInventory(bad), /Selección o admisión|Conteos/);
  bad = clone(); bad.records[0].content_sha256 = 'zz';
  assert.throws(() => verifyInventory(bad), /Huella/);
  bad = clone(); bad.c09.status = 'CLOSED';
  assert.throws(() => verifyInventory(bad), /C09 no puede cerrarse/);
  bad = clone(); bad.c09.evaluated['IP-03'] = 0;
  assert.throws(() => verifyInventory(bad), /Evaluación C09/);
  // La comparación fresca detecta un hash alterado aunque tenga formato válido.
  bad = clone(); bad.records[0].content_sha256 = '0'.repeat(64);
  const fresh = observeInventory();
  assert.throws(() => assert.deepEqual({...bad, checkout: fresh.checkout}, fresh), assert.AssertionError);
});

import {projectSourceDecisions,sha} from './idea-principal-inventory.mjs';
import {checkReadingOrder} from '../../../src/lib/reading.ts';

test('Idea principal · revisar las 300 identidades sin activar reparaciones ni heredar PASS',()=>{
 const live=observeInventory();
 const {records,active,new_pass}=projectSourceDecisions();
 assert.equal(active,false);
 assert.equal(new_pass,0);
 assert.equal(records.length,300);
 assert.deepEqual(observeInventory(),live);
 const all=new Map(records.map(r=>[r.id,r]));
 for(const r of records){
  const prior=live.records.find(x=>x.id===r.id);
  assert.equal(prior.mode,r.mode);
  assert.equal(prior.level,r.level);
  assert.deepEqual(prior.source_ids,r.sourceIds);
  assert.equal(prior.content_sha256,r.previous);
  assert.equal(sha(r.candidate),r.content_sha256);
  assert.equal(r.semantic_status,'REVIEW');
  const sources=r.sourceIds.map(id=>all.get(id).candidate);
  if(!sources.length)continue;
  const q=r.candidate;
  if(r.mode==='clasificar'){
   const check=c=>{
    const [,letter,text]=/^Fuente ([ABC]): (.+)$/u.exec(c.text);
    const source=sources['ABC'.indexOf(letter)];
    assert.ok(q.passage.includes(source.passage));
    const hits=source.claims.filter(v=>v.text===text);
    assert.equal(hits.length,1);
    assert.equal(hits[0].tag,c.tag);
    assert.equal(hits[0].explanation,c.explanation);
   };
   assert.equal(q.claims.length,3);
   assert.equal(new Set(q.claims.map(c=>c.text)).size,3);
   assert.equal(new Set(q.claims.map(c=>c.text.slice(0,8))).size,sources.length);
   for(const c of q.claims){
    check(c);
    assert.throws(()=>check({...c,tag:c.tag==='explicit'?'inference':'explicit'}));
    assert.throws(()=>check({...c,explanation:''}));
   }
  }else{
   assert.equal(new Set(q.order.parts).size,3);
   for(const [k,part] of q.order.parts.entries()){
    assert.deepEqual(part.split('\n'),sources.map((s,j)=>'ABC'[j]+': '+s.order.parts[k]));
   }
   for(const source of sources)assert.ok(q.order.explanation.includes(source.order.explanation));
   assert.equal(checkReadingOrder(q.order.parts,[0,1,2]),true);
   for(const perm of [[0,2,1],[1,0,2],[1,2,0],[2,1,0],[2,0,1],[0,1,1]])
    assert.equal(checkReadingOrder(q.order.parts,perm),false);
  }
 }
 for(const level of ['principiante','intermedio','avanzado']){
  for(const n of [2,3]){
   const rows=records.filter(r=>r.level===level&&r.mode==='clasificar'&&r.sourceIds.length===n);
   const counts=rows.map(r=>new Set(r.candidate.claims.map(c=>c.tag)).size);
   assert.ok(counts.some(count=>count<3)&&counts.includes(3));
  }
 }
});

test('Idea principal · vincular la revisión local de fuentes a la huella exacta, nunca a un alias',()=>{
 const frozen=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-inventory-freeze.json')).source_decisions_preview;
 const {records}=projectSourceDecisions();
 const verify=rows=>{
  assert.equal(rows.length,300);
  assert.deepEqual(rows,records.map(({id,mode,level,previous,content_sha256,sourceIds,semantic_status})=>
   ({id,mode,level,previous,content_sha256,sourceIds,semantic_status})));
  assert.equal(rows.filter(r=>r.previous!==r.content_sha256).length,frozen.changed);
 };
 verify(frozen.records);
 for(const patch of [{id:frozen.records[1].id},{content_sha256:'0'.repeat(64)},{semantic_status:'PASS_SEMANTIC'}]){
  assert.throws(()=>verify([{...frozen.records[0],...patch},...frozen.records.slice(1)]));
 }
});
