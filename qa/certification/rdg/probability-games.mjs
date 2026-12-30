import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
const topic='Estadística y probabilidad',sub='Probabilidad';
export function inspectProbability(q){
 const [a,b,c]=q.prompt.match(/\d+/g).map(Number);
 const pair=q.prompt.includes('sin reemplazo'),opposite=q.prompt.includes('no salga verde');
 assert.equal(q.level==='avanzado',pair);assert.equal(q.level==='intermedio',opposite);
 const space=Array.from({length:a+b+(c??0)},(_,i)=>i);
 let total=0,fav=0;
 for(const x of space){
  if(pair){for(const y of space)if(x!==y){total++;if(x<a&&y>=a)fav++}}
  else {total++;if(opposite?x>=a:x<a)fav++}
 }
 const match=v=>{const [u,d]=v.split('/').map(Number);return d>0&&u*total===fav*d};
 assert.equal(new Set(q.options).size,4);
 const hits=q.options.filter(match);assert.equal(hits.length,1,q.id);
 const key=hits[0];
 assert(q.explanation.includes(fav+'/'+total)&&q.explanation.includes(key));

 assert.equal(q.options[q.answerIndex],key);assert.equal(q.expected,key);
 const target=[fav,total,key];
 q.assertions.forEach((s,j)=>assert.equal(s.truth,j===2?match(s.text.match(/\d+\/\d+/)[0]):Number(s.text.match(/\d+/)[0])===target[j]));
 q.steps.forEach((s,j)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],j?key:String(fav))});
 return target;
}
export function probabilityGames(){
 const rows=[];
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries()){
 for(const mode of ['clasificar','quiz','construir']){
 const pool=mathM3RuntimePool(topic,sub,l,mode);assert.equal(pool.length,[30,50,70][k]);
 for(const item of pool){inspectProbability(item);rows.push(item)}
 }}
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
