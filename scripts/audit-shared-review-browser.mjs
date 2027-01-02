// One candidate audit for the shared routes. Reuse the M4 browser install, compiled CSS,
// native SharedReview and original stimuli. No public navigation or semantic PASS.
import assert from 'node:assert/strict';
import {selectFrozen} from '../qa/certification/select-frozen.mjs';
import {scopedReviewDependency} from '../qa/certification/rdg/route-scope-compatibility.mjs';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync,execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const entry='scripts/rdg-shared-review-browser-entry.tsx',out='m4-rdg-shared-candidate-evidence';
const tmp=mkdtempSync(join(tmpdir(),'rdg-shared-')),bundle=join(tmp,'fixture.js');
mkdirSync(out,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
let server;
const ihRecords=[];
const ihItems=JSON.parse(execFileSync('bun',['-e',`
 import {inspectIH} from './qa/certification/rdg/ih-games.mjs';
 process.stdout.write(JSON.stringify(inspectIH()));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const geRecords=[];
const geItems=JSON.parse(execFileSync('bun',['-e',`
 import {reviewGE} from './qa/certification/rdg/ge-review.mjs';
 process.stdout.write(JSON.stringify(reviewGE()));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const bmRecords=[];
const bmItems=JSON.parse(execFileSync('bun',['-e',`
 import {reviewBM} from './qa/certification/rdg/bm-review.mjs';
 process.stdout.write(JSON.stringify(reviewBM()));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const priceRecords=[],averageRecords=[],pbRecords=[],ddRecords=[],tgRecords=[],ptRecords=[],mcRecords=[];
const records=[],gameRecords=[],cardRecords=[],pairRecords=[],successorRecords=[];
const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const {pairs,ideaTriples}=JSON.parse(execFileSync('bun',['-e',`
 import {reconcileIdeaPreview} from "./qa/certification/rdg/reading-composition-review.mjs";
 const {composed}=await reconcileIdeaPreview();
 process.stdout.write(JSON.stringify({pairs:composed.filter(r=>r.id.startsWith("m2-")),ideaTriples:composed.filter(r=>r.id.startsWith("m3-"))}));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
assert.equal(pairs.length,55);
assert.equal(ideaTriples.length,50);
const ideaTripleRecords=[];
const remainder=JSON.parse(execFileSync('bun',['-e',`
 import {reviewRemaining} from './qa/certification/rdg/main-idea-r244.mjs';
 const {items,plan}=reviewRemaining();
 process.stdout.write(JSON.stringify(items.map(({item,mode})=>({item,mode}))));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
assert.equal(new Set(remainder.map(x=>x.item.id)).size,309);
const remainderRecords=[];
const vocabulary=JSON.parse(execFileSync('bun',['-e',`
 import {reviewVocabulary} from './qa/certification/rdg/vocabulary-r252-review.mjs';
 process.stdout.write(JSON.stringify(reviewVocabulary().items));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const inference=JSON.parse(execFileSync('bun',['-e',`
 import {reviewInferences} from './qa/certification/rdg/inference-450-certification.mjs';
 process.stdout.write(JSON.stringify(reviewInferences().items));
`],{encoding:'utf8',maxBuffer:16*1024*1024}));
const inIds=new Set(inference.map(r=>r.item.id)),inRecords=[];
const triple=r=>r.item.sourceContrast&&r.item.id.startsWith('m3-');
const vcRecords=[];
const vcTriples=new Map([...vocabulary,...inference].filter(triple).map(r=>[r.item.id,r]));
assert.equal(vcTriples.size,79);
const critical=JSON.parse(execFileSync('bun',['-e',`
 import {readingPool} from './src/lib/reading.ts';
 process.stdout.write(JSON.stringify(['principiante','intermedio','avanzado'].flatMap(level=>['quiz','clasificar','construir'].flatMap(mode=>readingPool(level,'Lectura crítica',mode).map(item=>({item,mode}))))));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const lcIds=new Set(critical.map(r=>r.item.id)),lcRecords=[];
assert.equal(lcIds.size,450);
const connectors=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectCN} from './qa/certification/rdg/cn-games.mjs';
 process.stdout.write(JSON.stringify(inspectCN()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const cnIds=new Set(connectors.map(r=>r.item.id)),cnRecords=[];
const correction=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectCO} from './qa/certification/rdg/co-games.mjs';
 process.stdout.write(JSON.stringify(inspectCO()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const coIds=new Set(correction.map(r=>r.item.id)),coRecords=[];
const adequacy=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectAR,meaning} from './qa/certification/rdg/ar-games.mjs';
 import assert from 'node:assert/strict';
 assert.equal(meaning('Oye, ¿a qué hora abren?'),'Registro coloquial');
 assert.throws(()=>meaning('banco'));
 process.stdout.write(JSON.stringify(inspectAR()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const arIds=new Set(adequacy.map(r=>r.item.id)),arRecords=[];
const hypernymy=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectHY,meaning} from './qa/certification/rdg/hy-games.mjs';
 import assert from 'node:assert/strict';
 assert.equal(meaning('pino'),'árbol');
 assert.throws(()=>meaning('banco'));
 process.stdout.write(JSON.stringify(inspectHY()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const hyIds=new Set(hypernymy.map(r=>r.item.id)),hyRecords=[];
const homonymy=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectHP,meaning} from './qa/certification/rdg/hp-games.mjs';
 import assert from 'node:assert/strict';
 assert.equal(meaning('El abuelo se sentó en un banco de madera.'),'asiento');
 assert.throws(()=>meaning('banco'));
 process.stdout.write(JSON.stringify(inspectHP()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const hpIds=new Set(homonymy.map(r=>r.item.id)),hpRecords=[];
const morphosyntax=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectMF,classify} from './qa/certification/rdg/mf-games.mjs';
 import assert from 'node:assert/strict';
 assert.equal(classify('cantan',0),'Verbo');
 assert.throws(()=>classify('rápidamente',0));
 process.stdout.write(JSON.stringify(inspectMF()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const mfIds=new Set(morphosyntax.map(r=>r.item.id)),mfRecords=[];
const cohesion=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectCH} from './qa/certification/rdg/ch-games.mjs';
 process.stdout.write(JSON.stringify(inspectCH()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const chIds=new Set(cohesion.map(r=>r.item.id)),chRecords=[];
const synonyms=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectSY} from './qa/certification/rdg/sy-games.mjs';
 process.stdout.write(JSON.stringify(inspectSY()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const syIds=new Set(synonyms.map(r=>r.item.id)),syRecords=[];
const categories=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectCG} from './qa/certification/rdg/cg-games.mjs';
 process.stdout.write(JSON.stringify(inspectCG()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const cgIds=new Set(categories.map(r=>r.item.id)),cgRecords=[];
const textanalysis=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectAX} from './qa/certification/rdg/ax-games.mjs';
 process.stdout.write(JSON.stringify(inspectAX()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const axIds=new Set(textanalysis.map(r=>r.item.id)),axRecords=[];
const comparative=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectCM} from './qa/certification/rdg/cm-games.mjs';
 process.stdout.write(JSON.stringify(inspectCM()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const cmIds=new Set(comparative.map(r=>r.item.id)),cmRecords=[];
const figurative=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectLF} from './qa/certification/rdg/lf-games.mjs';
 process.stdout.write(JSON.stringify(inspectLF()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const lfIds=new Set(figurative.map(r=>r.item.id)),lfRecords=[];
const generalization=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectGI} from './qa/certification/rdg/gi-games.mjs';
 process.stdout.write(JSON.stringify(inspectGI()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const giIds=new Set(generalization.map(r=>r.item.id)),giRecords=[];
const elision=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectEA} from './qa/certification/rdg/ea-games.mjs';
 process.stdout.write(JSON.stringify(inspectEA()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const eaIds=new Set(elision.map(r=>r.item.id)),eaRecords=[];
const organization=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
 import {inspectOT} from './qa/certification/rdg/ot-games.mjs';
 process.stdout.write(JSON.stringify(inspectOT()));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const otIds=new Set(organization.map(r=>r.item.id)),otRecords=[];
const remainingRows=[...textanalysis,...comparative,...figurative,...generalization,...elision,...organization,...correction,...connectors,...critical,...remainder,...inference.filter(r=>!triple(r)),...vocabulary.filter(r=>!r.item.sourceContrast)];
const vcIds=new Set(vocabulary.map(x=>x.item.id));
assert.equal(vcIds.size,414);


const ideaExpected=new Map(ideaTriples.map(r=>[r.id,r.expected]));
// Private successors, not the 36 live selections. Identify each meaning from
// passage evidence before comparing the UI. Never infer it from a keyed index.
const {reviewed,bases,revised}=JSON.parse(execFileSync('bun',['-e',`
 import {basicMainIdeaChoiceCandidates as basic} from "./src/lib/main-idea-basic-choice-repair.ts";
 import {intermediateMainIdeaChoiceCandidates as intermediate} from "./src/lib/main-idea-intermediate-choice-repair.ts";
 import {advancedMainIdeaChoiceCandidates as advanced} from "./src/lib/main-idea-advanced-choice-repair.ts";
 import {projectR251} from "./qa/certification/rdg/vocabulary-r251.mjs";
 import {project,contrast} from "./qa/certification/rdg/vocabulary-r236.mjs";
 import {reviewVocabularyWords,reviewOrchardAgreement} from "./qa/certification/rdg/vocabulary-r237.mjs";
 import {readFileSync} from "node:fs";
 const input=JSON.parse(readFileSync("qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json"));
 const items=(await reviewVocabularyWords(input)).filter(r=>r.id.startsWith("m2-")).map(r=>
  (r.candidate.sourceIds.includes("reading-principiante-1-3--quiz")?reviewOrchardAgreement(r):r).candidate);
 const bases=project().filter(r=>r.id.endsWith("--quiz")).map(row=>{
  const {candidate,candidate_sha256,id}=row;
  const pin=input.records.find(r=>r.id===id);
  if(!pin||pin.active!==false||pin.semantic_status!=="REVIEW"||pin.candidate_sha256!==candidate_sha256)
   throw Error("Vocabulary candidate drift "+id);
  return {id,candidate,content_sha256:candidate_sha256,expected:contrast(candidate).meaning};
 });
 const frozen=JSON.parse(readFileSync("qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-length.json"));
 const rows=projectR251(input);
 if(frozen.authority!=="REVIEW_ONLY_NO_ADMISSION"||frozen.active!==false||frozen.new_pass!==0||
    frozen.records.length!==bases.length||rows.length!==bases.length||new Set(rows.map(r=>r.id)).size!==bases.length)
  throw Error("R251 inventory drift");
 const revised=rows.flatMap(({id,candidate,candidate_sha256,r236_sha256})=>{
  const base=bases.find(b=>b.id===id);
  const pin=frozen.records.find(r=>r.id===id);
  if(!base||!pin||pin.active!==false||pin.semantic_status!=="REVIEW"||
     base.content_sha256!==r236_sha256||pin.r236_sha256!==r236_sha256||pin.candidate_sha256!==candidate_sha256||
     contrast(candidate).meaning!==base.expected)throw Error("R251 drift "+id);
  return candidate_sha256===r236_sha256?[]:[{id,candidate,content_sha256:candidate_sha256,expected:base.expected}];
 });
 process.stdout.write(JSON.stringify({revised,reviewed:[...basic(),...intermediate(),...advanced(),...items],bases}));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
// Check the seven actual Pages candidates separately from the historical 51.
assert.equal(bases.length,7);
const baseIds=new Set(bases.map(r=>r.id)),baseRecords=[];
assert.equal(baseIds.size,7);
// Keep the Pages witness intact. Separate private successors by material identity.
assert.equal(revised.length,5);
const revisedRecords=[];
const revisionById=new Map(revised.map(r=>[r.id,r.content_sha256]));
for(const {id,candidate,expected,content_sha256} of [...bases,...revised]){
 assert.equal(candidate.id,id);
 assert.equal(sha(JSON.stringify(candidate)),content_sha256,id);
 assert.equal(candidate.options.filter(s=>s===expected).length,1,id);
}
const ideaCues=[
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
];
const vocabularyCues=[
 ['Durante cuatro semanas registraron','semanas consecutivas de observación'],
 ['falta reunir los registros','conteos de visitas'],
 ['se sentó en un banco','asiento para varias'],
 ['fechas diferentes','diferencia entre las fechas'],
 ['evitara repetir antecedentes','pocas palabras'],
 ['pendientes de revisión','no es definitivo'],
 ['promedio pasó de 60','medir el rendimiento'],
 ['documentos y registros disponibles','todos los aspectos'],
 ['campañas de sensibilización','promoción de hábitos'],
 ['respuestas distintas','más de una interpretación'],
 ['mediante sus acciones','se da a entender'],
 ['leyenda anterior','relaciones entre textos'],
 ['medias iniciales distintas','Factores ajenos'],
 ['sin modificar su idea','conserva el sentido'],
 ['inundaciones reales','frecuencia de las inundaciones'],
 ['corporal y de un río','varios significados'],
 ['connotación de esperanza','asociación subjetiva'],
 ['resumen anónimo sin fecha','origen verificable'],
 ['objeto físico','significado directo'],
 ['batalla antigua','época distinta']
];
function visibleMeaning(passage,options){
 const parts=passage.split('\n\nLECTURA B — ');
 const cues=parts.length===1?ideaCues:vocabularyCues;
 const targets=parts.map(text=>{
  const matches=cues.filter(([anchor])=>text.includes(anchor));
  assert.equal(matches.length,1,text.slice(0,80));
  return matches[0][1];
 });
 const hits=options.filter(option=>{
  const cols=option.split('; lectura B: ');
  return cols.length===parts.length&&targets.every((target,i)=>cols[i].includes(target));
 });
 assert.equal(hits.length,1,passage.slice(0,80));
 return hits[0];
}
const pins=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-composiciones.json')).order_review.teacher_successors;
const successors=reviewed.map(candidate=>{
 const {id,passage,options}=candidate;
 const expected=visibleMeaning(passage,options);
 assert.equal(options[candidate.answer],expected,id);
 assert.throws(()=>visibleMeaning('',options));
 assert.throws(()=>visibleMeaning(passage,[...options,expected]));
 const content_sha256=sha(JSON.stringify(candidate));
 if(!id.startsWith('m2-'))assert.equal(pins.find(p=>p.id===id)?.content_sha256,content_sha256,id);
 return {id,candidate,expected,content_sha256};
});
assert.equal(successors.length,51);
assert.equal(new Set(successors.map(r=>r.id)).size,51);
assert.equal(successors.filter(r=>r.id.startsWith('m2-reading-vocabulario-en-contexto-')).length,15);
const contrasts=JSON.parse(execFileSync('bun',['-e',`
 import {readingPoolR243 as readingPool} from "./src/lib/reading.ts";
 const items=["principiante","intermedio","avanzado"].flatMap(level=>readingPool(level,"Vocabulario en contexto","quiz")).filter(q=>q.sourceContrast);
 process.stdout.write(JSON.stringify(items));
`],{encoding:'utf8',maxBuffer:4*1024*1024}));
const triples=contrasts.filter(q=>q.id.startsWith('m3-'));
const livePairs=contrasts.filter(q=>q.id.startsWith('m2-'));
assert.equal(livePairs.length,15);
for(const q of livePairs){
 const record=successors.find(x=>x.id===q.id);
 const {sourceContrast,...base}=q;
 assert.deepEqual({...base,...sourceContrast},record.candidate);
 record.runtime=q;
 record.content_sha256=sha(JSON.stringify(q));
}
assert.equal(new Set(triples.map(q=>q.id)).size,21);
// R3 (observation only): the 29 admitted compositions whose live hash changes when the five
// R251 base successors are activated. Recomposed by the native pool code, never activated.
const r3=JSON.parse(execFileSync('bun',['-e',`
 import {simulateLivePool} from "./qa/certification/rdg/vocabulary-r251-impact.mjs";
 import {projectR251} from "./qa/certification/rdg/vocabulary-r251.mjs";
 const rows=projectR251();
 const ov=new Map(rows.filter(r=>r.candidate_sha256!==r.r236_sha256).map(r=>[r.id,r.candidate]));
 const before=new Map(simulateLivePool(new Map()).map(x=>[x.live.id,x.live]));
 const out=simulateLivePool(ov).map(x=>x.live).filter(l=>l.sourceContrast&&JSON.stringify(before.get(l.id))!==JSON.stringify(l));
 process.stdout.write(JSON.stringify(out));
`],{encoding:'utf8',maxBuffer:8*1024*1024}));
const r3m2=r3.filter(q=>q.id.startsWith('m2-')),r3m3=r3.filter(q=>q.id.startsWith('m3-'));
assert.equal(r3m2.length,12);assert.equal(r3m3.length,17);
const r3ById=new Map(r3.map(q=>[q.id,sha(JSON.stringify(q))]));
const r3Records=[],r3TripleRecords=[];
const thirdCues=[...vocabularyCues,
 ['de dos a cinco tardes','cinco tardes semanales en lugar de dos'],
 ['trasplantó la planta','ser vivo vegetal'],
 ['no como metáfora','sentido exacto de las palabras'],
 ['ambas versiones de los hechos','comparar elementos'],
 ['entre entusiasmo y desconfianza','valoraciones opuestas'],
 ['no admitía dudas','modo categórico'],
 ['explicaba los síntomas','presente como fundamento']
];
function solveThree(passage,options){
 const parts=passage.split(/FUENTE [ABC]\n/).slice(1);
 assert.equal(parts.length,3);
 const targets=parts.map(part=>{
  const matches=thirdCues.filter(([cue])=>part.includes(cue));
  assert.equal(matches.length,1,part.slice(0,70));
  return matches[0][1];
 });
 const hits=options.filter(s=>targets.every((target,j)=>s.split(/; Fuente [BC]: /)[j].includes(target)));
 assert.equal(hits.length,1);
 return hits[0];
}
const tripleRecords=[];

// Independently reviewed visible solutions for the actual candidate stimuli.
// This oracle is not imported from the candidate or from its answer fields.
const specs=[
 // IH-01 uses 15 < 22 < 28. IH-02 requires a promulgated rule. IH-03 compares dates and limits the conclusion to one work.
 {
  scope: "independence", title: "Independencia", prefix: "IH",
  guided: [
   "La recepción en Comayagua ocurrió después del acuerdo en Guatemala.",
   "La ficha de 1821 convoca a decidir y la de 1824 registra normas federales aprobadas.",
   "Los desacuerdos sobre reformas y los problemas de financiación pudieron debilitar el pacto.",
  ],
  transfer: [
   "Acuerdo en Guatemala → recepción en Gracias → recepción en Tegucigalpa.",
   "C, porque documenta la promulgación de las reglas federales.",
   "Las cuotas estaban pagadas. El acta atribuye este aplazamiento a una disputa sobre quién podía autorizar la obra.",
  ],
 },
 {scope:'proportions',title:'Proporciones',prefix:'PR',guided:[52/8*14,6*2500/100,5*18/15,96*7/12,144/(3*4)*5*6,42*2/7+24/4,76/4*9].map(String),transfer:[18/(45/5-28/4),18*240/160,8*(15-3)/6,12/3*5,(142-14*5)/9,100*(32/4+18*2/9)/(32+18),150/6*(14-3)*88/100].map(String)},
 {scope:'inference',title:'Inferencias',prefix:'IN',guided:['El grupo probablemente no verá esa función','La humedad dificultó que las piezas estuvieran listas','El sistema nuevo pudo contribuir, pero no se aisló su efecto'],transfer:['Nuria probablemente busca algo que olvidó','Dependía de información que todavía no estaba disponible','El horario pudo ayudar, pero la gratuidad también pudo influir']},
 {scope:'critical',title:'Lectura crítica',prefix:'LC',guided:['La afirmación de que es el espacio más acogedor','Mediciones comparables de gradas cubiertas y descubiertas en horarios equivalentes','El anuncio busca persuadir y la selección desconocida limita la generalización'],transfer:['El registro contradice la cifra del acta: en junio solo constan 4 reparaciones terminadas','Los tiempos de espera antes y después, con demanda y personal comparables','La selección de casos y la ausencia de comparación impiden establecer superioridad general']},
 {scope:'vocabulary',title:'Vocabulario en contexto',prefix:'VC',guided:['Pérdida','Breve','Nivel del edificio','La intervención se puede deshacer donde se conserva el barniz original','Como fecha posible, pendiente de comprobación'],transfer:['Cambiar la fecha','A intervalos','Grupo organizado para colaborar','Las correas de los relojes de la serie L pueden sustituirse entre sí','Guardar semillas es una posibilidad que aún requiere pruebas']},
 {scope:'genetics',title:'Genética',prefix:'GE',guided:['La información de la región de ADN se transcribe en ARN','50 %','El ambiente puede influir en el fenotipo aun con genotipos iguales','A y O','Alteración numérica cromosómica','B+','Las hijas XX','La variante somática se detectó en piel, sin evidencia de transmisión germinal'],transfer:['ARN mensajero','25 %','Una comparación directa de las secuencias de ADN relevantes','A y B','Secuencia con sustitución; número de cromosomas habitual.','A−','De la madre','Se observó un cambio de color. Falta comprobar su transmisión.']}
];
const genetics=specs.find(s=>s.scope==='genetics');
assert.equal(genetics.transfer.length,8);
specs.push({scope:'factors',title:'MCD y MCM',prefix:'MC',guided:['6','18','40'],transfer:['10','24','72']});
specs.push({scope:'powers',title:'Potencias',prefix:'PT',guided:['66','32','243'],transfer:['32','81','32']});
specs.push({scope:'tables',title:'Tablas y gráficas',prefix:'TG',guided:['19','-3','-1'],transfer:['40','-3','-3']});
specs.push({scope:'dispersion',title:'Dispersión de datos',prefix:'DD',guided:['9','6','2'],transfer:['11','8','2']});
specs.push({scope:'probability',title:'Probabilidad',prefix:'PB',guided:['3/8','7/12','3/10'],transfer:['2/5','3/5','2/7']});
specs.push({"scope": "averages", "title": "Promedios", "prefix": "AV", "guided": ["4", "8", "10"], "transfer": ["5", "11", "12"]});
specs.push({"scope": "biomolecules", "title": "Biomoléculas", "prefix": "BM", "guided": ["El glucógeno de A es un carbohidrato de reserva; los fosfolípidos de B son lípidos de membrana.", "La aceleración de una transformación apoya la función enzimática de R; el refuerzo apoya la función estructural de S.", "Se documenta una diferencia en la secuencia de un ácido nucleico. El efecto sobre un producto celular queda sin observar."], "transfer": ["B es una reserva lipídica y C tiene componentes lipídicos de membrana. La clase química de A queda abierta.", "Los datos respaldan una función enzimática para P y una función estructural para Q.", "Solo coincide el tramo de ADN comparado. Faltan datos sobre otras regiones y las hojas."]});
specs.push({...genetics,scope:'geneticsNext',transfer:[...genetics.transfer,'17']});
specs.push({"scope": "organization", "title": "Organización textual", "prefix": "OT", "guided": ["B – C – A", "C – A – B", "C – A – B"], "transfer": ["A – C – B", "A – C – B", "B – C – A"]});
specs.push({"scope": "adequacy", "title": "Adecuación y referente", "prefix": "AR", "guided": ["Estimada decana", "¿Podría indicarme la tarifa?", "Los recibos"], "transfer": ["¿Te apuntas?", "Informo que el lunes no habrá servicio en el laboratorio.", "Julia corrigió las pruebas."]});
specs.push({"scope": "hypernymy", "title": "Hiperonimia", "prefix": "HY", "guided": ["Flor", "Instrumento de viento", "Cetáceo"], "transfer": ["Fruta", "Embarcación", "Ave rapaz"]});
specs.push({"scope": "homonymy", "title": "Homonimia y polisemia", "prefix": "HP", "guided": ["Herramienta", "Parte vegetal y página", "La acción de aplaudir"], "transfer": ["Máquina", "Lente y meta", "El espacio en la página"]});
specs.push({scope:'morphosyntax',title:'Morfosintaxis',prefix:'MF',guided:['Suenan','Dos lápices','Las encargadas'],transfer:['Ágil','Está','Complemento directo']});
specs.push({scope:'cohesion',title:'Cohesión y coherencia',prefix:'CH',guided:['Por eso','Los cuadernos','Quedan dos pendientes'],transfer:['Sin embargo','El mapa','Predomina esa petición en la mañana']});
specs.push({scope:'synonyms',title:'Sinónimos y antónimos',prefix:'SY',guided:['Espaciosa','Fuerte','Apunta a una mejora'],transfer:['Pesada','Confusa','Admite esa posibilidad']});
specs.push({scope:'categories',title:'Categorías gramaticales',prefix:'CG',guided:['Verbo','Adjetivo','Pronombre'],transfer:['Sustantivo','Adverbio','Preposición']});
specs.push({"scope": "textanalysis", "title": "Análisis de textos", "prefix": "AX", "guided": ["Proteger la salud visual", "Construir el puente", "Hubo más visitas, sin aislar la causa"], "transfer": ["Mejorar el acceso al centro", "Conservar el mercado", "Hubo una caída de causa incierta"]});
specs.push({"scope": "comparative", "title": "Lectura comparada", "prefix": "CM", "guided": ["Dar sombra al alumnado", "A elige la radio y B el cartel", "A registra más apoyo en su grupo"], "transfer": ["Facilitar la llegada a la escuela", "A usará mensajes y B folletos", "B recibió más solicitudes entre los asistentes"]});
specs.push({"scope":"figurative","title":"Lenguaje figurado","prefix":"LF","guided":["Hacía mucho calor","El sigilo del gato","La noticia la decepcionó"],"transfer":["No supe qué responder","El dolor que causó el comentario","Superaron la reserva inicial"]});
specs.push({"scope":"generalization","title":"Generalización e integración","prefix":"GI","guided":["Útiles escolares","Ocho de las veinte familias encuestadas pidieron un parque","La sala abrió el lunes y los préstamos aumentaron el martes"],"transfer":["Formas poéticas","Cinco tiendas visitadas ofrecen envases retornables","Menos lluvia en la costa y estabilidad en el valle"]});
specs.push({"scope":"elision","title":"Elisión y adición","prefix":"EA","guided":["Sin costo","Lleva una linterna","Siete de doce eligieron pintura"],"transfer":["Para quienes empiezan","durante veinte minutos","Nueve de las quince revisadas necesitaban frenos nuevos"]});
specs.push({"scope": "correction", "title": "Corrección", "prefix": "CO", "guided": ["está", "En el salón había tres pupitres vacíos.", "Diana presentó a Ana el ensayo de Ana."], "transfer": ["Las señales del cruce necesitan pintura.", "Había dos demoras y las técnicas las habían explicado.", "Nora envió a Eva el boceto de Nora."]});
specs.push({scope:'connectors',title:'Conectores',prefix:'CN',
  guided:['Cedió el soporte. Por eso se desprendió el rótulo.','Sin embargo','En la ruta norte se registraron menos retrasos, pero no hay datos para comparar con la sur.'],
  transfer:['El marco se hinchó. Por eso se bloqueó la puerta.','La guía se instaló para reducir las peticiones. Sin embargo, el registro mostró un aumento.','En el sector alto se registraron menos averías. Sin embargo, los datos disponibles no permiten extender el resultado al sector bajo.']});
try{
 // The 15 models are injected as a global instead of a --define argument:
 // the JSON exceeds the Windows command-line limit (ENAMETOOLONG, 37 kB).
 const projection=JSON.parse(execFileSync('bun',['-e',`
  import {projectProportionsGames} from "./qa/certification/rdg/proportions-game-candidates.mjs";
  import {PROPORTIONS_REVIEW as route} from "./src/lib/rdg/proportions-candidate.ts";
  const rows=projectProportionsGames().map(row=>({
   ...row,transfers:route.transfer.filter(t=>t.objectiveIds.includes(row.objective)).map(t=>t.id)
  }));
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8'}));
 const dossierPath='qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion-R244.json';
 const dossier=JSON.parse(readFileSync(dossierPath,'utf8'));
 const contractPath='qa/certification/rdg/contracts/MATEMATICAS-01-Proporciones-R2.json';
 assert.equal(dossier.contract_ref,contractPath);
 const bytes=readFileSync(contractPath);
 assert.equal(sha(bytes),dossier.contract_sha256);
 const contract=JSON.parse(bytes);
 for(const [path,expected] of Object.entries(contract.dependency_hashes)){
  assert.equal(sha(scopedReviewDependency(contract.block_id,path,expected)),expected,path);
 }
 // Freeze the isolated selection from the reviewed dossier, never from the generator.
 const pins=dossier.records;
 assert.equal(pins.length,15);
 assert.equal(projection.length,pins.length);
 const order=projection.map(({model,...source})=>({
  item:model,row:{area:dossier.scope.area,topic:model.topic,subtopic:model.subtopic},source
 }));
 const manifest={subtopic_scope:dossier.scope,rdg_contract:contract,
  items:pins.map(({id,content_sha256,objective})=>({id,content_sha256,objective_ids:[objective]}))};
 const selected=selectFrozen(order,manifest,item=>sha(JSON.stringify(item)));
 const cardModels=selected.map(({item,source},i)=>{
  const pin=pins[i];
  assert.equal(source.id,item.id);
  assert.ok(source.transfers.includes(pin.c09.transfer),item.id);
  assert.equal(source.previous_hash,pin.previous_live_hash,item.id);
  assert.deepEqual([item.mode,item.level,source.objective,source.lesson],
   [pin.mode,pin.level,pin.objective,pin.c09.lesson],item.id);
  return item;
 });
 const priceSource='qa/certification/rdg/proportions-price-repairs.mjs';
 const prices=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {projectPriceRepairs} from './qa/certification/rdg/proportions-price-repairs.mjs';
  process.stdout.write(JSON.stringify(projectPriceRepairs().filter(r=>r.objective==='PR-01'||r.objective==='PR-07')));
 `],{encoding:'utf8',maxBuffer:8*1024*1024}));
 assert.equal(prices.length,435);
 const averages=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {averagesGames,inspectAverage} from './qa/certification/rdg/averages-games.mjs';
  import assert from 'node:assert/strict';
  const rows=averagesGames();
  for(const q of rows)assert.throws(()=>inspectAverage({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const probability=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {probabilityGames,inspectProbability} from './qa/certification/rdg/probability-games.mjs';
  import assert from 'node:assert/strict';
  const rows=probabilityGames();
  for(const q of rows)assert.throws(()=>inspectProbability({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const dispersion=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {dispersionGames,inspectDispersion} from './qa/certification/rdg/dispersion-games.mjs';
  import assert from 'node:assert/strict';
  const rows=dispersionGames();
  for(const q of rows)assert.throws(()=>inspectDispersion({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const tables=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {tablesGames,inspectTables} from './qa/certification/rdg/tables-games.mjs';
  import assert from 'node:assert/strict';
  const rows=tablesGames();
  for(const q of rows)assert.throws(()=>inspectTables({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const factors=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {factorsGames,inspectFactor} from './qa/certification/rdg/factors-games.mjs';
  import assert from 'node:assert/strict';
  const rows=factorsGames();
  for(const q of rows)assert.throws(()=>inspectFactor({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const powers=JSON.parse(execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','--input-type=module','-e',`
  import {powersGames,inspectPower} from './qa/certification/rdg/powers-games.mjs';
  import assert from 'node:assert/strict';
  const rows=powersGames();
  for(const q of rows)assert.throws(()=>inspectPower({...q,answerIndex:(q.answerIndex+1)%4}),assert.AssertionError);
  process.stdout.write(JSON.stringify(rows));
 `],{encoding:'utf8',maxBuffer:8*1024*1024})).map(model=>({id:model.id,candidate_hash:sha(JSON.stringify(model)),model}));
 const mathRows=prices.concat(averages,probability,dispersion,tables,powers,factors);
 const gameModels=JSON.stringify(cardModels);
 assert.equal(spawnSync('bun',['build',entry,'--target=browser','--outfile='+bundle],{stdio:'inherit'}).status,0);
 writeFileSync(bundle,'globalThis.ADM_PROPORTIONS_GAME_MODELS='+gameModels+';\n'+readFileSync(bundle,'utf8'));
 const css=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).sort().map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');assert.ok(css.length);
 server=createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle));}else if(path==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css);}else if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><div id="app"></div><script type="module" src="/fixture.js"></script></html>');}else{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 for(const [engine,kind] of [['chromium',chromium],['firefox',firefox]]){const browser=await kind.launch({headless:true});try{
  for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]])for(const spec of specs){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))third.push(r.url());});
    const url=origin+'/?route='+spec.scope,storage='rdg:shared-candidate:'+spec.scope+':r1',btn=name=>page.getByRole('button',{name,exact:true}),feedback=page.getByTestId('review-feedback'),group=page.getByRole('group',{name:'Respuestas'}),bridge=page.getByRole('region',{name:'Organizador de razonamiento'});
    await page.goto(url);await page.evaluate(()=>localStorage.setItem('rdg-test-sentinel','preserve'));await page.getByRole('link',{name:'Modo Repaso · Candidato'}).press('Enter');await page.getByRole('heading',{name:'Modo Repaso: '+spec.title}).waitFor();
    let guided=0,transfer=0,retries=0,optional=0;
    for(const [i,key] of spec.guided.entries()){
     await page.locator('#task-'+spec.prefix+'-A'+(i+1)).waitFor();assert.equal(await group.getByRole('button').count(),4);
     assert.ok(await bridge.isVisible());assert.ok(await group.getByRole('button',{name:key,exact:true}).isEnabled());
     if(i%2===0){const reveal=btn('Revelar siguiente paso');while(await reveal.isEnabled())await reveal.click();optional++;}
     if(i===0){const options=group.getByRole('button');const wrong=options.filter({hasNotText:key});assert.ok(await wrong.count());await wrong.first().click();await btn('Comprobar').click();await feedback.getByText('Revisa este paso',{exact:true}).waitFor();await btn('Intentar de nuevo').click();await page.waitForFunction(()=>document.activeElement?.closest('[role=group]')?.getAttribute('aria-label')==='Respuestas');retries++;}
     await group.getByRole('button',{name:key,exact:true}).press('Enter');await btn('Comprobar').click();await feedback.getByText('¡Bien razonado!',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('data-testid')),'review-feedback');
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+spec.scope+' guided '+i);
     guided++;await btn('Siguiente').click();
    }
    await page.getByRole('heading',{name:'Conecta las ideas'}).waitFor();await btn('Siguiente').click();
    for(const [i,key] of spec.transfer.entries()){
     await page.locator('#task-'+spec.prefix+'-T'+(i+1)).waitFor();assert.equal(await bridge.count(),0);assert.equal(await btn('Necesito una pista').count(),0);assert.equal(await group.getByRole('button').count(),4);
     if(spec.scope==='independence' && (i===0 || i===2)){
      await page.reload();
      await page.locator('#task-IH-T'+(i+1)).waitFor();
      const wrong=i===0
       ? 'Acuerdo en Guatemala → recepción en Tegucigalpa → recepción en Gracias.'
       : 'El acta demuestra que las disputas de autoridad causaron todos los retrasos de obras federales.';
      const cause=i===0 ? /el 22 de Gracias va antes/ : /el aplazamiento de una sola obra/;
      await group.getByRole('button',{name:wrong,exact:true}).press('Enter');
      await btn('Comprobar').press('Enter');
      await feedback.getByText(cause).waitFor();
      assert.equal(await btn('Intentar de nuevo').count(),0);
      await page.reload();
      await page.locator('#task-IH-T'+(i+1)).waitFor();
      assert.equal(await feedback.count(),0);
      assert.ok(await btn('Comprobar').isDisabled());
     }
     if(spec.scope==='geneticsNext'&&i===8){
      // Independent count by complement. Distinguish plants from allele copies.
      const expected=2*18-(2*6+7);
      assert.equal(key,String(expected));
      for(const [option,cause] of [['12','12 plantas'],['19','N mayúscula'],['10','siete Nn']]){
       await group.getByRole('button',{name:option,exact:true}).press('Enter');
       await btn('Comprobar').press('Enter');
       await feedback.getByText(cause,{exact:false}).waitFor();
       assert.equal(await btn('Intentar de nuevo').count(),0);
       await page.reload();
       await page.locator('#task-GE-T9').waitFor();
       assert.equal(await bridge.count(),0);
       assert.equal(await btn('Necesito una pista').count(),0);
       assert.equal(await feedback.count(),0);
       assert.ok(await btn('Comprobar').isDisabled());
      }
      console.log('ADM_GE_T9_DISTRACTORS '+JSON.stringify({engine,profile,checked:3}));
     }
     if(spec.scope==='connectors'&&i===0){
      // Both versions preserve causation. Only one follows the requested order.
      await group.getByRole('button',{name:'La puerta se bloqueó porque se hinchó el marco.',exact:true}).press('Enter');
      await btn('Comprobar').press('Enter');
      await feedback.getByText(/comienza por la puerta bloqueada/).waitFor();
      assert.equal(await btn('Intentar de nuevo').count(),0);
      await page.reload();
      await page.locator('#task-CN-T1').waitFor();
      assert.equal(await feedback.count(),0);
      assert.ok(await btn('Comprobar').isDisabled());
     }
     await group.getByRole('button',{name:key,exact:true}).press('Enter');await btn('Comprobar').click();await feedback.getByText('¡Bien razonado!',{exact:true}).waitFor();assert.equal(await btn('Intentar de nuevo').count(),0);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+spec.scope+' transfer '+i);
     transfer++;if(i<spec.transfer.length-1)await btn('Siguiente').click();
    }
    const final=spec.guided.length+spec.transfer.length;assert.equal(await page.evaluate(k=>localStorage.getItem(k),storage),String(final));await page.reload();await page.locator('#task-'+spec.prefix+'-T'+spec.transfer.length).waitFor();assert.equal(await feedback.count(),0);assert.ok(await btn('Comprobar').isDisabled());
    assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).sort()),[storage,'rdg-test-sentinel'].sort());assert.equal(await page.evaluate(()=>localStorage.getItem('rdg-test-sentinel')),'preserve');
    await page.screenshot({path:join(out,spec.scope+'-'+engine+'-'+profile+'.png'),fullPage:true,animations:'disabled'});await page.getByRole('link',{name:'Volver a los juegos'}).first().press('Enter');await page.getByRole('heading',{name:spec.title,exact:true}).waitFor();assert.equal(page.url(),url);assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
    records.push({scope:spec.scope,engine,profile,guided,transfer,retries,optional,resume:true,answerPersistence:false,new_pass:0});console.log('ADM_SHARED_REVIEW_BROWSER '+JSON.stringify(records.at(-1)));
   }finally{await context.close();}
  }
  // Use the same browser and viewport matrix for the staged Games provider.
  const gameCases=[
   {mode:'clasificar',buttons:['Verdadero','Verdadero','Verdadero'],cause:'Conservaste la distancia en centímetros.'},
   {mode:'quiz',buttons:['7200'],cause:'Conservaste la distancia en centímetros.'},
   {mode:'construir',buttons:['300','48'],cause:'Usaste la escala de un centímetro dibujado para todo el tramo.'}
  ];
  for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]]){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});
   try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))third.push(r.url());});
    if(engine==='chromium'){
     await page.goto(origin+'/?route=ge-card');
     await page.waitForFunction(()=>!!window.geMount);
     const arSeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.mfMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         const remaining=[...root.querySelectorAll('fieldset')];
         if(remaining.length!==item.items.length)throw Error(item.id+' field count');
         for(const [j,q] of item.items.entries()){
          const pos=remaining.findIndex(f=>f.querySelector('legend').textContent===q.text);
          if(pos<0)throw Error(item.id+' missing '+q.text);
          const [field]=remaining.splice(pos,1);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('AR '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),adequacy);
     for(const entry of arSeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      arRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const hySeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.mfMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         const remaining=[...root.querySelectorAll('fieldset')];
         if(remaining.length!==item.items.length)throw Error(item.id+' field count');
         for(const [j,q] of item.items.entries()){
          const pos=remaining.findIndex(f=>f.querySelector('legend').textContent===q.text);
          if(pos<0)throw Error(item.id+' missing '+q.text);
          const [field]=remaining.splice(pos,1);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('HY '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),hypernymy);
     for(const entry of hySeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      hyRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const hpSeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.mfMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         for(const [j,q] of item.items.entries()){
          const field=[...root.querySelectorAll('fieldset')].find(f=>f.querySelector('legend').textContent===q.text);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('HP '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),homonymy);
     for(const entry of hpSeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      hpRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const mfSeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.mfMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         for(const [j,q] of item.items.entries()){
          const field=[...root.querySelectorAll('fieldset')].find(f=>f.querySelector('legend').textContent===q.text);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('MF '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),morphosyntax);
     for(const entry of mfSeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      mfRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const chSeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.chMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         for(const [j,q] of item.items.entries()){
          const field=[...root.querySelectorAll('fieldset')].find(f=>f.querySelector('legend').textContent===q.text);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('CH '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),cohesion);
     for(const entry of chSeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      chRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const sySeen=await page.evaluate(rows=>rows.map(({item,mode,order,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const button=(scope,s)=>[...scope.querySelectorAll('button')].find(b=>b.textContent.trim()===s);
      const paths=(item.options?[0,1,2,3]:item.items?[-1,...item.items.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.syMount(item);
       if(item.options)click(button(root,item.options[choice]));
       else{
        if(item.items){
         for(const [j,q] of item.items.entries()){
          const field=[...root.querySelectorAll('fieldset')].find(f=>f.querySelector('legend').textContent===q.text);
          click(button(field,j===choice?item.labels.find(x=>x!==q.label):q.label));
         }
        }else{
         const group=root.querySelector('[aria-label="Fichas disponibles"]');
         for(const [j,id] of order.entries())click(button(group,item.tiles.find(t=>j===choice?!order.includes(t.id):t.id===id).text));
        }
        click(button(root,'Comprobar'));
       }
       if(outcomes.length!==1||root.scrollWidth>root.clientWidth+2)throw Error('SY '+item.id);
       return {choice,outcomes:[...outcomes]};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),synonyms);
     for(const entry of sySeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      syRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     const cgSeen=await page.evaluate(rows=>rows.map(({item,mode,content_sha256})=>{
      const root=document.getElementById('app'),click=b=>{if(!b||b.disabled)throw Error(item.id+' missing choice');window.geClick(b)};
      const categories=['sustantivo','adjetivo','determinante','pronombre','verbo','adverbio','preposicion','conjuncion','interjeccion','contraccion'];
      const paths=(item.q?[0,1,2,3]:item.tokens?[-1,...item.tokens.map((_,i)=>i)]:[-1,0,1,2]).map(choice=>{
       const outcomes=window.cgMount(item);
       const buttons=()=>Array.from(root.querySelectorAll('button'));
       if(item.q)click(buttons()[choice]);
       else if(item.tokens){
        for(const [j,t] of item.tokens.entries())click(buttons()[item.tokens.length+(categories.indexOf(t.c)+(choice===j?1:0))%10]);
        click(buttons().find(b=>b.textContent.trim()==='Comprobar'));
       }else{
        const tiles=item.tiles.slice(0,item.pattern.length);
        if(choice>=0)tiles[choice]=item.tiles.at(-1);
        for(const t of tiles)click(buttons().find(b=>b.textContent.trim()===t.w&&!b.disabled));
        click(buttons().find(b=>b.textContent.includes('Comprobar')));
       }
       if(!outcomes.length||root.scrollWidth>root.clientWidth+2)throw Error('CG '+item.id);
       return {choice,outcomes};
      });
      return {id:item.id,mode,content_sha256,paths};
     }),categories);
     for(const entry of cgSeen){
      assert.equal(entry.paths.filter(p=>p.outcomes.every(Boolean)).length,1,entry.id);
      cgRecords.push({...entry,profile,viewport,engine,version:browser.version()});
     }
     for(const [items,records] of [[bmItems,bmRecords],[geItems,geRecords],[ihItems,ihRecords]]){
     const observations=await page.evaluate(rows=>rows.map(({item,path,content_sha256})=>{
      const {id,mode}=item;
      const choices=mode==='quiz'?[item.options]:mode==='clasificar'?item.assertions.map(()=>['Verdadero','Falso']):item.steps.map(t=>t.choices);
      const attempts=[path,...choices.flatMap((options,i)=>options.flatMap((_,j)=>j===path[i]?[]:[path.map((n,k)=>i===k?j:n)]))];
      const paths=attempts.map((choice,idx)=>{
       window.geMount(item);
       const card=document.querySelector('section[aria-label="Ejercicio de Ciencias '+(item.subtopic==="Independencia"?"Sociales":"Naturales")+'"]');
       if(!card||card.querySelector('h2').textContent!==item.prompt)throw Error(id+' prompt');
       for(const [i,k] of choice.entries()){
        const buttons=[...card.querySelectorAll('button')];
        if(buttons.length!==choices[i].length||buttons.some((b,j)=>b.disabled||b.textContent!==choices[i][j]))throw Error(id+' options');
        if(mode==='clasificar'&&!card.textContent.includes(item.assertions[i].text))throw Error(id+' claim');
        window.geClick(buttons[k]);
       }
       const {ok,given}=JSON.parse(document.body.dataset.ge);
       if(ok!==(idx===0)||given!==choice.map((n,i)=>choices[i][n]).join(mode==='construir'?' → ':' · ')||!card.textContent.includes(item.explanation)||!card.textContent.includes(item.formula)||document.documentElement.scrollWidth>innerWidth+2)throw Error(id+' feedback');
       return {choice,ok};
      });
      return {id,mode,content_sha256,paths};
     }),items);
     records.push(...observations.map(r=>({...r,engine,profile,viewport,version:browser.version()})));
     }
     await page.goto(origin+'/?route=idea-pair');
     page.setDefaultTimeout(6000);
     let round=0;
     const r3Pairs=r3m2.map(q=>{
 const prior=successors.find(x=>x.id===q.id),{sourceContrast,...base}=q;
 assert.ok(prior,q.id);
 const candidate={...base,...sourceContrast};
 // Same oracle as the live pair (reviewed from the stimulus); the key text must survive intact.
 assert.equal(candidate.options.filter(s=>s===prior.expected).length,1,q.id);
 return {id:q.id,candidate,expected:prior.expected,runtime:q,content_sha256:r3ById.get(q.id)};
});
     for(const {id,content_sha256,candidate,expected,runtime} of [...pairs,...successors,...bases,...revised,...r3Pairs]){
      const paths=[];
      for(const [i,choice] of candidate.options.entries()){
       await page.evaluate(item=>window.dispatchEvent(new CustomEvent('idea-pair',{detail:item})),runtime??candidate);
       const view=page.locator('main[data-round="'+(++round)+'"]');
       const buttons=view.getByRole('button');
       await buttons.nth(3).waitFor();
       const displayed=await buttons.allTextContents();
       assert.equal(new Set(displayed).size,4,id);
       assert.deepEqual([...displayed].sort(),[...candidate.options].sort(),id);
       assert.ok((await view.textContent()).includes(candidate.passage),id);
       const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
       assert.ok(await fits(),id);
       await buttons.nth(displayed.indexOf(choice)).press('Enter');
       const feedback=view.getByTestId('learning-feedback');
       await feedback.waitFor();
       const text=await feedback.textContent();
       assert.ok(text.includes(expected)&&text.includes(candidate.explanation),id);
       if(choice!==expected)assert.ok(text.includes(choice),id);
       assert.equal(await page.locator('body').getAttribute('data-result'),String(choice===expected),id);
       assert.ok(await fits(),id);
       const next=view.getByRole('button',{name:/Siguiente/});
       assert.ok(await next.evaluate(el=>el===document.activeElement),id);
       await next.press('Enter');
       assert.equal(await page.locator('body').getAttribute('data-advanced'),String(round),id);
       paths.push({option:i,correct:choice===expected});
      }
      const historical=id.startsWith('m2-reading-idea-principal-');
      const successor=revisionById.get(id)===content_sha256;
      const isR3=r3ById.get(id)===content_sha256;
      const records=isR3?r3Records:successor?revisedRecords:baseIds.has(id)?baseRecords:historical?pairRecords:successorRecords;
      records.push({id,content_sha256,engine,version:browser.version(),profile,viewport,paths});
      writeFileSync(join(out,isR3?'vocabulary-r3-compositions.json':successor?'vocabulary-r251.json':baseIds.has(id)?'vocabulary-bases.json':historical?'idea-pairs.json':'reading-successors.json'),JSON.stringify({checkout,records,new_pass:0}));
     }
     assert.equal(round,220+204+28+4*revised.length+4*r3Pairs.length);
     for(const candidate of [...triples,...r3m3,...Array.from(vcTriples.values(),r=>r.item),...ideaTriples.map(r=>r.candidate)]){
      const {id,sourceContrast:{options,explanation}}=candidate;
      const expected=vcTriples.get(id)?.expected??ideaExpected.get(id)??solveThree(candidate.passage,options);
      assert.equal(expected,options[candidate.answer],id);
      if(!ideaExpected.has(id)&&!vcTriples.has(id)){
       assert.throws(()=>solveThree('',options));
       assert.throws(()=>solveThree(candidate.passage,[...options,expected]));
      }
      const key=expected.slice(10).split(/; Fuente [BC]: /),paths=[];
      for(let trial=0;trial<7;trial++){
       await page.evaluate(item=>window.dispatchEvent(new CustomEvent('idea-pair',{detail:item})),candidate);
       const view=page.locator('main[data-round="'+(++round)+'"]');
       const buttons=view.getByRole('button');
       await view.locator('input').nth(5).waitFor();
       assert.equal(await buttons.count(),1);
       for(let j=0;j<3;j++){
        assert.ok(await buttons.first().isDisabled());
        const field=view.locator('fieldset').nth(j);
        const i=(await field.locator('label').allTextContents()).indexOf(key[j]);
        assert.ok(i===0||i===1);
        await field.locator('input').nth(trial===4+j?1-i:i).press('Space');
       }
       await buttons.first().press('Enter');
       await buttons.nth(3).waitFor();
       assert.equal(await view.locator('input:enabled').count(),0);
       const displayed=await buttons.allTextContents();
       assert.equal(new Set(displayed).size,4,id);
       assert.deepEqual([...displayed].sort(),[...options].sort(),id);
       assert.equal(await page.locator('body').getAttribute('data-result'),null);
       const option=trial<4?trial:options.indexOf(expected);
       await buttons.nth(displayed.indexOf(options[option])).press('Enter');
       const text=await view.getByTestId('learning-feedback').textContent();
       assert.ok(text.includes(expected)&&text.includes(explanation));
       if(trial>=4)assert.ok(text.includes('inicial en '+'ABC'[trial-4]));
       const correct=trial===options.indexOf(expected);
       assert.equal(await page.locator('body').getAttribute('data-result'),String(correct));
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
       const next=view.getByRole('button',{name:/Siguiente/});
       assert.ok(await next.evaluate(el=>el===document.activeElement));
       await next.press('Enter');
       assert.equal(await page.locator('body').getAttribute('data-advanced'),String(round));
       paths.push({option,incorrectSource:trial<4?null:'ABC'[trial-4],correct});
      }
      (inIds.has(id)?inRecords:vcTriples.has(id)?vcRecords:ideaExpected.has(id)?ideaTripleRecords:r3ById.get(id)===sha(JSON.stringify(candidate))?r3TripleRecords:tripleRecords).push({id,content_sha256:sha(JSON.stringify(candidate)),engine,version:browser.version(),profile,viewport,paths});
     }
     assert.equal(round,220+204+28+4*revised.length+4*r3Pairs.length+7*(triples.length+r3m3.length+ideaTriples.length+vcTriples.size));
     writeFileSync(join(out,'idea-triples.json'),JSON.stringify({checkout,records:ideaTripleRecords,new_pass:0}));
     writeFileSync(join(out,'vocabulary-triples.json'),JSON.stringify({checkout,records:tripleRecords,new_pass:0}));
     writeFileSync(join(out,'vocabulary-r3-triples.json'),JSON.stringify({checkout,records:r3TripleRecords,new_pass:0}));
     await page.goto(origin+'/?route=idea-remaining');
     // Exercise the real components. H tests the interface against the model,
     // never the correctness of the underlying semantic key (independent B).
     const observed=await page.evaluate(async rows=>{
      const result=[];
      let round=0;
      const yieldTask=()=>new Promise(resolve=>{
       const {port1,port2}=new MessageChannel();
       port1.onmessage=()=>{port1.close();port2.close();resolve();};
       port2.postMessage(null);
      });
      for(const {item,mode} of rows){
       const paths=[],id=item.id;
       const need=(ok,what)=>{if(!ok)throw Error(id+' '+what);};
       const wait=async read=>{
        const start=performance.now();
        while(!read()){
         need(performance.now()-start<4000,'render timeout');
         await yieldTask();
        }
       };
       const types=['explicit','inference','unsupported'];
       const cn=['Conectores','Corrección','Organización textual','Elisión y adición','Generalización e integración'].includes(item.subtopic);
       const choices=cn?(item.steps?[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]:[0,1,2,3]):mode==='quiz'?[0,1,2,3]:mode==='construir'?[[0,1,2],[1,0,2],[0,2,1],item.order.distractor?[0,1,3]:[2,1,0]]:
        [null,...[0,1,2].flatMap(i=>[1,2].map(d=>[i,d]))];
       for(const choice of choices){
        window.dispatchEvent(new CustomEvent('idea-remaining',{detail:{item,mode}}));
        const selector='main[data-round="'+(++round)+'"]';
        await wait(()=>document.querySelector(selector));
        const view=document.querySelector(selector);
        const fits=()=>document.documentElement.scrollWidth<=innerWidth+2;
        const click=async button=>{
         need(button&&!button.disabled,'button');
         button.click();
         await yieldTask();
        };
        const byText=text=>[...view.querySelectorAll('button')].find(b=>b.textContent.trim()===text);
        need(fits(),'width');
        const normalize=x=>x.replace(/\s+/g,' ').trim();
        if(!cn)for(const part of item.passage.split(/(?=FUENTE [ABC]\n)/))need(normalize(view.textContent).includes(normalize(part)),'passage');
        let expected,feedback;
        if(cn){
         feedback=[item.explanation];
         if(item.steps){
          expected=[choice.join()==='0,1,2'];
          for(const i of choice)await click(byText(item.steps[i]));
          await wait(()=>!byText('Revisar párrafo').disabled);
          await click(byText('Revisar párrafo'));
         }else{
          need(view.textContent.includes(item.flawed??item.gap.replace('___','_______')),'stimulus');
          expected=[item.options[choice]===(item.correctConnector??item.connector)];
          for(const o of item.options)need(byText(o),'option');
          await click(byText(item.options[choice]));
         }
        }else if(mode==='quiz'){
         const visible=item.sourceContrast??item;
         expected=[choice===item.answer];feedback=[visible.explanation];
         for(const o of visible.options)need(byText(o),'option');
         await click(byText(visible.options[choice]));
        }else if(mode==='clasificar'){
         const groups=view.querySelectorAll('[role=group]');
         expected=item.claims.map((c,i)=>choice?.[0]!==i);
         feedback=item.claims.map(c=>c.explanation);
         for(const [i,c] of item.claims.entries()){
          need(view.textContent.includes(c.text),'claim');
          const idx=(types.indexOf(c.tag)+(choice?.[0]===i?choice[1]:0))%3;
          await click(groups[i].querySelectorAll('button')[idx]);
         }
         await wait(()=>byText('Comprobar las tres afirmaciones'));
         await click(byText('Comprobar las tres afirmaciones'));
        }else{
         const tiles=item.order.distractor?[...item.order.parts,item.order.distractor]:item.order.parts;
         expected=[choice.join()==='0,1,2'];feedback=[item.order.explanation];
         for(const text of tiles)need(byText(text),'tile '+text);
         for(const i of choice)await click(byText(tiles[i]));
         await wait(()=>!byText('Comprobar secuencia').disabled);
         await click(byText('Comprobar secuencia'));
        }
        await wait(()=>view.querySelectorAll('[data-testid=learning-feedback]').length===expected.length);
        need(document.body.dataset.result===JSON.stringify(expected),'grading');
        for(const text of feedback)need(normalize(view.textContent).includes(normalize(text)),'feedback');
        need(fits(),'feedback width');
        paths.push({choice,outcomes:JSON.parse(document.body.dataset.result)});
       }
       result.push({id,mode,paths});
      }
      return result;
     },remainingRows);
     for(const [i,row] of observed.entries()){
      assert.equal(row.id,remainingRows[i].item.id);
      (axIds.has(row.id)?axRecords:cmIds.has(row.id)?cmRecords:lfIds.has(row.id)?lfRecords:giIds.has(row.id)?giRecords:eaIds.has(row.id)?eaRecords:otIds.has(row.id)?otRecords:coIds.has(row.id)?coRecords:cnIds.has(row.id)?cnRecords:lcIds.has(row.id)?lcRecords:inIds.has(row.id)?inRecords:vcIds.has(row.id)?vcRecords:remainderRecords).push({...row,content_sha256:sha(JSON.stringify(remainingRows[i].item)),engine,version:browser.version(),profile,viewport});
     }
     writeFileSync(join(out,'idea-r244.json'),JSON.stringify({checkout,records:remainderRecords,new_pass:0}));

     assert.equal(await page.evaluate(()=>localStorage.length),0);
     page.setDefaultTimeout(30000);
    }
    for(const spec of gameCases){
     await page.goto(origin+'/?route=proportions-game&mode='+spec.mode);
     await page.getByRole('heading',{name:/En un croquis de un sendero/}).waitFor();
     for(const button of spec.buttons) await page.getByRole('button',{name:button,exact:true}).press('Enter');
     const feedback=page.getByRole('region',{name:'Explicación del resultado'});
     await feedback.getByText(spec.cause,{exact:false}).waitFor();
     assert.ok((await feedback.textContent()).includes('La escala 1:n representa'));
     assert.ok(await feedback.evaluate(element=>document.activeElement===element));
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
     await page.getByRole('button',{name:'Continuar',exact:true}).press('Enter');
     await page.getByText('2/10',{exact:true}).waitFor();
     assert.equal(await page.evaluate(()=>localStorage.length),0);
     gameRecords.push({engine,profile,mode:spec.mode,specific_feedback:true,keyboard:true,round_advanced:true,storage_isolated:true,new_pass:0});
     console.log('ADM_PROPORTIONS_GAME_PREVIEW '+JSON.stringify(gameRecords.at(-1)));
    }
    // H only. B is evaluated independently from the stimulus in the pilot.
    if(engine==='chromium')for(const model of cardModels){
     const content_sha256=sha(JSON.stringify(model)),paths=[];
     for(const correct of [true,false]){
      await page.goto(origin+'/?route=proportions-card&model='+encodeURIComponent(model.id));
      const received=await page.evaluate(id=>JSON.stringify(globalThis.ADM_PROPORTIONS_GAME_MODELS.find(m=>m.id===id)),model.id);
      assert.equal(sha(received),content_sha256,model.id);
      const press=name=>page.getByRole('button',{name:String(name),exact:true}).press('Enter');
      let cause;
      if(model.mode==='clasificar'){
       for(const [i,claim] of model.assertions.entries()){
        const miss=!correct&&i===1;
        if(miss)cause=model.assertionExplanations[claim.text];
        await press(claim.truth!==miss?'Verdadero':'Falso');
       }
      }else if(model.mode==='quiz'){
       const index=(model.answerIndex+Number(!correct))%model.options.length;
       const choice=model.options[index];
       if(!correct)cause=model.optionExplanations[choice];
       await press(choice);
      }else{
       const {n,d}=model.oracle.intermediate;
       const choice=correct?String(n/d):model.steps[0].choices.find(x=>String(x)!==String(n/d));
       if(!correct)cause=model.stepOptionExplanations[choice];
       await press(choice);
       await press(model.expected);
      }
      const feedback=page.getByRole('region',{name:'Explicación del resultado'});
      await feedback.getByText('Concepto o regla: '+model.feedbackConcept,{exact:true}).waitFor();
      await feedback.getByRole('heading',{name:correct?'¡Correcto!':'Revisa tu respuesta.',exact:true}).waitFor();
      const text=await feedback.textContent();
      assert.ok(text.includes(model.prompt)&&text.includes(model.explanation),model.id);
      if(!correct)assert.ok(cause&&(await feedback.getByRole('listitem').textContent()).includes(cause),model.id);
      assert.ok(await feedback.evaluate(element=>document.activeElement===element),model.id);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),model.id);
      await press('Continuar');
      assert.equal(await page.locator('body').getAttribute('data-advanced'),'1',model.id);
      assert.equal(await page.evaluate(()=>localStorage.length),0,model.id);
      paths.push({correct,advanced:true});
     }
     cardRecords.push({id:model.id,content_sha256,mode:model.mode,engine,profile,paths,specific_feedback:true,keyboard:true,focus:true,storage_isolated:true,new_pass:0});
     console.log('ADM_PROPORTIONS_CARD_H '+JSON.stringify(cardRecords.at(-1)));
    }
    if(engine==='chromium'){
     // Serve one isolated entry per viewport. Each path mounts a fresh keyed
     // card. Use actual DOM buttons and check the reported score and cause.
     await page.goto(origin+'/?route=price-repair');
     for(let start=0;start<mathRows.length;start+=15){
      const group=mathRows.slice(start,start+15);
      const observed=await page.evaluate(async ({models,start})=>{
       const wait=async test=>{
        const until=performance.now()+5000;
        while(!test()){
         if(performance.now()>until)throw Error('price review stalled at '+document.querySelector('main')?.dataset.round);
         await new Promise(resolve=>setTimeout(resolve,0));
        }
       };
       let round=start*2;
       const result=[];
       for(const model of models){
        for(const correct of [true,false]){
         ++round;
         window.dispatchEvent(new CustomEvent('price-repair',{detail:model}));
         await wait(()=>document.querySelector('main')?.dataset.round===String(round));
         const main=document.querySelector('main');
         if(main.querySelector('h2')?.textContent!==model.prompt)throw Error('prompt '+model.id);
         const answers=model.mode==='clasificar'?model.assertions.map(c=>c.truth?'Verdadero':'Falso'):
          model.mode==='quiz'?[model.expected]:model.steps.map(s=>s.choices[s.answerIndex]);
         let cause;
         for(const [i,value] of answers.entries()){
          const buttons=[...main.querySelectorAll('button')];
          const miss=!correct&&i===0;
          const choice=buttons.find(b=>(b.textContent===value)!==miss);
          if(!choice)throw Error('choice '+model.id);
          if(miss)cause=model.mode==='clasificar'?model.assertionExplanations[model.assertions[i].text]:
           (model.mode==='quiz'?model.optionExplanations:model.stepOptionExplanations)[choice.textContent];
          if(document.documentElement.scrollWidth>innerWidth+2)throw Error('layout '+model.id);
          choice.click();
          if(i+1<answers.length)await wait(()=>main.textContent.includes(model.mode==='clasificar'?'Afirmación '+(i+2)+' de 3':'paso 2 de 2'));
         }
         const region=()=>main.querySelector('[aria-label="Explicación del resultado"]');
         await wait(()=>region()&&region()===document.activeElement);
         if(document.body.dataset.result!==String(correct)||!region().textContent.includes(model.explanation)||
            (!correct&&(!cause||!region().querySelector('li')?.textContent.includes(cause)))||
            document.documentElement.scrollWidth>innerWidth+2)throw Error('feedback '+model.id);
         main.querySelector('button').click();
         await wait(()=>document.body.dataset.advanced===String(round));
        }
        result.push(model.id);
       }
       if(localStorage.length)throw Error('price review storage');
       return result;
      },{models:group.map(r=>r.model),start});
      assert.deepEqual(observed,group.map(r=>r.id));
      for(const {model,...row} of group){
       assert.equal(sha(JSON.stringify(model)),row.candidate_hash);
       (start<prices.length?priceRecords:start<prices.length+averages.length?averageRecords:start<prices.length+averages.length+probability.length?pbRecords:start<mathRows.length-factors.length-tables.length-powers.length?ddRecords:start<mathRows.length-factors.length-powers.length?tgRecords:start<mathRows.length-factors.length?ptRecords:mcRecords).push({...row,profile,engine,paths:2,mode:model.mode,level:model.level,new_pass:0});
      }
     }
    }
    assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
   }finally{await context.close();}
  }
 }finally{await browser.close();}}
 assert.equal(records.length,specs.length*4);
 assert.equal(gameRecords.length,12);
 assert.equal(cardRecords.length,15*2);
 assert.equal(ddRecords.length,900);
 for(const r of dispersion)assert.deepEqual(ddRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'dispersion-450.json'),JSON.stringify({checkout,records:ddRecords,new_pass:0}));
 assert.equal(mcRecords.length,900);
 for(const r of factors)assert.deepEqual(mcRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'factors-450.json'),JSON.stringify({checkout,records:mcRecords,new_pass:0}));
 assert.equal(ptRecords.length,900);
 for(const r of powers)assert.deepEqual(ptRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'powers-450.json'),JSON.stringify({checkout,records:ptRecords,new_pass:0}));
 assert.equal(tgRecords.length,900);
 for(const r of tables)assert.deepEqual(tgRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'tables-450.json'),JSON.stringify({checkout,records:tgRecords,new_pass:0}));
 assert.equal(pbRecords.length,900);
 for(const r of probability)assert.deepEqual(pbRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'probabilidad-450.json'),JSON.stringify({checkout,records:pbRecords,new_pass:0}));
 assert.equal(averageRecords.length,900);
 for(const r of averages)assert.deepEqual(averageRecords.filter(x=>x.id===r.id).map(x=>x.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'promedios-450.json'),JSON.stringify({checkout,records:averageRecords,new_pass:0}));
 assert.equal(priceRecords.length,435*2);
 for(const r of prices)assert.deepEqual(priceRecords.filter(p=>p.id===r.id).map(p=>p.profile).sort(),['desktop','mobile']);
 writeFileSync(join(out,'proportions-price-repairs.json'),JSON.stringify({checkout,records:priceRecords,new_pass:0}));
 console.log('ADM_PRICE_REPAIRS '+JSON.stringify({checkout,ids:435,paths:1740,activation:false,new_pass:0}));
 assert.equal(cnRecords.length,900);
 for(const {item,content_sha256} of connectors){
  const reports=cnRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(item.steps?6:4)));
 }
 writeFileSync(join(out,'conectores-450.json'),JSON.stringify({checkout,records:cnRecords,new_pass:0}));
 assert.equal(arRecords.length,900);
 assert.equal(hyRecords.length,900);
 assert.equal(hpRecords.length,900);
 assert.equal(mfRecords.length,900);
 writeFileSync(join(out,'adequacy-450.json'),JSON.stringify({checkout,records:arRecords,new_pass:0}));
 writeFileSync(join(out,'hypernymy-450.json'),JSON.stringify({checkout,records:hyRecords,new_pass:0}));
 writeFileSync(join(out,'homonymy-450.json'),JSON.stringify({checkout,records:hpRecords,new_pass:0}));
 writeFileSync(join(out,'morphosyntax-450.json'),JSON.stringify({checkout,records:mfRecords,new_pass:0}));
 assert.equal(chRecords.length,900);
 writeFileSync(join(out,'cohesion-450.json'),JSON.stringify({checkout,records:chRecords,new_pass:0}));
 assert.equal(syRecords.length,900);
 writeFileSync(join(out,'synonyms-450.json'),JSON.stringify({checkout,records:syRecords,new_pass:0}));
 assert.equal(cgRecords.length,900);
 writeFileSync(join(out,'categories-450.json'),JSON.stringify({checkout,records:cgRecords,new_pass:0}));
 assert.equal(axRecords.length,900);
 for(const {item,content_sha256,mode} of textanalysis){
  const reports=axRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(mode==='clasificar'?7:4)));
 }
 writeFileSync(join(out,'textanalysis-450.json'),JSON.stringify({checkout,records:axRecords,new_pass:0}));
 assert.equal(cmRecords.length,900);
 for(const {item,content_sha256,mode} of comparative){
  const reports=cmRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(mode==='clasificar'?7:4)));
 }
 writeFileSync(join(out,'comparative-450.json'),JSON.stringify({checkout,records:cmRecords,new_pass:0}));
 assert.equal(lfRecords.length,900);
 for(const {item,content_sha256,mode} of figurative){
  const reports=lfRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(mode==='clasificar'?7:4)));
 }
 writeFileSync(join(out,'figurative-450.json'),JSON.stringify({checkout,records:lfRecords,new_pass:0}));
 assert.equal(giRecords.length,900);
 for(const {item,content_sha256} of generalization){
  const reports=giRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(item.steps?6:4)));
 }
 writeFileSync(join(out,'generalization-450.json'),JSON.stringify({checkout,records:giRecords,new_pass:0}));
 assert.equal(eaRecords.length,900);
 for(const {item,content_sha256} of elision){
  const reports=eaRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(item.steps?6:4)));
 }
 writeFileSync(join(out,'elision-450.json'),JSON.stringify({checkout,records:eaRecords,new_pass:0}));
 assert.equal(otRecords.length,900);
 for(const {item,content_sha256} of organization){
  const reports=otRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(item.steps?6:4)));
 }
 writeFileSync(join(out,'organizacion-450.json'),JSON.stringify({checkout,records:otRecords,new_pass:0}));
 assert.equal(coRecords.length,900);
 for(const {item,content_sha256} of correction){
  const reports=coRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(reports.map(x=>x.profile).sort(),['desktop','mobile']);
  assert(reports.every(x=>x.paths.length===(item.steps?6:4)));
 }
 writeFileSync(join(out,'correccion-450.json'),JSON.stringify({checkout,records:coRecords,new_pass:0}));
 assert.equal(ihRecords.length,900);
 assert.equal(new Set(ihRecords.map(x=>x.id)).size,450);
 writeFileSync(join(out,'independencia-450.json'),JSON.stringify({checkout,records:ihRecords,new_pass:0}));
 assert.equal(bmRecords.length,900);
 assert.equal(new Set(bmRecords.map(x=>x.id)).size,450);
 writeFileSync(join(out,'biomolecules-450.json'),JSON.stringify({checkout,records:bmRecords,new_pass:0}));
 assert.equal(geRecords.length,900);
 assert.equal(new Set(geRecords.map(x=>x.id)).size,450);
 writeFileSync(join(out,'genetics-450.json'),JSON.stringify({checkout,records:geRecords,new_pass:0}));
 assert.equal(lcRecords.length,900);
 for(const {item,mode} of critical){
  const seen=lcRecords.filter(r=>r.id===item.id&&r.content_sha256===sha(JSON.stringify(item)));
  assert.deepEqual(seen.map(r=>r.profile).sort(),['desktop','mobile']);
  assert.ok(seen.every(r=>r.paths.length===(mode==='clasificar'?7:4)));
 }
 writeFileSync(join(out,'critical-450.json'),JSON.stringify({checkout,records:lcRecords,new_pass:0}));
 assert.equal(inRecords.length,900);
 for(const {item,content_sha256,mode} of inference){
  const seen=inRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(seen.map(x=>x.profile).sort(),['desktop','mobile']);
  assert.ok(seen.every(x=>x.paths.length===(mode==='clasificar'||(item.sourceContrast&&item.id.startsWith('m3-'))?7:4)));
 }
 writeFileSync(join(out,'inference-450.json'),JSON.stringify({checkout,records:inRecords,new_pass:0}));
 console.log('ADM_IN_450 '+JSON.stringify({checkout,ids:450,paths:inRecords.reduce((n,x)=>n+x.paths.length,0),new_pass:0}));
 assert.equal(vcRecords.length,828);
 for(const {item,content_sha256,mode} of vocabulary){
  const seen=vcRecords.filter(x=>x.id===item.id&&x.content_sha256===content_sha256);
  assert.deepEqual(seen.map(x=>x.profile).sort(),['desktop','mobile']);
  assert.ok(seen.every(x=>x.paths.length===(mode==='clasificar'||item.sourceContrast?7:4)));
 }
 writeFileSync(join(out,'vocabulary-r252.json'),JSON.stringify({checkout,records:vcRecords,new_pass:0}));
 console.log('ADM_VC_R252 '+JSON.stringify({checkout,ids:414,paths:vcRecords.reduce((n,x)=>n+x.paths.length,0),new_pass:0}));
 assert.equal(remainderRecords.length,618);
 for(const {item,mode} of remainder){
  const seen=remainderRecords.filter(x=>x.id===item.id&&x.content_sha256===sha(JSON.stringify(item)));
  assert.deepEqual(seen.map(x=>x.profile).sort(),['desktop','mobile']);
  assert.ok(seen.every(x=>x.paths.length===(mode==='clasificar'?7:4)));
 }
 console.log('ADM_IP_R244 '+JSON.stringify({checkout,ids:309,paths:remainderRecords.reduce((n,x)=>n+x.paths.length,0),new_pass:0}));
 assert.equal(pairRecords.length,110);
 assert.equal(ideaTripleRecords.length,100);
 for(const row of [...pairs,...ideaTriples]){
  const results=(row.id.startsWith('m2-')?pairRecords:ideaTripleRecords)
   .filter(r=>r.id===row.id&&r.content_sha256===row.content_sha256);
  assert.deepEqual(results.map(r=>r.profile).sort(),['desktop','mobile']);
 }
 assert.equal(successorRecords.length,102);
 // Conciliar los archivos emitidos, incluidas las tres rutas negativas por trío.
 execFileSync('bun',['-e',`
  import {verifyIdeaWitnesses} from './qa/certification/rdg/reading-composition-review.mjs';
  import {readFileSync,writeFileSync} from 'node:fs';
  const dir=${JSON.stringify(out)}+'/';
  const read=name=>JSON.parse(readFileSync(dir+name+'.json','utf8'));
  const receipt=await verifyIdeaWitnesses(${JSON.stringify(checkout)},{
   successors:read('reading-successors'),pairs:read('idea-pairs'),triples:read('idea-triples')
  });
  writeFileSync(dir+'idea-r243-verified.json',JSON.stringify(receipt));
 `],{stdio:'inherit'});
 assert.equal(revisedRecords.length,2*revised.length);
 for(const {id,content_sha256} of revised){
  const rows=revisedRecords.filter(r=>r.id===id&&r.content_sha256===content_sha256);
  assert.deepEqual(rows.map(r=>r.profile).sort(),['desktop','mobile'],id);
  for(const row of rows){
   assert.deepEqual(row.paths.map(x=>x.option),[0,1,2,3],id);
   assert.equal(row.paths.filter(x=>x.correct).length,1,id);
  }
 }
 assert.equal(r3Records.length,2*r3m2.length);
 assert.equal(r3TripleRecords.length,2*r3m3.length);
 for(const q of r3){
  const rows=[...r3Records,...r3TripleRecords].filter(r=>r.id===q.id&&r.content_sha256===r3ById.get(q.id));
  assert.deepEqual(rows.map(r=>r.profile).sort(),['desktop','mobile'],q.id);
  for(const row of rows){
   assert.deepEqual(row.paths.map(x=>x.option).slice(0,4),[0,1,2,3],q.id);
   assert.equal(row.paths.filter(x=>x.correct).length,1,q.id);
  }
 }
 console.log('ADM_VOCABULARY_R3_COMPOSITIONS '+JSON.stringify({checkout,ids:r3.length,m2:r3m2.length,m3:r3m3.length,new_pass:0}));
 console.log('ADM_VOCABULARY_R251 '+JSON.stringify({checkout,ids:revised.length,paths:8*revised.length,new_pass:0}));
 assert.equal(baseRecords.length,14);
 for(const id of baseIds){
  const rows=baseRecords.filter(r=>r.id===id);
  assert.deepEqual(rows.map(r=>r.profile).sort(),['desktop','mobile'],id);
  for(const row of rows)assert.equal(row.paths.filter(x=>x.correct).length,1,id);
 }
 console.log('ADM_VOCABULARY_BASES '+JSON.stringify({checkout,ids:7,paths:56,new_pass:0}));
 console.log('ADM_READING_SUCCESSORS '+JSON.stringify({checkout,ids:51,paths:408,new_pass:0}));
 console.log('ADM_IP03_M2_BROWSER '+JSON.stringify({checkout,ids:55,paths:440,new_pass:0}));
 const paths=['src/lib/rdg/adequacy-candidate.ts','qa/certification/rdg/ar-games.mjs','src/components/games/AdequacyCard.tsx','src/lib/rdg/hypernymy-candidate.ts','qa/certification/rdg/hy-games.mjs','src/components/games/HypernymyCard.tsx','src/lib/rdg/homonymy-candidate.ts','qa/certification/rdg/hp-games.mjs','src/components/games/HomonymyCard.tsx','src/lib/rdg/morphosyntax-candidate.ts','qa/certification/rdg/mf-games.mjs','src/components/games/MorphosyntaxCard.tsx','src/lib/rdg/cohesion-candidate.ts','qa/certification/rdg/ch-games.mjs','src/components/games/CohesionCard.tsx','src/lib/grammar-classify-cohesion.ts','src/lib/rdg/synonyms-candidate.ts','src/lib/grammar-m1-activities.ts','qa/certification/rdg/sy-games.mjs','src/components/games/SynonymCard.tsx','src/lib/grammar-activities.ts','src/components/games/GrammarActivities.tsx','src/lib/rdg/categories-candidate.ts','src/lib/categories.ts','qa/certification/rdg/cg-games.mjs','src/components/games/CategoryCard.tsx','src/lib/rdg/factors-candidate.ts','src/lib/factors.ts','qa/certification/rdg/plans/MATEMATICAS-01-MCD-MCM.json','qa/certification/rdg/factors-games.mjs','src/lib/rdg/powers-candidate.ts','src/lib/powers.ts','qa/certification/rdg/plans/MATEMATICAS-01-Potencias.json','qa/certification/rdg/powers-games.mjs','src/lib/rdg/tables-candidate.ts','src/lib/tables.ts','qa/certification/rdg/plans/MATEMATICAS-04-Tables.json','qa/certification/rdg/tables-games.mjs','src/lib/rdg/dispersion-candidate.ts','src/lib/dispersion.ts','qa/certification/rdg/plans/MATEMATICAS-04-Dispersion.json',
 'qa/certification/rdg/dispersion-games.mjs','qa/certification/rdg/vocabulary-r252.mjs','qa/certification/rdg/vocabulary-r252-review.mjs','qa/certification/rdg/main-idea-r244.mjs','src/lib/main-idea-r244.ts','src/lib/main-idea-r188-causal.ts','src/lib/main-idea-r214-reconstruction.ts','src/components/games/ReadingGames.tsx',priceSource,dossierPath,contractPath,...Object.keys(contract.dependency_hashes),
 'qa/certification/rdg/main-idea-r243-remaining.mjs','qa/certification/rdg/main-idea-r243-impact.mjs','src/lib/vocabulary-source-check.ts',
 'qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R205-quiz.json','qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-quiz.json',
 'qa/certification/rdg/selections/ESPANOL-01-Idea-principal-R243-quiz-candidate.json','qa/certification/rdg/contracts/ESPANOL-01-Idea-principal-R2.json',
 'qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-impact.json','qa/certification/rdg/candidates/ESPANOL-01-Idea-principal-R243-19-contrast-redesign.json',
 'qa/certification/select-frozen.mjs','qa/certification/rdg/route-scope-compatibility.mjs','src/components/games/MathExerciseCard.tsx','src/lib/math-m1.ts','src/lib/math-m3.ts','src/lib/rdg/genetics-transfer-candidate.ts','src/lib/main-idea-choice-cases.ts','src/lib/main-idea-basic-choice-repair.ts',
 'src/lib/main-idea-intermediate-choice-repair.ts','src/lib/main-idea-advanced-choice-repair.ts',
 'qa/certification/rdg/vocabulary-r251.mjs','qa/certification/rdg/vocabulary-r251-impact.mjs','qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-length.json',
 'qa/certification/rdg/vocabulary-r237.mjs','qa/certification/rdg/vocabulary-r236.mjs',
 'qa/certification/rdg/vocabulary-quiz-ce.ts','qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json',
 'src/lib/m3-reading.ts','src/lib/reading-vocabulary-block.ts','src/lib/rdg/independence-candidate.ts','src/lib/rdg/connectors-candidate.ts','src/lib/rdg/biomolecules-candidate.ts','src/lib/biomolecules.ts','src/lib/rdg/generalization-candidate.ts','src/lib/generalization-provider.ts','src/lib/textanalysis-provider.ts','src/lib/comparative-provider.ts','src/lib/figurative-provider.ts','src/lib/rdg/textanalysis-candidate.ts','src/lib/rdg/comparative-candidate.ts','src/lib/rdg/figurative-candidate.ts','qa/certification/rdg/gi-games.mjs','qa/certification/rdg/plans/ESPANOL-03-Generalization.json','src/lib/rdg/elision-candidate.ts','src/lib/elision-provider.ts','qa/certification/rdg/ea-games.mjs','qa/certification/rdg/plans/ESPANOL-03-Elision.json','src/lib/rdg/organization-candidate.ts','src/lib/organization-provider.ts','qa/certification/rdg/ot-games.mjs','qa/certification/rdg/plans/ESPANOL-03-Organizacion.json','src/lib/rdg/correction-candidate.ts','src/lib/correction-provider.ts','qa/certification/rdg/co-games.mjs','qa/certification/rdg/plans/ESPANOL-03-Conectores-R1.json','qa/certification/rdg/plans/SOCIALES-01-Independencia.json',entry,'qa/certification/rdg/reading-composition-review.mjs','qa/certification/rdg/evidence/ESPANOL-01-Idea-principal-composiciones.json','src/components/games/ReadingGames.tsx','src/components/games/Feedback.tsx','src/components/games/LearningFeedback.tsx','src/lib/reading.ts','src/lib/m2-reading.ts','scripts/audit-shared-review-browser.mjs','src/components/review/SharedReview.tsx','src/lib/rdg/proportions-candidate.ts','src/lib/rdg/inference-candidate.ts','src/lib/rdg/critical-candidate.ts','src/lib/rdg/genetics-candidate.ts','src/lib/rdg/vocabulary-candidate.ts','src/routes/matematicas.tsx','qa/certification/rdg/proportions-game-preview.tsx','qa/certification/rdg/proportions-game-candidates.mjs'];
 writeFileSync(join(out,'report.json'),JSON.stringify({authority:'ISOLATED_SHARED_REVIEW_BROWSER_NO_RDG_READY',checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dependencies:Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))])),stylesheet_sha256:sha(css),records,game_preview:gameRecords,card_h:cardRecords,physical_device:false,screen_reader:false,new_pass:0},null,2)+'\n');
}finally{if(server)await new Promise(r=>server.close(r));rmSync(tmp,{recursive:true,force:true});}
await import('./audit-adm92-browser.mjs');
