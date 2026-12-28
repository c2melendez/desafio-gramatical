// Reglas del contraste privado rediseñado para los 19 sucesores pendientes de R243.
// El archivo es candidato: no se aplica al recibo ni se cablea en el banco servido.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {basicMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-basic-choice-repair.ts';
import {intermediateMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-intermediate-choice-repair.ts';
import {readingPoolR243 as readingPool,readingSeedPool} from '../../../src/lib/reading.ts';
import {IDEA_CUES,independentMeaning} from './main-idea-r243-remaining.mjs';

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

test('IP-03: 19 bases, 105 derivados idénticos a M4 y claves fieles a sus fuentes',async()=>{
 const baseline=['principiante','intermedio','avanzado'].flatMap(l=>readingSeedPool(l,'Idea principal','quiz'));
 assert.equal(served.length,150);
 assert.deepEqual(served.map(q=>q.id),baseline.map(q=>q.id));
 const changed=served.filter((q,i)=>!q.sourceIds&&hash(q)!==hash(baseline[i]));
 const {composed}=await reconcileIdeaPreview();
 const byId=new Map(served.map(q=>[q.id,q]));
 for(const {candidate:q,expected} of composed){
  const actual=byId.get(q.id);
  assert.deepEqual(actual,q,q.id);
  const keys=actual.sourceIds.map(id=>byId.get(id)).map(b=>b.options[b.answer]);
  const derived=keys.length===2?'Lectura A: '+keys[0]+'; lectura B: '+keys[1]
   :keys.map((k,i)=>'Fuente '+'ABC'[i]+': '+k).join('; ');
  assert.equal(derived,expected,q.id);
  assert.equal(actual.options[actual.answer],derived,q.id);
  assert.equal(actual.options.filter(x=>x===derived).length,1,q.id);
 }
 assert.deepEqual(changed.map(q=>q.id).sort(),[...live.keys()].sort());
 for(const q of changed){
  assert.equal(hash(q),hash(live.get(q.id)));
  assert.equal(q.passage,baseline.find(x=>x.id===q.id).passage);
  assert.ok(!q.options.includes(file.designs.find(x=>x.id===q.id).contrast));
 }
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

import {reconcileIdeaPreview,resolveIdeaSources,ideaCompositions} from './reading-composition-review.mjs';
import {sourceColumns,gradeSources} from '../../../src/lib/vocabulary-source-check.ts';

test('R243: 19 cambios, 17 conservados y 105 derivados con decisión por fuente',async()=>{
 const {manifest,selected,composed,active,new_pass}=await reconcileIdeaPreview();
 assert.equal(active,false);
 assert.equal(new_pass,0);
 assert.equal(manifest.rdg_contract.revision,'2');
 assert.match(manifest.rdg_contract.plan_path,/-UNI.json$/);
 assert.equal(selected.filter(x=>x.before!==x.content_sha256).length,19);
 assert.equal(selected.filter(x=>x.before===x.content_sha256).length,17);
 const prior=new Map(ideaCompositions().map(r=>[r.id,r.candidate]));
 for(const [prefix,total,changed] of [['m2-',55,52],['m3-',50,50]]){
  const rows=composed.filter(r=>r.id.startsWith(prefix));
  assert.equal(rows.length,total);
  assert.equal(rows.filter(r=>hash(prior.get(r.id).options)!==hash(r.candidate.options)).length,changed);
 }
 for(const {candidate:q,expected} of composed){
  assert.equal(new Set(q.options.map(o=>o.length)).size,1);
  assert.equal(new Set(q.options.map(o=>o.split(/\s+/).length)).size,1);
  assert.equal(resolveIdeaSources(q.passage,[...q.options].reverse(),IDEA_CUES),expected);
  assert.throws(()=>resolveIdeaSources('',q.options,IDEA_CUES));
  assert.throws(()=>resolveIdeaSources(q.passage,q.options.with((q.answer+1)%4,expected),IDEA_CUES));
  if(q.sourceContrast){
   const answers=sourceColumns(expected);
   for(let i=0;i<4;i++)assert.equal(gradeSources(answers,i,q.sourceContrast,q.answer).correct,i===q.answer);
   for(let j=0;j<3;j++){
    const other=q.options.map(sourceColumns).find(row=>row[j]!==answers[j]);
    assert.deepEqual(gradeSources(answers.with(j,other[j]),q.answer,q.sourceContrast,q.answer),
     {errors:['ABC'[j]],correct:false});
   }
  }
 }
});

test('R243: rechazar mezcla de contratos, contrastes caducos y fuentes ambiguas',async()=>{
 const preview=await reconcileIdeaPreview();
 await assert.rejects(()=>reconcileIdeaPreview({selection:preview.manifest}));
 const redesign=structuredClone(file);
 redesign.designs[0].content_sha256='0'.repeat(64);
 await assert.rejects(()=>reconcileIdeaPreview({redesign}));
 const {candidate:q}=preview.composed.find(r=>r.candidate.passage.includes('memoria oral'));
 const ambiguous=q.options.map(s=>s.replace('sin validación documental','sin comparación documental'));
 assert.throws(()=>resolveIdeaSources(q.passage,ambiguous,IDEA_CUES),/ambiguo/);
});

test('R243 7.11: conservar 17, proyectar solo 19 sin admisión ni mutación',async()=>{
 const {prepareIdea,previewIdeaDossiers}=await import('./main-idea-r243-admission.mjs');
 const before=await prepareIdea();
 assert.equal(before.records.length,19);
 assert.deepEqual(before.pending,[]);
 assert.equal(before.native_index.counts.reusable,17);
 const projected=await previewIdeaDossiers();
 assert.equal(projected.preserved,17);
 assert.equal(projected.active,false);
 assert.equal(projected.new_pass,0);
 assert.deepEqual(projected.pending,[]);
 assert.deepEqual(projected.candidates.map(r=>r.id).sort(),before.records.map(r=>r.id).sort());
 for(const r of projected.candidates){
  assert.equal(r.semantic_status,'REVIEW');
  assert.equal(r.content_hash,hash(live.get(r.id)));
  assert.deepEqual(r.objective_ids,['IP-03']);
 }
 assert.deepEqual((await prepareIdea()).native_index,before.native_index);
});

test('IP-03: concordancia de El huerto escolar en los cinco derivados privados',async()=>{
 const {composed}=await reconcileIdeaPreview();
 const rows=composed.filter(r=>r.candidate.sourceIds.includes('reading-principiante-1-0--quiz'));
 assert.equal(rows.length,5);
 for(const {candidate:q} of rows){
  assert.match(q.passage,/misma exposición a la luz/);
  assert.match(q.passage,/esta actividad «sembró curiosidad»/);
  assert.doesNotMatch(q.passage,/esta actividad «sembraron/);
 }
});

test('IP-03: cotejar recorridos por perfil y rechazar alteraciones de M4',async()=>{
 const {verifyIdeaWitnesses}=await import('./reading-composition-review.mjs');
 const {successorCandidates}=await import('./main-idea-r243-impact.mjs');
 const {composed}=await reconcileIdeaPreview();
 const checkout='b'.repeat(40);
 function sample(items,triple=false){
  const records=items.flatMap(q=>['desktop','mobile'].map(profile=>{
   const paths=q.options.map((_,option)=>({option,correct:q.answer===option,...(triple?{incorrectSource:null}:{})}));
   if(triple)for(const incorrectSource of 'ABC')paths.push({option:q.answer,incorrectSource,correct:false});
   return {id:q.id,profile,engine:'chromium',content_sha256:hash(q),paths};
  }));
  return {checkout,records,new_pass:0};
 }
 const data={successors:sample(successorCandidates()),
  pairs:sample(composed.filter(r=>r.id.startsWith('m2-')).map(r=>r.candidate)),
  triples:sample(composed.filter(r=>r.id.startsWith('m3-')).map(r=>r.candidate),true)};
 const receipt=await verifyIdeaWitnesses(checkout,data);
 assert.equal(receipt.verified.reduce((n,x)=>n+x.paths,0),1428);
 assert.equal(receipt.verified.filter(r=>r.action==='REVIEW_SUCCESSOR').length,19);
 assert.equal(receipt.new_pass,0);
 for(const change of [
  d=>d.successors.checkout='a'.repeat(40),
  d=>d.pairs.records[0].profile='mobile',
  d=>d.triples.records[0].paths[6].incorrectSource='B',
  d=>d.successors.records[0].paths[0].correct=!d.successors.records[0].paths[0].correct,
  d=>d.pairs.records[0].content_sha256='0'.repeat(64)
 ]){
  const bad=structuredClone(data);
  change(bad);
  await assert.rejects(()=>verifyIdeaWitnesses(checkout,bad));
 }
});
