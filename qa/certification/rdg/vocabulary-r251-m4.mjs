// H visible recuperada del M4 aislado para R251. No activa ni concede PASS.
import {projectR251} from './vocabulary-r251.mjs';

export const PIN=Object.freeze({
 repository:'c2melendez/desafio-gramatical',
 workflow_run:50439644074,
 job:155632778494,
 artifact_id:17290645111,
 artifact_digest:'sha256:9ba36140dc9f86d0fb87a2cbc4e7568d4a22eb571a08d12abc55a795f49fb894',
 checkout:'8be58645449cff59d14327a950b6c0eca0250ea0',
 report_authority:'ISOLATED_SHARED_REVIEW_BROWSER_NO_RDG_READY',
 audit_script_sha256:'1a0e4b94eb0ba3e6c56248c01273d21fd3a88283b1c6e8a462b5b8400a45896e',
 files:{
  'm4-rdg-shared-candidate-evidence/report.json':'a62a61d4a686589bbab96bbf44d4be7a2e841bf4c7f6c8207491fb6c6eeedeb2',
  'm4-rdg-shared-candidate-evidence/vocabulary-r251.json':'a6988e45ac3d9022bac1ff4553ec11d424a06fec51f48486823dcf07ca63a483',
  'm4-rdg-shared-candidate-evidence/vocabulary-bases.json':'c6e0ec3d6db86a07b84de96553107280cf9dd465a06171f96a9e67ef7ccfb19f'
 },
 engine:'chromium',
 version:'141.0.7390.37',
 profiles:{desktop:{width:1365,height:768},mobile:{width:390,height:844}}
});

const summaryOf=(evidence,rows)=>{
 const successorIds=new Set(rows.filter(r=>r.candidate_sha256!==r.r236_sha256).map(r=>r.id));
 const coincidentIds=new Set(rows.filter(r=>r.candidate_sha256===r.r236_sha256).map(r=>r.id));
 const successorRecords=evidence.witness?.successors?.records??[];
 const baseRecords=evidence.witness?.base?.records??[];
 const withH=new Set([
  ...successorRecords.filter(r=>successorIds.has(r.id)).map(r=>r.id),
  ...baseRecords.filter(r=>coincidentIds.has(r.id)&&r.content_sha256===rows.find(x=>x.id===r.id)?.candidate_sha256).map(r=>r.id)
 ]);
 return {
  successors:successorIds.size,
  successor_rows:successorRecords.filter(r=>successorIds.has(r.id)).length,
  successor_choices:successorRecords.filter(r=>successorIds.has(r.id)).reduce((n,r)=>n+(Array.isArray(r.paths)?r.paths.length:0),0),
  base_rows:baseRecords.length,
  base_choices:baseRecords.reduce((n,r)=>n+(Array.isArray(r.paths)?r.paths.length:0),0),
  coincident_ids:coincidentIds.size,
  candidates_with_h:withH.size,
  counted_once:withH.size,
  new_pass:0,
  active:false
 };
};

// Devuelve el resumen solo si el testigo recuperado corresponde por ID y huella.
export function verifyR251M4(evidence,{rows=projectR251(),frozen}={}){
 const fail=message=>{throw Error(message);};
 if(!evidence||evidence.authority!=='RECOVERED_M4_VISIBLE_WITNESS_NO_PASS'||evidence.repository!==PIN.repository)fail('Autoridad o repositorio inválido');
 if(evidence.active!==false||evidence.new_pass!==0)fail('Activación no permitida en evidencia H');
 const p=evidence.provenance??{};
 for(const k of ['workflow_run','job','artifact_id','artifact_digest','checkout','report_authority','audit_script_sha256'])
  if(p[k]!==PIN[k])fail('Procedencia M4 no coincide: '+k);
 if(JSON.stringify(p.files)!==JSON.stringify(PIN.files))fail('Archivos M4 no coinciden');
 if(!frozen||frozen.authority!=='REVIEW_ONLY_NO_ADMISSION'||frozen.active!==false||frozen.new_pass!==0||!Array.isArray(frozen.records))fail('Evidencia R251 ausente o activa');
 if(!Array.isArray(rows)||rows.length!==frozen.records.length)fail('Inventario R251 incompleto');
 const candidates=new Map(rows.map(r=>[r.id,r]));
 for(const r of rows){
  const pin=frozen.records.find(x=>x.id===r.id);
  if(!pin||pin.r236_sha256!==r.r236_sha256||pin.candidate_sha256!==r.candidate_sha256||pin.active!==false||pin.semantic_status!=='REVIEW')fail('Deriva R251 '+r.id);
  if(r.active!==false||r.semantic_status!=='REVIEW')fail('Activación en candidato '+r.id);
 }
 const expectedCandidates={
  successors:rows.filter(r=>r.candidate_sha256!==r.r236_sha256).map(r=>({id:r.id,r236_sha256:r.r236_sha256,candidate_sha256:r.candidate_sha256,key_index:r.candidate.answer})),
  coincident:rows.filter(r=>r.candidate_sha256===r.r236_sha256).map(r=>({id:r.id,r236_sha256:r.r236_sha256,candidate_sha256:r.candidate_sha256,key_index:r.candidate.answer}))
 };
 if(JSON.stringify(evidence.candidates?.successors)!==JSON.stringify(expectedCandidates.successors))fail('Sucesores R251 no coinciden');
 if(JSON.stringify(evidence.candidates?.coincident)!==JSON.stringify(expectedCandidates.coincident))fail('Huellas coincidentes no coinciden');
 const validate=(label,expectedHashById)=>{
  const set=evidence.witness?.[label];
  if(!set||set.checkout!==PIN.checkout||set.new_pass!==0)fail('Checkout o activación en testigo '+label);
  if(set.sha256!==PIN.files[set.source])fail('Origen del testigo '+label+' no coincide');
  const records=set.records;
  if(!Array.isArray(records)||records.length!==expectedHashById.size*Object.keys(PIN.profiles).length)fail('Testigo incompleto '+label);
  const seen=new Set();
  for(const rec of records){
   const row=candidates.get(rec.id),expectedHash=expectedHashById.get(rec.id);
   if(!row||!expectedHash)fail('Registro de '+label+' con ID no esperado: '+rec.id);
   const key=rec.id+'|'+rec.profile;
   if(seen.has(key))fail('Registro duplicado '+label+' '+key);
   seen.add(key);
   const viewport=PIN.profiles[rec.profile];
   if(!viewport)fail('Perfil desconocido '+label+' '+key);
   if(rec.content_sha256!==expectedHash)fail('Huella no corresponde '+label+' '+key);
   if(rec.engine!==PIN.engine||rec.version!==PIN.version)fail('Navegador inesperado '+label+' '+key);
   if(JSON.stringify(rec.viewport)!==JSON.stringify(viewport))fail('Viewport inesperado '+label+' '+key);
   if(!Array.isArray(rec.paths)||rec.paths.length!==4)fail('Elecciones incompletas '+label+' '+key);
   if(rec.paths.some(x=>typeof x?.correct!=='boolean'))fail('Resultado no booleano '+label+' '+key);
   if(JSON.stringify(rec.paths.map(x=>x.option))!==JSON.stringify([0,1,2,3]))fail('Opciones no cubiertas '+label+' '+key);
   const correct=rec.paths.filter(x=>x.correct===true);
   if(correct.length!==1||correct[0].option!==row.candidate.answer)fail('Clave visible no única o incorrecta '+label+' '+key);
  }
  for(const id of expectedHashById.keys())for(const profile of Object.keys(PIN.profiles))
   if(!seen.has(id+'|'+profile))fail('Falta '+label+' '+id+' '+profile);
  return records;
 };
 validate('successors',new Map(expectedCandidates.successors.map(x=>[x.id,x.candidate_sha256])));
 validate('base',new Map(rows.map(r=>[r.id,r.r236_sha256])));
 const summary=summaryOf(evidence,rows);
 if(JSON.stringify(summary)!==JSON.stringify(evidence.summary))fail('Resumen H no coincide');
 return summary;
}
