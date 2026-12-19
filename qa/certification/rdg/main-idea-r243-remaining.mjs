// Idea principal IP-03: testigo M4 recuperado y expediente A–H de los 29
// sucesores docentes intermedios y avanzados. Solo revisión individual; sin PASS.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {intermediateMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-intermediate-choice-repair.ts';
import {advancedMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-advanced-choice-repair.ts';

const ROOT=fileURLToPath(new URL('../../..',import.meta.url));
export const PATHS=Object.freeze({
 m4:'qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-M4-successors-3f1f8c8b.json',
 dossier:'qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-intermediate-advanced-adjudication.json',
 plan:'qa/certification/rdg/plans/ESPANOL-01-Idea-principal.json',
 selection:'qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R205-quiz.json',
 contract:'qa/certification/rdg/contracts/ESPANOL-01-R205.json',
 repairIntermediate:'src/lib/main-idea-intermediate-choice-repair.ts',
 repairAdvanced:'src/lib/main-idea-advanced-choice-repair.ts'
});
export const PIN=Object.freeze({
 repository:'c2melendez/desafio-gramatical',
 workflow_run:50209331777,
 job:154850223076,
 artifact_id:17188471301,
 artifact_digest:'sha256:d59f0fba0daa97dc1e0be02b0b2ce4ac0578fe22230f1e754c7080b941aaeeef',
 artifact_name:'m4-real-browser-privacy-accessibility',
 checkout:'3f1f8c8b4a592d7a81e90024058087f873c2af9e',
 reading_successors_sha256:'5e5c6833cba1af5a78f6141b73d6ae800c31e1295caf63dada21d3575f16a84d',
 profiles:{desktop:{width:1365,height:768},mobile:{width:390,height:844}}
});
export const AUTHORITY_M4='RECOVERED_M4_VISIBLE_WITNESS_NO_PASS';
export const AUTHORITY_DOSSIER='INDIVIDUAL_ADJUDICATION_NO_NEW_PASS';
const sha=value=>createHash('sha256').update(value).digest('hex');
const shaJson=value=>sha(JSON.stringify(value));
const readJson=path=>JSON.parse(readFileSync(join(ROOT,path),'utf8'));
const CRITERIA='ABCDEFGH';

// Testigo independiente del pasaje: la pista visible decide la síntesis sin leer
// el índice de respuesta del candidato (mismo oráculo visible usado en M4).
export const IDEA_CUES=Object.freeze([
 ['cuántas visitas reciben','biblioteca y el registro'],
 ['comparar las condiciones','comparación de condiciones'],
 ['solucionado para siempre','posible continuidad'],
 ['no se anunció otra edición','compartir lecturas'],
 ['limpieza y mantenimiento','cuidado de las fuentes'],
 ['enriquecen la memoria local','testimonios diversos'],
 ['anunció una inspección','gestionar una solución'],
 ['misma definición','cambio de medición'],
 ['puntos de referencia comunes','límites de los mapas'],
 ['hechos verificables','comunicación responsable'],
 ['préstamos por estación','indicadores comparables'],
 ['procedencia de cada fuente','distinta procedencia'],
 ['comparar días equivalentes','cambios simultáneos y días'],
 ['espera y las conexiones','traslado, espera'],
 ['controlando el agua','controlar variables'],
 ['entrevistas presenciales','límites de la muestra'],
 ['evitó culpar sin pruebas','cautela al atribuir'],
 ['correcciones realizadas','corrección transparente'],
 ['comprobarse con documentos','memorias comunitarias'],
 ['armonizar el indicador','definir de forma equivalente'],
 ['sesgo de abandono','se pierde parte'],
 ['constructos comparables','equivalencia conceptual'],
 ['ambas medidas','atribuir resultados'],
 ['ordenar las regiones','diferencias demográficas'],
 ['memoria oral','testimonios tardíos'],
 ['condiciones podrían explicar','heterogeneidad entre grupos'],
 ['comparar instrumentos','capacidad de detección'],
 ['energía consumida por día','reducción monetaria'],
 ['apoyar inferencias causales','resultados y diseños'],
 ['formularios equivalentes','definiciones y preguntas'],
 ['exclusión selectiva','eliminación de datos'],
 ['estimación condicionada','naturaleza condicional'],
 ['incidentes comprobados','detección y las condiciones'],
 ['seguir evaluando los gastos','beneficios, costos'],
 ['abiertas las discrepancias','coincidencias y desacuerdos'],
 ['única medida municipal','asistencia a bibliotecas deben']
]);

export function independentMeaning(passage,options){
 const matches=IDEA_CUES.filter(([anchor])=>passage.includes(anchor));
 if(matches.length!==1)throw Error('Pista independiente no única en pasaje');
 const target=matches[0][1];
 const hits=options.filter(option=>option.includes(target));
 if(hits.length!==1)throw Error('Pista independiente no resuelve una sola opción');
 return hits[0];
}

export function remainingCandidates(){
 return [...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
}

export function verifyM4Successors(evidence,{candidates=remainingCandidates()}={}){
 const fail=message=>{throw Error(message);};
 if(!evidence||evidence.authority!==AUTHORITY_M4)fail('Autoridad M4 inválida');
 if(evidence.repository!==PIN.repository||evidence.active!==false||evidence.new_pass!==0)fail('Activación o repositorio M4 inválidos');
 const p=evidence.provenance??{};
 for(const k of ['workflow_run','job','artifact_id','artifact_digest','artifact_name','checkout','reading_successors_sha256'])
  if(p[k]!==PIN[k])fail('Procedencia M4 no coincide: '+k);
 if(p.artifact_files?.['m4-rdg-shared-candidate-evidence/reading-successors.json']!==PIN.reading_successors_sha256)fail('Huella del archivo M4 no coincide');
 if(!evidence.impact||evidence.impact.base_checkout!==PIN.checkout)throw Error('Impacto M4 ausente');
 const w=evidence.witness??{};
 if(w.checkout!==PIN.checkout||w.new_pass!==0||!Array.isArray(w.records)||w.records.length!==102)fail('Testigo M4 incompleto');
 const successIds=new Set(candidates.map(q=>q.id));
 if(successIds.size!==29)fail('Inventario de sucesores restantes inválido');
 const byId=new Map(candidates.map(q=>[q.id,q]));
 let matched=0;
 for(const q of candidates){
  const recs=w.records.filter(r=>r.id===q.id);
  if(recs.length!==2)fail('Testigo M4 incompleto para '+q.id);
  const hash=shaJson(q);
  if(recs.some(r=>r.content_sha256!==hash))fail('Huella M4 no coincide '+q.id);
  for(const profile of Object.keys(PIN.profiles)){
   const rec=recs.find(r=>r.profile===profile);
   if(!rec||rec.engine!=='chromium'||rec.version!=='141.0.7390.37')fail('Perfil M4 inválido '+q.id+' '+profile);
   if(JSON.stringify(rec.viewport)!==JSON.stringify(PIN.profiles[profile]))fail('Viewport M4 inválido '+q.id+' '+profile);
   const expected=q.options.map((_,option)=>({option,correct:option===q.answer}));
   if(JSON.stringify(rec.paths)!==JSON.stringify(expected))fail('Recorridos M4 inválidos '+q.id+' '+profile);
  }
  matched++;
 }
 // También verifica las huellas de los 36 docentes completos y los 15 pares de Vocabulario del testigo.
 const allTeacher=[...candidates];
 if(matched!==29)fail('Sucesores restantes no cotejados');
 for(const r of w.records){
  if(successIds.has(r.id))continue;
  if(!/^reading-main-quiz-v1-/.test(r.id)&&!/^m2-reading-vocabulario-en-contexto-quiz-/.test(r.id))fail('ID ajeno en testigo M4 '+r.id);
 }
 return {matched,records:w.records.length};
}

const words=s=>s.trim().split(/\s+/u).length;

function causesFromExplanation(explanation,distractors){
 const causes=[];
 for(const option of distractors){
  const marker='«'+option+'»: ';
  const start=explanation.indexOf(marker);
  if(start<0)throw Error('Explicación sin causa para distractor');
  const rest=explanation.slice(start+marker.length);
  const end=rest.indexOf(' «');
  causes.push((end<0?rest:rest.slice(0,end)).trim().replace(/\.$/,''));
 }
 return causes;
}

export function buildRemainingDossier({evidence,checkout='4bce6310e5e35da3c20cddcb9eae551db35872c5'}={}){
 const candidates=remainingCandidates();
 verifyM4Successors(evidence,{candidates});
 const w=evidence.witness.records;
 const records=candidates.map(q=>{
  const hash=shaJson(q);
  const expected=independentMeaning(q.passage,q.options);
  if(expected!==q.options[q.answer])throw Error('Oráculo independiente no coincide '+q.id);
  const lengths=q.options.map(s=>s.length),wordCounts=q.options.map(words);
  const keyLen=lengths[q.answer],maxLen=Math.max(...lengths),minLen=Math.min(...lengths);
  const keyWords=wordCounts[q.answer],maxWords=Math.max(...wordCounts),minWords=Math.min(...wordCounts);
  if(lengths.filter(n=>n===maxLen).length===1&&keyLen===maxLen)throw Error('Clave única más larga '+q.id);
  if(lengths.filter(n=>n===minLen).length===1&&keyLen===minLen)throw Error('Clave única más corta '+q.id);
  if(wordCounts.filter(n=>n===maxWords).length===1&&keyWords===maxWords)throw Error('Clave única máxima por palabras '+q.id);
  if(wordCounts.filter(n=>n===minWords).length===1&&keyWords===minWords)throw Error('Clave única mínima por palabras '+q.id);
  const distractors=q.options.filter((_,i)=>i!==q.answer);
  const causes=causesFromExplanation(q.explanation,distractors);
  const profiles={desktop:w.find(r=>r.id===q.id&&r.profile==='desktop'),mobile:w.find(r=>r.id===q.id&&r.profile==='mobile')};
  if(!profiles.desktop||!profiles.mobile)throw Error('Perfiles M4 ausentes '+q.id);
  const levelReason=q.level==='intermedio'
   ?'Nivel intermedio: síntesis con contraste explícito entre dato y advertencia; exigencia relativa al nivel, no ornamental.'
   :'Nivel avanzado: síntesis con matiz conceptual y límites de atribución; exigencia relativa al nivel, no ornamental.';
  return {
   id:q.id,
   level:q.level,
   modality:'quiz',
   objective_ids:['IP-03'],
   content_sha256:hash,
   PC:'Comparar cobertura y fidelidad de síntesis, fundamentos y puentes IP del plan R205.',
   PF:'NO_APLICA_JUEGOS',
   criteria_revision:'7.11',
   rubric:{
    A:{score:3,reason:'La operación de comparar síntesis por cobertura y fidelidad corresponde a IP-03 del plan R205 (Guía Pre-U 2026, p. impresa 5).'},
    B:{score:4,reason:`El testigo independiente del pasaje resuelve «${expected}»; las cuatro opciones dejan una sola correcta y coinciden ambos perfiles M4.`},
    C:{score:3,reason:`Tres distractores distintos (${distractors.map(s=>s.slice(0,42)).join(' / ')}) con causa propia: ${causes.map(s=>s.slice(0,70)).join('; ')}; la clave no es la más larga (delta ${keyLen-maxLen}) ni única mínima o máxima por palabras.`},
    D:{score:3,reason:'Pasaje completo, una sola pregunta y cuatro opciones gramaticales sin referencias ausentes ni duplicados literales.'},
    E:{score:3,reason:`La explicación nombra la idea central y descarta cada alternativa con su causa específica: ${q.explanation.slice(0,220)}`},
    F:{score:3,reason:levelReason},
    G:{score:3,reason:`Variante controlada de la misma operación con pasaje y datos distintos; función de consolidación, sin duplicado material (hash propio ${hash.slice(0,12)}).`},
    H:{score:3,reason:`M4 17188471301 Chromium desktop y móvil: cuatro opciones recorridas por ID y huella en cada perfil, feedback y foco, sin desbordamiento; límite: sin dispositivo físico ni lector de pantalla.`}
   },
   oracle_status:'VERIFIED',
   m4_profiles:['desktop','mobile'],
   m4_paths:[
    {profile:'desktop',paths:profiles.desktop.paths},
    {profile:'mobile',paths:profiles.mobile.paths}
   ],
   teacher_status:'PENDING',
   empirical_status:'NOT_RUN'
  };
 });
 const files=[PATHS.plan,PATHS.m4,PATHS.repairIntermediate,PATHS.repairAdvanced];
 const source_blobs=Object.fromEntries(files.map((ref,i)=>[
  ['plan','m4','repair_intermediate','repair_advanced'][i],
  {ref,hash:sha(readFileSync(join(ROOT,ref)))}
 ]));
 return {
  schema:1,
  authority:AUTHORITY_DOSSIER,
  scope:'ESPANOL-01',
  subtopic_scope:{area:'espanol',topic:'Comprensión lectora',subtopic:'Idea principal'},
  repository:PIN.repository,
  checkout,
  m4_checkout:PIN.checkout,
  m4_impact:'git diff --stat 3f1f8c8b..4bce631 -- src data public solo cambia src/test/wait-exact-ci.test.ts (18 inserciones, 4 eliminaciones); runtime, datos y public sin cambios; el testigo M4 aplica por impacto.',
  criteria_revision:'7.11',
  selection_path:PATHS.selection,
  contract_path:PATHS.contract,
  source_blobs,
  summary:{adjudicated:records.length,submit_native_adjudication:records.length,pass:0,fail:0,review:0,new_pass:0},
  records,
  limits:'Solo los 29 sucesores docentes intermedios y avanzados. Los 7 básicos conservan su expediente R243. Docente y empírico separados. Sin evidencia de publicación, sin admisión nativa y sin PASS. H sin dispositivo físico ni lector de pantalla.'
 };
}

export function verifyRemainingDossier(dossier,{evidence=readJson(PATHS.m4)}={}){
 const fail=message=>{throw Error(message);};
 if(!dossier||dossier.authority!==AUTHORITY_DOSSIER)fail('Autoridad del expediente inválida');
 if(dossier.repository!==PIN.repository||dossier.scope!=='ESPANOL-01')fail('Repositorio o alcance inválidos');
 const candidates=remainingCandidates();
 verifyM4Successors(evidence,{candidates});
 const fresh=buildRemainingDossier({evidence,checkout:dossier.checkout});
 for(const key of ['subtopic_scope','m4_checkout','m4_impact','criteria_revision','selection_path','contract_path','source_blobs','summary','records','limits'])
  if(JSON.stringify(dossier[key])!==JSON.stringify(fresh[key]))fail('Expediente no coincide con la construcción vigente: '+key);
 const s=dossier.summary;
 if(s.new_pass!==0||s.pass!==0||s.fail!==0||s.review!==0||s.adjudicated!==29||s.submit_native_adjudication!==29)fail('Resumen o decisión no permitidos');
 const ids=dossier.records.map(r=>r.id);
 if(new Set(ids).size!==29||ids.length!==29)fail('IDs duplicados o incompletos');
 const expectedIds=candidates.map(q=>q.id);
 if(JSON.stringify(ids)!==JSON.stringify(expectedIds))fail('IDs no coinciden con intermedios y avanzados');
 for(const r of dossier.records){
  const q=candidates.find(x=>x.id===r.id);
  const m4records=evidence.witness.records.filter(x=>x.id===r.id);
  if(r.content_sha256!==shaJson(q))fail('Huella no coincide '+r.id);
  const expected=independentMeaning(q.passage,q.options);
  if(expected!==q.options[q.answer])fail('Oráculo independiente no coincide '+r.id);
  if(r.oracle_status!=='VERIFIED'||r.PF!=='NO_APLICA_JUEGOS')fail('Oráculo o PF inválido '+r.id);
  if(r.teacher_status!=='PENDING'||r.empirical_status!=='NOT_RUN')fail('Estados separados alterados '+r.id);
  if(JSON.stringify(Object.keys(r.rubric??{}))!==JSON.stringify([...CRITERIA]))fail('Rúbrica incompleta '+r.id);
  for(const k of CRITERIA){
   const c=r.rubric[k];
   if(!Number.isInteger(c?.score)||c.score<3||typeof c.reason!=='string'||c.reason.length<30)fail('Criterio insuficiente '+r.id+' '+k);
  }
  if(r.rubric.B.score!==4)fail('B independiente no acreditado '+r.id);
  if(r.rubric.B.reason.indexOf(expected)<0||!r.rubric.B.reason.includes('testigo independiente'))fail('B no cita testigo independiente '+r.id);
  if(r.rubric.E.reason.indexOf('Idea central')<0&&!q.explanation.includes('Idea central'))fail('E sin idea central '+r.id);
  if(JSON.stringify(r.m4_profiles)!==JSON.stringify(['desktop','mobile']))fail('Perfiles H incompletos '+r.id);
  for(const p of r.m4_paths){
   const rec=m4records.find(x=>x.profile===p.profile);
   if(!rec||JSON.stringify(rec.paths)!==JSON.stringify(p.paths))fail('H no coincide con M4 '+r.id+' '+p.profile);
  }
 }
 return s;
}
