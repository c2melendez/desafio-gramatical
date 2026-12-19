import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildRemainingDossier,verifyRemainingDossier,verifyM4Successors,independentMeaning,remainingCandidates,PATHS,PIN} from './main-idea-r243-remaining.mjs';

const sha=x=>createHash('sha256').update(x).digest('hex');
const evidence=JSON.parse(readFileSync(PATHS.m4,'utf8'));
const dossier=JSON.parse(readFileSync(PATHS.dossier,'utf8'));
const candidates=remainingCandidates();

test('Idea principal M4 3f1f8c8b: 29 sucesores intermedios y avanzados cotejados por ID y huella; sin PASS',()=>{
 assert.equal(evidence.authority,'RECOVERED_M4_VISIBLE_WITNESS_NO_PASS');
 assert.equal(evidence.active,false);assert.equal(evidence.new_pass,0);
 assert.equal(evidence.provenance.checkout,'3f1f8c8b4a592d7a81e90024058087f873c2af9e');
 assert.equal(evidence.provenance.artifact_id,17188471301);
 assert.equal(evidence.provenance.artifact_digest,'sha256:d59f0fba0daa97dc1e0be02b0b2ce4ac0578fe22230f1e754c7080b941aaeeef');
 assert.equal(evidence.provenance.reading_successors_sha256,'5e5c6833cba1af5a78f6141b73d6ae800c31e1295caf63dada21d3575f16a84d');
 assert.deepEqual(verifyM4Successors(evidence,{candidates}),{matched:29,records:102});
 assert.equal(evidence.witness.records.filter(r=>candidates.some(q=>q.id===r.id)).length,58);
 // El testigo conserva los 36 docentes y los 15 pares de Vocabulario (51 ID, 2 perfiles).
 assert.equal(new Set(evidence.witness.records.map(r=>r.id)).size,51);
 assert.equal(evidence.witness.records.every(r=>r.profile==='desktop'||r.profile==='mobile'),true);
});

test('Idea principal R243: 29 expedientes A–H intermedios y avanzados con oráculo independiente y descartes revisados',()=>{
 assert.equal(dossier.authority,'INDIVIDUAL_ADJUDICATION_NO_NEW_PASS');
 assert.deepEqual(verifyRemainingDossier(dossier,{evidence}),{adjudicated:29,submit_native_adjudication:29,pass:0,fail:0,review:0,new_pass:0});
 assert.deepEqual(buildRemainingDossier({evidence,checkout:dossier.checkout}),dossier);
 assert.equal(dossier.records.length,29);
 assert.equal(dossier.records.filter(r=>r.level==='intermedio').length,12);
 assert.equal(dossier.records.filter(r=>r.level==='avanzado').length,17);
 for(const r of dossier.records){
  const q=candidates.find(x=>x.id===r.id);
  assert.equal(r.content_sha256,sha(JSON.stringify(q)));
  assert.equal(independentMeaning(q.passage,q.options),q.options[q.answer]);
  assert.equal(r.PC,dossier.records[0].PC);
  assert.equal(r.PF,'NO_APLICA_JUEGOS');
  assert.equal(r.oracle_status,'VERIFIED');
  assert.equal(r.teacher_status,'PENDING');assert.equal(r.empirical_status,'NOT_RUN');
  assert.deepEqual(Object.keys(r.rubric),[... 'ABCDEFGH']);
  for(const k of 'ABCDEFGH'){assert.ok(r.rubric[k].score>=3);assert.ok(r.rubric[k].reason.length>=30);}
  assert.equal(r.rubric.B.score,4);
  assert.ok(r.rubric.B.reason.includes(q.options[q.answer]));
  assert.ok(r.rubric.C.reason.includes('la clave no es la más larga'));
  assert.ok(r.rubric.C.reason.includes('causa propia'));
  assert.ok(r.rubric.E.reason.startsWith('La explicación nombra la idea central'));
  assert.deepEqual(r.m4_profiles,['desktop','mobile']);
  assert.deepEqual(r.m4_paths.map(p=>p.profile),['desktop','mobile']);
 }
 for(const [key,blob] of Object.entries(dossier.source_blobs))
  assert.equal(sha(readFileSync(blob.ref)),blob.hash,key);
});

test('Idea principal R243: rechaza omisión, duplicado, huella ajena, criterio bajo, H ausente, PASS y activación',()=>{
 const clone=()=>structuredClone(dossier);
 let bad=clone();bad.records.pop();
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|Resumen|IDs|completos/);
 bad=clone();bad.records.push(bad.records[0]);
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|duplicados|IDs/);
 bad=clone();bad.records[0].content_sha256='0'.repeat(64);
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|Huella/);
 bad=clone();bad.records[0].rubric.C.score=2;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|Criterio/);
 bad=clone();bad.records[0].rubric.B.score=3;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|B independiente/);
 bad=clone();delete bad.records[0].rubric.H;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|Rúbrica/);
 bad=clone();bad.records[0].m4_profiles=['desktop'];
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|Perfiles H/);
 bad=clone();bad.records[0].m4_paths[1].paths[0].correct=!bad.records[0].m4_paths[1].paths[0].correct;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|H no coincide/);
 bad=clone();bad.summary.new_pass=1;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|PASS/);
 bad=clone();bad.summary.pass=1;
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/no coincide|PASS/);
 bad=clone();bad.authority='ACTIVE';
 assert.throws(()=>verifyRemainingDossier(bad,{evidence}),/Autoridad/);
 // Negativos del testigo M4.
 const evBad=structuredClone(evidence);
 evBad.witness.records.pop();
 assert.throws(()=>verifyM4Successors(evBad,{candidates}),/incompleto|Perfil|Huella/);
 const evClone=()=>structuredClone(evidence);
 let e=evClone();e.provenance.artifact_id=1;
 assert.throws(()=>verifyM4Successors(e,{candidates}),/Procedencia/);
 e=evClone();e.provenance.reading_successors_sha256='0'.repeat(64);
 assert.throws(()=>verifyM4Successors(e,{candidates}),/Procedencia|Huella/);
 e=evClone();e.active=true;
 assert.throws(()=>verifyM4Successors(e,{candidates}),/Activación/);
 e=evClone();e.witness.records.find(r=>r.id==='reading-main-quiz-v1-intermedio-7'&&r.profile==='desktop').content_sha256='0'.repeat(64);
 assert.throws(()=>verifyM4Successors(e,{candidates}),/Huella M4 no coincide/);
 e=evClone();{const p=e.witness.records.find(r=>r.id==='reading-main-quiz-v1-intermedio-7'&&r.profile==='desktop').paths[0];p.correct=!p.correct;}
 assert.throws(()=>verifyM4Successors(e,{candidates}),/Recorridos M4/);
 e=evClone();e.witness.records=e.witness.records.filter(r=>r.id!=='reading-main-quiz-v1-intermedio-7');
 assert.throws(()=>verifyM4Successors(e,{candidates}),/incompleto/);
 e=evClone();e.witness.records.find(r=>r.id==='reading-main-quiz-v1-intermedio-7').id='reading-main-quiz-v1-ajeno';
 assert.throws(()=>verifyM4Successors(e,{candidates}),/incompleto|ajeno/);
 // El oráculo independiente no usa la opción marcada como respuesta.
 const q=candidates[0];
 const expected=independentMeaning(q.passage,q.options);
 assert.equal(expected,q.options[q.answer]);
 assert.throws(()=>independentMeaning('',q.options));
 assert.throws(()=>independentMeaning(q.passage,[...q.options,expected]));
});
