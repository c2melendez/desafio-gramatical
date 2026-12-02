// R170: native admission of the exact 20 complete classification dossiers.
// Same 450 model payloads and applicable UI/contract dependencies published in
// R157; R167 is the later successful individual semantic review. Do not copy
// PASS between banks or create a new authority.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {admitReviewedRecords} from './adjudication.mjs';
import {evaluateVisibleB} from './operations-b-executor.mjs';
import {R161_PUBLICATION,R161_SOURCE} from './operations-r161-admission.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m)};
export const R170_PUBLICATION={...R161_PUBLICATION,review_head:'eb9cc9de3703afc9a184778669085e7698e7f30d',pr_ci:46819321563,pr_ci_status:'SUCCESS',review_job:143248799184,review_browser_job:143248799615,review_merge:'562c1e796fff8361227aef436b801e651c2e8187'};
export function materializeR170Admission(index,dossiers,models,context,read=p=>readFileSync(p)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10'&&index.counts.registered_pass===417&&index.counts.reusable===417,'R170 native scope');
 const front=JSON.parse(read('qa/certification/rdg/continuity-v163.json')).fronts[0],selected=new Map(front.selection_paths.flatMap(p=>JSON.parse(read(p)).items).map(r=>[r.id,r]));
 const prior=JSON.parse(read(R161_SOURCE));
 need(prior.source.play_checkout===R170_PUBLICATION.published_sha&&prior.records.length===146,'R170 published identity source');
 const published=new Map(prior.records.map(r=>[r.id,r.hash]));
 const rows=dossiers.records.filter(r=>r.decision==='SUBMIT_NATIVE_ADJUDICATION'&&r.criteria.C.evidence.some(e=>e.receipt_id===r.id+':r167:C')&&r.criteria.E.evidence.some(e=>e.receipt_id===r.id+':r167:E'));
 need(rows.length===20&&dossiers.counts.SUBMIT_NATIVE_ADJUDICATION===20,'R170 exact reviewed cohort');
 const records=rows.map(d=>{
  const q=models.get(d.id),sel=selected.get(d.id);
  need(q&&q.mode==='clasificar'&&sel&&sel.content_sha256===d.content_sha256&&published.get(d.id)===d.content_sha256&&sha(JSON.stringify(q))===d.content_sha256,'R170 live/published identity '+d.id);
  const b=evaluateVisibleB(q);need(b.status==='VERIFIED'&&b.decisions.length===3,'R170 B changed');
  const rubric=Object.fromEntries(Object.entries(d.criteria).map(([k,v])=>[k,{score:v.score,reason:v.reason}]));
  return {id:d.id,content_hash:d.content_sha256,content_identity_sha256:d.content_sha256,live_content_sha256:d.content_sha256,activation_required:false,activation_status:'PUBLISHED',area:'matematicas',tema:'Aritmética',subtema:'Operaciones',modalidad:q.mode,nivel:q.level,exam:['PHUMA'],competencia:'Operaciones con números reales',objective_ids:sel.objective_ids,fuente_id:'PHUMA-UNAH-2026',pagina_seccion:rubric.A.reason,operation:q.operation,family_id:q.family??q.operation,stimulus:[q.prompt,...q.assertions.map(a=>a.text)].join('\n'),respuesta_esperada:q.assertions.map(a=>a.truth?'Verdadero':'Falso').join(' | '),oraculo_independiente:{status:'VERIFIED',method:b.method,checked:b.decisions.length,mismatches:0,computed:b.decisions,source_script:'qa/certification/rdg/operations-b-executor.mjs'},oracle_status:'VERIFIED',explicacion_verificada:q.explanation+'\n'+rubric.E.reason,distractors:{assertions:q.assertionExplanations},rubric,semantic_status:'PASS_SEMANTIC',technical_status:'PASS',teacher_status:'PENDING',empirical_status:'NOT_RUN',reason_codes:[],promotion_candidate:true,criteria_revision:'7.10',criterion_revisions:Object.fromEntries(Object.entries(d.criteria).map(([k,v])=>[k,v.criteria_revision])),policy_version:'8.0',variation_class:'CONSOLIDACION_PARAMETRICA',variation_signature:q.prompt.replace(/\d+/g,'#'),variation_justification:rubric.G.reason,distribution_evidence_ref:'https://github.com/c2melendez/academia-paa-phuma/actions/runs/46817704126/job/143243375805',family_evidence_ref:'qa/certification/rdg/evidence/MAT-ARIT-01-R166-classification-G.json',dependency_hashes:context.dependencies,evidence_refs:[...new Set(Object.values(d.criteria).flatMap(c=>c.evidence.map(e=>e.source_ref))),'https://github.com/c2melendez/desafio-gramatical/actions/runs/46811117408','https://github.com/c2melendez/desafio-gramatical/actions/runs/46819321563','https://github.com/c2melendez/academia-paa-phuma/actions/runs/46817704126'],evidence_fingerprint:{id:d.id,hash:d.content_sha256,source:context.dependencies['docs/fuentes_certificacion_paa_phuma_v6.json'],route:context.dependencies['qa/certification/rdg/plans/MAT-ARIT-01-R4-candidate.json'],criteria:'7.10',oraculo:'R154/R166/R167',production_ci:R170_PUBLICATION.production_ci,published_sha:R170_PUBLICATION.published_sha},reviewed_at:'2026-12-01',modelo_revisor:'R155/R157/R166/R167 individual; sin firma docente',decision_basis:'Identidad exacta del contenido publicado en R157, CI y Render del mismo SHA, revisión individual R167 y G bilateral R164',evidence_level:'E1',publication_evidence:R170_PUBLICATION,risks:['CALIBRACION_CUALITATIVA','SIN_VALIDACION_DOCENTE_O_EMPIRICA']};
 });
 const a=admitReviewedRecords(index,dossiers,records,R170_PUBLICATION,context);
 need(a.new_pass===20&&a.total_pass===437,'R170 native admission count');
 return {scope:context.scope,status:'NATIVE_PUBLISHED_SEMANTIC_ADMISSION',criteria_revision:'7.10',policy_version:'8.0',summary:{prior_pass:417,new_pass:20,registered_pass:437,remaining:13},source_paths:[R161_SOURCE,'qa/certification/rdg/evidence/MAT-ARIT-01-R166-classification-G.json','qa/certification/rdg/evidence/MAT-ARIT-01-R167-classification-CE.json','qa/certification/rdg/adjudication.mjs'],publication_evidence:R170_PUBLICATION,records:a.records};
}
