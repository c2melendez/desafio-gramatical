// Private review only. Preserve the selected source, all four alternatives and
// the keyed position. Never change the active pool or inherit an adjudication.
import {sourceQuestions} from '../../../src/lib/vocabulary-source-check.ts';

import {selectFrozen} from '../select-frozen.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readingPoolR243 as readingPool,readingSeedPool} from '../../../src/lib/reading.ts';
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
  const live=readingSeedPool(level,receipt.scope,'quiz');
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
  const baseline=subject==='IP'?live.map(x=>({...x,item:historical.get(x.item.id)??x.item})):live;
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

// IP-03 R243. Resolve each source separately, before looking at the answer.
// The nine original seeds keep their reviewed anchors. For the 36 successors
// use the passage oracle, with a narrower cue for the archival interviews.
export function resolveIdeaSources(passage,options,cueTable){
 const triple=passage.startsWith('FUENTE A\n');
 const texts=triple?passage.split(/\n\nFUENTE [BC]\n/):passage.split('\n\nLECTURA B — ');
 assert.equal(texts.length,triple?3:2,'fuentes incompletas');
 assert.equal(options.length,4);
 assert.equal(new Set(options).size,4);
 const rows=options.map(splitReadings);
 assert.ok(rows.every(row=>row.length===texts.length));
 const targets=texts.map((text,i)=>{
  const cues=cueTable.filter(([anchor])=>text.includes(anchor));
  const seeds=contrasts.filter(([anchor])=>text.toLowerCase().includes(anchor));
  const matches=cues.length?cues:seeds;
  assert.equal(matches.length,1,'pista no única '+text.slice(0,70));
  const [anchor,meaning]=matches[0];
  const target=anchor==='memoria oral'?'comparación documental':meaning;
  const values=[...new Set(rows.map(row=>row[i]))];
  assert.equal(values.length,2);
  const valid=values.filter(x=>x.toLowerCase().includes(target.toLowerCase()));
  assert.equal(valid.length,1,'contraste ambiguo '+anchor);
  return valid[0];
 });
 const solutions=options.filter((_,i)=>rows[i].every((v,j)=>v===targets[j]));
 assert.equal(solutions.length,1,'síntesis no única');
 return solutions[0];
}

export async function reconcileIdeaPreview({
 selection=read('selections/ESPANOL-01-Idea-principal-R243-quiz-candidate.json'),
 redesign=read('candidates/ESPANOL-01-Idea-principal-R243-19-contrast-redesign.json')
}={}){
 // Only the Node/Bun preview uses filesystem-based R243 instruments.
 // Vocabulario imports the pure order helpers in a jsdom environment.
 const {IDEA_CUES}=await import('./main-idea-r243-remaining.mjs');
 const {successorCandidates,simulateIdeaPool,verifySelectionCandidate}=await import('./main-idea-r243-impact.mjs');
 const current=read('selections/ESPANOL-01-Idea-principal-R243-quiz.json');
 const history=read('evidence/ESPANOL-01-Idea-principal-composiciones.json');
 const live=new Map(simulateIdeaPool().map(q=>[q.id,q]));
 const roots=new Map(successorCandidates().map(q=>[q.id,q]));
 const designs=new Map(history.designs.map(d=>[d.id,d]));
 const updates=new Map(redesign.designs.map(d=>[d.id,d]));
 assert.equal(updates.size,19);
 assert.equal(redesign.designs.length,19);
 verifySelectionCandidate(selection,{impact:read('evidence/ESPANOL-01-Idea-principal-R243-impact.json')});
 const contract=read('contracts/ESPANOL-01-Idea-principal-R2.json');
 assert.equal(current.rdg_contract.revision,contract.revision);
 assert.deepEqual(current.rdg_contract.dependency_hashes,contract.dependency_hashes);
 assert.deepEqual(selection.subtopic_scope,current.subtopic_scope);
 assert.equal(selection.items.length,36);
 assert.equal(new Set(selection.items.map(x=>x.id)).size,36);
 const selected=selection.items.map(({id,objective_ids,content_sha256},i)=>{
  const q=roots.get(id),before=hash(live.get(id));
  assert.equal(current.items[i].id,id);
  assert.deepEqual(objective_ids,current.items[i].objective_ids);
  assert.equal(current.items[i].content_sha256,before,id);
  assert.equal(designs.get(id).content_sha256,before,id);
  assert.equal(hash(q),content_sha256,id);
  assert.equal(updates.has(id),before!==content_sha256,id);
  if(updates.has(id))designs.set(id,updates.get(id));
  return {id,before,content_sha256};
 });
 // Only the private distractor changes for these already served sources.
 for(const d of redesign.composition_contrasts){
  assert.ok(!updates.has(d.id)&&designs.has(d.id),d.id);
  const prev=designs.get(d.id);
  assert.equal(prev.content_sha256,d.content_sha256,d.id);
  designs.set(d.id,{...prev,contrast:d.contrast});
 }
 const projected=simulateIdeaPool(roots);
 const manifest={...selection,rdg_contract:contract};
 selectFrozen(projected.map(item=>({item,row:{...current.subtopic_scope,subtopic:item.subtopic}})),manifest,hash);
 const base=projected.filter(q=>!q.sourceIds);
 const inputs=base.map(q=>{
  const d=designs.get(q.id);
  assert.equal(d.content_sha256,hash(q),q.id);
  assert.ok(!q.options.includes(d.contrast)&&d.reason.trim(),q.id);
  const synthesis=q.options[q.answer];
  assert.equal(d.contrast.length,synthesis.length,q.id);
  assert.equal(d.contrast.trim().split(/\s+/).length,synthesis.trim().split(/\s+/).length,q.id);
  // La semilla se comparte con otros subtemas. Acotar la revisión a IP-03.
  const passage=q.id==='reading-principiante-1-0--quiz'
   ?q.passage.replace('misma exposición a luz','misma exposición a la luz')
    .replace('esta actividad «sembraron curiosidad»','esta actividad «sembró curiosidad»')
   :q.passage;
  return {...q,passage,options:q.options.with((q.answer+1)%4,d.contrast),explanation:d.reason};
 });
 const composed=[];
 for(const level of ['principiante','intermedio','avanzado']){
  const sources=inputs.filter(q=>q.level===level);
  const pairs=m2ReadingPool(level,history.scope,'quiz',sources);
  const triples=m3ReadingPool(level,history.scope,'quiz',[...sources,...pairs]);
  for(const item of [...pairs,...triples]){
   const candidate=projectReadingOrder(item);
   const expected=resolveIdeaSources(candidate.passage,candidate.options,IDEA_CUES);
   assert.equal(expected,candidate.options[candidate.answer],item.id);
   assert.deepEqual(item.sourceIds,live.get(item.id).sourceIds,item.id);
   if(item.id.startsWith('m3-')){
    sourceQuestions(candidate.question,candidate.options);
    candidate.sourceContrast={options:candidate.options,explanation:candidate.explanation};
   }
   composed.push({id:item.id,content_sha256:hash(candidate),candidate,expected});
  }
 }
 assert.equal(new Set(composed.map(x=>x.id)).size,105);
 return {manifest,selected,composed,active:false,new_pass:0};
}

// M4 contiene también otros subtemas. Solo reading-successors es compartido.
// La identidad procede del modelo y la respuesta del oráculo del pasaje.
export async function verifyIdeaWitnesses(checkout,{successors,pairs,triples}){
 assert.match(checkout,/^[0-9a-f]{40}$/);
 const {independentMeaning}=await import('./main-idea-r243-remaining.mjs');
 const {successorCandidates}=await import('./main-idea-r243-impact.mjs');
 const {selected,composed}=await reconcileIdeaPreview();
 const roots=successorCandidates().map(candidate=>({
  candidate,expected:independentMeaning(candidate.passage,candidate.options)
 }));
 const verified=[];
 for(const [data,items] of [[successors,roots],[pairs,composed.filter(x=>x.id.startsWith('m2-'))],
  [triples,composed.filter(x=>x.id.startsWith('m3-'))]]){
  assert.equal(data.checkout,checkout,'checkout M4');
  assert.equal(data.new_pass,0);
  const records=data===successors?data.records.filter(r=>r.id.startsWith('reading-main-')):data.records;
  assert.equal(records.length,items.length*2,'cobertura M4');
  for(const {candidate:q,expected} of items){
   const key=q.options.indexOf(expected);
   assert.ok(key>=0&&key===q.answer,q.id);
   const rows=records.filter(r=>r.id===q.id);
   assert.deepEqual(rows.map(r=>r.profile).sort(),['desktop','mobile'],q.id);
   const paths=q.options.map((_,option)=>({option,...(data===triples?{incorrectSource:null}:{}),correct:option===key}));
   if(data===triples)for(const incorrectSource of 'ABC')paths.push({option:key,incorrectSource,correct:false});
   const content_sha256=hash(q);
   for(const r of rows){
    assert.equal(r.engine,'chromium',q.id);
    assert.equal(r.content_sha256,content_sha256,q.id);
    assert.deepEqual(r.paths,paths,q.id);
   }
   const pin=selected.find(s=>s.id===q.id);
   verified.push({id:q.id,content_sha256,paths:paths.length*2,
    action:pin?(pin.before===content_sha256?'PRESERVE':'REVIEW_SUCCESSOR'):'REVIEW_COMPOSITION'});
  }
 }
 assert.equal(new Set(verified.map(r=>r.id)).size,141);
 return {checkout,verified,active:false,new_pass:0};
}
