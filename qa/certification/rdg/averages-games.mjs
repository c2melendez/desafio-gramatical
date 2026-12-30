import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
const topic='Estadística y probabilidad',sub='Promedios';
export function inspectAverage(q){
 const n=q.prompt.match(/\d+/g).map(Number);
 const values=q.prompt.startsWith('Un taller')?n:q.prompt.startsWith('En tres viajes')?[...n.slice(0,-2),n.at(-1)]:[...Array(n[0]).fill(n[1]),...Array(n[2]).fill(n[3])];
 const sum=values.reduce((a,b)=>a+b),mean=sum/values.length;
 assert.equal(new Set(q.options).size,4);
 assert.equal(q.options[q.answerIndex],String(mean));assert.equal(q.expected,String(mean));
 const target=[sum,values.length,mean];
 q.assertions.forEach((a,i)=>assert.equal(a.truth,Number(a.text.match(/\d+/)[0])===target[i]));
 q.steps.forEach((s,i)=>{assert.equal(new Set(s.choices).size,4);assert.equal(s.choices[s.answerIndex],String(i?mean:sum))});
 return target;
}
export function averagesGames(){
 const rows=[];
 for(const [k,l] of ['principiante','intermedio','avanzado'].entries()){
 for(const mode of ['clasificar','quiz','construir']){
 const pool=mathM3RuntimePool(topic,sub,l,mode);assert.equal(pool.length,[30,50,70][k]);
 for(const item of pool){inspectAverage(item);rows.push(item)}
 }}
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
