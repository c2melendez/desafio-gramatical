// Reglas del lote aparte de 16 candidatos de Idea principal (R243).
// El lote no se sirve: estas reglas protegen su forma antes de la admisión.
import test from 'node:test';
import assert from 'node:assert/strict';
import {MAIN_IDEA_CHOICE_CANDIDATE_LOT_16 as lot} from './candidates/ESPANOL-01-Idea-principal-R243-16-candidate-lot.ts';
import {successorCandidates} from './main-idea-r243-impact.mjs';
import {MAIN_IDEA_CHOICE_CASES} from '../../../src/lib/main-idea-choice-cases.ts';
import {readingPool} from '../../../src/lib/reading.ts';

const LEVELS=['principiante','intermedio','avanzado'];
const served=LEVELS.flatMap(level=>readingPool(level,'Idea principal','quiz'));
const successors=successorCandidates();

function words(text){return text.toLowerCase().replace(/[^a-záéíóúñ ]/g,' ').split(/\s+/).filter(Boolean)}

/** Proporción de palabras del pasaje servido que también aparecen en el candidato. */
function overlap(candidate,passage){
 const bag=new Set(words(candidate));
 const target=words(passage);
 return target.filter(word=>bag.has(word)).length/target.length;
}

test('lote de 16: identidad y reparto por nivel',()=>{
 assert.equal(lot.length,16);
 assert.equal(new Set(lot.map(q=>q.id)).size,16,'los ID del lote son únicos');
 const count=level=>lot.filter(q=>q.level===level).length;
 assert.deepEqual(LEVELS.map(count),[4,6,6]);
});

test('lote de 16: ningún pasaje repite ni casi repite uno del pool servido',()=>{
 for(const candidate of lot){
  const exact=served.filter(item=>item.passage===candidate.passage);
  assert.equal(exact.length,0,candidate.id+' repite el pasaje de '+exact[0]?.id);
  const worst=served.reduce((best,item)=>Math.max(best,overlap(candidate.passage,item.passage)),0);
  assert.ok(worst<=0.65,candidate.id+' se parece demasiado al pool servido ('+worst.toFixed(2)+')');
 }
});

test('lote de 16: pasajes y claves dentro de la banda de su nivel',()=>{
 for(const level of LEVELS){
  const group=successors.filter(q=>q.level===level);
  const band=(values)=>({min:Math.min(...values),max:Math.max(...values)});
  const passage=band(group.map(q=>q.passage.length));
  const key=band(group.map(q=>q.options[q.answer].length));
  for(const candidate of lot.filter(q=>q.level===level)){
   assert.ok(candidate.passage.length>=passage.min&&candidate.passage.length<=passage.max,
    candidate.id+' sale de la banda de pasaje '+level+' ('+candidate.passage.length+' fuera de '+passage.min+'-'+passage.max+')');
   const size=candidate.options[candidate.answer].length;
   assert.ok(size>=key.min&&size<=key.max,
    candidate.id+' sale de la banda de clave '+level+' ('+size+' fuera de '+key.min+'-'+key.max+')');
  }
 }
});

test('lote de 16: la clave ocupa las cuatro opciones por igual',()=>{
 const count={0:0,1:0,2:0,3:0};
 for(const candidate of lot){
  assert.equal(candidate.options.length,4,candidate.id+' no tiene cuatro opciones');
  assert.equal(new Set(candidate.options).size,4,candidate.id+' repite una opción');
  count[candidate.answer]++;
 }
 assert.deepEqual(count,{0:4,1:4,2:4,3:4});
});

test('lote de 16: sigue fuera del banco servido y del contrato de 36',()=>{
 const ids=new Set(lot.map(q=>q.id));
 assert.equal(served.filter(item=>ids.has(item.id)).length,0,'ningún candidato del lote se sirve');
 assert.equal(MAIN_IDEA_CHOICE_CASES.length,36);
 assert.equal(served.length,150);
});
