import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewRemaining,inspect,solveClaims,solveOrder,solveQuiz} from './main-idea-r244.mjs';
import {observeInventory} from './idea-principal-inventory.mjs';
const {items,plan}=reviewRemaining();
test('R244 · 309 cambios separados de las 141 identidades de R243',()=>{
 const pinned=new Set();
 for(const name of ['36-quiz','composed']){
  for(const q of JSON.parse(readFileSync('qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-'+name+'.json')).items)pinned.add(q.id);
 }
 assert.equal(pinned.size,141);
 const prior=observeInventory().records;
 assert.equal(plan.unique_ids,309);
 assert.equal(plan.new_pass,0);
 assert.equal(plan.batches.length,9);
 for(const {item:q,content_sha256,mode} of items){
  assert.ok(!pinned.has(q.id));
  const old=prior.find(r=>r.id===q.id);
  assert.equal(old.mode,mode);
  assert.equal(old.level,q.level);
  assert.notEqual(content_sha256,old.content_sha256);
  assert.deepEqual(q.sourceIds??[],old.source_ids);
  pinned.add(q.id);
 }
 assert.equal(pinned.size,450);
});
test('R244 · rechazar por ID la etiqueta, el orden o la opción alterados',()=>{
 for(const {item,mode} of items){
  const q=structuredClone(item);
  if(mode==='quiz')q.answer=(q.answer+1)%4;
  if(mode==='clasificar')q.claims[0].tag=q.claims[1].tag;
  if(mode==='construir')q.order.parts.reverse();
  assert.throws(()=>inspect(q,mode),item.id);
 }
});
test('R244 · no inferir una solución en ausencia de evidencia o ante ambigüedad',()=>{
 assert.throws(()=>solveQuiz('más sol',['no se aisló','no se aisló el factor']));
 assert.throws(()=>solveClaims('Sin texto.',['Un hecho.']));
 assert.throws(()=>solveOrder('Sin texto.',['una','dos','tres','cuatro']));
});
