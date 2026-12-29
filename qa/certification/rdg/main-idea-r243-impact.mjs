// Impacto nativo de activar los 36 sucesores R243 de Idea principal sobre el
// pool Quiz servido. Solo observa y compara: no activa, no admite y no concede PASS.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
// El impacto histórico se reconstruye sobre la semilla de composición.
import {readingSeedPool as readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';
import {basicMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-basic-choice-repair.ts';
import {intermediateMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-intermediate-choice-repair.ts';
import {advancedMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-advanced-choice-repair.ts';
import {MAIN_IDEA_CHOICE_CASES} from '../../../src/lib/main-idea-choice-cases.ts';
import {selectFrozen} from '../select-frozen.mjs';

const ROOT=fileURLToPath(new URL('../../..',import.meta.url));
const EVIDENCE='qa/certification/rdg/evidence/';
const SELECTIONS='qa/certification/rdg/selections/';
export const PATHS=Object.freeze({
 m4:EVIDENCE+'ESPANOL-01-Idea-principal-M4-successors-3f1f8c8b.json',
 basicDossier:EVIDENCE+'ESPANOL-01-Idea-principal-R243-basic-successors-adjudication.json',
 remainingDossier:EVIDENCE+'ESPANOL-01-Idea-principal-R243-intermediate-advanced-adjudication.json',
 compositions:EVIDENCE+'ESPANOL-01-Idea-principal-composiciones.json',
 selection:SELECTIONS+'ESPANOL-01-Idea-principal-R205-quiz.json',
 selectionCandidate:SELECTIONS+'ESPANOL-01-Idea-principal-R243-quiz-candidate.json',
 impact:EVIDENCE+'ESPANOL-01-Idea-principal-R243-impact.json',
 designReview:EVIDENCE+'ESPANOL-01-Idea-principal-R243-design-review.json',
 contract:'qa/certification/rdg/contracts/ESPANOL-01-R205.json'
});
export const SCOPE='Idea principal';
export const LEVELS=Object.freeze(['principiante','intermedio','avanzado']);
export const AUTHORITY='IMPACT_OBSERVED_NO_PASS_NO_ACTIVATION';
const readJson=path=>JSON.parse(readFileSync(join(ROOT,path),'utf8'));
export const stringifyJson=value=>JSON.stringify(value,null,2)+'\n';
export const sha256Json=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

// Contenido visible para el alumno: pasaje y opciones. Explicación y metadatos
// internos se registran aparte por campo.
const visibleOf=item=>({passage:item.passage,options:item.options});

export function successorCandidates(){
 return [...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
}

// El testigo M4 es la evidencia de H vigente: dos perfiles por ID, misma huella
// en ambos y coincidente con el candidato real del proveedor.
export function verifyM4Inventory(evidence,{candidates=successorCandidates()}={}){
 const fail=message=>{throw Error(message);};
 if(!evidence||evidence.authority!=='RECOVERED_M4_VISIBLE_WITNESS_NO_PASS')fail('Autoridad M4 inválida');
 if(evidence.active!==false||evidence.new_pass!==0)fail('Activación no permitida');
 if(evidence.provenance?.checkout!=='3f1f8c8b4a592d7a81e90024058087f873c2af9e')fail('Checkout M4 no coincide');
 if(candidates.length!==36||new Set(candidates.map(q=>q.id)).size!==36)fail('Inventario de sucesores inválido');
 const records=evidence.witness?.records??[];
 const out=[];
 for(const q of candidates){
  const recs=records.filter(r=>r.id===q.id);
  if(recs.length!==2)fail('Testigo M4 incompleto para '+q.id);
  const hash=sha256Json(q);
  if(recs.some(r=>r.content_sha256!==hash))fail('Huella M4 no coincide '+q.id);
  if(recs.map(r=>r.profile).sort().join(',')!=='desktop,mobile')fail('Perfiles M4 inválidos '+q.id);
  out.push({id:q.id,level:q.level,content_sha256:hash});
 }
 return out.sort((a,b)=>a.id.localeCompare(b.id));
}

// Pool completo servido: bases + M2 + M3 recompuestos con las bases indicadas.
export function simulateIdeaPool(baseOverrides=new Map()){
 const out=[];
 for(const level of LEVELS){
  const live=readingPool(level,SCOPE,'quiz');
  const bases=live.filter(x=>!/^m[23]-/.test(x.id)).map(x=>baseOverrides.get(x.id)??x);
  const m2=m2ReadingPool(level,SCOPE,'quiz',bases);
  const m3=m3ReadingPool(level,SCOPE,'quiz',[...bases,...m2]);
  for(const item of [...bases,...m2,...m3])out.push(item);
 }
 return out;
}

function changedFields(before,after){
 const fields=[];
 for(const k of new Set([...Object.keys(before),...Object.keys(after)]))
  if(JSON.stringify(before[k])!==JSON.stringify(after[k]))fields.push(k);
 return fields.sort();
}

export function observeIdeaImpact({m4=readJson(PATHS.m4),selection=readJson(PATHS.selection),compositions=readJson(PATHS.compositions)}={}){
 const candidates=successorCandidates();
 const inventory=verifyM4Inventory(m4,{candidates});
 const baseline=simulateIdeaPool(new Map());
 const actual=new Map();
 for(const level of LEVELS)for(const item of readingPool(level,SCOPE,'quiz'))actual.set(item.id,item);
 if(baseline.length!==actual.size)throw Error('Inventario vivo no reproducido');
 for(const item of baseline){
  const real=actual.get(item.id);
  if(!real||sha256Json(real)!==sha256Json(item))throw Error('Línea base viva no reproducida: '+item.id);
 }
 const overrides=new Map(candidates.map(q=>[q.id,q]));
 const after=simulateIdeaPool(overrides);
 const beforeMap=new Map(baseline.map(q=>[q.id,q]));
 const afterMap=new Map(after.map(q=>[q.id,q]));
 const receiptIds=new Set(compositions.records.map(r=>r.id));
 const composedIds=[...beforeMap.keys()].filter(id=>/^m[23]-/.test(id));
 if(composedIds.length!==receiptIds.size||composedIds.some(id=>!receiptIds.has(id)))throw Error('Cobertura de composiciones distinta del recibo');
 const designs=new Map(compositions.designs.map(d=>[d.id,d]));
 const successorIds=new Set(candidates.map(q=>q.id));
 const successors=inventory.map(({id,level,content_sha256})=>{
  const b=beforeMap.get(id),a=afterMap.get(id);
  if(!b||!a)throw Error('Sucesor ausente en simulación: '+id);
  const d=designs.get(id);
  if(!d)throw Error('Diseño ausente: '+id);
  if(sha256Json(b)!==d.content_sha256)throw Error('Diseño no coincide con la base viva: '+id);
  return {
   id,level,
   predecessor_sha256:sha256Json(b),
   successor_sha256:content_sha256,
   design_sha256:d.content_sha256,
   key_changed:b.options[b.answer]!==a.options[a.answer],
   passage_changed:b.passage!==a.passage,
   before_live_hash:sha256Json(b),
   after_live_hash:sha256Json(a),
   changed_fields:changedFields(b,a)
  };
 });
 const records=[];
 for(const id of [...beforeMap.keys()].sort()){
  const b=beforeMap.get(id),a=afterMap.get(id);
  if(!a)throw Error('Ítem ausente tras simulación: '+id);
  const beforeLive=sha256Json(b),afterLive=sha256Json(a);
  const beforeVisible=sha256Json(visibleOf(b)),afterVisible=sha256Json(visibleOf(a));
  records.push({
   id,
   mode:id.startsWith('m2-')?'M2':id.startsWith('m3-')?'M3':'BASE',
   level:b.level,
   sources:b.sourceIds??[],
   touched_roots:(b.sourceIds??[]).filter(s=>successorIds.has(s)).sort(),
   before_live_hash:beforeLive,
   after_live_hash:afterLive,
   changed_live:beforeLive!==afterLive,
   before_visible_sha256:beforeVisible,
   after_visible_sha256:afterVisible,
   changed_visible:beforeVisible!==afterVisible,
   changed_fields:changedFields(b,a)
  });
 }
 const summary={
  quiz_items:baseline.length,
  base_items:records.filter(r=>r.mode==='BASE').length,
  m2_items:records.filter(r=>r.mode==='M2').length,
  m3_items:records.filter(r=>r.mode==='M3').length,
  baseline_reproduced:baseline.length,
  successors:successors.length,
  successor_key_changed:successors.filter(r=>r.key_changed).length,
  successor_key_preserved:successors.filter(r=>!r.key_changed).length,
  successor_passage_changed:successors.filter(r=>r.passage_changed).length,
  base_live_changed:records.filter(r=>r.mode==='BASE'&&r.changed_live).length,
  base_live_unchanged:records.filter(r=>r.mode==='BASE'&&!r.changed_live).length,
  m2_live_changed:records.filter(r=>r.mode==='M2'&&r.changed_live).length,
  m2_live_unchanged:records.filter(r=>r.mode==='M2'&&!r.changed_live).length,
  m3_live_changed:records.filter(r=>r.mode==='M3'&&r.changed_live).length,
  m3_live_unchanged:records.filter(r=>r.mode==='M3'&&!r.changed_live).length,
  visible_changed:records.filter(r=>r.changed_visible).length,
  visible_unchanged:records.filter(r=>!r.changed_visible).length,
  designs_total:compositions.designs.length,
  designs_review_required:successors.filter(r=>r.key_changed).length,
  designs_reusable:successors.filter(r=>!r.key_changed).length,
  new_pass:0,
  active:false
 };
 return {
  schema_version:'1.0',
  authority:AUTHORITY,
  repository:'c2melendez/desafio-gramatical',
  scope:{area:'espanol',topic:'Comprensión lectora',subtopic:SCOPE},
  method:'simulated_live_seed_recomposition_with_verified_m4_successors',
  source_hashes:{m4:sha256Json(m4),selection:sha256Json(selection),compositions:sha256Json(compositions)},
  summary,
  successors,
  records
 };
}

export function verifyIdeaImpact(impact,{m4=readJson(PATHS.m4),selection=readJson(PATHS.selection),compositions=readJson(PATHS.compositions)}={}){
 const fail=message=>{throw Error(message);};
 if(!impact||impact.authority!==AUTHORITY)fail('Autoridad de impacto inválida');
 if(impact.repository!=='c2melendez/desafio-gramatical')fail('Repositorio inválido');
 const fresh=observeIdeaImpact({m4,selection,compositions});
 for(const key of ['scope','method','source_hashes','summary','successors','records'])
  if(JSON.stringify(impact[key])!==JSON.stringify(fresh[key]))fail('Impacto no coincide con la observación vigente: '+key);
 return verifyIdeaImpactArtifact(impact);
}

// Verificación del artefacto histórico sin re-observar el pool vivo: tras la
// activación el pool "antes" ya no existe, pero el registro conserva su
// coherencia interna y puede auditarse.
export function verifyIdeaImpactArtifact(impact){
 const fail=message=>{throw Error(message);};
 if(!impact||impact.authority!==AUTHORITY)fail('Autoridad de impacto inválida');
 if(impact.repository!=='c2melendez/desafio-gramatical')fail('Repositorio inválido');
 const s=impact.summary;
 if(!Array.isArray(impact.records)||impact.records.length!==s.quiz_items||new Set(impact.records.map(r=>r.id)).size!==s.quiz_items)fail('Registros de impacto incompletos');
 if(!Array.isArray(impact.successors)||impact.successors.length!==36||new Set(impact.successors.map(r=>r.id)).size!==36)fail('Sucesores de impacto incompletos');
 if(s.new_pass!==0||s.active!==false)fail('PASS o activación no permitidos en impacto');
 if(s.successors!==36||s.successor_key_changed+s.successor_key_preserved!==36)fail('Universo de sucesores inválido');
 if(s.successor_passage_changed!==0)fail('El pasaje no debe cambiar');
 if(s.baseline_reproduced!==s.quiz_items)fail('Línea base incompleta');
 if(s.base_live_changed+s.base_live_unchanged!==s.base_items)fail('Conteo base inválido');
 if(s.m2_live_changed+s.m2_live_unchanged!==s.m2_items)fail('Conteo M2 inválido');
 if(s.m3_live_changed+s.m3_live_unchanged!==s.m3_items)fail('Conteo M3 inválido');
 if(s.visible_changed+s.visible_unchanged!==s.quiz_items)fail('Conteo visible inválido');
 if(s.designs_review_required+s.designs_reusable!==36)fail('Conteo de diseños inválido');
 if(s.successor_key_changed!==impact.successors.filter(r=>r.key_changed).length||s.successor_key_preserved!==impact.successors.filter(r=>!r.key_changed).length)fail('Conteo de claves inválido');
 if(s.successor_passage_changed!==impact.successors.filter(r=>r.passage_changed).length)fail('Conteo de pasajes inválido');
 for(const r of impact.records){
  if(r.changed_live!==(r.before_live_hash!==r.after_live_hash))fail('Huella viva inconsistente '+r.id);
  if(r.changed_visible!==(r.before_visible_sha256!==r.after_visible_sha256))fail('Huella visible inconsistente '+r.id);
  if(r.mode!=='BASE'){if(r.changed_live!==(r.touched_roots.length>0))fail('Cambio sin causa en raíces '+r.id);}
 }
 for(const r of impact.successors){
  if(r.changed_fields.length===0)fail('Sucesor sin cambio material '+r.id);
  if(r.predecessor_sha256===r.successor_sha256)fail('Sucesor idéntico al predecesor '+r.id);
 }
 return s;
}

// Manifiesto candidato: mismas entradas y objetivos; solo la huella de los 36
// sucesores. No sustituye la selección activa.
export function buildSelectionCandidate({impact,selection=readJson(PATHS.selection)}){
 if(!impact||impact.authority!==AUTHORITY)throw Error('Autoridad de impacto inválida');
 const successors=new Map(impact.successors.map(r=>[r.id,r]));
 if(successors.size!==36)throw Error('Inventario de impacto inválido');
 const items=selection.items.map(item=>{
  const row=successors.get(item.id);
  if(!row)throw Error('ID de selección sin sucesor: '+item.id);
  return {...item,content_sha256:row.successor_sha256};
 });
 if(new Set(items.map(i=>i.content_sha256)).size!==36)throw Error('Huellas duplicadas en selección');
 return {
  ...selection,
  batch_id:(selection.batch_id??'ESPANOL-01-Idea-principal-R205-quiz')+'-R243-preview',
  selection_baseline:impact.source_hashes.selection,
  previous_selection:PATHS.selection,
  impact_sha256:sha256Json(impact),
  items
 };
}

export function verifySelectionCandidate(candidate,{impact,selection=readJson(PATHS.selection)}={}){
 const fail=message=>{throw Error(message);};
 if(!candidate||candidate.block_id!=='ESPANOL-01')fail('Manifiesto R243 inválido');
 if(candidate.applied!==undefined||candidate.active!==undefined)fail('La vista previa no puede aplicar');
 const fresh=buildSelectionCandidate({impact,selection});
 if(stringifyJson(candidate)!==stringifyJson(fresh))fail('Manifiesto R243 no coincide con la construcción vigente');
 if(JSON.stringify(candidate.rdg_contract)!==JSON.stringify(selection.rdg_contract))fail('Contrato nativo alterado');
 if(JSON.stringify(candidate.subtopic_scope)!==JSON.stringify(selection.subtopic_scope))fail('Alcance alterado');
 if(JSON.stringify(candidate.items.map(i=>i.id))!==JSON.stringify(selection.items.map(i=>i.id)))fail('IDs alterados');
 if(JSON.stringify(candidate.items.map(i=>i.objective_ids))!==JSON.stringify(selection.items.map(i=>i.objective_ids)))fail('Objetivos alterados');
 const successors=new Map(impact.successors.map(r=>[r.id,r]));
 for(const item of candidate.items){
  const row=successors.get(item.id);
  if(!row||item.content_sha256!==row.successor_sha256)fail('Huella de sucesor no coincide: '+item.id);
  if(item.content_sha256===row.predecessor_sha256)fail('Huella de predecesor en candidato: '+item.id);
 }
 const live=[];
 const pool=new Map(successorCandidates().map(q=>[q.id,q]));
 for(const level of LEVELS)for(const item of readingPool(level,SCOPE,'quiz')){
  if(/^m[23]-/.test(item.id))continue;
  const successor=pool.get(item.id);
  if(successor){
   const row=successors.get(item.id);
   if(!row||sha256Json(successor)!==row.successor_sha256)fail('Sucesor no coincide con el testigo: '+item.id);
  }
  live.push({item:successor??item,row:{...selection.subtopic_scope,level:item.level,mode:'quiz'}});
 }
 const resolved=selectFrozen(live,candidate,sha256Json);
 if(JSON.stringify(resolved.map(x=>x.item.id))!==JSON.stringify(candidate.items.map(i=>i.id)))fail('Selección congelada no resuelve los IDs');
 return {items:resolved.length,changed:resolved.filter((x,i)=>x.item.content_sha256!==selection.items[i].content_sha256).length,active_selection_untouched:JSON.stringify(selection.items.map(i=>i.content_sha256))===JSON.stringify(readJson(PATHS.selection).items.map(i=>i.content_sha256))};
}

// Revisión de reutilización de los 36 diseños de composición. Un diseño conserva
// razón y contraste solo si ambos siguen siendo válidos para el sucesor; si la
// opción clave cambió, la razón exige justificación explícita o reescritura.
export const DESIGN_VERDICTS=Object.freeze(['REUSE_VALID','REWRITE_REQUIRED']);
const centralOf=q=>(q.explanation.match(/Idea central: ([^.]+\.)/)??[])[1]??null;
// Las bases predecesoras siguen en la fuente aunque el pool servido ya sirva la
// cohorte R243: la revisión histórica se verifica contra ellas, no contra HEAD.
const PREDECESSOR_BY_ID=new Map(MAIN_IDEA_CHOICE_CASES.map(q=>[q.id,q]));

export function buildDesignReview(verdicts,{impact=readJson(PATHS.impact),compositions=readJson(PATHS.compositions),sourceHashes}={}){
 const fail=message=>{throw Error(message);};
 if(!impact||impact.authority!==AUTHORITY)fail('Impacto inválido');
 verifyIdeaImpactArtifact(impact);
 const successors=new Map(impact.successors.map(r=>[r.id,r]));
 const pool=new Map(successorCandidates().map(q=>[q.id,q]));
 const designs=new Map(compositions.designs.map(d=>[d.id,d]));
 if(successors.size!==36||Object.keys(verdicts).length!==36)fail('Revisión de diseños incompleta');
 const records=impact.successors.map(row=>{
  const q=pool.get(row.id),d=designs.get(row.id);
  if(!q||!d)fail('Sucesor o diseño ausente: '+row.id);
  if(sha256Json(q)!==row.successor_sha256)fail('Sucesor no coincide con el impacto: '+row.id);
  const given=verdicts[row.id];
  if(!given||!DESIGN_VERDICTS.includes(given.verdict))fail('Veredicto ausente o inválido: '+row.id);
  const contrast_in_options=q.options.includes(d.contrast);
  if(contrast_in_options)fail('El contraste colisiona con las opciones: '+row.id);
  const reason_after=given.reason_after??d.reason;
  if(!row.key_changed&&given.verdict!=='REUSE_VALID')fail('Clave preservada no admite reescritura: '+row.id);
  if(given.verdict==='REUSE_VALID'){
   if(reason_after!==d.reason)fail('REUSE_VALID no puede cambiar la razón: '+row.id);
   if(row.key_changed&&String(given.justification??'').trim().length<30)fail('REUSE_VALID con clave cambiada exige justificación: '+row.id);
  }else{
   if(!row.key_changed)fail('REWRITE sin cambio de clave: '+row.id);
   if(typeof reason_after!=='string'||!reason_after.trim()||reason_after===d.reason)fail('REWRITE exige razón nueva: '+row.id);
   if(String(given.justification??'').trim().length<30)fail('REWRITE exige justificación: '+row.id);
  }
  return {
   id:row.id,level:row.level,
   predecessor_sha256:row.predecessor_sha256,
   successor_sha256:row.successor_sha256,
   key_changed:row.key_changed,
   key_before:(()=>{const old=PREDECESSOR_BY_ID.get(row.id);return old.options[old.answer];})(),
   key_after:q.options[q.answer],
   central_after:centralOf(q),
   contrast:d.contrast,
   contrast_in_options,
   reason_before:d.reason,
   reason_after,
   verdict:given.verdict,
   justification:String(given.justification??'').trim()
  };
 }).sort((a,b)=>a.id.localeCompare(b.id));
 const summary={
  designs_total:compositions.designs.length,
  successors:records.length,
  key_changed:records.filter(r=>r.key_changed).length,
  key_preserved:records.filter(r=>!r.key_changed).length,
  reuse_valid:records.filter(r=>r.verdict==='REUSE_VALID').length,
  rewrite_required:records.filter(r=>r.verdict==='REWRITE_REQUIRED').length,
  contrast_collisions:records.filter(r=>r.contrast_in_options).length,
  new_pass:0,
  active:false
 };
 return {
  schema_version:'1.0',
  authority:'DESIGN_REUSE_REVIEW_NO_PASS',
  repository:'c2melendez/desafio-gramatical',
  scope:{area:'espanol',topic:'Comprensión lectora',subtopic:SCOPE},
  source_hashes:sourceHashes??{impact:sha256Json(impact),compositions:sha256Json(compositions)},
  summary,records
 };
}

export function verifyDesignReview(review,{impact=readJson(PATHS.impact),compositions=readJson(PATHS.compositions)}={}){
 const fail=message=>{throw Error(message);};
 if(!review||review.authority!=='DESIGN_REUSE_REVIEW_NO_PASS')fail('Autoridad de revisión inválida');
 if(review.repository!=='c2melendez/desafio-gramatical')fail('Repositorio inválido');
 if(review.source_hashes.impact!==sha256Json(impact))fail('Fuente de revisión desfasada');
 // El pin de composiciones es histórico: el recibo se regenera por impacto. La
 // sustancia se comprueba fila a fila contra las fuentes vivas.
 if(!/^[a-f0-9]{64}$/.test(review.source_hashes.compositions??''))fail('Fuente de composiciones inválida');
 verifyIdeaImpactArtifact(impact);
 const successors=new Map(impact.successors.map(r=>[r.id,r]));
 const pool=new Map(successorCandidates().map(q=>[q.id,q]));
 const designs=new Map(compositions.designs.map(d=>[d.id,d]));
 if(!Array.isArray(review.records)||review.records.length!==36)fail('Filas de revisión incompletas');
 if(new Set(review.records.map(r=>r.id)).size!==36||review.records.some(r=>!successors.has(r.id)))fail('IDs de revisión inválidos');
 for(const r of review.records){
  const s=successors.get(r.id),q=pool.get(r.id),d=designs.get(r.id);
  if(r.predecessor_sha256!==s.predecessor_sha256||r.successor_sha256!==s.successor_sha256)fail('Huella de revisión no coincide: '+r.id);
  if(r.key_changed!==s.key_changed)fail('Cambio de clave no coincide: '+r.id);
  if(r.key_after!==q.options[q.answer])fail('Clave sucesora no coincide: '+r.id);
  if(r.central_after!==centralOf(q))fail('Idea central no coincide: '+r.id);
  if(r.contrast!==d.contrast||r.contrast_in_options!==q.options.includes(d.contrast))fail('Contraste no coincide: '+r.id);
  if(r.contrast_in_options)fail('Contraste en opciones: '+r.id);
  if(r.reason_before!==d.reason)fail('Razón previa no coincide: '+r.id);
  if(!DESIGN_VERDICTS.includes(r.verdict))fail('Veredicto inválido: '+r.id);
  if(!r.key_changed&&r.verdict!=='REUSE_VALID')fail('Reescritura sin cambio de clave: '+r.id);
  if(r.verdict==='REUSE_VALID'){
   if(r.reason_after!==d.reason)fail('Reutilización con razón alterada: '+r.id);
   if(r.key_changed&&r.justification.length<30)fail('Reutilización sin justificación: '+r.id);
  }else{
   if(!r.key_changed||!r.reason_after.trim()||r.reason_after===d.reason||r.justification.length<30)fail('Reescritura incompleta: '+r.id);
  }
 }
 const counts={
  key_changed:review.records.filter(r=>r.key_changed).length,
  key_preserved:review.records.filter(r=>!r.key_changed).length,
  reuse_valid:review.records.filter(r=>r.verdict==='REUSE_VALID').length,
  rewrite_required:review.records.filter(r=>r.verdict==='REWRITE_REQUIRED').length,
  contrast_collisions:review.records.filter(r=>r.contrast_in_options).length
 };
 for(const [k,v] of Object.entries(counts))if(review.summary[k]!==v)fail('Resumen de revisión no coincide: '+k);
 if(review.summary.designs_total!==compositions.designs.length||review.summary.successors!==36)fail('Universo de revisión inválido');
 if(review.summary.new_pass!==0||review.summary.active!==false)fail('PASS o activación no permitidos');
 return review.summary;
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const impact=observeIdeaImpact();
 const summary=verifyIdeaImpact(impact);
 const candidate=buildSelectionCandidate({impact});
 const preview=verifySelectionCandidate(candidate,{impact});
 writeFileSync(join(ROOT,PATHS.impact),stringifyJson(impact));
 writeFileSync(join(ROOT,PATHS.selectionCandidate),stringifyJson(candidate));
 console.log('ADM_IP03_R243_IMPACT '+JSON.stringify({summary,preview}));
}
