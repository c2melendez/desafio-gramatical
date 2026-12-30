import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
export function inspectFactor(q){
 const [a,b,t]=q.prompt.match(/\d+/g).map(Number);
 const k=q.prompt.startsWith('Hay ')?0:q.prompt.startsWith('Dos campanas')?1:2;
 assert.equal(q.family,'MC-0'+(k+1));
 let g=Math.min(a,b);while(a%g||b%g)g--;
 let m=1;while(m%a||m%b)m++;
 let next=(t??0)+1;while(next%a||next%b)next++;
 const [u,v,w]=[[a+b,a/g,g],[a*b,g,m],[g,m,next]][k];
 assert.equal(q.expected,String(w));assert.equal(new Set(q.options).size,4);
 assert.equal(q.options[q.answerIndex],String(w));
 assert.equal(q.assertions.length,3);assert.equal(q.steps.length,2);
 q.assertions.forEach((s,j)=>assert.equal(s.truth,Number(s.text.match(/\d+/)[0])===[u,v,w][j]));
 q.steps.forEach((s,j)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],String(j?w:v))});
 return [v,u,w];
}
export function factorsGames(){
 const rows=[];
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries())for(const m of ['clasificar','quiz','construir']){
  const pool=mathM3RuntimePool('Aritmética','MCD y MCM',l,m);assert.equal(pool.length,[30,50,70][k]);
  for(const q of pool){inspectFactor(q);assert.throws(()=>inspectFactor({...q,answerIndex:(q.answerIndex+1)%4}));rows.push(q)}
 }
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
