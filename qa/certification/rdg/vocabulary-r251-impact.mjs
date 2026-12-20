// Impacto nativo de activar los cinco sucesores R251 sobre las composiciones
// Quiz de Vocabulario en contexto. Solo observa y compara: no activa ni concede PASS.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {projectR251} from './vocabulary-r251.mjs';
// Tras la activación R251 la línea base es el pool servido antes de activar.
import {historicalReadingPool as readingPool} from './vocabulary-r251-activation.mjs';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';
import {vocabularyM2} from '../../../src/lib/vocabulary-quiz-m2.ts';
import {vocabularyM3} from '../../../src/lib/vocabulary-quiz-m3.ts';

const ROOT=fileURLToPath(new URL('../../..',import.meta.url));
const EVIDENCE='qa/certification/rdg/evidence/';
export const PATHS=Object.freeze({
 r236:EVIDENCE+'ESPANOL-01-Vocabulario-R236.json',
 r240:EVIDENCE+'ESPANOL-01-Vocabulario-R240.json',
 r241:EVIDENCE+'ESPANOL-01-Vocabulario-R241.json',
 r242_m2:EVIDENCE+'ESPANOL-01-Vocabulario-R242-m2-pass.json',
 r242_m3:EVIDENCE+'ESPANOL-01-Vocabulario-R242-m3-pass.json'
});
export const SCOPE='Vocabulario en contexto';
export const LEVELS=['principiante','intermedio','avanzado'];
export const AUTHORITY='IMPACT_OBSERVED_NO_PASS_NO_ACTIVATION';
const readJson=path=>JSON.parse(readFileSync(join(ROOT,path),'utf8'));
export const sha256Json=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

const visibleOf=live=>{const {sourceContrast,...rest}=live;return {...rest,...sourceContrast};};

// Recompone el pool vivo completo (bases + M2 + M3 + parches R240/R241) usando
// las bases indicadas en `baseOverrides` (id -> ítem base sustituto).
export function simulateLivePool(baseOverrides=new Map()){
 const out=[];
 for(const level of LEVELS){
  const live=readingPool(level,SCOPE,'quiz');
  const baseItems=live.filter(x=>!/^m[23]-/.test(x.id)).map(x=>baseOverrides.get(x.id)??x);
  const m2=m2ReadingPool(level,SCOPE,'quiz',baseItems);
  const m3=m3ReadingPool(level,SCOPE,'quiz',[...baseItems,...m2]);
  for(const item of [...baseItems,...m2,...m3]){
   const patch=vocabularyM2[item.id]??vocabularyM3[item.id];
   out.push({raw:item,live:patch?{...item,...patch}:item});
  }
 }
 return out;
}

function changedFields(before,after){
 const fields=[];
 for(const k of new Set([...Object.keys(before),...Object.keys(after)]))
  if(JSON.stringify(before[k])!==JSON.stringify(after[k])) fields.push(k);
 return fields.sort();
}

export function observeR251Impact({rows=projectR251(),r236=readJson(PATHS.r236)}={}){
 if(!rows||rows.length!==7)throw Error('Inventario R251 incompleto');
 const editedIds=rows.filter(r=>r.candidate_sha256!==r.r236_sha256).map(r=>r.id).sort();
 if(editedIds.length!==5)throw Error('Se esperaban cinco sucesores R251 editados');
 const overrides=new Map(rows.filter(r=>editedIds.includes(r.id)).map(r=>[r.id,r.candidate]));
 const baseline=simulateLivePool(new Map());
 const actual=new Map();
 for(const level of LEVELS)for(const it of readingPool(level,SCOPE,'quiz'))actual.set(it.id,it);
 let reproduced=0;
 for(const {live} of baseline){
  const real=actual.get(live.id);
  if(!real||sha256Json(real)!==sha256Json(live))throw Error('Línea base viva no reproducida: '+live.id);
  reproduced++;
 }
 const after=simulateLivePool(overrides);
 const beforeMap=new Map(baseline.map(x=>[x.live.id,x]));
 const afterMap=new Map(after.map(x=>[x.live.id,x]));

 // Comprueba la cadena R242: content_hash del ledger = hash del ítem vivo;
 // y R240/R241 coinciden por ID y huella con la línea base reproducida.
 const r240=readJson(PATHS.r240),r241=readJson(PATHS.r241);
 const r242m2=readJson(PATHS.r242_m2),r242m3=readJson(PATHS.r242_m3);
 const admitted=[...r240.records,...r241.records].map(r=>r.id).sort();
 if(admitted.length!==36||new Set(admitted).size!==36)throw Error('Inventario admitido R240/R241 inválido');
 const ledger=new Map([...r242m2.records,...r242m3.records].map(r=>[r.id,r]));
 for(const rec of [...r240.records,...r241.records]){
  const live=beforeMap.get(rec.id)?.live;
  if(!live)throw Error('Admitido ausente de la línea base: '+rec.id);
  const h=sha256Json(live);
  if(h!==rec.content_hash)throw Error('content_hash de evidencia no coincide: '+rec.id);
  if(ledger.get(rec.id)?.content_hash!==h)throw Error('content_hash del ledger R242 no coincide: '+rec.id);
  if(rec.visible_sha256&&sha256Json(visibleOf(live))!==rec.visible_sha256)throw Error('visible_sha256 no coincide: '+rec.id);
 }
 if(ledger.size!==36)throw Error('Ledger R242 incompleto');

 const records=[];
 for(const id of admitted){
  const b=beforeMap.get(id),a=afterMap.get(id);
  if(!b||!a)throw Error('Composición ausente en la simulación: '+id);
  const beforeLive=sha256Json(b.live),afterLive=sha256Json(a.live);
  const beforeVisible=sha256Json(visibleOf(b.live)),afterVisible=sha256Json(visibleOf(a.live));
  const fields=changedFields(b.live,a.live);
  records.push({
   id,
   mode:id.startsWith('m2-')?'M2':'M3',
   level:b.live.level,
   sources:b.live.sourceIds,
   touched_roots:b.live.sourceIds.filter(s=>editedIds.includes(s)).sort(),
   before_live_hash:beforeLive,
   after_live_hash:afterLive,
   changed_live:beforeLive!==afterLive,
   before_visible_sha256:beforeVisible,
   after_visible_sha256:afterVisible,
   changed_visible:beforeVisible!==afterVisible,
   changed_fields:fields
  });
 }

 const baseSuccessors=editedIds.map(id=>{
  const row=rows.find(r=>r.id===id);
  const b=beforeMap.get(id),a=afterMap.get(id);
  if(!b||!a)throw Error('Base ausente: '+id);
  return {
   id,
   r236_sha256:row.r236_sha256,
   r251_sha256:row.candidate_sha256,
   before_live_hash:sha256Json(b.live),
   after_live_hash:sha256Json(a.live),
   changed:sha256Json(b.live)!==sha256Json(a.live)
  };
 }).sort((x,y)=>x.id.localeCompare(y.id));
 const coincident=rows.filter(r=>!editedIds.includes(r.id)).map(row=>{
  const b=beforeMap.get(row.id);
  if(!b)throw Error('Base coincidente ausente: '+row.id);
  return {id:row.id,r236_sha256:row.r236_sha256,r251_sha256:row.candidate_sha256,
   before_live_hash:sha256Json(b.live),after_live_hash:sha256Json(b.live),changed:false};
 }).sort((x,y)=>x.id.localeCompare(y.id));

 let allLiveChanged=0;
 for(const b of baseline){
  const a=afterMap.get(b.live.id);
  if(!a)throw Error('Ítem ausente tras simulación: '+b.live.id);
  if(sha256Json(b.live)!==sha256Json(a.live))allLiveChanged++;
 }
 const liveChanged=records.filter(r=>r.changed_live).length;
 const visibleChanged=records.filter(r=>r.changed_visible).length;
 const summary={
  quiz_items:baseline.length,
  m2_items:baseline.filter(x=>x.live.id.startsWith('m2-')).length,
  m3_items:baseline.filter(x=>x.live.id.startsWith('m3-')).length,
  base_items:baseline.length-baseline.filter(x=>/^m[23]-/.test(x.live.id)).length,
  baseline_reproduced:reproduced,
  r242_ledger_matched:ledger.size,
  admitted:records.length,
  admitted_m2:records.filter(r=>r.mode==='M2').length,
  admitted_m3:records.filter(r=>r.mode==='M3').length,
  edited_roots:editedIds.length,
  coincident_roots:coincident.length,
  base_live_changed:baseSuccessors.filter(r=>r.changed).length,
  admitted_live_changed:liveChanged,
  admitted_live_unchanged:records.length-liveChanged,
  admitted_visible_changed:visibleChanged,
  admitted_visible_unchanged:records.length-visibleChanged,
  all_quiz_live_changed:allLiveChanged,
  new_pass:0,
  active:false
 };
 return {
  schema_version:'1.0',
  authority:AUTHORITY,
  repository:'c2melendez/desafio-gramatical',
  scope:{area:'espanol',topic:'Comprensión lectora',subtopic:SCOPE},
  method:'simulated_live_seed_recomposition_with_existing_R240_R241_patches',
  source_hashes:{
   r236:sha256Json(r236),
   r240:sha256Json(r240),
   r241:sha256Json(r241),
   r242_m2:sha256Json(r242m2),
   r242_m3:sha256Json(r242m3)
  },
  summary,
  base_successors:baseSuccessors,
  coincident_roots:coincident,
  records
 };
}

export function verifyR251Impact(impact,{rows=projectR251(),r236=readJson(PATHS.r236)}={}){
 const fail=message=>{throw Error(message);};
 if(!impact||impact.authority!==AUTHORITY)fail('Autoridad de impacto inválida');
 if(impact.repository!=='c2melendez/desafio-gramatical')fail('Repositorio inválido');
 const fresh=observeR251Impact({rows,r236});
 for(const key of ['scope','method','source_hashes','summary','base_successors','coincident_roots','records'])
  if(JSON.stringify(impact[key])!==JSON.stringify(fresh[key]))fail('Impacto no coincide con la observación vigente: '+key);
 const s=impact.summary;
 if(s.new_pass!==0||s.active!==false)fail('PASS o activación no permitidos en impacto');
 if(s.edited_roots!==5||s.coincident_roots!==2)fail('Raíces R251 inválidas');
 if(s.admitted!==36||s.admitted_m2!==15||s.admitted_m3!==21)fail('Universo admitido inválido');
 if(s.admitted_live_changed+s.admitted_live_unchanged!==36)fail('Conteo de cambios inválido');
 if(s.admitted_visible_changed!==0||s.admitted_visible_unchanged!==36)fail('La huella visible no debe cambiar');
 for(const r of impact.records){
  if(r.changed_live!==(r.before_live_hash!==r.after_live_hash))fail('Huella viva inconsistente '+r.id);
  if(r.changed_visible!==(r.before_visible_sha256!==r.after_visible_sha256))fail('Huella visible inconsistente '+r.id);
  if(r.changed_visible)throw Error('Cambio visible no permitido '+r.id);
 }
 for(const r of impact.base_successors){
  if(r.changed!==(r.before_live_hash!==r.after_live_hash))fail('Sucesor base inconsistente '+r.id);
  if(r.after_live_hash!==r.r251_sha256)fail('Sucesor base no coincide con R251 '+r.id);
 }
 return s;
}
