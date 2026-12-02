// R161: exact per-ID G receipts and native admission for already published models.
// R159 and R160 are independent successful reviews; R157 publication is
// the identical content and UI, with CI and LIVE observed at the same SHA.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {assembleDossiers,admitReviewedRecords} from './adjudication.mjs';
import {evaluateVisibleB} from './operations-b-executor.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex'),need=(x,m)=>{if(!x)throw Error(m)};
export const R161_SOURCE='qa/certification/rdg/evidence/MAT-ARIT-01-R161-G-individual.json';
export const R161_PUBLICATION={published_sha:'9730515e434d8a53b9ec384d9ebf0837e1877bbc',production_ci:46811117408,production_ci_status:'SUCCESS',production_ci_job:143221277796,browser_job:143221278096,render_deploy:'dep-dc7q0njclfvs73e63emg',render_status:'LIVE_WHEN_OBSERVED',review_head:'7eb0b1f1511e3086092ff925e7fa81cf0789a02e',pr_ci:46811696795,pr_ci_status:'SUCCESS',observed_at:'2026-12-01'};
export function operationsR161Receipts(index,models,context,read=p=>readFileSync(p)){
 const bytes=read(R161_SOURCE),e=JSON.parse(bytes);
 need(e.authority==='INDIVIDUAL_G_ASSESSMENT_NO_PASS'&&e.scope===context.scope&&e.repository===context.repository&&e.criteria_revision===context.criteria_revision&&e.source.repository==='c2melendez/academia-paa-phuma'&&e.source.head==='dc1792b06008b594df8a1a4b6e08599f3eb57a0e'&&e.source.run===46811984377&&e.source.job===143224229844&&e.source.conclusion==='success'&&e.source.play_checkout===R161_PUBLICATION.published_sha&&e.source.live===1139&&e.source.rotation_sessions===864&&e.records.length===146&&new Set(e.records.map(r=>r.id)).size===146&&e.new_pass===0,'R161 invalid bilateral evidence');
 const map=new Map(e.records.map(r=>[r.id,r])),out=[];
 for(const x of index.entries){
  if(x.queue!=='REVISION_SEMANTICA'||x.live_content_sha256!==x.content_sha256)continue;
  const r=map.get(x.id),q=models.get(x.id);
  if(!r||r.G.score!==3||!q||r.hash!==x.content_sha256||sha(JSON.stringify(q))!==r.hash)continue;
  need(r.G.status==='ASSESSED_SUFFICIENT'&&r.mode===q.mode&&r.mode!=='clasificar'&&r.level===q.level&&r.family===q.operation&&r.local.exact.length===0&&r.local.compound.length===0&&r.bilateral.exact.length===0&&r.bilateral.compound.length===0&&Number.isSafeInteger(r.appearances)&&r.appearances>0&&r.max_family>=1&&r.max_family<=3&&r.cell_family>=1&&r.cell_designs>=3,'R161 G mismatch '+x.id);
  out.push({receipt_id:x.id+':r161:G',id:x.id,content_sha256:x.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion:'G',kind:'INDIVIDUAL_CRITERION',score:3,reason:r.G.reason,source_ref:R161_SOURCE,source_sha256:sha(bytes)});
 }
 return out;
}
export function materializeR161Admission(index,dossiers,models,context,read=p=>readFileSync(p)){
 const scope=JSON.parse(read('qa/certification/rdg/continuity-v144.json')).fronts[0];
 const selected=new Map(scope.selection_paths.flatMap(p=>JSON.parse(read(p)).items).map(r=>[r.id,r]));
 const rows=dossiers.records.filter(r=>r.decision==='SUBMIT_NATIVE_ADJUDICATION'&&r.criteria.G.evidence.some(e=>e.receipt_id===r.id+':r161:G'));
 need(rows.length===113&&index.counts.registered_pass===304,'R161 expected exact complete cohort');
 const records=rows.map(d=>{
  const q=models.get(d.id),sel=selected.get(d.id);
  need(q&&sel&&sel.content_sha256===d.content_sha256&&sha(JSON.stringify(q))===d.content_sha256,'R161 live identity '+d.id);
  const b=evaluateVisibleB(q);need(b.status==='VERIFIED','R161 B changed');
  const mode=q.mode,stimulus=mode==='quiz'?q.prompt:[q.prompt,...q.steps.map(s=>s.label+' | '+s.choices.join(' | '))].join('\n'),respuesta=mode==='quiz'?q.options[q.answerIndex]:q.steps.map(s=>s.choices[s.answerIndex]).join(' → ');
  const rubric=Object.fromEntries(Object.entries(d.criteria).map(([k,v])=>[k,{score:v.score,reason:v.reason}]));
  return {id:d.id,content_hash:d.content_sha256,content_identity_sha256:d.content_sha256,live_content_sha256:d.content_sha256,activation_required:false,activation_status:'PUBLISHED',area:'matematicas',tema:'Aritmética',subtema:'Operaciones',modalidad:mode,nivel:q.level,exam:['PHUMA'],competencia:'Operaciones con números reales',objective_ids:sel.objective_ids,fuente_id:'PHUMA-UNAH-2026',pagina_seccion:rubric.A.reason,operation:q.operation,family_id:q.family??q.operation,stimulus,respuesta_esperada:respuesta,oraculo_independiente:{status:'VERIFIED',method:b.method,checked:b.decisions.length,mismatches:0,computed:b.decisions,source_script:'qa/certification/rdg/operations-b-executor.mjs'},oracle_status:'VERIFIED',explicacion_verificada:q.explanation+'\n'+rubric.E.reason,distractors:{final:q.optionExplanations??{},intermediate:q.stepOptionExplanations??{}},rubric,semantic_status:'PASS_SEMANTIC',technical_status:'PASS',teacher_status:'PENDING',empirical_status:'NOT_RUN',reason_codes:[],promotion_candidate:true,criteria_revision:'7.10',criterion_revisions:Object.fromEntries(Object.entries(d.criteria).map(([k,v])=>[k,v.criteria_revision])),policy_version:'8.0',variation_class:'CONSOLIDACION_PARAMETRICA',variation_signature:q.prompt.replace(/\d+/g,'#'),variation_justification:rubric.G.reason,distribution_evidence_ref:'https://github.com/c2melendez/academia-paa-phuma/actions/runs/46811984377/job/143224229844',family_evidence_ref:R161_SOURCE,dependency_hashes:context.dependencies,evidence_refs:[...new Set(Object.values(d.criteria).flatMap(c=>c.evidence.map(e=>e.source_ref))), 'https://github.com/c2melendez/desafio-gramatical/actions/runs/46811696795','https://github.com/c2melendez/desafio-gramatical/actions/runs/46811117408','https://github.com/c2melendez/academia-paa-phuma/actions/runs/46811984377'],evidence_fingerprint:{id:d.id,hash:d.content_sha256,source:context.dependencies['docs/fuentes_certificacion_paa_phuma_v6.json'],route:context.dependencies['qa/certification/rdg/plans/MAT-ARIT-01-R4-candidate.json'],criteria:'7.10',oraculo:'R153/R154/R159',production_ci:R161_PUBLICATION.production_ci,published_sha:R161_PUBLICATION.published_sha},reviewed_at:'2026-12-01',modelo_revisor:'R155/R157/R159/R160 individual; sin firma docente',decision_basis:'Contenido publicado con CI y Render LIVE del mismo SHA; revisión individual R159 y bilateral R160',evidence_level:'E1',publication_evidence:R161_PUBLICATION,risks:['CALIBRACION_CUALITATIVA','SIN_VALIDACION_DOCENTE_O_EMPIRICA']};
 });
 const a=admitReviewedRecords(index,dossiers,records,R161_PUBLICATION,context);
 need(a.new_pass===113&&a.total_pass===417,'R161 native admission count');
 return {scope:context.scope,status:'NATIVE_PUBLISHED_SEMANTIC_ADMISSION',criteria_revision:'7.10',policy_version:'8.0',summary:{prior_pass:304,new_pass:113,registered_pass:417,remaining:33},source_paths:[R161_SOURCE,'qa/certification/rdg/adjudication.mjs','qa/certification/rdg/operations-b-executor.mjs'],publication_evidence:R161_PUBLICATION,records:a.records};
}

 // R166: consume successful R164 bilateral comparison for classification only.
 // Independent B and content hash are checked locally again; no transferred PASS.
 export const R166_SOURCE='qa/certification/rdg/evidence/MAT-ARIT-01-R166-classification-G.json';
 export function operationsR166Receipts(index,models,context,read=p=>readFileSync(p)){
  const bytes=read(R166_SOURCE),e=JSON.parse(bytes);
  need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R166 native context');
  need(e.authority==='INDIVIDUAL_G_ASSESSMENT_NO_PASS'&&e.scope===context.scope&&e.repository===context.repository&&e.criteria_revision==='7.10'&&e.source.repository==='c2melendez/academia-paa-phuma'&&e.source.head==='47eb66bc2f6c02a5873920f3118d09c5febe44c2'&&e.source.run===46817704126&&e.source.job===143243375805&&e.source.conclusion==='success'&&e.source.play_checkout==='5b2c194de19528a0ec11686a9a2fcd09fa86405b'&&e.source.live===1139&&e.source.rotation_sessions===864&&e.records.length===30&&new Set(e.records.map(r=>r.id)).size===30&&e.records.filter(r=>r.G.score===3).length===28&&e.new_pass===0,'R166 source mismatch');
  const map=new Map(e.records.map(r=>[r.id,r])),out=[];
  const clean=x=>Array.isArray(x?.exact)&&x.exact.length===0&&Array.isArray(x.compound)&&x.compound.length===0;
  for(const x of index.entries){
   if(x.queue!=='REVISION_SEMANTICA'||x.live_content_sha256!==x.content_sha256)continue;
   const r=map.get(x.id),q=models.get(x.id);
   if(!r||r.G.score!==3||!q||r.hash!==x.content_sha256||sha(JSON.stringify(q))!==r.hash)continue;
   const d=r.decisionEvidence,b=evaluateVisibleB(q);
   need(r.G.status==='ASSESSED_SUFFICIENT'&&r.mode==='clasificar'&&q.mode===r.mode&&q.level===r.level&&q.operation===r.family&&d?.adequate===true&&d.oracle_checked===true&&d.count===3&&/^[a-f0-9]{64}$/.test(d.signature)&&Array.isArray(d.duplicate)&&!d.duplicate.length&&[r.local,r.bilateral,d.local,d.bilateral].every(clean)&&b.status==='VERIFIED'&&b.decisions.length===3&&Number.isSafeInteger(r.appearances)&&r.appearances>0&&r.max_family>=1&&r.max_family<=3&&r.cell_family>=1&&r.cell_designs>=3,'R166 evidence mismatch '+x.id);
   out.push({receipt_id:x.id+':r166:G',id:x.id,content_sha256:x.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion:'G',kind:'INDIVIDUAL_CRITERION',score:3,reason:r.G.reason,source_ref:R166_SOURCE,source_sha256:sha(bytes)});
  }
  return out;
 }
