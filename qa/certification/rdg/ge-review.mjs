import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {scienceCE01FullCandidatePool as pool} from '../../../src/lib/science-ge-provider.ts';
// Independent concept map, read from the prompt before comparing any stored key.
const cues=[
 ['ADN',1,/molécula que conserva|mensaje hereditario de la célula|archivo hereditario|misma molécula hereditaria/,/almacena información hereditaria/],
 ['gen',1,/secuencia hereditaria de un cromosoma|región cromosómica con instrucciones|segmento completo que especifica|tramo concreto que especifica/,/segmento de ADN asociado/],
 ['alelo',2,/dos versiones de una misma posición|hermanos tienen versiones|tres variantes de un mismo locus|versión heredada de un progenitor/,/variante de un gen/],
 ['genotipo',3,/combinaciones AA|Bb y plumaje|homocigoto y el otro|copia dominante y otra/,/composición alélica/],
 ['fenotipo',3,/característica expresada|alturas distintas|colores distintos|masa y pigmentación/,/características observables/],
 ['meiosis',2,/mitad de los cromosomas|gametos de nueve|primero los homólogos/,/células haploides/],
 ['mutación',5,/sustitución de nucleótidos|base distinta tras|pierde dos bases/,/cambio en la secuencia/],
 ['ARN mensajero',1,/transcrito lleva|copia transitoria|plantilla al ribosoma/,/codificante hacia los ribosomas/],
 ['cromosoma',1,/material hereditario condensado|estructura condensada contiene|dos cromátidas hermanas/,/organiza ADN/],
 ['grupo sanguíneo ABO',4,/antígenos de la superficie|eritrocito registra|mismo marcador D/,/antígenos A y B/]
];
export function inspectGE(q){
 const hits=cues.map(([name,n,re,property])=>({name,n,property,pos:Math.min(...[q.prompt.search(re),q.prompt.indexOf('«'+name+'»')].filter(i=>i>=0))})).filter(x=>Number.isFinite(x.pos)).sort((a,b)=>a.pos-b.pos);
 assert(hits.length&&hits[0].pos!==hits[1]?.pos,q.id);
 const {name,n,property}=hits[0];
 function select(options,re){
  assert.equal(new Set(options).size,4);
  const valid=options.flatMap((x,i)=>re(x)?[i]:[]);
  assert.equal(valid.length,1,q.id);return valid[0];
 }
 const key=select(q.options,s=>property.test(s));
 const truth=q.assertions.map(a=>property.test(a.text));
 const steps=[select(q.steps[0].choices,s=>s===name),select(q.steps[1].choices,s=>property.test(s))];
 assert.equal(q.answerIndex,key,q.id);
 assert.equal(q.concept,name,q.id);assert.equal(q.expected,q.options[key]);
 const path=q.mode==='quiz'?[key]:q.mode==='clasificar'?truth.map(t=>t?0:1):steps;
 if(q.mode==='clasificar'){
  assert.equal(new Set(q.assertions.map(x=>x.text)).size,3);
  assert.deepEqual(q.assertions.map(a=>a.truth),truth);
  assert(truth.includes(true)&&truth.includes(false));
 }else if(q.mode==='construir')assert.deepEqual(q.steps.map(s=>s.answerIndex),steps);
 assert(q.explanation.length>40&&q.formula.length>20);
 return {path,objectives:['GE-0'+n],name};
}
export function reviewGE(){
 const items=[],unique=new Set();
 for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['quiz','clasificar','construir']){
  for(const item of pool('Biología','Genética',level,mode)){
   const {path,objectives,name}=inspectGE(item);
   const key=JSON.stringify([mode,item.prompt.replace(/Caso \d+\./g,''),mode==='clasificar'?item.assertions.map(a=>a.text).sort():mode==='quiz'?[...item.options].sort():item.steps.map(s=>[...s.choices].sort())]);
   assert(!unique.has(key),item.id);unique.add(key);
   items.push({item,path,objectives,name,mode,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(unique.size,450);
 return items;
}
