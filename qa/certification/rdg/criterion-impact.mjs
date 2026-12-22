// DEP-04: advisory planning with the existing 7.11 assembler.
// The caller supplies the locally reviewed policy and authentic native receipts.
// No ledger write, PASS, automatic REUSE, or authorization to omit required CI.
import {assembleDossiers} from './adjudication.mjs';
import {evaluateVisibleB} from './operations-b-executor.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
const criteria=[...'ABCDEFGH'];
const need=(ok,message)=>{if(!ok)throw Error(message)};
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const own=(x,k)=>Object.hasOwn(x,k);
// Reviewed local imports of the visible B executor. Both oracle leaves use
// only built-ins. The workflow, resolver and package mode define execution;
// the caller supplies the visible model, bound separately by content hash.
const operationsExecutor='qa/certification/rdg/operations-b-executor.mjs';
const operationsOracleGraph={
 [operationsExecutor]:{
  sha256:'6076b76d362cda33f36531fdc8c3a05ef28769c1c0dc8ced9c27962ff665e47d',
  imports:['qa/certification/rdg/visible-operation-oracle.mjs','src/lib/math-operations-r41-visible-oracle.ts']
 },
 'qa/certification/rdg/visible-operation-oracle.mjs':{
  sha256:'af5723c1ad1446c518f03dd4865105f302e773afbf41d27e645d3c9b6fa55e4e',imports:[]
 },
 'src/lib/math-operations-r41-visible-oracle.ts':{
  sha256:'b3d5b6df91e62038d22e1f711589a225c15f01973c32eed329b31e67d0b3f3fb',imports:[]
 }
};
const operationsExecutionInputs={
 'scripts/ts-resolve.mjs':'ded81c46fa24e13a9d6fa153b3ad934a7428b209ca08e712983be8c6767ab23a',
 '.github/workflows/ci.yml':'6d4edf140d014bb758605ba27c731173af952b193bb890c0238e833bb891c8f1',
 // Reviewed Node execution input with Vite 8.1.7 and the jsdom-only parse5 8.1.1 override.
 'package.json':'745698910a5f8334be367a584363300d064bc574009901a80a3f450f6c2ff556'
};
// Directional, observation-only equivalence of the two reviewed Node manifests.
// The Node oracle imports neither the Vite builder nor the jsdom parser. Never use this for receipt admission.
export function reviewedNodeManifestPair(baseline,current){
 return baseline==='a11661e22db276887cf52bb45365a0aaec62af016c79534b6425f7e6b4c058bf'&&
  current==='745698910a5f8334be367a584363300d064bc574009901a80a3f450f6c2ff556'&&
  current===operationsExecutionInputs['package.json'];
}
// M4 alone changed in #486. The verification job, TS loader and B command
// are byte-identical. Keep the actual workflow hash in every snapshot.
export function reviewedM4Pair(before,after){
 return before===operationsExecutionInputs['.github/workflows/ci.yml']&&
  after==='d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4';
}
function reviewedInput(path,actual){
 const expected=reviewedOperationsHashes[path];
 return actual===expected||(path==='.github/workflows/ci.yml'&&reviewedM4Pair(expected,actual));
}
const reviewedOperationsHashes={
 ...Object.fromEntries(Object.entries(operationsOracleGraph).map(([path,node])=>[path,node.sha256])),
 ...operationsExecutionInputs
};
const operationsOracleInputs=Object.keys(reviewedOperationsHashes);
// These are operational B dependencies. They do not amend the historical
// route contract or migrate a historical admission to a new judgement.
export function bindOperationsIndex(index,read=readFileSync){
 const hashes={...index.current_dependency_hashes};
 for(const path of operationsOracleInputs){
  const digest=createHash('sha256').update(read(path)).digest('hex');
  need(!own(hashes,path)||hashes[path]===digest,'Operations index dependency conflict: '+path);
  hashes[path]=digest;
 }
 return {...index,current_dependency_hashes:hashes};
}

// Observed execution identity, not the Node major declared in workflow YAML.
export function observedCriterionRuntime(){
 return createHash('sha256').update(JSON.stringify({versions:process.versions,
  platform:process.platform,arch:process.arch,execArgv:process.execArgv,
  nodeOptions:process.env.NODE_OPTIONS??''})).digest('hex');
}

// Publish with the existing queue artifact. This describes what ran and
// why B is held. Only provider metadata and the artifact digest can attest
// that a recorded CI execution is authentic.
export function observeOperationsDependencyEvidence(index,bExecution,checkout,readAtCheckout,read=readFileSync,env=process.env){
 need(/^[a-f0-9]{40}$/.test(checkout),'invalid dependency evidence checkout');
 const files=Object.fromEntries(operationsOracleInputs.map(path=>{
  const sha256=createHash('sha256').update(read(path)).digest('hex');
  const checkoutSha256=createHash('sha256').update(readAtCheckout(path)).digest('hex');
  return [path,{sha256,checkout_sha256:checkoutSha256,matches_review:reviewedInput(path,sha256)}];
 }));
 const matchesCheckout=Object.values(files).every(file=>file.sha256===file.checkout_sha256);
 const ci=env.GITHUB_ACTIONS==='true';
 const producerBound=ci&&env.GITHUB_SHA===checkout&&env.GITHUB_REPOSITORY==='c2melendez/desafio-gramatical'&&
  env.GITHUB_JOB==='verificar'&&/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ID??'')&&/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ATTEMPT??'');
 const graphStatus=!matchesCheckout?'CHECKOUT_MISMATCH':
  Object.values(files).every(file=>file.matches_review)?'REVIEWED':'REVIEW_REQUIRED';
 const uncovered=operationsOracleInputs.filter(path=>index.current_dependency_hashes?.[path]!==files[path].sha256);
 return {
  authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',scope:'MAT-ARIT-01',criterion:'B',checkout,
  checkout_status:!matchesCheckout||ci&&!producerBound?'UNBOUND':producerBound?'CI_CHECKOUT_MATCH':'LOCAL_CHECKOUT_MATCH',
  producer:producerBound?{repository:env.GITHUB_REPOSITORY,run_id:env.GITHUB_RUN_ID,
   attempt:env.GITHUB_RUN_ATTEMPT,job:env.GITHUB_JOB}:null,
  graph_status:graphStatus,root:operationsExecutor,
  imports:Object.fromEntries(Object.entries(operationsOracleGraph).map(([path,node])=>[path,node.imports])),
  execution_inputs:Object.keys(operationsExecutionInputs),files,runtime_sha256:observedCriterionRuntime(),
  missing_index_bindings:uncovered,observed_execution_counts:bExecution.counts,
  revalidation:'FULL_UNTIL_AUTHENTIC_INDIVIDUAL_RECEIPTS_AND_COMPLETE_NATIVE_SNAPSHOT'
 };
}

// Recheck the exact live model independently. These observations are kept
// outside the adjudication dossier and never change the historical ledger.
export function observeOperationsBReceipts(index,models,evidence,inputsMatchCheckout){
 const empty={authority:'B_RECHECK_ONLY_NO_PASS_NO_REUSE',records:[],counts:{}};
 if(!inputsMatchCheckout||evidence.checkout_status==='UNBOUND'||evidence.graph_status!=='REVIEWED'||
    evidence.missing_index_bindings.length){
  return {...empty,status:'REVIEW_REQUIRED'};
 }
 const records=index.entries.map(entry=>{
  const model=models.get(entry.id);
  const matches=model&&entry.live_content_sha256===entry.content_sha256&&
   createHash('sha256').update(JSON.stringify(model)).digest('hex')===entry.content_sha256;
  const observation=matches?evaluateVisibleB(model,{currentConstruction:true,currentResidual:true}):null;
  return {
   id:entry.id,content_sha256:entry.content_sha256,
   status:observation?.status??'CONTENT_UNVERIFIED',
   ...(observation?.status==='VERIFIED'?{
    observation_sha256:createHash('sha256').update(JSON.stringify(observation)).digest('hex')
   }:{})
  };
 });
 const counts={};
 for(const row of records)counts[row.status]=(counts[row.status]??0)+1;
 return {...empty,status:'OBSERVED',records,counts};
}

export function planCriterionImpact(index,receipts,context,readDependency=readFileSync,nativeRecords){
 const policy=context.criterion_dependencies;
 need(context.criteria_revision==='7.11'&&policy&&Object.keys(policy).sort().join('')==='ABCDEFGH',
   'trusted criterion dependency policy required');
 need(context.dependencies&&Object.values(context.dependencies).every(hex),'invalid dependency hashes');
 for(const [path,digest] of Object.entries(context.dependencies)){
  need(createHash('sha256').update(readDependency(path)).digest('hex')===digest,
    'criterion dependency has changed: '+path);
 }
 // Do not narrow historical receipts or infer scope from their own declarations.
 // Require exact source binding for new scoped receipts; evidence without it
 // is not eligible for this optimization. Preserve the native legacy path.
 for(const r of receipts){
  if(r.criteria_revision!=='7.11')continue;
  need(r.dependencies&&own(r.dependencies,r.source_ref)&&
       r.dependencies[r.source_ref]===r.source_sha256,
       'scoped receipt source not bound to its own dependency hash');
 }
 const assembled=assembleDossiers(index,receipts,context);
 need(assembled.new_pass===0&&assembled.publication_authorized===false,'unexpected promotion');
 // The reviewed policy is a minimum boundary. A scoped receipt may also
 // declare additional inputs. Preserve that evidence boundary across
 // refreshed or superseding receipts for the same ID/content/criterion.
 // Missing or changed extra inputs cannot be hidden by a fresh hash.
 const receiptDependencies=new Map();
 const indexed=new Map(index.entries.map(entry=>[entry.id,entry]));
 for(const r of receipts){
  if(r.criteria_revision!=='7.11'||r.content_sha256!==indexed.get(r.id)?.content_sha256)continue;
  if(!receiptDependencies.has(r.id))receiptDependencies.set(r.id,new Map());
  const byCriterion=receiptDependencies.get(r.id);
  if(!byCriterion.has(r.criterion))byCriterion.set(r.criterion,new Set());
  for(const path of Object.keys(r.dependencies))byCriterion.get(r.criterion).add(path);
 }
 const nativeById=nativeRecords&&new Map(nativeRecords.map(record=>[record.id,record]));
 // A prior dossier is not interchangeable with another content or queue identity.
 // Verify the complete native row, including blockers and conflicts, before narrowing.
 const mappedDependencies=new Set(Object.values(policy).flat());
 // The review reader and the native index must describe the same dependency
 // snapshot. Older indexes lack this evidence and retain full revalidation.
 const snapshot=index.current_dependency_hashes??{};
 const observed=Object.entries(snapshot);
 // Known imports and execution configuration of Operations B are a minimum,
 // not proof of full transitive closure or runtime compatibility.
 const knownOracleCovered=context.scope!=='MAT-ARIT-01'||
  operationsOracleInputs.every(path=>policy.B.includes(path)&&reviewedInput(path,snapshot[path]));
 const completePolicy=knownOracleCovered&&observed.every(([path])=>mappedDependencies.has(path));
 const sameSnapshot=completePolicy&&observed.length>0&&
   observed.length===Object.keys(context.dependencies).length&&
   observed.every(([path,digest])=>hex(digest)&&
     own(context.dependencies,path)&&context.dependencies[path]===digest);
 // CE01's witnessed classification evidence has inputs beyond the R205 route
 // contract. Until a separately reviewed dependency policy and authenticated
 // execution receipt exist, do not narrow these nine individual dossiers.
 const cellCE01=/^science-m1-biologia-celula-clasificar-(principiante|intermedio|avanzado)-[012]$/;
 const records=assembled.records.map(row=>{
  const heldCellWitness=context.scope==='NATURALES-01'&&cellCE01.test(row.id);
  const changed=indexed.get(row.id).changed_dependencies;
  const native=nativeById?.get(row.id);
  const dependencyOnly=!heldCellWitness&&sameSnapshot&&(!nativeById||isDeepStrictEqual(native,row))&&row.native_queue==='REVALIDACION'&&row.live_current&&
    row.blockers.length>0&&row.blockers.every(x=>x==='DEPENDENCY_CHANGED')&&
    Array.isArray(changed)&&changed.length>0&&changed.every(path=>own(snapshot,path)&&mappedDependencies.has(path));
  // A scoped review can exclude a criterion only if its evidence and decision
  // agree with the dossier used by the native batch.
  const compatible=dependencyOnly?criteria.filter(k=>
    // A receipt updated to current hashes cannot erase an observed invalidation.
    // Until independent execution provenance is bound, affected criteria remain work.
    !policy[k].some(path=>changed.includes(path))&&
    [...(receiptDependencies.get(row.id)?.get(k)??[])].every(path=>own(snapshot,path)&&!changed.includes(path))&&
    row.criteria[k].status==='ASSESSED_SUFFICIENT'&&
    row.criteria[k].evidence.some(v=>v.criteria_revision==='7.11'&&v.kind==='INDIVIDUAL_CRITERION')&&
    (!nativeById||isDeepStrictEqual(native?.criteria?.[k],row.criteria[k]))&&
    // Operations B requires independent run provenance, not a self-reported hash.
    // No authenticated run input is available in this interface yet: fail closed.
    (k!=='B'||(row.criteria[k].oracle_status==='VERIFIED'&&context.scope!=='MAT-ARIT-01'))):[];
  return {id:row.id,content_sha256:row.content_sha256,
    scope:context.scope,dependency_only:dependencyOnly,
    compatible_review_candidates:compatible,
    revalidation_candidates:criteria.filter(k=>!compatible.includes(k)),
    native_decision:row.decision,stale_receipt_count:row.stale_receipts.length,
    authority:'ADVISORY_ONLY_NO_PASS_NO_REUSE'};
 });
 const candidates=records.reduce((n,r)=>n+r.compatible_review_candidates.length,0);
 return {authority:'CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE',scope:context.scope,
  repository:context.repository,criteria_revision:context.criteria_revision,
  records,observed_ids:records.length,
  compatible_review_candidates:candidates,
  criterion_revalidation_candidates:records.length*8-candidates,
  new_pass:0,publication_authorized:false,
  limitations:'Compatible receipt candidates require local review and all native admission/publication gates. Counts are not measured time savings.'};
}
