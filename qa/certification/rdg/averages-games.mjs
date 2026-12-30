import assert from 'node:assert/strict';
import {mathM3RuntimePool} from '../../../src/lib/math-m3.ts';
const topic='Estadística y probabilidad',sub='Promedios';
function choices(n,i,d){
 const v=[n,n+d,n-1,n+1].map(String),r=i%4;
 return {choices:v.slice(r).concat(v.slice(0,r)),answerIndex:(4-r)%4};
}
function adapt(item,k,i){
 const m=22+i%43+Math.floor(i/43)*2+k*3,delta=4+i%8;
 let prompt,total,count,explanation;
 if(k===0){
  const a=m-delta,b=m-1-Math.floor(i/8)%3,c=3*m-a-b;
  prompt='Un taller terminó '+a+', '+b+' y '+c+' piezas en tres días. ¿Cuántas piezas produjo en promedio por día?';
  total=a+b+c;count=3;explanation='Suma los tres recuentos, incluso si dos coinciden. '+a+' + '+b+' + '+c+' = '+total+'.';
 }else if(k===1){
  const a=m+delta,b=m+2,c=m-delta-2,old=c+(i%2?1:-1)*(1+i%5);
  prompt='En tres viajes se anotaron '+a+', '+b+' y '+old+' pasajeros. El último registro se sustituye por '+c+'. ¿Cuál es el promedio corregido por viaje?';
  total=a+b+c;count=3;explanation='Sustituye el último dato sin añadir un viaje. '+(a+b+old)+' − '+old+' + '+c+' = '+total+'.';
 }else{
  const a=2+i%5,b=a+1+Math.floor(i/5)%3,u=m-b,v=m+a;
  prompt='Un grupo de '+a+' personas leyó en promedio '+u+' páginas por persona. Otro grupo de '+b+' personas promedió '+v+'. ¿Cuál es el promedio por persona al reunir los grupos?';
  count=a+b;total=a*u+b*v;explanation='Cada media representa a su grupo. '+a+' × '+u+' + '+b+' × '+v+' = '+total+' páginas para '+count+' personas.';
 }
 const A=choices(m,i+k,delta),B=choices(total,Math.floor(i/4)+k,delta);
 const assertions=[{text:'El total que se reparte es '+(total+i%2)+'.',truth:i%2===0},
 {text:'Se divide entre '+(count+Math.floor(i/2)%2)+'.',truth:Math.floor(i/2)%2===0},
 {text:'La media es '+(m-(Math.floor(i/4)%2))+'.',truth:Math.floor(i/4)%2===0}];
 const optionExplanations=Object.fromEntries(A.choices.map(v=>[v, v+' por '+count+' da '+Number(v)*count+'. El total debe ser '+total+'.']));
 const stepOptionExplanations=Object.fromEntries(B.choices.map(v=>[v,'El total propuesto es '+v+'. '+explanation]));
 const assertionExplanations=Object.fromEntries(assertions.map((a,j)=>[a.text,[explanation,'El número de observaciones es '+count+'. Comprueba qué representa cada dato.',total+' dividido entre '+count+' da '+m+'.'][j]]));
 return {...item,feedbackConcept:'La media reparte el total a partes iguales entre las observaciones.',optionExplanations,stepOptionExplanations,assertionExplanations,prompt,expected:String(m),formula:total+' ÷ '+count+' = '+m,explanation:explanation+' Divide '+total+' entre '+count+' para obtener '+m+'. La suma sola no es la media.',
 options:A.choices,answerIndex:A.answerIndex,assertions,steps:[{label:'Determina el total',...B},{label:'Calcula la media',...A}],
 family:'AV-0'+(k+1),operation:['reparto','sustitución','ponderación'][k],reviewStatus:'editorial-draft',
 oracle:{kind:sub,inputs:prompt.match(/\d+/g).map(Number),answer:{n:m,d:1},intermediate:{n:total,d:1}}};
}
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
 let i=0;
 for(const mode of ['clasificar','quiz','construir']){
 const pool=mathM3RuntimePool(topic,sub,l,mode);assert.equal(pool.length,[30,50,70][k]);
 for(const item of pool){const q=adapt(item,k,i++);inspectAverage(q);rows.push(q)}
 }}
 for(const key of ['id','prompt'])assert.equal(new Set(rows.map(q=>q[key])).size,450,key);
 return rows;
}
