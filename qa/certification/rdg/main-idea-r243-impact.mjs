// Impacto nativo de activar los 36 sucesores R243 de Idea principal sobre el
// pool Quiz servido. Solo observa y compara: no activa, no admite y no concede PASS.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';
import {basicMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-basic-choice-repair.ts';
import {intermediateMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-intermediate-choice-repair.ts';
import {advancedMainIdeaChoiceCandidates} from '../../../src/lib/main-idea-advanced-choice-repair.ts';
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
 const s=impact.summary;
 if(s.new_pass!==0||s.active!==false)fail('PASS o activación no permitidos en impacto');
 if(s.successors!==36||s.successor_key_changed+s.successor_key_preserved!==36)fail('Universo de sucesores inválido');
 if(s.successor_passage_changed!==0)fail('El pasaje no debe cambiar');
 if(s.baseline_reproduced!==s.quiz_items)fail('Línea base incompleta');
 if(s.base_live_changed+s.base_live_unchanged!==s.base_items)fail('Conteo base inválido');
 if(s.m2_live_changed+s.m2_live_unchanged!==s.m2_items)fail('Conteo M2 inválido');
 if(s.m3_live_changed+s.m3_live_unchanged!==s.m3_items)fail('Conteo M3 inválido');
 if(s.visible_changed+s.visible_unchanged!==s.quiz_items)fail('Conteo visible inválido');
 if(s.designs_review_required+s.designs_reusable!==36)fail('Conteo de diseños inválido');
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

if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const impact=observeIdeaImpact();
 const summary=verifyIdeaImpact(impact);
 const candidate=buildSelectionCandidate({impact});
 const preview=verifySelectionCandidate(candidate,{impact});
 writeFileSync(join(ROOT,PATHS.impact),stringifyJson(impact));
 writeFileSync(join(ROOT,PATHS.selectionCandidate),stringifyJson(candidate));
 console.log('ADM_IP03_R243_IMPACT '+JSON.stringify({summary,preview}));
}
