import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {scienceCE01FullCandidatePool as pool} from '../../../src/lib/science-ge-provider.ts';
import {BIOMOLECULES_REVIEW as route} from '../../../src/lib/rdg/biomolecules-candidate.ts';
export function inspectBM(q){
 const t=q.prompt;
 let n,concept,property;
 if(t.includes('mg de')){
  n=1;
  const pair=[...t.matchAll(/(\d+) mg de /g)];
  assert.equal(pair.length,2);assert.notEqual(pair[0][1],pair[1][1]);
  const [x,y]=pair;
  const focus=(Number(x[1])>Number(y[1]))===t.includes('mayor masa')?t.slice(x.index,y.index):t.slice(y.index);
  const matches=[[/reserva animal/,/^glucógeno$/, /carbohidratos en animales/],[/tres ácidos/,/^triglicéridos$/, /lípidos neutros/],[/fosfatada/,/^fosfolípidos$/, /lipídica de membrana/],[/amilosa/,/^almidón$/, /carbohidratos en plantas/]].filter(([re])=>re.test(focus));
  assert.equal(matches.length,1);[,concept,property]=matches[0];
 }else if(t.includes('unidades sin R')){
  n=2;const [,a,b]=t.match(/de (\d+) unidades sin R a (\d+) con R/);
  const faster=Number(b)>Number(a),strong=t.includes('conserva su forma');
  [concept,property]=faster?(strong?[/ambos indicadores/,/ambas funciones/]:[/solo aumenta/,/solo actividad/]):(strong?[/solo mejora/,/solo función/]:[/ningún indicador/,/ninguna de/]);
 }else{
  n=3;const [,a,b]=t.match(/comparan (\d+) posiciones .* coinciden (\d+)/);
  const v=t.match(/son (\d+) y (\d+) unidades/);
  if(!v){assert(t.includes('No se cuantificó'));[concept,property]=a===b?[/todas iguales, sin/,/coincidencia local sin/]:[/una distinta, sin/,/diferencia local sin/]}
  else if(a===b){assert.notEqual(v[1],v[2]);[concept,property]=[/todas iguales, producto desigual/,/coincidencia local y cantidades distintas/]}
  else{assert.equal(v[1],v[2]);[concept,property]=[/una distinta, producto igual/,/diferencia local y cantidades iguales/]}
 }
 const select=(options,re)=>{assert.equal(new Set(options).size,4);const hits=options.filter(s=>re.test(s));assert.equal(hits.length,1,q.id);return options.indexOf(hits[0])};
 const name=q.steps[0].choices[select(q.steps[0].choices,concept)];
 const key=select(q.options,property);
 const truth=q.assertions.map(a=>a.text.startsWith('Los datos descartan')?!property.test(a.text):property.test(a.text));
 const steps=[select(q.steps[0].choices,concept),select(q.steps[1].choices,property)];
 assert.equal(q.answerIndex,key,q.id);
 assert.equal(q.concept,name,q.id);assert.equal(q.expected,q.options[key]);
 const path=q.mode==='quiz'?[key]:q.mode==='clasificar'?truth.map(t=>t?0:1):steps;
 if(q.mode==='clasificar'){
  assert.equal(new Set(q.assertions.map(x=>x.text)).size,3);
  assert.deepEqual(q.assertions.map(a=>a.truth),truth);
  assert(truth.includes(true)&&truth.includes(false));
 }else if(q.mode==='construir')assert.deepEqual(q.steps.map(s=>s.answerIndex),steps);
 assert(q.explanation.length>40&&q.formula.length>20);
 return {path,objectives:['BM-0'+n],name};
}
export function reviewBM(){
 const items=[],unique=new Set();
 const cues=[/carbohidrato de reserva/,/enzimática de R/,/diferencia en la secuencia/,/clase química de A queda abierta/,/enzimática para P/,/^Solo coincide el tramo/];
 for(const [i,q] of [...route.lessons,...route.transfer].entries()){
  assert.equal(q.id,'BM-'+(i<3?'A':'T')+(1+i%3));assert.deepEqual(q.options.filter(o=>cues[i].test(o)),[q.answer]);assert.equal(new Set(q.options).size,4);
  for(const x of q.options.filter(x=>x!==q.answer))assert(q.errors[x].length>15);
  assert.equal(!!q.bridge,i<3);
 }
 for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['quiz','clasificar','construir']){
  for(const item of pool('Biología','Biomoléculas',level,mode)){
   const {path,objectives,name}=inspectBM(item);
   if(item.level==='principiante')assert.throws(()=>inspectBM({...item,prompt:item.prompt.replace(/mayor|menor/,m=>m==='mayor'?'menor':'mayor')}));
   assert.throws(()=>inspectBM({...item,answerIndex:(item.answerIndex+1)%4}));const key=JSON.stringify([mode,item.prompt.replace(/Caso \d+\./g,''),mode==='clasificar'?item.assertions.map(a=>a.text).sort():mode==='quiz'?[...item.options].sort():item.steps.map(s=>[...s.choices].sort())]);
   assert(!unique.has(key),item.id);unique.add(key);
   items.push({item,path,objectives,name,mode,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 for(const l of ['principiante','intermedio','avanzado']){
  const patterns=items.filter(x=>x.mode==='clasificar'&&x.item.level===l).map(x=>x.path.join());
  assert.equal(new Set(patterns).size,6,l);
 }
 assert.equal(unique.size,450);
 return items;
}
