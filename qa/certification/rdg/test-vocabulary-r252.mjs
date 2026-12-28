import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewVocabulary,interpret} from './vocabulary-r252-review.mjs';
test('VC · 450 posiciones, 36 conservadas y 414 contrastes individuales',()=>{
 const {items,plan,new_pass}=reviewVocabulary();
 assert.equal(new_pass,0);
 assert.equal(plan.unique_ids,414);
 for(const mode of ['clasificar','construir','quiz']){
  const rows=items.filter(x=>x.mode===mode);
  assert.equal(rows.length,mode==='quiz'?114:150);
  for(const {item:q,expected} of rows){
   assert.throws(()=>interpret({...q,passage:''},mode));
   if(mode==='quiz'){
    if(!q.passage.startsWith('FUENTE '))assert.throws(()=>interpret({...q,answer:(q.answer+1)%4},mode));
    else assert.equal(interpret({...q,answer:(q.answer+1)%4},mode),expected);
    assert.throws(()=>interpret({...q,options:q.options.map(()=>expected)},mode));
   }else if(mode==='clasificar'){
    assert.deepEqual(interpret({...q,claims:q.claims.map(({text})=>({text}))},mode),expected);
   }else{
    assert.deepEqual(interpret({...q,order:{...q.order,parts:[...q.order.parts].reverse()}},mode),expected);
   }
  }
 }
});
test('VC · el lote servido coincide con la selección y no delata la clave',async()=>{
 const {currentCheckpoint,loadOperationalFront,prioritizePending,loadRepairGroups}=await import('./incremental-index.mjs');
 const f=currentCheckpoint().fronts.find(x=>x.r252_selection_path);
 const index=await loadOperationalFront(f);
 assert.equal(index.counts.selected,450);
 assert.equal(index.counts.revalidation,0);
 assert.equal(index.counts.reusable,index.counts.registered_pass);
 const queue=prioritizePending(index,loadRepairGroups(f));
 assert.equal(queue.counts.REVALIDAR,0);
 const {items}=reviewVocabulary();
 const groups=new Set();
 for(const {item:q,mode} of items){
  if(mode==='quiz')for(const size of [s=>s.length,s=>s.split(/\s+/).length]){
   const lengths=q.options.map(size),key=lengths[q.answer];
   assert.ok(lengths.filter(n=>n<=key).length>1&&lengths.filter(n=>n>=key).length>1,q.id);
  }
  if(mode==='clasificar'){
   const parts=q.passage.split(/FUENTE [ABC]\n|CASO DE TRANSFERENCIA · /).slice(1).map(s=>s.trim());
   assert.equal(new Set(parts).size,3);
   groups.add(JSON.stringify(parts.sort()));
  }
 }
 assert.equal(groups.size,150);
});
