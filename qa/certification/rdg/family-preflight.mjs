// Preventive authoring checks. No active bank, no RDG_READY, no PASS.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {evaluateVisibleExpression} from './visible-operation-oracle.mjs';
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=x=>typeof x==='string'&&x.trim().length>0;
const sha=x=>createHash('sha256').update(x).digest('hex');
const blob=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const unique=a=>new Set(a).size===a.length;
// Strict affine grammar only. At x=0 and x=1 two affine expressions
// coincide iff their constant and slope coincide. Unsupported syntax fails closed.
const affineInput=/^-?\d+×\(□[+-]\d+\)[+-]\d+×\(□[+-]\d+\)$/;
const affineOption=/^(?:-?(?:\d+×)?□(?:[+-]\d+)?|-?\d+)$/;
const at=(s,n)=>evaluateVisibleExpression(s,[BigInt(n),1n]).map(String).join('/');
export function mathKey(stimulus,options){
 need(affineInput.test(stimulus)&&options.every(x=>affineOption.test(x)),'unsupported affine family or numeric-only prompt');
 const signatures=options.map(s=>[at(s,0),at(s,1)].join('|'));
 need(unique(signatures),'equivalent math options');
 const target=[at(stimulus,0),at(stimulus,1)].join('|');
 const matches=signatures.flatMap((s,i)=>s===target?[i]:[]);
 need(matches.length===1,'no unique mathematical answer');
 return matches[0];
}
// Explicit model has only two supported diagnostic features. Options are
// full statements, not internal labels. This is a bounded model, not biology generally.
const cellChoices=['A procariota; B eucariota','A eucariota; B procariota','Ambas eucariotas','Ambas procariotas'];
const cellFeatures={
 'ADN sin envoltura nuclear; membrana y ribosomas presentes':'P',
 'ADN dentro de núcleo membranoso; membrana y ribosomas presentes':'E'
};
export function cellKey(stimulus,options){
 const m=/^Modelo A: (.+)\. Modelo B: (.+)\.$/.exec(stimulus);
 need(m&&Object.hasOwn(cellFeatures,m[1])&&Object.hasOwn(cellFeatures,m[2]),'unsupported cellular evidence');
 need(options.length===4&&unique(options)&&options.every(x=>cellChoices.includes(x)),'ambiguous cell options');
 const pair=cellFeatures[m[1]]+cellFeatures[m[2]];
 const wanted=cellChoices[['PE','EP','EE','PP'].indexOf(pair)];
 return options.indexOf(wanted);
}
export function preflightFamilies(registry,read=path=>readFileSync(path)){
 need(registry.authority==='AUTHORING_CANDIDATE_ONLY'&&Array.isArray(registry.families)&&registry.families.length>0,'unsupported authoring authority');
 const families=new Set(),ids=new Set(),stimuli=new Set(),results=[];
 for(const f of registry.families){
  need(text(f.id)&&!families.has(f.id)&&text(f.plan_path)&&/^[0-9a-f]{40}$/.test(f.plan_blob),'invalid family or plan pin');
  families.add(f.id);
  const bytes=read(f.plan_path);need(blob(bytes)===f.plan_blob,'stale family plan');
  const plan=JSON.parse(bytes);
  need(plan.block_id===f.block_id,'wrong family block');
  const route=plan.route_specs.find(r=>JSON.stringify([r.scope.area,r.scope.topic,r.scope.subtopic])===JSON.stringify([f.scope.area,f.scope.topic,f.scope.subtopic]));
  need(route,'wrong family scope');
  const objective=route.objectives.find(o=>o.id===f.objective_id);
  need(objective&&objective.source_refs.length&&objective.source_refs.every(s=>route.sources.some(r=>r.source_id===s)),'unbound family objective');
  need(route.games.some(g=>g.mode===f.mode&&g.level===f.level&&g.objective_ids.includes(f.objective_id)),'family outside curricular cell');
  const profile=route.external_research.profiles.find(p=>p.level===f.level);
  need(profile&&text(f.cognitive_requirement)&&text(f.excluded_shortcut)&&text(f.variation_axis)&&text(f.oracle_limit),'incomplete preventive design');
  need(Array.isArray(f.error_codes)&&f.error_codes.length>=3&&f.error_codes.every(text)&&unique(f.error_codes),'invalid family error model');
  need(Array.isArray(f.witnesses)&&f.witnesses.length>=2,'at least two distinct authoring witnesses');
  const decisions=new Set(),rows=[];
  for(const w of f.witnesses){
   need(text(w.id)&&!ids.has(w.id)&&text(w.stimulus)&&text(w.question)&&text(w.decision)&&!decisions.has(w.decision),'duplicate or missing witness decision');
   ids.add(w.id);decisions.add(w.decision);
   const stimulus=norm(w.stimulus);need(!stimuli.has(stimulus),'duplicate authoring stimulus');stimuli.add(stimulus);
   // Exact screen against already-guided and transfer prompts in the pinned plan.
   const visible=norm(w.stimulus+' '+w.question);
   need(![...route.activities,...route.transfer_tasks].some(x=>norm(x.prompt)===visible||norm(x.prompt)===stimulus),'witness repeats pinned plan stimulus');
   need(Array.isArray(w.options)&&w.options.length===4&&w.options.every(text)&&unique(w.options.map(norm)),'four distinct options required');
   need(Number.isInteger(w.key)&&w.key>=0&&w.key<4&&text(w.correct_feedback),'missing author feedback');
   need(Array.isArray(w.errors)&&w.errors.length===3&&unique(w.errors.map(x=>x.index))&&unique(w.errors.map(x=>x.code))&&w.errors.every(x=>Number.isInteger(x.index)&&x.index>=0&&x.index<4&&x.index!==w.key&&f.error_codes.includes(x.code)&&text(x.feedback)),'missing or invalid causal distractor coverage');
   let oracle_status='REVIEW_REQUIRED';
   if(f.oracle_kind==='AFFINE_IDENTITY'){
    need(w.question==='¿Qué expresión es equivalente para todo entero □?','universal equivalence must be explicit');
    need(mathKey(w.stimulus,w.options)===w.key,'math key disagrees with independent oracle');oracle_status='BOUNDED_CHECK_OK';
   }else if(f.oracle_kind==='CELL_MODEL'){
    need(w.question==='¿Cómo se clasifican ambos modelos?','wrong cell decision');
    need(cellKey(w.stimulus,w.options)===w.key,'cell key disagrees with bounded model');oracle_status='BOUNDED_CHECK_OK';
   }else if(f.oracle_kind==='READING_EVIDENCE'){
    need(Array.isArray(w.evidence_quotes)&&w.evidence_quotes.length>=2&&unique(w.evidence_quotes)&&w.evidence_quotes.every(q=>text(q)&&w.stimulus.includes(q))&&text(w.reasoning),'reading requires visible evidence and reasoning');
    // A quoted sentence does not mechanically establish semantic entailment.
   }else throw Error('unsupported family oracle');
   rows.push({id:w.id,content_sha256:sha(JSON.stringify(w)),oracle_status,semantic_status:'REVIEW'});
  }
  results.push({id:f.id,scope:f.scope,objective_id:f.objective_id,level:f.level,mode:f.mode,plan_sha256:sha(bytes),
    source_refs:objective.source_refs,calibration:profile.phuma_relation,records:rows});
 }
 return {authority:'AUTHORING_PREFLIGHT_ONLY_NO_PASS_NO_REUSE',families:results,witnesses:ids.size,
  bounded_checks:results.flatMap(f=>f.records).filter(r=>r.oracle_status==='BOUNDED_CHECK_OK').length,
  semantic_pass:0,activation_authorized:false,limitations:'Structural and bounded oracle preflight only; semantic difficulty, originality beyond exact pinned-plan screen, A-H, RDG and publication remain independent.'};
}
