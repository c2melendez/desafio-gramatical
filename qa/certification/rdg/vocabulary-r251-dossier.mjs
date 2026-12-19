// Expediente A–H por ID de los cinco sucesores R251. Sin PASS ni activación.
import {projectR251} from './vocabulary-r251.mjs';
import {verifyR251M4} from './vocabulary-r251-m4.mjs';

const CRITERIA='ABCDEFGH';

export function verifyR251Dossier(dossier,{rows=projectR251(),frozen,m4}={}){
 const fail=message=>{throw Error(message);};
 if(!dossier||dossier.authority!=='INDIVIDUAL_ADJUDICATION_NO_NEW_PASS'||dossier.scope!=='ESPANOL-01'||dossier.repository!=='c2melendez/desafio-gramatical')fail('Autoridad del expediente inválida');
 const s=dossier.summary??{};
 if(s.new_pass!==0||s.pass!==0||s.fail!==0||s.active!==false)fail('PASS o activación no permitidos en expediente');
 const h=verifyR251M4(m4,{rows,frozen});
 if(!Array.isArray(dossier.records)||dossier.records.length!==h.successors||s.adjudicated!==h.successors||s.rubric_sufficient!==h.successors||s.review!==h.successors)fail('Inventario del expediente no coincide con H');
 const successors=rows.filter(r=>r.candidate_sha256!==r.r236_sha256);
 const expectedIds=successors.map(r=>r.id).sort();
 if(JSON.stringify(dossier.records.map(r=>r.id).sort())!==JSON.stringify(expectedIds))fail('IDs del expediente no coinciden');
 for(const r of dossier.records){
  const row=successors.find(x=>x.id===r.id);
  if(!row)fail('Sucesor desconocido '+r.id);
  if(r.content_sha256!==row.candidate_sha256||r.predecessor_r236_sha256!==row.r236_sha256)fail('Huella del expediente no coincide '+r.id);
  if(r.semantic_status!=='REVIEW'||r.decision!=='REVIEW_NO_PASS'||r.active===true)fail('Decisión no permitida '+r.id);
  if(r.PF!=='NO_APLICA_JUEGOS')fail('PF de Juegos inválido '+r.id);
  if(typeof r.PC!=='string'||r.PC.length<40)fail('PC ausente '+r.id);
  if(r.oracle_status!=='VERIFIED')fail('Oráculo no verificado '+r.id);
  if(r.teacher_status!=='PENDING'||r.empirical_status!=='NOT_RUN')fail('Estados separados alterados '+r.id);
  if(JSON.stringify(Object.keys(r.rubric??{}))!==JSON.stringify([...CRITERIA]))fail('Rúbrica incompleta '+r.id);
  for(const k of CRITERIA){
   const c=r.rubric[k];
   if(!Number.isInteger(c?.score)||c.score<3||typeof c.reason!=='string'||c.reason.length<30)fail('Criterio insuficiente '+r.id+' '+k);
  }
  if(r.criteria_scores!==[...CRITERIA].map(k=>r.rubric[k].score).join(''))fail('Puntaje resumido no coincide '+r.id);
  if(JSON.stringify(r.m4_profiles)!==JSON.stringify(['desktop','mobile']))fail('Perfiles H incompletos '+r.id);
  const recs=m4.witness.successors.records.filter(x=>x.id===r.id);
  if(JSON.stringify(r.m4_paths?.map(x=>x.profile))!==JSON.stringify(['desktop','mobile']))fail('Recorridos H incompletos '+r.id);
  for(const p of r.m4_paths){
   const rec=recs.find(x=>x.profile===p.profile);
   if(!rec||rec.content_sha256!==r.content_sha256||JSON.stringify(rec.paths)!==JSON.stringify(p.paths))fail('H del expediente no coincide '+r.id+' '+p.profile);
  }
 }
 return s;
}
