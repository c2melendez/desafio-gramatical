import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reviewLC,inspect} from './lc-review.mjs';
import {readingPool,readingPoolR243} from '../../../src/lib/reading.ts';
const {rows,plan}=reviewLC();
assert.equal(plan.batches.length,9);
assert(rows.every(q=>q.B==='MATCH'));
let before=0,after=0,changed=0;
const longest=q=>q.options[q.answer].length===Math.max(...q.options.map(s=>s.length));
for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['quiz','clasificar','construir']){
 const items=readingPool(level,'Lectura crítica',mode),old=readingPoolR243(level,'Lectura crítica',mode);
 const base=items.filter(x=>!x.sourceIds);
 for(const [i,q] of items.entries()){
  const bad=structuredClone(q);
  assert.equal(q.id,old[i].id);
  if(mode==='quiz'){
   assert.equal(new Set(q.options).size,4);
   assert.equal(q.options[q.answer].replaceAll(".;",";"),old[i].options[old[i].answer].replaceAll(".;",";"));
   before+=Number(longest(old[i]));after+=Number(longest(q));changed+=Number(q!==old[i]);
   bad.answer=(q.answer+1)%4;
  }else if(mode==='clasificar')bad.claims[0].tag=q.claims[0].tag==='explicit'?'unsupported':'explicit';
  else bad.order.parts.reverse();
  assert.throws(()=>inspect(bad,mode,base));
 }
}
assert(after<before);
console.log(JSON.stringify({before,after,changed,rows:rows.length,negative:450,cohort:createHash('sha256').update(JSON.stringify(rows)).digest('hex')}));
