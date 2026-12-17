// Advisory A-H dossier assembly. The native index/ledger remain the authority.
// Never turns technical subchecks, a family, or missing evidence into PASS.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {independentSubdecisions} from './review-r62-subdecisions.mjs';
import {canonicalValue,solveVisiblePrompt} from './visible-operation-oracle.mjs';
import {adjudicateR156Alternatives} from './review-r95-causal.mjs';
const need=(x,m)=>{if(!x)throw Error(m)};
const text=x=>typeof x==='string'&&x.trim().length>0;
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const criteria=[...'ABCDEFGH'];
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const criterionState=()=>({status:'MISSING',score:null,reason:null,evidence:[]});
// Strict, non-promoting assembler. Complete assessments must be explicit,
// individual, version-bound and from an authorized review input; authenticity
// and review authority must be established externally before ledger admission.
export function assembleDossiers(index,receipts,context){
 need(Array.isArray(index.entries)&&Array.isArray(receipts)&&text(context.scope)&&text(context.repository)&&['7.9','7.10','7.11'].includes(context.criteria_revision),'invalid adjudication context');
 need(context.dependencies&&Object.keys(context.dependencies).length>0&&Object.values(context.dependencies).every(hex),'missing dependencies');
 const rows=new Map();
 for(const e of index.entries){
  need(text(e.id)&&!rows.has(e.id)&&hex(e.content_sha256)&&['EVIDENCIA_VIGENTE','REVISION_SEMANTICA','REVALIDACION'].includes(e.queue),'invalid native index entry');
  rows.set(e.id,{id:e.id,content_sha256:e.content_sha256,native_queue:e.queue,
   live_current:e.content_sha256===e.live_content_sha256,
   criteria:Object.fromEntries(criteria.map(c=>[c,criterionState()])),stale_receipts:[],conflicts:[],blockers:[...(e.reasons??[]).filter(r=>r!=='NO_PASS_RECORD')]});
 }
 // A trusted scope configuration may declare the exact dependencies of each
 // criterion. Legacy receipts keep their complete dependency contract. Never
 // infer a smaller dependency set from a receipt supplied by the producer.
 const scoped=context.criterion_dependencies;
 if(scoped!==undefined){
  need(context.criteria_revision==='7.11'&&Object.keys(scoped).sort().join('')==='ABCDEFGH','invalid criterion dependency policy');
  for(const k of criteria)need(Array.isArray(scoped[k])&&scoped[k].length>0&&new Set(scoped[k]).size===scoped[k].length&&scoped[k].every(p=>Object.hasOwn(context.dependencies,p)),'invalid criterion dependency scope '+k);
 }
 const seen=new Set();
 for(const r of receipts){
  need(text(r.receipt_id)&&!seen.has(r.receipt_id)&&rows.has(r.id)&&hex(r.content_sha256)&&criteria.includes(r.criterion),'invalid or duplicate receipt');
  seen.add(r.receipt_id);
  need(r.repository===context.repository&&r.scope===context.scope&&(['7.9','7.10','7.11'].indexOf(r.criteria_revision)>=0&&['7.9','7.10','7.11'].indexOf(r.criteria_revision)<=['7.9','7.10','7.11'].indexOf(context.criteria_revision)),'cross-product/scope/revision receipt');
  need(['SUBCHECK','INDIVIDUAL_CRITERION'].includes(r.kind)&&text(r.source_ref)&&hex(r.source_sha256)&&text(r.reason),'invalid receipt authority');
  const row=rows.get(r.id),c=row.criteria[r.criterion];
  const required=scoped&&r.criteria_revision==='7.11'?scoped[r.criterion]:Object.keys(context.dependencies);
  const supplied=r.dependencies&&Object.keys(r.dependencies);
  // Additional declared dependencies are checked too; a producer cannot
  // silently discard a dependency or substitute an unknown path.
  const validDeps=supplied&&required.every(k=>r.dependencies[k]===context.dependencies[k])&&supplied.every(k=>Object.hasOwn(context.dependencies,k)&&r.dependencies[k]===context.dependencies[k])&&((scoped&&r.criteria_revision==='7.11')||supplied.length===required.length);
  const dependencyOnly=row.native_queue==='REVALIDACION'&&scoped&&row.live_current&&row.blockers.length>0&&row.blockers.every(x=>x==='DEPENDENCY_CHANGED');
  if((row.native_queue==='REVALIDACION'&&!dependencyOnly)||!row.live_current||r.content_sha256!==row.content_sha256||!validDeps){
   row.stale_receipts.push({receipt_id:r.receipt_id,criterion:r.criterion});continue;
  }
  // Under 7.10, F/G require an explicit revised decision; legacy A-E/H remain eligible by exact hash and dependencies.
  if(context.criteria_revision==='7.10'&&r.criteria_revision==='7.9'&&['F','G'].includes(r.criterion)){row.stale_receipts.push({receipt_id:r.receipt_id,criterion:r.criterion,reason:'FG_POLICY_REVIEW_REQUIRED'});continue;}
  // v1.5: a sufficient historic decision remains reusable at exact identity;
  // an insufficient adaptive criterion must be explicitly re-adjudicated.
  if(context.criteria_revision==='7.11'&&r.criteria_revision!=='7.11'&&['G','H','E','F'].includes(r.criterion)&&r.kind==='INDIVIDUAL_CRITERION'&&r.score<3){
   row.stale_receipts.push({receipt_id:r.receipt_id,criterion:r.criterion,reason:'ADAPTIVE_POLICY_REVIEW_REQUIRED'});continue;
  }
  if(context.criteria_revision==='7.11'&&r.criteria_revision==='7.9'&&['F','G'].includes(r.criterion)){
   row.stale_receipts.push({receipt_id:r.receipt_id,criterion:r.criterion,reason:'FG_POLICY_REVIEW_REQUIRED'});continue;
  }
  if(r.criteria_revision==='7.11'&&r.adaptive!==undefined){
   const a=r.adaptive;
   need(['G','H','E','F'].includes(r.criterion)&&r.kind==='INDIVIDUAL_CRITERION'&&a&&a.criterion===r.criterion&&['alta','media','limitada'].includes(a.breadth)&&text(a.source)&&text(a.family)&&text(a.exhaustion_reason)&&Array.isArray(a.alternatives)&&a.alternatives.length>=2&&a.alternatives.every(text)&&text(a.application)&&text(a.preserved_controls)&&a.attempt===2,'invalid adaptive adjudication');
   if(r.criterion==='F')need(text(a.difficulty_research)&&text(a.exam_comparison)&&text(a.relative_ceiling),'F requires researched relative ceiling');
  }
  c.evidence.push({criteria_revision:r.criteria_revision,receipt_id:r.receipt_id,kind:r.kind,source_ref:r.source_ref,source_sha256:r.source_sha256,reason:r.reason,...(r.adaptive!==undefined?{adaptive:r.adaptive}:{})});
  if(r.kind==='SUBCHECK'){
   need(r.score===undefined&&r.oracle_status===undefined,'subcheck cannot carry a complete score/oracle');
   if(c.status==='MISSING')c.status='PARTIAL';
   continue;
  }
  need(Number.isInteger(r.score)&&r.score>=0&&r.score<=4,'invalid criterion score');
  if(r.criterion==='B')need(['VERIFIED','INCONCLUSIVE','FAILED'].includes(r.oracle_status)&& (r.score<3||r.oracle_status==='VERIFIED'),'B requires verified independent oracle');
  if(c.status==='CONFLICT')continue;
  if(c.score!==null&&(c.score!==r.score||c.reason!==r.reason||(r.criterion==='B'&&c.oracle_status!==r.oracle_status))){
   c.status='CONFLICT';c.score=null;c.reason=null;delete c.oracle_status;row.conflicts.push(r.criterion);continue;
  }
  c.criteria_revision=r.criteria_revision;
  c.status=r.score>=3?'ASSESSED_SUFFICIENT':'ASSESSED_INSUFFICIENT';c.score=r.score;c.reason=r.reason;
  if(r.criterion==='B')c.oracle_status=r.oracle_status;
 }
 const records=[...rows.values()].map(row=>{
  const pending=criteria.filter(k=>!['ASSESSED_SUFFICIENT','ASSESSED_INSUFFICIENT'].includes(row.criteria[k].status));
  const insufficient=criteria.filter(k=>row.criteria[k].status==='ASSESSED_INSUFFICIENT');
  const decision=row.native_queue==='EVIDENCIA_VIGENTE'?'PRESERVE_NATIVE_LEDGER':
   row.native_queue==='REVALIDACION'||!row.live_current?'REVALIDATE':
   row.conflicts.length?'RESOLVE_CONFLICT':insufficient.length?'REPAIR':
   row.blockers.length?'RESOLVE_BLOCKERS':pending.length?'COMPLETE_CRITERIA':'SUBMIT_NATIVE_ADJUDICATION';
  return {...row,pending,insufficient,decision,semantic_status:row.native_queue==='EVIDENCIA_VIGENTE'?'EXISTING_LEDGER_ONLY':'REVIEW',new_pass:false};
 });
 const counts=Object.fromEntries(['PRESERVE_NATIVE_LEDGER','REVALIDATE','RESOLVE_CONFLICT','REPAIR','RESOLVE_BLOCKERS','COMPLETE_CRITERIA','SUBMIT_NATIVE_ADJUDICATION'].map(k=>[k,records.filter(r=>r.decision===k).length]));
 return {authority:'DOSSIER_ASSEMBLY_ONLY_NO_PASS_NO_REUSE',scope:context.scope,repository:context.repository,criteria_revision:context.criteria_revision,counts,records,new_pass:0,publication_authorized:false};
}
const root='qa/certification/rdg/evidence/';
const sources={
 r76:root+'MAT-ARIT-01-R76-third-claim-review.json',
 r78:root+'MAT-ARIT-01-R78-f-observed.json',
 r79:root+'MAT-ARIT-01-R79-bilateral-third-claim.json',
 r81:root+'MAT-ARIT-01-R81-B-observed.json'
};
// Adapt the actual 51-record cohort. Pins refer to inspected immutable blobs.
// The historical bilateral screen is a subcheck only; it cannot settle G,
// and a new comparison against the current Sim checkout is still required.
export function operationsReceipts(context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical','wrong pilot scope');
 const pins={r76:'7b94b84f934d9f614669269f7d9d3c85994cf55e',r78:'97f0fb3cac623a0d3c08d24dfa90f574d580401f',r79:'83544549019d38387c5da99fc08ad78ea362174a',r81:'e82902c67d4c7679a00894f5854fd157a4de84d9'};
 const raw=Object.fromEntries(Object.entries(sources).map(([k,p])=>{const bytes=read(p);need(blob(bytes)===pins[k],'changed evidence source '+k);return [k,{data:JSON.parse(bytes),hash:sha(bytes)}]}));
 const a=raw.r76.data,b=raw.r78.data,c=raw.r79.data,d=raw.r81.data;
 need(d.authority==='B_INDIVIDUAL_REVIEW_NO_PASS'&&d.source_r78_blob===pins.r78&&d.source_r76_blob===pins.r76&&d.source_run===46662980411&&d.source_job===142697229943&&d.summary.ids===51&&d.summary.decisions===153&&d.summary.ui_paths===408&&d.summary.semantic_pass===0,'invalid R81 oracle evidence');
 need(a.authority==='PARTIAL_REVIEW_NO_PASS_NO_LEDGER'&&b.authority==='F_INDIVIDUAL_REVIEW_NO_PASS'&&c.authority==='G_PARTIAL_BILATERAL_REVIEW_NO_PASS'&&c.source_r76_blob===pins.r76,'unexpected evidence authority');
 const maps=[a,b,c,d].map(x=>{need(x.scope===context.scope&&x.records.length===51,'unexpected pilot cohort');const m=new Map(x.records.map(r=>[r.id,r]));need(m.size===51,'duplicate evidence ID');return m});
 const receipts=[];
 // Bind to original frozen R4 dependency set, not the caller's new values.
 const dependencies={
 'qa/certification/rdg/plans/MAT-ARIT-01-R4-candidate.json':'f37fd2b8dcaa0784009f95eb3062fa8b692a845cad01bbb3ef9c4c73c4bbc237',
 'src/components/review/OperationsReview.tsx':'313b415667df5c77a21254916c939faa4d6ce90c49616f768835a74542dbf18c',
 'src/lib/rdg/operations.ts':'9b66339c6e9861d3c1595e2c1ddd65d39cba5ea40418ee2dceee083a8c8b53bf',
 'docs/fuentes_certificacion_paa_phuma_v6.json':'8b033a121b3200e88a2626bb527fe08c2ff6c93841577832a4fee5240a3df80f'};
 for(const [id,r] of maps[0]){
  const f=maps[1].get(id),g=maps[2].get(id);
  need(f&&g&&r.semantic_status==='REVIEW'&&f.status==='REVIEW'&&g.semantic_status==='REVIEW'&&f.hash===r.content_hash&&g.content_hash===r.content_hash&&g.visible===r.subdecision.visible&&f.claims.includes(g.visible),'inconsistent individual evidence '+id);
  const add=(source,criterion,kind,reason,extra={})=>receipts.push({receipt_id:id+':'+source+':'+criterion,id,content_sha256:r.content_hash,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion,kind,reason,source_ref:sources[source],source_sha256:raw[source].hash,...extra});
  add('r76','B','SUBCHECK','Third claim independently reconstructed: '+r.subdecision.reconstructed+'; other claims and complete oracle not inferred.');
  // R81 is the whole-item oracle receipt, not just the transfer subdecision.
  // Reconstruct from the pinned visible stimulus using the independent solver
  // and ensure the exact decisions, keys and hashes agree with the observed CI.
  const full=maps[3].get(id);
  need(full&&full.content_hash===r.content_hash&&full.operation===f.operation&&full.level===f.level&&full.prompt===f.prompt&&full.semantic_status==='REVIEW'&&full.ui_paths===8&&full.B?.score===4&&full.B.oracle_status==='VERIFIED'&&full.decisions.length===3,'invalid R81 individual receipt '+id);
  need(new Set(full.decisions.map(x=>x.target)).size===3&&JSON.stringify(full.decisions.map(x=>x.claim))===JSON.stringify(f.claims),'R81 claim scope mismatch '+id);
  const oracle=independentSubdecisions({id,prompt:f.prompt,operation:f.operation});
  for(const x of full.decisions){
   const transfer=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(x.claim);
   const step=/^El valor correcto del paso «.+» es (-?\d+)\.$/.exec(x.claim);
   const result=/^El resultado (?:solicitado|correcto|de la situación o expresión) es (-?\d+)\.$/.exec(x.claim);
   const target=transfer?'TRANSFER':step?'STEP':result?'RESULT':null;
   need(target!==null&&x.target===target,'unrecognized R81 target '+id);
   const computed=transfer?canonicalValue(transfer[1]):step?oracle.step:oracle.value;
   const declared=transfer?transfer[2]:step?step[1]:result[1];
   need(x.computed===computed&&x.declared===declared&&x.truth===(computed===canonicalValue(declared)),'R81 oracle mismatch '+id);
   if(transfer)need(x.claim===r.subdecision.visible&&x.computed===r.subdecision.reconstructed&&x.truth===r.subdecision.truth,'R81 transfer mismatch '+id);
  }
  add('r81','B','INDIVIDUAL_CRITERION',full.B.reason,{score:full.B.score,oracle_status:full.B.oracle_status});
  add('r76','E','SUBCHECK','Third claim feedback value matched; causal feedback for all decisions remains to be adjudicated.');
  add('r76','H','SUBCHECK','Recorded '+r.ui_paths+' UI paths for the third-claim review; accessibility and complete experience remain open.');
  add('r78','F','INDIVIDUAL_CRITERION',f.F.reason,{score:f.F.score});
  add('r79','G','SUBCHECK',g.reason+' Historical comparison only; current bilateral scope and distribution pending.');
 }

 // R82: reviewed exact per-ID stimulus, causal explanations and UI evidence.
 // Explicit source bytes and frozen identity are verified before importing a score.
 const r82path='qa/certification/rdg/evidence/MAT-ARIT-01-R82-ACDEH-individual.json';
 const r82raw=read(r82path),r82=JSON.parse(r82raw);
 need(r82.authority==='INDIVIDUAL_ACDEH_REVIEW_NO_PASS'&&r82.scope===context.scope&&r82.source_run===46679041675&&r82.source_job===142754932181&&r82.source_head==='1f369c2dbe5647aa276670ddda59c9eff29ae6d6'&&r82.records.length===51&&r82.summary.new_pass===0,'invalid R82 individual review');
 const reviewed=new Set();
 for(const row of r82.records){
  const prior=maps[3].get(row.id),f=maps[1].get(row.id);
  need(prior&&f&&!reviewed.has(row.id)&&row.content_hash===prior.content_hash&&row.prompt===prior.prompt&&row.operation===prior.operation&&row.ui_paths===8&&row.semantic_status==='REVIEW','invalid R82 identity '+row.id);
  reviewed.add(row.id);
  need(row.claims.length===3&&row.claims.every((a,i)=>a.text===prior.decisions[i].claim&&a.computed===prior.decisions[i].computed&&a.truth===prior.decisions[i].truth&&text(a.feedback)),'R82 claims differ from oracle '+row.id);
  for(const [criterion,v] of Object.entries(row.rubric)){
   need(['A','C','D','E','H'].includes(criterion)&&v.score===3&&text(v.reason),'unexpected R82 criterion');
   receipts.push({receipt_id:row.id+':r82:'+criterion,id:row.id,content_sha256:row.content_hash,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason:v.reason,score:v.score,source_ref:r82path,source_sha256:sha(r82raw)});
  }
 }
 // R86 consumes individual G adjudications based on both successful main CI runs.
 const gpath='qa/certification/rdg/evidence/MAT-ARIT-01-R86-G-individual.json';
 const graw=read(gpath),g86=JSON.parse(graw);
 need(g86.authority==='G_INDIVIDUAL_REVIEW_NO_PASS'&&g86.scope===context.scope&&g86.criteria_revision==='7.9'&&g86.local.head==='4df63deef745852b63528509d8df2c276f18bf50'&&g86.local.run===46684015777&&g86.local.job===142772841803&&g86.local.active===450&&g86.local.sessions===864&&g86.bilateral.head==='edfa246da679ee6482b48e095fbd3eef430a3dd1'&&g86.bilateral.run===46683725928&&g86.bilateral.job===142771805987&&g86.bilateral.active===989&&g86.bilateral.candidates===90&&g86.records.length===34&&g86.summary.semantic_pass===0,'invalid R86 G source');
 const gseen=new Set();
 for(const row of g86.records){
  const prev=r82.records.find(x=>x.id===row.id),f=maps[1].get(row.id),b=maps[3].get(row.id);
  need(prev&&f&&b&&!gseen.has(row.id)&&row.content_hash===prev.content_hash&&row.content_hash===b.content_hash&&row.operation===prev.operation&&row.semantic_status==='REVIEW'&&row.variation_class==='CONSOLIDACION_PARAMETRICA'&&row.G?.score===3&&text(row.G.reason),'invalid R86 individual assessment '+row.id);
  need([...'ACDEH'].every(k=>prev.rubric[k]?.score>=3)&&f.F.score>=3&&b.B.score>=3&&b.B.oracle_status==='VERIFIED','R86 incomplete prior assessment '+row.id);
  const transfer=prev.claims.find(x=>x.target==='independent-expression');
  need(row.stimuli.length===2&&row.stimuli[0]===prev.prompt&&transfer&&transfer.text.includes(row.stimuli[1])&&row.local_exact.length===0&&row.bilateral_exact.length===0&&Array.isArray(row.local_structural_ids)&&Array.isArray(row.bilateral_structural)&&Number.isInteger(row.appearances)&&row.appearances>0&&Number.isInteger(row.max_same_operation)&&row.max_same_operation<=3&&row.max_same_operation>0,'R86 G evidence mismatch '+row.id);
  gseen.add(row.id);
  receipts.push({receipt_id:row.id+':r86:G',id:row.id,content_sha256:row.content_hash,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion:'G',kind:'INDIVIDUAL_CRITERION',reason:row.G.reason,score:row.G.score,source_ref:gpath,source_sha256:sha(graw)});
 }

 return receipts;
}


/** Native admission against the PRE-admission index. Provider evidence must be
 * independently established; the local function cannot authenticate remote CI. */
export function admitReviewedRecords(index,dossiers,records,publication,context){
 need(['7.9','7.10','7.11'].includes(context.criteria_revision)&&dossiers.criteria_revision===context.criteria_revision&&dossiers.scope===context.scope&&dossiers.repository===context.repository&&Array.isArray(records)&&records.length>0,'invalid native admission scope');
 // Pages R241. Preserve the historical Render branch for prior receipts.
 if(publication.provider==='github-pages'){
  const p=publication;
  need(context.scope==='ESPANOL-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.11'&&
   records.every(r=>r.subtema==='Vocabulario en contexto'&&/^m[23]-reading-vocabulario-en-contexto-quiz-/.test(r.id))&&
   [p.pr_ci,p.production_ci,p.production_ci_job,p.browser_job,p.pages_run,p.pages_build,p.pages_deploy,p.artifact].every(n=>Number.isSafeInteger(n)&&n>0)&&
   p.pr_ci_status==='SUCCESS'&&p.production_ci_status==='SUCCESS'&&p.build_status==='SUCCESS'&&p.deploy_status==='SUCCESS'&&
   p.workflow==='pages-docente.yml'&&p.branch==='main'&&p.revision_docente===p.published_sha&&p.published_sha===p.checkout&&
   [p.published_sha,p.review_head].every(v=>/^[a-f0-9]{40}$/.test(v))&&hex(p.artifact_sha256),'Pages publication proof required');
 }else
 need(publication.production_ci_status==='SUCCESS'&&publication.render_status==='LIVE_WHEN_OBSERVED'&&/^[a-f0-9]{40}$/.test(publication.published_sha)&&Number.isSafeInteger(publication.production_ci)&&publication.production_ci>0&&text(publication.render_deploy)&&publication.pr_ci_status==='SUCCESS'&&/^[a-f0-9]{40}$/.test(publication.review_head)&&Number.isSafeInteger(publication.pr_ci)&&publication.pr_ci>0,'publication proof required');
 const indexed=new Map(index.entries.map(e=>[e.id,e])),assessed=new Map(dossiers.records.map(r=>[r.id,r])),seen=new Set();
 need(indexed.size===index.entries.length&&assessed.size===dossiers.records.length,'duplicate native admission input');
 for(const r of records){
  const e=indexed.get(r.id),d=assessed.get(r.id);
  need(!seen.has(r.id)&&e&&d&&e.queue==='REVISION_SEMANTICA'&&e.content_sha256===e.live_content_sha256&&r.content_hash===e.content_sha256&&d.content_sha256===e.content_sha256,'invalid native admission identity '+r.id);
  seen.add(r.id);
  need(d.decision==='SUBMIT_NATIVE_ADJUDICATION'&&d.pending.length===0&&d.insufficient.length===0&&d.conflicts.length===0&&d.blockers.length===0&&d.live_current,'incomplete native adjudication '+r.id);
  need(r.semantic_status==='PASS_SEMANTIC'&&r.technical_status==='PASS'&&r.teacher_status==='PENDING'&&r.empirical_status==='NOT_RUN'&&r.criteria_revision===context.criteria_revision&&r.oracle_status==='VERIFIED'&&Array.isArray(r.reason_codes)&&r.reason_codes.length===0,'invalid native decision '+r.id);
  need(Object.keys(r.rubric).sort().join('')==='ABCDEFGH'&&criteria.every(k=>d.criteria[k].status==='ASSESSED_SUFFICIENT'&&d.criteria[k].score===r.rubric[k].score&&d.criteria[k].reason===r.rubric[k].reason&&r.rubric[k].score>=3&&r.rubric[k].score<=4&&text(r.rubric[k].reason))&&d.criteria.B.oracle_status==='VERIFIED','rubric differs from individual adjudication '+r.id);
  if(['7.10','7.11'].includes(context.criteria_revision))need(validCriterionRevisions(r)&&criteria.every(k=>r.criterion_revisions[k]===d.criteria[k].criteria_revision),'missing or mismatched per-criterion migration');
  need(Object.keys(r.dependency_hashes).length===Object.keys(context.dependencies).length&&Object.entries(context.dependencies).every(([k,v])=>r.dependency_hashes[k]===v),'stale native dependencies '+r.id);
  need(r.evidence_fingerprint.id===r.id&&r.evidence_fingerprint.hash===r.content_hash&&r.evidence_fingerprint.published_sha===publication.published_sha&&r.evidence_fingerprint.production_ci===publication.production_ci&&JSON.stringify(r.publication_evidence)===JSON.stringify(publication),'unbound publication or fingerprint '+r.id);
  need(text(r.stimulus)&&text(r.respuesta_esperada)&&text(r.explicacion_verificada)&&text(r.variation_justification)&&Array.isArray(r.objective_ids)&&r.objective_ids.length>0&&Array.isArray(r.evidence_refs)&&r.evidence_refs.length>0&&r.oraculo_independiente.status==='VERIFIED'&&r.oraculo_independiente.mismatches===0,'incomplete native ledger record '+r.id);
 }
 return {records,new_pass:seen.size,prior_pass:index.counts.registered_pass,total_pass:index.counts.registered_pass+seen.size};
}

// R99 individual decisions become native receipts only on exact published-model
// identity. The assembler remains non-promoting; ledger admission is separate.
export function operationsR99Receipts(context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical','wrong R99 scope');
 const path='qa/certification/rdg/evidence/MAT-ARIT-01-R99-adjudicated.json',bytes=read(path);
 need(blob(bytes)==='1874cd0e311a584fc84a520afcbaecdfccba3d38','changed R99 source');
 const e=JSON.parse(bytes),contract=JSON.parse(read('qa/certification/rdg/contracts/MAT-ARIT-01-R4.json'));
 const dependencies=contract.dependency_hashes;
 need(e.scope===context.scope&&e.criteria_revision==='7.9'&&e.authority==='INDIVIDUAL_ADJUDICATION_PREACTIVATION_NO_PASS'&&e.records.length===62&&e.summary.eligible===54&&Object.values(e.sources).every(x=>x.conclusion==='success'),'invalid R99 evidence');
 const eligible=e.records.filter(r=>r.activation_decision==='ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION');
 need(eligible.length===54&&new Set(eligible.map(r=>r.id)).size===54,'invalid R99 cohort');
 return eligible.flatMap(r=>{
  need(r.oracle_status==='VERIFIED'&&r.semantic_status==='REVIEW'&&hex(r.candidate_sha256)&&r.local.exact.length===0&&r.bilateral.exact.length===0&&r.causal.length===6&&r.causal.every(x=>x.match===true&&x.computed===x.option)&&Object.keys(r.rubric).sort().join('')==='ABCDEFGH','invalid R99 record '+r.id);
  return Object.entries(r.rubric).map(([criterion,v])=>{
   need(Number.isInteger(v.score)&&v.score>=3&&v.score<=4&&text(v.reason),'insufficient R99 criterion '+r.id);
   return {receipt_id:r.id+':r99:'+criterion,id:r.id,content_sha256:r.candidate_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason:v.reason,score:v.score,source_ref:path,source_sha256:sha(bytes),...(criterion==='B'?{oracle_status:'VERIFIED'}:{})};
  });
 });
}

// R113 individual review of R101 successors. Old/live predecessor hashes
// cannot acquire the candidate's decisions. No activation or PASS here.
export function operationsR113Receipts(context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical','wrong R113 scope');
 const path='qa/certification/rdg/evidence/MAT-ARIT-01-R113-R101-individual.json',bytes=read(path);
 need(blob(bytes)==='b11ff78e806d7347106dcc01f366382006f6a38d','changed R113 review source');
 const e=JSON.parse(bytes),dependencies=JSON.parse(read('qa/certification/rdg/contracts/MAT-ARIT-01-R4.json')).dependency_hashes;
 need(e.authority==='INDIVIDUAL_R101_REVIEW_NO_PASS'&&e.criteria_revision==='7.9'&&e.scope===context.scope&&e.local.run===46735533404&&e.local.job===142958250173&&e.local.conclusion==='success'&&e.bilateral.run===46732820551&&e.bilateral.job===142948531968&&e.bilateral.conclusion==='success'&&e.records.length===8&&new Set(e.records.map(r=>r.id)).size===8&&e.summary.new_pass===0,'invalid R113 evidence');
 return e.records.flatMap(r=>{
  need(r.semantic_status==='REVIEW'&&r.oracle_status==='VERIFIED'&&hex(r.content_sha256)&&r.local.exact.length===0&&r.local.structural.length===0&&r.bilateral.exact.length===0&&r.bilateral.structural.length===0&&r.local.appearances>0&&r.local.max_same_operation<=3&&r.ui_paths===(r.mode==='quiz'?4:16)&&Object.keys(r.rubric).sort().join('')==='ABCDEFGH','invalid R113 record '+r.id);
  need(r.activation_decision===(r.rubric.F.score>=3?'ELIGIBLE_PENDING_ACTIVATION':'REPAIR_F'),'R113 F inconsistency');
  return Object.entries(r.rubric).map(([criterion,v])=>{
   need(Number.isInteger(v.score)&&v.score>=2&&v.score<=4&&text(v.reason)&&(criterion==='F'||v.score>=3),'invalid R113 criterion '+r.id);
   return {receipt_id:r.id+':r113:'+criterion,id:r.id,content_sha256:r.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason:v.reason,score:v.score,source_ref:path,source_sha256:sha(bytes),...(criterion==='B'?{oracle_status:'VERIFIED'}:{})};
  });
 });
}

// R126: individual review of the three R119 successors; activation remains separate.
export function operationsR126Receipts(context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical','wrong R126 scope');
 const path='qa/certification/rdg/evidence/MAT-ARIT-01-R126-R119-individual.json',bytes=read(path),e=JSON.parse(bytes),dependencies=JSON.parse(read('qa/certification/rdg/contracts/MAT-ARIT-01-R4.json')).dependency_hashes;
 need(e.authority==='INDIVIDUAL_R119_REVIEW_NO_PASS'&&e.criteria_revision==='7.9'&&e.scope===context.scope&&e.local.run===46764986914&&e.local.job===143063190024&&e.local.conclusion==='success'&&e.bilateral.run===46757785228&&e.bilateral.job===143037975697&&e.bilateral.conclusion==='success'&&e.records.length===3&&new Set(e.records.map(r=>r.id)).size===3&&e.summary.new_pass===0,'invalid R126 evidence');
 return e.records.flatMap(r=>{
  need(r.semantic_status==='REVIEW'&&r.oracle_status==='VERIFIED'&&hex(r.content_sha256)&&r.local.hash===r.content_sha256&&r.bilateral.hash===r.content_sha256&&r.local.exact.length===0&&r.local.structural.length===0&&r.bilateral.exact.length===0&&r.bilateral.structural.length===0&&r.local.appearances>0&&r.local.max_same_operation<=3&&r.ui_paths===(r.mode==='quiz'?4:16)&&Object.keys(r.rubric).sort().join('')==='ABCDEFGH'&&r.activation_decision==='ELIGIBLE_PENDING_ACTIVATION','invalid R126 record '+r.id);
  return Object.entries(r.rubric).map(([criterion,v])=>{need(Number.isInteger(v.score)&&v.score>=3&&v.score<=4&&text(v.reason),'invalid R126 criterion '+r.id);return {receipt_id:r.id+':r126:'+criterion,id:r.id,content_sha256:r.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.9',dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason:v.reason,score:v.score,source_ref:path,source_sha256:sha(bytes),...(criterion==='B'?{oracle_status:'VERIFIED'}:{})};});
 });
}

// ADM v1.4: two explicitly versioned criterion histories, no blanket PASS migration.
export function validCriterionRevisions(record){
 if(record.criteria_revision==='7.9')return true;
 if(!['7.10','7.11'].includes(record.criteria_revision)||!record.criterion_revisions||Object.keys(record.criterion_revisions).sort().join('')!=='ABCDEFGH')return false;
 const allowed=record.criteria_revision==='7.10'?['7.9','7.10']:['7.9','7.10','7.11'];
 return criteria.every(k=>allowed.includes(record.criterion_revisions[k])&&(!['F','G'].includes(k)||record.criterion_revisions[k]!=='7.9'));
}
export function operationsR127Receipts(context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','wrong R127 scope');
 const path='qa/certification/rdg/evidence/MAT-ARIT-01-R127-F710.json',bytes=read(path),e=JSON.parse(bytes),src=read(e.source_path),prior=JSON.parse(src),deps=JSON.parse(read('qa/certification/rdg/contracts/MAT-ARIT-01-R4.json')).dependency_hashes;
 need(e.authority==='INDIVIDUAL_F710_REVIEW_NO_PASS'&&e.criteria_revision==='7.10'&&e.scope===context.scope&&e.source_blob==='97f0fb3cac623a0d3c08d24dfa90f574d580401f'&&blob(src)===e.source_blob&&e.records.length===12&&new Set(e.records.map(x=>x.id)).size===12&&e.new_pass===0,'invalid R127 review');
 return e.records.map(r=>{const p=prior.records.find(x=>x.id===r.id);need(p&&p.hash===r.content_sha256&&p.prompt===r.prompt&&p.F.score===2&&r.score===3&&text(r.reason)&&p.level===r.level&&p.operation===r.operation,'invalid R127 identity');return {receipt_id:r.id+':r127:F',id:r.id,content_sha256:r.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:deps,criterion:'F',kind:'INDIVIDUAL_CRITERION',reason:r.reason,score:3,source_ref:path,source_sha256:sha(bytes)};});
}

// Explicit F/G re-review of the three R126 exact individual decisions under v1.4.
// They already met the stricter rule; the new decisions retain their substantive evidence.
export function operationsR130Receipts(context,read=path=>readFileSync(path)){
 need(context.criteria_revision==='7.10','R130 requires current policy');
 return operationsR126Receipts(context,read).filter(r=>['F','G'].includes(r.criterion)).map(r=>({...r,receipt_id:r.id+':r130:'+r.criterion,criteria_revision:'7.10',reason:r.reason+(r.criterion==='F'?' Revisión 7.10: carga relativa pertinente, sin exigir novedad cognitiva.':' Revisión 7.10: estímulo y decisión propios contrastados, no duplicado material; no se exige novedad ilimitada.')}));
}

 // R134 consumes individual G/H decisions from exact R124 and R129 logs.
 // The predecessor hash never inherits these decisions.
 export function operationsR134Receipts(context,read=path=>readFileSync(path)){
  need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','wrong R134 scope');
  const path='qa/certification/rdg/evidence/MAT-ARIT-01-R134-R123-GH.json',bytes=read(path),e=JSON.parse(bytes),dependencies=JSON.parse(read('qa/certification/rdg/contracts/MAT-ARIT-01-R4.json')).dependency_hashes;
  need(e.authority==='INDIVIDUAL_R123_GH_REVIEW_NO_PASS'&&e.criteria_revision==='7.10'&&e.scope===context.scope&&e.local.head==='594767a9f965be5fb4398450ecb728f628a4d9d7'&&e.local.run===46764986914&&e.local.job===143063190024&&e.local.conclusion==='success'&&e.bilateral.head==='f707043fba5c3f7019148ec2f1b8426b88cc9606'&&e.bilateral.run===46783607058&&e.bilateral.job===143127827599&&e.bilateral.conclusion==='success'&&e.records.length===15&&new Set(e.records.map(x=>x.id)).size===15&&e.new_pass===0,'invalid R134 evidence');
  return e.records.flatMap(r=>{
   need(hex(r.content_sha256)&&r.local.id===r.id&&r.local.hash===r.content_sha256&&r.local.mode==='clasificar'&&r.local.fields.length===2&&r.local.exact.length===0&&r.local.appearances>0&&r.local.max_same_operation>0&&r.local.max_same_operation<=3&&r.ui_paths===8&&r.semantic_status==='REVIEW'&&r.bilateral.length===2&&new Set(r.bilateral.map(x=>x.scope)).size===2&&r.bilateral.every(x=>x.id===r.id&&x.hash===r.content_sha256&&x.exact.length===0&&x.structural.length===0&&JSON.stringify(x.fields)===JSON.stringify(r.local.fields))&&Object.keys(r.rubric).sort().join('')==='GH','invalid R134 identity '+r.id);
   return Object.entries(r.rubric).map(([criterion,v])=>{need(v.score===3&&text(v.reason),'invalid R134 assessment');return {receipt_id:r.id+':r134:'+criterion,id:r.id,content_sha256:r.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason:v.reason,score:3,source_ref:path,source_sha256:sha(bytes)};});
  });
 }

// R155: assisted disciplinary review of the exact 146 outstanding R144 IDs.
// Source R153 CI 46806842940, job 143206884196, artifacts 15568518184
// (native queue) and 15568996954 (R57 full models). 144 current models match
// R57; the other two match the exact R82 reviewed successor payloads.
// The reviewed cohort fingerprint is independent of current live models.
// A/F/D are independent decisions; B/C/E/G/H and admission remain separate.
const R155_DESIGNS={
 'prioridad-de-operaciones':[['OP-01'],'principiante','A2','Suma agrupada antes del producto; dos operaciones dependientes, alcance básico.'],
 'modificar-parentesis-y-factor':[['OP-02'],'intermedio','A4','Actualiza sumando y factor por separado, luego suma y multiplica; interpretación de dos condiciones, no mera magnitud.'],
 'division-producto-izquierda-derecha':[['OP-01'],'principiante','A3','División y producto de igual prioridad de izquierda a derecha, después resta.'],
 'enteros-desplazamiento-signos':[['OP-01'],'principiante','A1/A11','Interpreta posición negativa y dos desplazamientos orientados, distingue posición de distancia.'],
 'precedencia-sin-parentesis':[['OP-01'],'principiante','A2','Producto antes de suma, sin agrupación implícita.'],
 'cambio-contextual-inventario':[['OP-02'],'intermedio','A4/A18','Retiro de cajas y cambio de contenido independientes, multiplica las cantidades actualizadas.'],
 'inventario-flujos-independientes':[['OP-02'],'intermedio','A18/A19','Dos productos de cantidades y diferencia neta, distingue paquetes de unidades.'],
 'reparto-neto-exacto':[['OP-02'],'intermedio','A19','Total, retiro y reparto: combina dos productos, resta y divide el resto.'],
 'raiz-producto-suma-resta':[['OP-01','OP-04'],'intermedio','A3/A6','Raíz principal y producto antes de combinar suma y resta; dos precedencias coordinadas.'],
 'distributiva-signo-negativo':[['OP-03'],'avanzado','A5','Distribuye, cancela productos iguales con signo opuesto y conserva signo negativo del término restante.'],
 'factor-comun-dos-grupos':[['OP-03'],'avanzado','A14','Agrupa cuatro productos, identifica diferencia común y combina factores.'],
 'diferencia-productos-no-identicos':[['OP-03'],'avanzado','A5/A15','Contrasta agrupaciones diferentes y resta el segundo producto completo; no cancela sin identidad.'],
 'raiz-producto-cociente-agrupado':[['OP-01','OP-04'],'avanzado','A2/A3/A6/A9','Coordina raíz, paréntesis, producto y cociente antes de combinar signos.'],
 'producto-negativo-y-suma':[['OP-01'],'principiante','A12','Aplica signo del producto y suma; tercer blanco distingue magnitud de signo.'],
 'cero-dividido-por-no-cero':[['OP-01'],'principiante','A2/A3','Reconoce diferencia nula, división por no cero y suma; C/G deben examinar por separado el atajo de clave visible y decisiones correlacionadas.'],
 'comparar-cambios-compensados':[['OP-02'],'intermedio','A17','Compara estados original y modificado con diferencia orientada; evalúa también factor y suma originales.'],
 'reconstruir-cantidad-por-grupo':[['OP-02'],'intermedio','A7','Invierte retiro y reparte el total inicial; distingue la cantidad que debe agregarse.'],
 'cancelacion-cruzada-de-productos':[['OP-03'],'avanzado','A15','Distribuye ambos grupos, aplica signo exterior y reconoce productos cruzados opuestos.'],
 'dos-raices-en-producto-agrupado':[['OP-01','OP-04'],'avanzado','A20','Dos raíces principales y grupos, producto y resta final; evalúa cada grupo.'],
 'completar-igualdad-distributiva':[['OP-03'],'avanzado','A8','Evalúa lados conocidos, resta para completar igualdad; incógnita acotada a operaciones aritméticas.'],
 'factor-desconocido-tras-cancelar':[['OP-03'],'avanzado','A16','Cancela producto común y divide por factor no nulo para completar igualdad.'],
 'raiz-racional-resta-agrupada':[['OP-04'],'avanzado','A6/A9','Raíz racional exacta, unidad común y resta de grupo con signos.'],
 'distribuir-sobre-raiz-racional':[['OP-04'],'avanzado','A6/A9','Raíz racional, diferencia agrupada, multiplicación exterior y suma fraccionaria.'],
 'resta-anidada-distributiva':[['OP-01'],'avanzado','A13','Agrupación anidada, producto y signo de resta exterior; transferencia con diferencia interior negativa. No acredita por sí sola justificar equivalencia OP-03.']
};
export function operationsR155Receipts(index,models,context,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R155 scope');
 const root='qa/certification/rdg/',front=JSON.parse(read(root+'continuity-v144.json')).fronts[0],contract=JSON.parse(read(front.contract_path));
 need(contract.status==='RDG_READY'&&JSON.stringify(context.dependencies)===JSON.stringify(contract.dependency_hashes),'R155 contract');
 for(const [path,h] of Object.entries(contract.dependency_hashes))need(sha(read(path))===h,'R155 changed dependency '+path);
 const selected=front.selection_paths.flatMap(p=>JSON.parse(read(p)).items),passed=new Set(front.ledger_paths.flatMap(p=>JSON.parse(read(p)).records.filter(r=>r.semantic_status==='PASS_SEMANTIC').map(r=>r.id)));
 const reviewed=selected.filter(r=>!passed.has(r.id)).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 need(selected.length===450&&passed.size===304&&reviewed.length===146&&sha(JSON.stringify(reviewed.map(r=>[r.id,r.content_sha256])))==='7e6dc626fce5ef3fe39b9508ee471cf6d3387084d0e0c5f5105c1f863fa9dbba','R155 frozen reviewed cohort mismatch');
 const source_ref=root+'adjudication.mjs',source_sha256=sha(read(source_ref)),current=new Map(index.entries.map(e=>[e.id,e])),receipts=[];
 for(const r of reviewed){
  const e=current.get(r.id),q=models.get(r.id);
  if(!e||e.queue!=='REVISION_SEMANTICA'||e.content_sha256!==r.content_sha256||e.live_content_sha256!==r.content_sha256||!q||sha(JSON.stringify(q))!==r.content_sha256)continue;
  const design=R155_DESIGNS[q.operation];need(design&&q.level===design[1]&&q.topic==='Aritmética'&&q.subtopic==='Operaciones'&&q.source==='GUIA-PRE-U-UNAH-2026:p6','R155 reviewed design mismatch '+r.id);
  const [objectives,level,sections,rationale]=design,old=JSON.stringify([...r.objective_ids].sort()),mapped=JSON.stringify([...objectives].sort());
  const add=(criterion,reason)=>receipts.push({receipt_id:r.id+':r155:'+criterion,id:r.id,content_sha256:r.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:contract.dependency_hashes,criterion,kind:'INDIVIDUAL_CRITERION',reason,score:3,source_ref,source_sha256});
  // No overwrite of the disputed A for the two nested-subtraction IDs;
  // first reconcile their frozen OP-03 selection with the observed OP-01.
  if(old===mapped)add('A',objectives.join('/')+'; Repaso R4 '+sections+'. Guía UNAH 2026 p. física 7 y anclas cualitativas 54/56/58/61. '+rationale+' Estímulo exacto: '+q.prompt);
  add('F',level+'; carga relativa 7.10: '+rationale+' Estímulo exacto: '+q.prompt+' Modalidad '+q.mode+'. No supone equivalencia psicométrica ni concede G por variación de parámetros.');
  if(q.operation==='resta-anidada-distributiva')continue; // D already assessed in R82
  need(typeof q.prompt==='string'&&q.prompt.trim().length>15&&!q.visual,'R155 textual scope');
  const visible=q.mode==='clasificar'?q.assertions.map(a=>a.text):q.mode==='construir'?q.steps.map(s=>s.label):q.mode==='quiz'?q.options:[];
  need(visible.length===(q.mode==='clasificar'?3:q.mode==='construir'?2:4)&&new Set(visible).size===visible.length&&visible.every(text),'R155 visible decision shape '+r.id);
  add('D','Datos explícitos, agrupación y condiciones delimitadas en «'+q.prompt+'». Decisiones visibles: '+visible.join(' | ')+'. Sin información gráfica imprescindible omitida. C/E y originalidad se revisan por separado.');
 }
 return receipts;
}

 // R157: review UI accessibility and actual response paths with exact live
 // payload and shared UI dependency pins. No cross-product receipt or PASS.
 export function operationsR157Receipts(index,models,context,prior,read=path=>readFileSync(path)){
  need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R157 scope');
  const path='qa/certification/rdg/evidence/MAT-ARIT-01-R157-ui-receipts.json',bytes=read(path),e=JSON.parse(bytes);
  need(e.authority==='R157_REVIEWED_UI_RECEIPTS_NO_PASS'&&e.repository===context.repository&&e.scope===context.scope&&e.source.head==='cc31361632f0ff2e090ae7ffb67f47b379accbed'&&e.source.run===46808614150&&e.source.job===143212840162&&e.source.browser_job===143212840497&&e.source.conclusion==='success'&&e.records.length===257&&new Set(e.records.map(r=>r.id)).size===257,'R157 provenance');
  for(const [p,h] of Object.entries(e.git_blob_dependencies))need(blob(read(p))===h,'R157 stale UI dependency '+p);
  const byId=new Map(e.records.map(r=>[r.id,r])),current=new Map(prior.records.map(r=>[r.id,r])),out=[];
  for(const x of index.entries){
   if(x.queue!=='REVISION_SEMANTICA'||x.live_content_sha256!==x.content_sha256||current.get(x.id)?.criteria.H.status!=='MISSING')continue;
   const q=models.get(x.id),r=byId.get(x.id);
   if(!q||!r||r.content_sha256!==x.content_sha256||sha(JSON.stringify(q))!==r.content_sha256||q.visual||r.semantic_pass!==0)continue;
   const expected=q.mode==='quiz'?4:q.mode==='construir'?7:q.mode==='clasificar'?(r.routes===8?8:2):0;
   need(expected>0&&r.routes===expected,'R157 UI path mismatch '+x.id);
   const visible=q.mode==='clasificar'?q.assertions.map(a=>a.text):q.mode==='construir'?q.steps.map(s=>s.label):q.options;
   need(visible.every(text),'R157 empty visible choice '+x.id);
   const reason='R75 '+r.routes+' trayectorias exactas por hash: '+(q.mode==='clasificar'?'todas correctas y todas invertidas (cada decisión y su devolución textual); no se afirma exhaustividad combinatoria.':'trayectoria correcta y cada alternativa incorrecta aislada; devolución textual y continuación.')+' Componente revisado: botones nativos nombrados, encabezado de ejercicio, resultado textual, aria-live polite y botón Continuar. Estímulo sin figura imprescindible: '+q.prompt+'; decisiones '+visible.join(' | ')+'. M4 compartido, no lector de pantalla ni dispositivo físico.';
   out.push({receipt_id:x.id+':r157:H',id:x.id,content_sha256:x.content_sha256,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion:'H',kind:'INDIVIDUAL_CRITERION',reason,score:3,source_ref:path,source_sha256:sha(bytes)});
  }
  return out;
 }

// R159 reviewed all 116 exact visible models recovered from R57 artifact
// 15570186022 and R155 queue 15570156039. Each worked explanation's
// arithmetic was reconstructed independently from its visible operands;
// 116/116 complete texts matched. R156 CI 46810126740 job 143217961329
// verified 113/116 causal alternative sets; 3 ambiguous fallbacks remain.
// Review applies to the frozen cohort only, not subsequent content.
export function operationsR159Receipts(index,models,context,prior,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R159 scope');
 const path='qa/certification/rdg/adjudication.mjs',source_sha256=sha(read(path));
 const fixed=JSON.parse(read('qa/certification/rdg/continuity-v144.json')).fronts[0],passed=new Set(fixed.ledger_paths.flatMap(p=>JSON.parse(read(p)).records.filter(r=>r.semantic_status==='PASS_SEMANTIC').map(r=>r.id)));
 const reviewed=fixed.selection_paths.flatMap(p=>JSON.parse(read(p)).items).filter(e=>!passed.has(e.id)&&models.get(e.id)?.mode!=='clasificar').map(e=>[e.id,e.content_sha256]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 need(reviewed.length===116&&sha(JSON.stringify(reviewed))==='750a216c3100c425a6fbdb44f614cdbf2c5245d9cdad6f3f889ec49bc3e1f486','R159 frozen worked review mismatch');
 const ds=new Map(prior.records.map(d=>[d.id,d])),out=[];
 for(const [id,hash] of reviewed){
  const q=models.get(id),d=ds.get(id);
  if(!q||sha(JSON.stringify(q))!==hash||d.native_queue!=='REVISION_SEMANTICA'||!d.live_current||d.criteria.B.oracle_status!=='VERIFIED'||d.criteria.H.status!=='ASSESSED_SUFFICIENT')continue;
  const r=adjudicateR156Alternatives(q);
  if(!r.valid)continue;
  const solved=solveVisiblePrompt(q.prompt).value,formula=q.formula.split('=').map(canonicalValue);
  need(formula.length>=2&&formula.every(v=>v===solved)&&canonicalValue(q.expected)===solved,'R159 worked equality mismatch '+id);
  const choices=q.mode==='quiz'?[q.options]:q.steps.map(s=>s.choices);
  need(choices.every(s=>s.length===4&&new Set(s.map(canonicalValue)).size===4),'R159 ambiguous options '+id);
  if(q.mode==='quiz'&&(q.prompt.replace(/[−–—]/g,'-').match(/-?\d+/g)??[]).includes(solved))continue;
  const errors=r.rows.map(z=>z.kind+' '+z.option+': '+z.reason+' → '+z.computed).join(' | ');
  for(const [criterion,reason] of [['C','Alternativas no equivalentes; cada distractor reconstruido como error plausible. Orden de alternativas permutado por ronda. '+errors],['E','Revisión individual congelada R159 de la solución, pasos intermedios y regla: '+q.explanation+' Igualdad comprobada '+q.formula+'. Devolución causal R156/R75: '+errors]]){
   if(d.criteria[criterion].status!=='MISSING')continue;
   out.push({receipt_id:id+':r159:'+criterion,id,content_sha256:hash,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion,kind:'INDIVIDUAL_CRITERION',reason,score:3,source_ref:path,source_sha256});
  }
 }
 return out;
}
