import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
export function inspectPower(q){
 const data=q.prompt.match(/\d+/g).map(Number),add=data.pop(),[base,p,x,y,z]=data;
 let factors=Array(p).fill(base);
 if(q.prompt.startsWith('Multiplica'))factors.push(...Array(x).fill(base));
 if(q.prompt.startsWith('Eleva')){
  assert.equal(y,base);factors=Array(x).fill(factors).flat();factors.splice(0,z);
 }
 const value=factors.reduce((a,b)=>a*b,1),total=value+add;
 const target=[factors.length,value,total];
 assert.equal(q.expected,String(total));assert.equal(new Set(q.options).size,4);
 assert.equal(q.options[q.answerIndex],String(total));
 q.assertions.forEach((a,j)=>assert.equal(a.truth,Number(a.text.match(/\d+/)[0])===target[j]));
 q.steps.forEach((s,j)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],String(j?total:value))});
 assert(q.explanation.includes(factors.join(' × ')+' = '+value));
 return [value,factors.length,total];
}
export function powersGames(){
 const rows=[];
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries())for(const m of ['clasificar','quiz','construir']){
  const pool=mathM3RuntimePool('Aritmética','Potencias',l,m);assert.equal(pool.length,[30,50,70][k]);
  for(const q of pool){inspectPower(q);assert.throws(()=>inspectPower({...q,answerIndex:(q.answerIndex+1)%4}));rows.push(q)}
 }
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
