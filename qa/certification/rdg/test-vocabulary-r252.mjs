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
