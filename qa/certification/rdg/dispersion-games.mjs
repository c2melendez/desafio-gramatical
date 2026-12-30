import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
const topic='Estadística y probabilidad',sub='Dispersión de datos';
export function inspectDispersion(q){
 const values=q.prompt.match(/\d+/g).map(Number);
 const span=a=>Math.max(...a.flatMap(x=>a.map(y=>Math.abs(x-y))));
 let first,second,answer;
 if(q.prompt.includes('poblacional')){
  assert.equal(values.length,5);assert.equal(q.level,'avanzado');
  let pairs=0;
  for(let i=0;i<values.length;i++)for(let j=0;j<i;j++)pairs+=(values[i]-values[j])**2;
  first=pairs/(values.length**2);second=values.reduce((a,b)=>a+b)/values.length;answer=Math.sqrt(first);
 }else if(q.prompt.includes('diferencia absoluta')){
  assert.equal(values.length,6);assert.equal(q.level,'intermedio');
  first=span(values.slice(0,3));second=span(values.slice(3));answer=Math.abs(second-first);
 }else{
  assert.equal(values.length,4);assert(['basico','principiante'].includes(q.level));
  first=Math.max(...values);second=Math.min(...values);answer=span(values);
 }
 assert(Number.isInteger(answer)&&answer>0);
 const key=String(answer);
 assert.equal(new Set(q.options).size,4);assert.equal(q.options.filter(v=>Number(v)===answer).length,1);
 for(const v of [first,second,answer])assert(q.explanation.includes(String(v)));

 assert.equal(q.options[q.answerIndex],key);assert.equal(q.expected,key);
 const target=[first,second,answer];
 q.assertions.forEach((s,j)=>assert.equal(s.truth,Number(s.text.match(/\d+/)[0])===target[j]));
 q.steps.forEach((s,j)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],j?key:String(first))});
 return target;
}
export function dispersionGames(){
 const rows=[];
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries()){
 for(const mode of ['clasificar','quiz','construir']){
 const pool=mathM3RuntimePool(topic,sub,l,mode);assert.equal(pool.length,[30,50,70][k]);
 for(const item of pool){inspectDispersion(item);rows.push(item)}
 }}
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
