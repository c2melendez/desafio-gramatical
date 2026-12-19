// Prepara la selección R3 como vista previa. No modifica selection_paths,
// no actualiza ledgers y no concede PASS ni activación.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {projectR251} from './vocabulary-r251.mjs';
import {PATHS as IMPACT_PATHS,verifyR251Impact} from './vocabulary-r251-impact.mjs';

const ROOT=fileURLToPath(new URL('../../..',import.meta.url));
const SEL='qa/certification/rdg/selections/';
export const PATHS=Object.freeze({
 base_previous:SEL+'ESPANOL-01-Vocabulario-en-contexto-R2-base-quiz.json',
 m2_previous:SEL+'ESPANOL-01-Vocabulario-R240.json',
 m3_previous:SEL+'ESPANOL-01-Vocabulario-R241.json',
 base_candidate:SEL+'ESPANOL-01-Vocabulario-en-contexto-R3-base-quiz-candidate.json',
 m2_candidate:SEL+'ESPANOL-01-Vocabulario-R3-M2-candidate.json',
 m3_candidate:SEL+'ESPANOL-01-Vocabulario-R3-M3-candidate.json',
 preview:'qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R3-preview.json',
 impact:'qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-impact.json'
});
export const AUTHORITY='PREVIEW_ONLY_NO_ACTIVATION_NO_PASS';
const sha=text=>createHash('sha256').update(text).digest('hex');
const readText=path=>readFileSync(join(ROOT,path),'utf8');
const readJson=path=>JSON.parse(readText(path));
export const stringifyJson=value=>JSON.stringify(value,null,2)+'\n';
const clone=value=>structuredClone(value);

function candidateManifest(previous,{batchId,previousPath,selectionBaseline,update}){
 const out=clone(previous);
 out.batch_id=batchId;
 out.selection_baseline=selectionBaseline;
 out.previous_selection=previousPath;
 out.items=out.items.map(item=>{
  const next=update(item);
  if(next.content_sha256!==item.content_sha256&&next.changed!==true)throw Error('Cambio de huella no marcado: '+item.id);
  const {changed,...clean}=next;
  return clean;
 });
 return out;
}

export function buildR3Preview({impact,selectionBaseline,rows=projectR251()}){
 const s=verifyR251Impact(impact,{rows});
 if(s.new_pass!==0||s.active!==false)fail('Impacto activo no permitido');
 const basePrev=readJson(PATHS.base_previous);
 const m2Prev=readJson(PATHS.m2_previous);
 const m3Prev=readJson(PATHS.m3_previous);
 const successors=new Map(impact.base_successors.map(r=>[r.id,r]));
 const records=new Map(impact.records.map(r=>[r.id,r]));

 const base=candidateManifest(basePrev,{batchId:'ESPANOL-01-Vocabulario-en-contexto-R3-base-quiz',
  previousPath:PATHS.base_previous,selectionBaseline,update:item=>{
   const succ=successors.get(item.id);
   if(!succ)return {id:item.id,content_sha256:item.content_sha256,objective_ids:item.objective_ids,changed:false};
   if(succ.before_live_hash!==item.content_sha256)fail('Base previa no coincide con línea base viva: '+item.id);
   return {id:item.id,content_sha256:succ.after_live_hash,objective_ids:item.objective_ids,
    changed:succ.after_live_hash!==item.content_sha256};
  }});
 const composeManifest=(prev,batchId,previousPath)=>candidateManifest(prev,{batchId,previousPath,selectionBaseline,update:item=>{
  const rec=records.get(item.id);
  if(!rec)fail('Composición fuera del inventario admitido: '+item.id);
  if(rec.before_live_hash!==item.content_sha256)fail('Composición previa no coincide con línea base viva: '+item.id);
  return {id:item.id,content_sha256:rec.after_live_hash,objective_ids:item.objective_ids,
   changed:rec.after_live_hash!==item.content_sha256};
 }});
 const m2=composeManifest(m2Prev,'ESPANOL-01-Vocabulario-R3-M2',PATHS.m2_previous);
 const m3=composeManifest(m3Prev,'ESPANOL-01-Vocabulario-R3-M3',PATHS.m3_previous);
 const manifests={base,m2,m3};
 const changedBase=base.items.filter(i=>basePrev.items.find(x=>x.id===i.id).content_sha256!==i.content_sha256).length;
 const changedM2=m2.items.filter(i=>m2Prev.items.find(x=>x.id===i.id).content_sha256!==i.content_sha256).length;
 const changedM3=m3.items.filter(i=>m3Prev.items.find(x=>x.id===i.id).content_sha256!==i.content_sha256).length;
 const preview={
  schema_version:'1.0',
  authority:AUTHORITY,
  repository:'c2melendez/desafio-gramatical',
  scope:impact.scope,
  block_id:'ESPANOL-01',
  selection_baseline:selectionBaseline,
  impact_path:PATHS.impact,
  impact_sha256:sha(stringifyJson(impact)),
  proposed_selection_paths:[PATHS.base_candidate,PATHS.m2_candidate,PATHS.m3_candidate],
  applied:false,
  manifests:[
   {path:PATHS.base_candidate,sha256:sha(stringifyJson(base)),previous_selection:PATHS.base_previous,items:base.items.length,changed_items:changedBase},
   {path:PATHS.m2_candidate,sha256:sha(stringifyJson(m2)),previous_selection:PATHS.m2_previous,items:m2.items.length,changed_items:changedM2},
   {path:PATHS.m3_candidate,sha256:sha(stringifyJson(m3)),previous_selection:PATHS.m3_previous,items:m3.items.length,changed_items:changedM3}
  ],
  summary:{
   selected:base.items.length+m2.items.length+m3.items.length,
   entries_live_changed:changedBase+changedM2+changedM3,
   entries_live_preserved:(base.items.length+m2.items.length+m3.items.length)-(changedBase+changedM2+changedM3),
   base_successors_updated:changedBase,
   base_coincident_preserved:base.items.length-changedBase,
   m2_updated:changedM2,
   m3_updated:changedM3,
   visible_hashes_changed:s.admitted_visible_changed,
   new_pass:0,
   active:false
  },
  affected:{
   ids_live_changed:impact.records.filter(r=>r.changed_live).map(r=>r.id).sort(),
   ids_live_unchanged:impact.records.filter(r=>!r.changed_live).map(r=>r.id).sort()
  },
  pending:[
   'H y rúbrica de los 5 sucesores base: expediente R251 REVIEW_NO_PASS; H visible solo en M4 aislado, falta ruta pública de Juegos y decisión nativa antes de PASS o activación.',
   'H y rúbrica de las 29 composiciones M2/M3 afectadas: la huella visible no cambia (36/36), pero cambia content_hash nativo por el nivel superior crudo options+explanation; decidir si la evidencia A–H/H se conserva por huella visible o exige revalidación; no transferir PASS.',
   'Las 7 composiciones M2/M3 no afectadas conservan su huella; los 2 bases coincidentes siguen sin activar y conservan la huella R2.',
   'No cablear estos candidatos en selection_paths ni actualizar ledger_paths o registered_pass hasta completar el gate; el validador nativo rechazaría sus huellas contra el pool vivo actual.'
  ],
  decisions:{pass:0,activation:false,ledger_updated:false,selection_paths_updated:false}
 };
 return {manifests,preview};
}

function fail(message){throw Error(message);}

export function verifyR3Preview(preview,{manifests,impact,rows=projectR251()}={}){
 if(!preview||preview.authority!==AUTHORITY)fail('Autoridad de vista previa inválida');
 if(preview.repository!=='c2melendez/desafio-gramatical')fail('Repositorio inválido');
 if(preview.applied!==false||preview.decisions?.pass!==0||preview.decisions?.activation!==false||preview.decisions?.ledger_updated!==false||preview.decisions?.selection_paths_updated!==false)fail('Vista previa no puede aplicar cambios ni PASS');
 const s=verifyR251Impact(impact,{rows});
 const expected=buildR3Preview({impact,selectionBaseline:preview.selection_baseline,rows});
 if(JSON.stringify(preview)!==JSON.stringify(expected.preview))fail('Vista previa no coincide con la construcción vigente');
 if(manifests){
  for(const key of ['base','m2','m3'])
   if(JSON.stringify(manifests[key])!==JSON.stringify(expected.manifests[key]))fail('Manifiesto R3 no coincide: '+key);
  for(const [key,file] of [['base','base_candidate'],['m2','m2_candidate'],['m3','m3_candidate']]){
   const entry=preview.manifests.find(m=>m.path===PATHS[file]);
   if(entry.sha256!==sha(stringifyJson(manifests[key])))fail('Huella de manifiesto no coincide: '+key);
  }
 }
 if(JSON.stringify(preview.proposed_selection_paths)!==JSON.stringify([PATHS.base_candidate,PATHS.m2_candidate,PATHS.m3_candidate]))fail('Rutas propuestas inválidas');
 if(preview.summary.selected!==43||preview.summary.entries_live_changed!==34||preview.summary.entries_live_preserved!==9)fail('Resumen R3 inválido');
 if(preview.summary.visible_hashes_changed!==0||preview.summary.new_pass!==0||preview.summary.active!==false)fail('PASS o cambio visible no permitido');
 if(s.admitted_live_changed!==29||s.admitted_visible_changed!==0)fail('Impacto base no coincide');
 if(!preview.pending.some(x=>x.includes('H y rúbrica'))||!preview.pending.some(x=>x.includes('revalidación')))fail('Pendientes H y rúbrica ausentes');
 return preview.summary;
}
