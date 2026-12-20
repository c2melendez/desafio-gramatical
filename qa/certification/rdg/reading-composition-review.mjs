// Private review only. Preserve the selected source, all four alternatives and
// the keyed position. Never change the active pool or inherit an adjudication.
import {historicalReadingPool} from './vocabulary-r251-activation.mjs';
import {selectFrozen} from '../select-frozen.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';
import {MAIN_IDEA_CHOICE_CASES} from '../../../src/lib/main-idea-choice-cases.ts';

const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const read=name=>JSON.parse(readFileSync('qa/certification/rdg/'+name,'utf8'));
export function splitReadings(option){
 return option.split(/; (?=lectura B: |Fuente [BC]: )/u);
}

// Groups of equal fragments are public, even with all the words hidden.
// Describe the visible pattern relative to row zero without consulting the key.
export function shape(options){
 const rows=options.map(splitReadings);
 return rows.map(row=>row.map((v,i)=>Number(v!==rows[0][i])).join('')).join('/');
}
export function projectReadingOrder(item){
 const triple=item.id.startsWith('m3-reading-');
 assert.ok(triple||item.id.startsWith('m2-reading-'));
 const pattern=triple?['000','110','101','011']:['00','10','01','11'];
 const labels=shape(item.options).split('/');
 assert.deepEqual([...labels].sort(),[...pattern].sort(),'unexpected contrasts');
 // Translate every row by the same mask, keeping the keyed position.
 const reference=splitReadings(item.options[item.answer]);
 const masks=item.options.map(option=>splitReadings(option)
  .map((v,j)=>Number(v!==reference[j])).join(''));
 const options=pattern.map((_,i)=>item.options[masks.indexOf(pattern[i^item.answer])]);
 assert.equal(options[item.answer],item.options[item.answer]);
 assert.equal(shape(options),pattern.join('/'));
 return {...item,options};
}

export function ideaCompositions(){
 const receipt=read('evidence/ESPANOL-01-Idea-principal-composiciones.json');
 const designs=new Map(receipt.designs.map(r=>[r.id,r]));
 const prior=new Map(receipt.records.map(r=>[r.id,r]));
 const rows=[];
 for(const level of ['principiante','intermedio','avanzado']){
  const live=readingPool(level,receipt.scope,'quiz');
  const roots=live.filter(q=>!q.sourceIds).map(q=>{
   const d=designs.get(q.id);
   assert.equal(hash(q),d.content_sha256,q.id);
   return {...q,options:q.options.with((q.answer+1)%4,d.contrast),explanation:d.reason};
  });
  const m2=m2ReadingPool(level,receipt.scope,'quiz',roots);
  for(const item of [...m2,...m3ReadingPool(level,receipt.scope,'quiz',[...roots,...m2])]){
   const predecessor=prior.get(item.id);
   assert.equal(hash(item),predecessor.candidate,item.id);
   const candidate=projectReadingOrder(item);
   rows.push({id:item.id,previous_sha256:predecessor.candidate,content_sha256:hash(candidate),candidate});
  }
 }
 assert.equal(rows.length,105);
 return rows;
}

// Editorial contrasts from each passage. No ID, generator, explanation,
// position or declared key participates in the choice. A changed reading
// outside these exact contrasts requires a new review.
const contrasts=[
 ['facilitará las visitas','ampliación del horario'],
 ['más sol','no se aisló'],
 ['registro de física','registros parciales'],
 ['cuántas visitas','registro de visitas'],
 ['comparar las condiciones','comparar sus condiciones'],
 ['no fijó un calendario','posibilidad de darle continuidad'],
 ['intercambio de libros usados','compartir lecturas'],
 ['limpieza y mantenimiento','cuidados de mantenimiento'],
 ['memoria local','conservar la memoria'],
 ['entregó las observaciones','solicitar una solución'],
 ['instrumentos distintos y no','cautela metodológica'],
 ['cambios en el clima','límites de atribución'],
 ['registros cercanos a los hechos','contraste de fuentes'],
 ['no contaba a quienes','cambios en la medición'],
 ['escalas distintas','límites de escala'],
 ['distinguió hechos verificables','verificación de fuentes'],
 ['préstamos por estación','indicadores comparables'],
 ['procedencia de cada fuente','integración crítica'],
 ['menos días lectivos','evaluación cautelosa'],
 ['esperas mucho más largas','tiempo total'],
 ['controlando el agua','controlar variables'],
 ['no estaban representados','limitados por la selección'],
 ['no habían investigado','cautela al determinar'],
 ['nota sobre las correcciones','corrección de datos'],
 ['diferían en fechas','sin ocultar discrepancias'],
 ['diferían antes de la intervención','confusión entre grupos'],
 ['aumento equivalente de inundaciones','incidencia y de medición'],
 ['registros independientes','validez contextual'],
 ['armonizar el indicador','definir de forma equivalente'],
 ['cuarenta no completaron','se pierde parte de la muestra'],
 ['constructos comparables','equivalencia conceptual'],
 ['ambas medidas podían intervenir','cambios simultáneos'],
 ['estructura de edades','demográficas y metodológicas'],
 ['buscaron corroboración','comparación documental'],
 ['ciertas escuelas no mostraron','heterogeneidad entre grupos'],
 ['mayor capacidad de detección','separar cambios reales'],
 ['disminuyeron las tarifas','reducción monetaria'],
 ['analizaron los diseños','compara resultados y diseños'],
 ['conductas diferentes','definiciones y preguntas'],
 ['exclusión selectiva','justificar la eliminación'],
 ['tres escenarios migratorios','naturaleza condicional'],
 ['incidentes comprobados','detección y las condiciones'],
 ['seguir evaluando los gastos','beneficios, costos y límites'],
 ['mantuvo abiertas','coincidencias y desacuerdos'],
 ['encuestas fueron voluntarias','selección de participantes']
];
export function resolveVisiblePair({passage,options}){
 const passages=passage.split('\n\nLECTURA B — ');
 assert.equal(passages.length,2);
 const cues=passages.map(p=>{
  const hits=contrasts.filter(([cue])=>p.toLowerCase().includes(cue));
  assert.equal(hits.length,1,'unresolved passage '+p.slice(0,55));
  return hits[0];
 });
 const matches=options.filter(option=>{
  const parts=splitReadings(option);
  return parts.length===2&&parts.every((p,i)=>p.toLowerCase().includes(cues[i][1]));
 });
 assert.equal(matches.length,1,'ambiguous synthesis '+JSON.stringify(cues));
 return {expected:matches[0],anchors:cues.map(([cue])=>cue)};
}

// Review-only projection. Keep the selected live predecessors and their
// objectives intact. Historical M4 rows identify content, never current H.
export function freezeReadingPreview(idea,vocabulary){
 const observed=read('evidence/ESPANOL-01-Idea-principal-M4-successors-6f93b47.json').records;
 const vocab=read('evidence/ESPANOL-01-Vocabulario-R236.json');
 assert.equal(vocab.active,false);
 assert.equal(vocab.authority,'REVIEW_NO_PASS');
 function freeze(name,items,subject,size){
  const base=read('selections/'+name+'.json');
  const scope=base.subtopic_scope;
  assert.equal(base.items.length,size);
  assert.equal(items.length,size);
  const rows=items.map(item=>({item,row:{...scope,subtopic:item.subtopic,level:item.level,mode:'quiz'}}));
  const live=['principiante','intermedio','avanzado'].flatMap(level=>
   readingPool(level,scope.subtopic,'quiz').map(item=>({item,row:{...scope,level,mode:'quiz'}})));
  // La vista previa se define sobre las predecesoras de R205: el pool servido puede
  // haber activado una cohorte R243, pero la identidad histórica sigue en la fuente.
  const historical=new Map(MAIN_IDEA_CHOICE_CASES.map(q=>[q.id,q]));
  // R251 activó cinco bases de Vocabulario; la selección R2 sigue fijando sus predecesoras.
  const vocabHistorical=new Map(['principiante','intermedio','avanzado'].flatMap(level=>historicalReadingPool(level,scope.subtopic,'quiz').map(q=>[q.id,q])));
  const baseline=subject==='IP'?live.map(x=>({...x,item:historical.get(x.item.id)??x.item})):live.map(x=>({...x,item:vocabHistorical.get(x.item.id)??x.item}));
  const prior=selectFrozen(baseline,base,hash);
  const pins=base.items.map(({id,content_sha256,objective_ids},i)=>{
   if(subject==='IP')assert.deepEqual(objective_ids,['IP-03'],id);
   else assert.ok(objective_ids.length===1&&['VC-01','VC-02','VC-03'].includes(objective_ids[0]),id);
   assert.equal(items[i].id,id,'preview order');
   assert.equal(items[i].level,prior[i].row.level,id);
   let next;
   if(subject==='IP'){
    const profiles=observed.filter(r=>r.id===id);
    assert.deepEqual(profiles.map(r=>r.profile).sort(),['desktop','mobile'],id);
    assert.equal(profiles[0].content_sha256,profiles[1].content_sha256,id);
    next=profiles[0].content_sha256;
   }else{
    const matches=vocab.records.filter(r=>r.id===id);
    assert.equal(matches.length,1,id);
    const [pin]=matches;
    assert.equal(pin.predecessor_sha256,content_sha256,id);
    assert.equal(pin.active,false,id);
    assert.equal(pin.semantic_status,'REVIEW',id);
    next=pin.candidate_sha256;
   }
   assert.notEqual(next,content_sha256,id);
   return {id,objective_ids,content_sha256:next};
  });
  return selectFrozen(rows,{...base,items:pins},hash).map(r=>r.item);
 }
 return {
  idea:freeze('ESPANOL-01-Idea-principal-R205-quiz',idea,'IP',36),
  vocabulary:freeze('ESPANOL-01-Vocabulario-en-contexto-R2-base-quiz',vocabulary,'VC',7)
 };
}
