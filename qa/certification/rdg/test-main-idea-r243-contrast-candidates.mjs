// Reglas del contraste privado rediseñado para los 19 sucesores pendientes de R243.
// El archivo es candidato: no se aplica al recibo ni se cablea en el banco servido.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {basicMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-basic-choice-repair.ts';
import {intermediateMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-intermediate-choice-repair.ts';
import {readingPool} from '../../../src/lib/reading.ts';
import {independentMeaning} from './main-idea-r243-remaining.mjs';

const path='qa/certification/rdg/candidates/ESPANOL-01-Idea-principal-R243-19-contrast-redesign.json';
const file=JSON.parse(readFileSync(path));
const sources={
 basic_repair:'src/lib/main-idea-basic-choice-repair.ts',
 intermediate_repair:'src/lib/main-idea-intermediate-choice-repair.ts',
 impact:'qa/certification/rdg/main-idea-r243-impact.mjs'
};
const live=new Map([...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates()].map(q=>[q.id,q]));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const served=['principiante','intermedio','avanzado'].flatMap(level=>readingPool(level,'Idea principal','quiz'));

test('contraste 19: es candidato y cubre los 19 ID pendientes',()=>{
 assert.equal(file.summary.active,false);
 assert.equal(file.summary.new_pass,0);
 assert.deepEqual(file.designs.map(r=>r.id).sort(),[...live.keys()].sort());
});

// Las huellas declaradas atan el expediente a los archivos que lo sostienen:
// si un reparador cambia, el candidato queda desfasado y este test lo dice.
test('contraste 19: las huellas de origen siguen vigentes',()=>{
 for(const [key,source] of Object.entries(sources)){
  const bytes=createHash('sha256').update(readFileSync(source)).digest('hex');
  assert.equal(file.source_hashes[key],bytes,'huella de origen desfasada: '+key);
 }
 assert.equal(file.m4_checkout,'3f1f8c8b4a592d7a81e90024058087f873c2af9e');
});

test('contraste 19: cada alternativa mide igual que la clave y no repite una opción',()=>{
 const contrasts=file.designs.map(row=>row.contrast);
 assert.equal(new Set(contrasts).size,contrasts.length,'contrastes duplicados');
 for(const row of file.designs){
  const q=live.get(row.id),key=q.options[q.answer];
  assert.equal(row.content_sha256,hash(q),'huella desfasada '+row.id);
  assert.equal(row.contrast.length,key.length,row.id+' no mide igual que la clave');
  assert.ok(!q.options.includes(row.contrast),row.id+' repite una opción');
  assert.ok(!q.passage.includes(row.contrast),row.id+' copia el pasaje');
  assert.ok(row.reason.trim(),row.id+' no explica el descarte');
 }
});

test('contraste 19: B se reconstruye desde el pasaje y el contraste no introduce una segunda clave',()=>{
 for(const row of file.designs){
  const q=live.get(row.id);
  const answer=independentMeaning(q.passage,q.options);
  assert.equal(answer,q.options[q.answer],'oráculo B independiente no coincide '+q.id);
  assert.equal(
   independentMeaning(q.passage,[...q.options,row.contrast]),
   answer,
   'el contraste revela o duplica la clave independiente '+q.id
  );
 }
});

// Los 19 comparten ID con su predecesora: lo que no debe servirse es su contenido
// de sucesor, así que la comprobación va por huella y no por ID.
test('contraste 19: ninguna huella de sucesor se sirve',()=>{
 const hashes=new Set(file.designs.map(r=>r.content_sha256));
 assert.equal(served.filter(item=>hashes.has(hash(item))).length,0,'una huella de sucesor ya se sirve');
});

test('contraste 19: se rechazan las dos ambigüedades originales de R243',()=>{
 for(const [suffix,old] of [
  ['principiante-5','La recopilación de testimonios diversos que representa a toda la comunidad local.'],
  ['intermedio-17','La verificación y la corrección transparente de datos recién después de imprimir.']
 ]){
  const q=live.get('reading-main-quiz-v1-'+suffix);
  assert.throws(()=>independentMeaning(q.passage,[...q.options,old]),/no resuelve una sola opción/);
 }
});
