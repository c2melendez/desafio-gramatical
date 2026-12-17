// Structural validator; not a disciplinary review or approval.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const key=s=>JSON.stringify([s.area,s.topic,s.subtopic]);
const need=(x,msg)=>{if(!x)throw Error(msg)};
export function shape(value,schema,path='$'){
 if('const' in schema)need(value===schema.const,path+': const');
 if(schema.enum)need(schema.enum.includes(value),path+': enum');
 if(schema.type==='object'){
  need(value&&typeof value==='object'&&!Array.isArray(value),path+': object');
  for(const k of schema.required??[])need(Object.hasOwn(value,k),path+': missing '+k);
  for(const [k,v] of Object.entries(value)){need(schema.additionalProperties!==false||Object.hasOwn(schema.properties,k),path+': unknown '+k);if(schema.properties?.[k])shape(v,schema.properties[k],path+'.'+k);}
 }
 if(schema.type==='array'){need(Array.isArray(value)&&value.length>=(schema.minItems??0),path+': array length');value.forEach((x,i)=>shape(x,schema.items,path+'['+i+']'));}
 if(schema.type==='string'){need(typeof value==='string'&&value.trim().length>=(schema.minLength??0),path+': string');if(schema.pattern)need(new RegExp(schema.pattern).test(value),path+': pattern');}
 if(schema.type==='integer')need(Number.isInteger(value)&&value>=(schema.minimum??-Infinity),path+': integer');
}
const unique=(a,label)=>{need(new Set(a).size===a.length,'duplicate '+label);return new Set(a)};
const equalSets=(a,b)=>a.size===b.size&&[...a].every(x=>b.has(x));
export function validateArchitecture(a,ctx,schemas){
 shape(a,schemas.arch);
 need(a.catalog_sha256===ctx.catalogHash&&a.source_manifest_sha256===ctx.sourceHash,'stale architecture inputs');
 const all=unique(a.blocks.flatMap(b=>b.subtopics.map(key)),'architecture subtopic');
 need(equalSets(all,new Set(ctx.rows.map(key))),'architecture must cover real catalog exactly');
 unique(a.components.map(c=>c.id),'component');
 const seen=new Set();
 for(const b of a.blocks){need(!seen.has(b.block_id),'duplicate block');need(b.depends_on.every(d=>seen.has(d)),'dependency must precede block');seen.add(b.block_id);}
 return true;
}

const UNI_PHASES=['DIAGNOSTICAR','PREDECIR','EXPLORAR_RAZONAR','EXPLICAR_FORMALIZAR','PRACTICAR_CON_APOYOS','RETIRAR_APOYOS','TRANSFERIR','REPASAR'];
const UNI_CRITERIA=['learning','cognitive_load','evidence','accessibility','cost','verifiability'];
const meaningful=(x,label)=>need(typeof x==='string'&&x.trim().length>0,label+' required');
export function validateUniReview(r){
 const u=r.uni_review;need(u&&u.policy==='REPASO-UNI-1.0','UNI profile required');
 need(u.source?.repository==='c2melendez/Academia_Play'&&u.source.path==='sistema-maestro/PROMPT_MAESTRO.md'&&/^[a-f0-9]{40}$/.test(u.source.blob),'UNI source provenance');
 need(Array.isArray(u.research)&&u.research.length>0,'UNI research required');
 const research=unique(u.research.map(x=>x.id),'UNI research ID');
 for(const x of u.research){
  need(['CONSULTED','NOT_VERIFIED'].includes(x.status),'UNI research status');
  for(const f of ['id','topic','decision','limitations'])meaningful(x[f],'UNI research '+f);
  if(x.status==='CONSULTED'){
   need(/^https?:\/\//.test(x.url??''),'UNI consulted URL');
   for(const f of ['date','study_type','population','context','findings','contradictions','confidence'])meaningful(x[f],'UNI research '+f);
  }
 }
 const objectives=new Set(r.objectives.map(x=>x.id));
 need(Array.isArray(u.profiles)&&u.profiles.length>0,'UNI profiles required');
 const mapped=new Set();
 unique(u.profiles.map(x=>x.id),'UNI family');
 for(const p of u.profiles){
  meaningful(p.id,'UNI family');need(Array.isArray(p.objective_ids)&&p.objective_ids.length&&p.objective_ids.every(x=>objectives.has(x)),'UNI unknown objective');
  p.objective_ids.forEach(x=>mapped.add(x));
  for(const f of ['observable','depth','diagnosis','recovery','return_path','clarity','feedback','worked_example','fading','independent_oracle','transfer','review','progress','hypothesis','indicator','representation','representation_limit','sequence_rationale'])meaningful(p[f],'UNI '+f);
  need(Array.isArray(p.nodes),'UNI nodes');
  const nodes=unique(p.nodes.map(x=>x.id),'UNI node');
  for(const n of p.nodes){
   need(['PREREQUISITO','FUNDAMENTO','PUENTE_CONCEPTUAL','COMPETENCIA_CURRICULAR','TRANSFERENCIA'].includes(n.type),'UNI node type');
   for(const f of ['id','description','depth','provenance'])meaningful(n[f],'UNI node '+f);
   if(n.type==='PREREQUISITO')need(['ESSENTIAL','CONVENIENT'].includes(n.necessity),'UNI prerequisite necessity');
  }
  for(const t of ['PREREQUISITO','FUNDAMENTO','PUENTE_CONCEPTUAL','COMPETENCIA_CURRICULAR','TRANSFERENCIA'])need(p.nodes.some(n=>n.type===t),'UNI missing node '+t);
  need(Array.isArray(p.links)&&p.links.length>0,'UNI links');
  for(const l of p.links){need(nodes.has(l.from)&&nodes.has(l.to)&&l.from!==l.to,'UNI link endpoints');meaningful(l.reason,'UNI link reason');meaningful(l.provenance,'UNI link provenance');}
  const reachable=new Set(p.nodes.filter(n=>n.type==='PREREQUISITO').map(n=>n.id));
  for(let i=0;i<p.nodes.length;i++)for(const l of p.links)if(reachable.has(l.from))reachable.add(l.to);
  need(p.nodes.every(n=>reachable.has(n.id)),'UNI disconnected foundation map');
  need(Array.isArray(p.alternatives)&&p.alternatives.length>=3,'UNI three alternatives');
  const alternatives=unique(p.alternatives.map(x=>x.id),'UNI alternative');
  need(p.alternatives.some(x=>x.simulation===false),'UNI non-simulation alternative');
  for(const a of p.alternatives){need(typeof a.simulation==='boolean','UNI simulation flag');meaningful(a.design,'UNI alternative design');for(const f of UNI_CRITERIA)meaningful(a[f],'UNI alternative '+f);}
  // Count descriptions within this family only. Extra aliases cannot
  // replace a design, and this check does not judge pedagogical quality.
  const designs=new Set(p.alternatives.map(a=>a.design.normalize('NFC').trim().replace(/\s+/gu,' ').toLowerCase()));
  need(designs.size>=3,'UNI distinct designs required');
  need(alternatives.has(p.selected),'UNI selected alternative');meaningful(p.selection_reason,'UNI design rationale');
  need(Array.isArray(p.research_ids)&&p.research_ids.length&&p.research_ids.every(x=>research.has(x)),'UNI research mapping');
  need(Array.isArray(p.sequence)&&equalSets(unique(p.sequence,'UNI phase'),new Set(UNI_PHASES)),'UNI phase coverage');
  need(p.sequence.indexOf('RETIRAR_APOYOS')<p.sequence.indexOf('TRANSFERIR'),'UNI unaided transfer order');
  for(const f of ['keyboard','screen_reader','mobile','low_bandwidth'])meaningful(p.accessibility?.[f],'UNI accessibility '+f);
 }
 need(equalSets(mapped,objectives),'UNI missing objective profile');
 return {status:'PASS_STRUCTURAL',scope:'UNI profile only; no learning, RDG_READY, or publication decision',profiles:u.profiles.length};
}

export function validatePlan(p,a,ctx,schemas){
 inspectPlan(p,a,ctx,schemas);
 return true;
}
// One structural pass per plan. Keep an explicit gap for legacy routes;
// a historical RDG contract is never a substitute for a UNI profile.
export function inspectPlan(p,a,ctx,schemas,requireUni=false){
 const profiles=new Map();
 validateArchitecture(a,ctx,schemas);shape(p,schemas.plan);
 need(p.architecture_sha256===ctx.archHash&&p.catalog_sha256===ctx.catalogHash&&p.source_manifest_sha256===ctx.sourceHash,'stale plan inputs');
 const block=a.blocks.find(b=>b.block_id===p.block_id);need(block,'unknown block');
 const blockKeys=new Set(block.subtopics.map(key));
 const expected=p.route_scope?new Set([key(p.route_scope)]):blockKeys;
 if(p.route_scope)need(blockKeys.has(key(p.route_scope)),'independent route outside block');
 need(equalSets(unique(p.route_specs.map(r=>key(r.scope)),'route scope'),expected),p.route_scope?'plan must cover declared independent route exactly':'plan must cover block exactly');
 const docs=new Map(ctx.documents.map(d=>[d.id,d]));
 for(const r of p.route_specs){
  const refs=unique(r.sources.map(d=>d.source_id),'source');
  for(const ref of r.sources){const d=docs.get(ref.source_id);need(d&&d.sha256===ref.sha256&&ref.pages.every(n=>n<=d.pages),'invalid source id/hash/page');}
  const objectives=unique(r.objectives.map(o=>o.id),'objective');
  for(const o of r.objectives){need(o.source_refs.every(x=>refs.has(x)),'unbound source');if(o.classification==='PHUMA')need(o.source_refs.some(x=>docs.get(x)?.role==='official-primary'),'PHUMA requires primary source');}
  const research=r.external_research;
  const resources=unique(research.resources.map(x=>x.id),'external resource');
  const consulted=new Map(research.resources.filter(x=>x.access==='CONSULTADO'||x.access==='PARCIAL').map(x=>[x.id,x]));
  const primary=id=>refs.has(id)&&docs.get(id)?.role==='official-primary';
  for(const x of research.resources){
   need(/^https?:\/\//i.test(x.url),'external URL required');
   if(x.access==='SIN_ACCESO')need(x.decision==='DESCARTA','inaccessible source cannot support decisions');
  }
  need(equalSets(unique(research.profiles.map(x=>x.level),'calibration level'),new Set(['principiante','intermedio','avanzado'])),'calibration must cover three levels');
  need(research.profiles.some(x=>x.phuma_relation==='COMPARABLE'),'PHUMA comparable anchor required');
  for(const x of research.profiles){
   need(x.official_anchor_ids.every(primary),'calibration requires official anchors');
   need(x.external_resource_ids.every(id=>consulted.has(id)&&consulted.get(id).decision!=='DESCARTA'),'unavailable calibration resource');
  }
  for(const x of research.decisions){
   need(x.objective_ids.every(id=>objectives.has(id)),'external decision unknown objective');
   need(x.official_anchor_ids.every(primary),'external decision requires official anchor');
   need(x.resource_ids.every(id=>resources.has(id)),'unknown external resource');
   if(x.action!=='DESCARTA')need(x.resource_ids.every(id=>consulted.has(id)&&consulted.get(id).decision!=='DESCARTA'),'unavailable external evidence');
  }
  if(research.status==='CALIBRACION_CUALITATIVA'){
   const usable=[...consulted.values()].filter(x=>x.decision!=='DESCARTA');
   need(new Set(usable.map(x=>x.lineage)).size>=2,'two independent lineages or LIMITADA');
   need(research.profiles.some(x=>x.external_resource_ids.length>0),'external calibration not linked');
  }
  unique(r.activities.map(x=>x.id),'activity');
  for(const x of [...r.activities,...r.transfer_tasks,...r.games])need(x.objective_ids.every(id=>objectives.has(id)),'unknown objective');
  profiles.set(key(r.scope),requireUni||r.uni_review?validateUniReview(r):null);
  const taught=new Set(r.activities.flatMap(x=>x.objective_ids));
  need(equalSets(taught,objectives),'objective without activity');
  const evaluable=r.objectives.filter(o=>['PHUMA','PAA_COMPLEMENT'].includes(o.classification)).map(o=>o.id);
  need(evaluable.length>0,'no evaluable objective');
  const transfers=new Set(r.transfer_tasks.flatMap(x=>x.objective_ids)),practiced=new Set(r.games.flatMap(x=>x.objective_ids));
  need(evaluable.every(id=>transfers.has(id)&&practiced.has(id)),'missing transfer/practice mapping');
  const cells=new Set(ctx.rows.filter(x=>key(x)===key(r.scope)).map(x=>JSON.stringify([x.mode,x.level])));
  need(equalSets(unique(r.games.map(x=>JSON.stringify([x.mode,x.level])),'game/level'),cells),'game/level mapping incomplete');
 }
 return profiles;
}
// Observe the current checkpoint. Historical publication never certifies HEAD.
export async function reconcileContinuity({a,ctx,schemas},queue=null,read=readFileSync,index=null){
 const {currentCheckpoint,productionDispatch}=index??await import('./incremental-index.mjs');
 const {scopeKey,runFronts}=await import('./production-batches.mjs');
 const {scopedReviewDependency}=await import('./route-scope-compatibility.mjs');
 const {assertRdgContract}=await import('../select-frozen.mjs');
 const {isDeepStrictEqual:equal}=await import('node:util');
 const {fronts}=currentCheckpoint(read);
 validateArchitecture(a,ctx,schemas);
 const catalog=new Set(ctx.rows.map(scopeKey));
 // Derive only missing catalog scopes. A registered front with a bad
 // receipt stays in errors, never in the queue for new design.
 const blocks=new Map(a.blocks.flatMap(b=>b.subtopics.map(scope=>[scopeKey(scope),b.block_id])));
 const registered=new Set(fronts.map(f=>scopeKey(f.scope)));
 const unregistered_scopes=a.blocks.flatMap(b=>b.subtopics
  .filter(scope=>!registered.has(scopeKey(scope)))
  .map(scope=>({block_id:b.block_id,scope,phase:'UNKNOWN',action:'RECOVER_EVIDENCE'})));
 const selected=new Map();
 const report=await runFronts(fronts,f=>{
  const scope=scopeKey(f.scope);
  need(catalog.has(scope)&&['P0','P1','P2'].includes(f.phase),'unknown phase or scope');
  need(blocks.get(scope)===f.block_id,'checkpoint block does not own scope');
  const row={scope:f.scope,block_id:f.block_id,phase:f.phase,c09:f.c09??'UNKNOWN',
   plan:'UNKNOWN',route:'UNKNOWN',selection:'NOT_INDEXED',next_action:f.next_action??null};
  const ready=f.rdg_status==='RDG_READY';
  need(f.phase==='P2'||!f.selection_paths?.length,'selection outside P2');
  need(f.phase!=='P2'||ready,'P2 without RDG_READY');
  const c=ready?JSON.parse(read(f.contract_path)):null;
  const path=f.plan_path??c?.plan_path;
  if(Object.hasOwn(f,'plan_sha256')||f.plan_origin){
   need(path&&/^[a-f0-9]{64}$/.test(f.plan_sha256??''),'missing declared plan binding');
  }
  if(!path&&!ready)return row;
  const bytes=read(path),plan=JSON.parse(bytes);
  if(Object.hasOwn(f,'plan_sha256'))need(sha(bytes)===f.plan_sha256,'checkpoint plan hash mismatch');
  const profiles=inspectPlan(plan,a,ctx,schemas);
  const route=plan.route_specs.find(r=>scopeKey(r.scope)===scope);
  need(route&&plan.block_id===f.block_id,'wrong plan scope');
  row.plan='STRUCTURAL_ONLY';
  row.uni_review={plan_path:path,plan_sha256:sha(bytes),contract_path:ready?f.contract_path:null,
   profile:profiles.get(key(route.scope)),requires_review:!profiles.get(key(route.scope)),
   authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE'};
  if(f.phase==='P0'){
   row.plan_sha256=sha(bytes);
   row.calibration=route.external_research.status;
   row.design_gate='REVIEW_REQUIRED';
  }
  if(!ready)return row;
  need(f.phase!=='P0','P0 cannot assert a ready route');
  assertRdgContract({subtopic_scope:f.scope,rdg_contract:c});
  need(c.block_id===f.block_id&&c.plan_path===path&&c.plan_sha256===sha(bytes)
   &&c.catalog_sha256===ctx.catalogHash&&c.source_manifest_sha256===ctx.sourceHash,'stale plan binding');
  need(equalSets(new Set(c.objective_ids),new Set(route.objectives.map(o=>o.id))),'objective mismatch');
  need(typeof c.data_path==='string'&&/^[a-f0-9]{64}$/.test(c.data_sha256)
   &&c.dependency_hashes[c.route_path]===c.route_sha256&&c.dependency_hashes[c.data_path]===c.data_sha256,'route binding mismatch');
  for(const [p,h] of Object.entries(c.dependency_hashes))
   need(sha(scopedReviewDependency(f.block_id,p,h,read))===h,'review dependency '+p);
  const raw=read(c.evidence_ref),e=JSON.parse(raw),g=c.gate_evidence;
  const rev=g.tested_sha;
  need(/^[a-f0-9]{40}$/.test(rev)&&rev===g.head_sha&&g.ci==='SUCCESS'&&Number.isSafeInteger(g.ci_run)&&g.ci_run>0,'invalid CI identity');
  if(Object.hasOwn(g,'observed_browser_evidence_sha256'))need(sha(raw)===g.observed_browser_evidence_sha256,'receipt drift');
  if(e.scope||e.scopes)need((e.scopes??[e.scope]).some(s=>scopeKey(s)===scope),'foreign receipt');
  if(g.pages_sha){
   const pages=e.native_pages??e.pages??e.publication,ci=e.native_ci??e.ci;
   need(Number.isSafeInteger(g.pages_run)&&g.pages_run>0&&Number.isSafeInteger(g.pages_deploy_job)&&g.pages_deploy_job>0
    &&g.pages_sha===rev&&e.checkout===rev&&g.pages==='LIVE_WHEN_OBSERVED'&&g.event==='push'
    &&(pages.sha??pages.checkout??pages.marker)===rev&&pages.run===g.pages_run&&pages.deploy_job===g.pages_deploy_job
    &&(pages.status??pages.conclusion??(pages.marker?'success':'')).toLowerCase()==='success','Pages identity mismatch');
   if(ci)need(ci.run===g.ci_run&&(ci.sha??ci.checkout)===rev&&(ci.status??ci.conclusion).toLowerCase()==='success','CI receipt mismatch');
   else need(!!g.observed_browser_evidence_sha256&&pages.marker===rev,'missing CI binding');
   row.publication='PAGES_AT_RECEIPT';
  }else{
   need(equal(e.gate??e.production_gate,g)&&g.render_sha===rev&&['LIVE','LIVE_WHEN_OBSERVED'].includes(g.render),'legacy gate mismatch');
   row.publication='HISTORICAL_ONLY';
  }
  Object.assign(row,{route:'RDG_READY_RECORDED',receipt:c.evidence_ref,ci_run:g.ci_run,revision:rev});
  if(f.phase==='P2'){
   need(f.selection_paths?.length>0,'missing selection');
   const frozen=new Map();
   for(const file of f.selection_paths){
    const m=JSON.parse(read(file)),r=assertRdgContract(m);
    need(scopeKey(m.subtopic_scope)===scope&&m.block_id===c.block_id&&r.block_id===c.block_id&&r.revision===c.revision
     &&Object.entries(c.dependency_hashes).every(([p,h])=>r.dependency_hashes?.[p]===h),'selection contract mismatch');
    for(const item of m.items){
     need(typeof item.id==='string'&&item.id&&!frozen.has(item.id)&&/^[a-f0-9]{64}$/.test(item.content_sha256)
      &&item.objective_ids?.length&&item.objective_ids.every(id=>c.objective_ids.includes(id)),'invalid frozen item');
     frozen.set(item.id,item.content_sha256);
    }
   }
   need(frozen.size===f.selected,'selection count mismatch');
   selected.set(scope,frozen);
   row.selection='BOUND_MANIFESTS';
  }
  return row;
 });
 if(queue){
  const {execFileSync}=await import('node:child_process');
  need(queue.macro.checkout===execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),'foreign queue checkout');
  need(equal(productionDispatch(fronts,queue.fronts),queue.dispatch),'dispatch mismatch');
  for(const row of report.results.filter(r=>r.phase==='P2')){
   const i=queue.fronts.find(x=>scopeKey(x.scope)===scopeKey(row.scope));
   const f=fronts.find(x=>scopeKey(x.scope)===scopeKey(row.scope));
   const frozen=selected.get(scopeKey(row.scope));
   need(i.entries.length===frozen.size&&i.counts.registered_pass===(f.registered_pass??0)
    &&i.entries.every(x=>frozen.get(x.id)===x.content_sha256),'checkpoint identity mismatch');
   row.queue=i.work_queue.counts;
  }
 }
 return {authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',checkout:queue?.macro.checkout??null,catalog:catalog.size,registered:fronts.length,
  unregistered:unregistered_scopes.length,unregistered_scopes,queue_checked:!!queue,new_pass:0,...report};
}

export async function validationInputs(coverage=null,inputsOnly=false){
 const dir='qa/certification/rdg/';
 const schemas={arch:JSON.parse(readFileSync(dir+'architecture.schema.json','utf8')),plan:JSON.parse(readFileSync(dir+'plan.schema.json','utf8'))};
 const {coverageRows}=await import('../../../src/lib/coverage.ts');
 const rows=(coverage??coverageRows()).map(({area,topic,subtopic,mode,level})=>({area,topic,subtopic,mode,level})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'));
 const catalogHash=sha(JSON.stringify(rows));
 const sourceBytes=readFileSync('docs/fuentes_certificacion_paa_phuma_v6.json'),sourceHash=sha(sourceBytes),documents=JSON.parse(sourceBytes).documents;
 for(const d of documents)if(d.repository_copy)need(sha(readFileSync(d.repository_path))===d.sha256,'source bytes differ: '+d.id);
 if(inputsOnly)return {ctx:{rows,documents,catalogHash,sourceHash}};
 const archBytes=readFileSync(dir+'architecture.json'),a=JSON.parse(archBytes),ctx={rows,documents,catalogHash,sourceHash,archHash:sha(archBytes)};
 return {a,ctx,schemas};
}
async function main(){
 const dir='qa/certification/rdg/';
 const inputs=await validationInputs(null,process.argv[2]==='--inputs'),{a,ctx,schemas}=inputs,{rows,documents,catalogHash,sourceHash}=ctx;
 if(process.argv[2]==='--inputs'){console.log(JSON.stringify({catalog_sha256:catalogHash,source_manifest_sha256:sourceHash,rows,documents:documents.map(({id,sha256,pages,role})=>({id,sha256,pages,role}))},null,2));return;}
 const path=process.argv[2];need(path,'plan path or --architecture required');
 if(path==='--continuity'){
  const result=await reconcileContinuity(inputs,process.argv[3]?JSON.parse(readFileSync(process.argv[3])):null);
  console.log(JSON.stringify(result));
  if(result.errors.length)process.exitCode=1;
  return;
 }
 if(path==='--architecture'){validateArchitecture(a,ctx,schemas);console.log(JSON.stringify({status:'PASS_STRUCTURAL',path:dir+'architecture.json',sha256:ctx.archHash,scope:'architecture only; no route implemented'}));return;}
 const bytes=readFileSync(path),p=JSON.parse(bytes);const strict=process.argv.includes('--uni');
 const profiles=inspectPlan(p,a,ctx,schemas,strict);
 const uni=strict?[...profiles.values()]:undefined;
 console.log(JSON.stringify({status:'PASS_STRUCTURAL',path,sha256:sha(bytes),block_id:p.block_id,subtopics:p.route_specs.length,...(uni?{uni}:{}),scope:p.route_scope?'independent subtopic design only; block not certified':'design only; no route or academic certification'}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
