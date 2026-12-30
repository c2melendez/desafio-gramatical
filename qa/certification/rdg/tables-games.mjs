import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
import {visualAnswer} from '../../../src/lib/math-visual.ts';
export function inspectTables(q){
 const v=q.visual;assert.equal(v.kind,'bar-chart');assert.equal(q.visualRequirement,'essential');
 const k=['principiante','intermedio','avanzado'].indexOf(q.level);
 assert.equal(v.stage,k+1);assert.equal(q.family,'TG-0'+v.stage);
 assert(q.prompt.includes(['en total','saldo con signo','saldo corregido'][k]));
 const first=v.monday+v.tuesday+(k===2?1:0),second=v.wednesday+(k===2?4:0);
 const answer=[v.monday+v.tuesday+v.wednesday,v.monday-v.wednesday+v.tuesday,v.monday-v.wednesday+v.tuesday-3][k];
 assert.equal(visualAnswer(v),answer);assert.equal(q.expected,String(answer));
 assert.equal(q.options[q.answerIndex],String(answer));assert.equal(new Set(q.options).size,4);
 const target=[first,second,answer];
 for(const n of target)assert(q.explanation.includes(String(n)));
 q.assertions.forEach((s,j)=>assert.equal(s.truth,Number(s.text.match(/-?\d+/)[0])===target[j]));
 q.steps.forEach((s,j)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],String(j?answer:first))});
 return target;
}
export function tablesGames(){
 const rows=[],seen=new Set();
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const pool=mathM3RuntimePool('Estadística y probabilidad','Tablas y gráficas',l,mode);
  assert.equal(pool.length,[30,50,70][k]);
  for(const q of pool){
   inspectTables(q);
   const {monday,tuesday,wednesday}=q.visual;
   assert.throws(()=>inspectTables({...q,visual:{...q.visual,monday:monday+1}}));
   const key=[monday,tuesday,wednesday].join();assert(!seen.has(key),q.id);seen.add(key);rows.push(q);
  }
 }
 assert.equal(new Set(rows.map(q=>q.id)).size,450);return rows;
}
