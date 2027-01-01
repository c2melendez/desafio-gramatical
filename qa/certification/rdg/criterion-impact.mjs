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
const jsonSha256=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const own=(x,k)=>Object.hasOwn(x,k);
const safeEvidencePath=p=>typeof p==='string'&&p.trim()===p&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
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
 'package.json':'7da2a55d51366b66418b4fbc57dbde46a0011bce62176e1f0f3c74c53d9fe22a'
};
// Directional, observation-only equivalence of the two reviewed Node manifests.
// The Node oracle imports neither the Vite builder nor the jsdom parser. Never use this for receipt admission.
export function reviewedNodeManifestPair(baseline,current){
 return baseline==='a11661e22db276887cf52bb45365a0aaec62af016c79534b6425f7e6b4c058bf'&&
  current==='7da2a55d51366b66418b4fbc57dbde46a0011bce62176e1f0f3c74c53d9fe22a'&&
  current===operationsExecutionInputs['package.json'];
}
// The M4 browser job is byte-identical to the reviewed main job. The exact
// Pages-only ADM workflow variant changes only preflight/verification and
// main-only evidence archiving; it does not alter M4 runtime or browser inputs.
export function reviewedM4Pair(before,after){
 return before===operationsExecutionInputs['.github/workflows/ci.yml']&&
  ['d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4',
   '89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087'].includes(after);
}
export function reviewedStem05TestPair(before,after){
 // Reviewed 2026-12-23: Pages-only ADM workflow. The exact variant removes
 // the retired Render probe, adds the R243 contrast guard, scopes STEM-05
 // preflight tests to their two suites, and gates main-only evidence archives
 // to main pushes. The B executor command, job identity, runner and runtime
 // inputs remain unchanged.
 return before==='d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4'&&
  ['9abad4e6d438533f798ce1a81b8e376ef771a18cadeaf78a7e324be0853de1bd',
   'c9ca65331fe00acbb499f5942f290441c4031bac3f1f8b900a6b0262055a977c',
   '89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087'].includes(after);
}
function reviewedInput(path,actual){
 const expected=reviewedOperationsHashes[path];
 return actual===expected||(path==='.github/workflows/ci.yml'&&
  (reviewedM4Pair(expected,actual)||reviewedStem05TestPair('d936364deb2e95ecf12aba65949f34f43a7965699e864730c0a53bbf26ce6eb4',actual)));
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

// Bind the existing 7.11 planner to the exact index snapshot. Without a
// per-criterion map declared in the versioned contract, all current dependencies apply to every
// criterion: conservative, explicit, and incapable of narrowing on guesswork.
export function bindCriterionImpactContext(index,context){
 const snapshot=index.current_dependency_hashes??{};
 const base=context.dependencies??{};
 const baseMatches=Object.entries(base).every(([path,expected])=>snapshot[path]===expected);
 const complete=baseMatches&&Object.keys(snapshot).length>0;
 const dependencies=complete?snapshot:base;
 const paths=Object.keys(dependencies).sort();
 const criterion_dependencies=context.criterion_dependencies??Object.fromEntries(criteria.map(k=>[k,paths]));
 const mapped=new Set(Object.values(criterion_dependencies).flat());
 const covers=Object.keys(snapshot).every(path=>mapped.has(path));
 return {...context,dependencies,criterion_dependencies,
  criterion_dependency_policy_mode:context.criterion_dependencies?'EXPLICIT_CONTRACT_MAP':'BROAD_ALL_CURRENT_DEPENDENCIES',
  criterion_dependency_policy_complete:complete&&covers};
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

function criterionEvidenceIndex(rows,receipts,context,staleSourceReceiptIds=new Set(),sourceReadFailures=new Map()){
 const policy=context.criterion_dependencies??{};
 return rows.map(row=>{
  const byCriterion=Object.fromEntries(criteria.map(k=>{
   const criterionRow=row.criteria?.[k]??{};
   const evidence=(criterionRow.evidence??[]).filter(e=>e.criteria_revision==='7.11'&&e.kind==='INDIVIDUAL_CRITERION');
   const paths=[...new Set(policy[k]??[])].sort();
   const receiptSources=receipts.filter(r=>r.id===row.id&&r.criterion===k&&r.criteria_revision==='7.11'&&
    safeEvidencePath(r.source_ref)&&!paths.includes(r.source_ref)&&hex(r.source_sha256))
    .map(r=>({source_ref:r.source_ref,source_sha256:r.source_sha256}));
   const allSourceHashes=[...new Map([...evidence.filter(e=>typeof e.source_ref==='string'&&hex(e.source_sha256))
    .map(e=>[`${e.source_ref}\\0${e.source_sha256}`,{source_ref:e.source_ref,source_sha256:e.source_sha256}]),
    ...receiptSources.map(e=>[`${e.source_ref}\\0${e.source_sha256}`,e])]).values()]
    .sort((a,b)=>a.source_ref.localeCompare(b.source_ref));
   const historicalRevisions=[...new Set(receipts.filter(r=>r.id===row.id&&r.criterion===k&&['7.9','7.10'].includes(String(r.criteria_revision)))
    .map(r=>String(r.criteria_revision)))].sort();
   const staleReceiptIds=new Set((row.stale_receipts??[]).filter(r=>r.criterion===k).map(r=>r.receipt_id));
   const staleReceipts=receipts.filter(r=>r.id===row.id&&r.criterion===k&&r.criteria_revision==='7.11'&&
    (staleReceiptIds.has(r.receipt_id)||staleSourceReceiptIds.has(r.receipt_id)));
   const source_read_failures=staleReceipts.filter(r=>sourceReadFailures.has(r.receipt_id))
    .map(r=>({receipt_id:r.receipt_id,code:sourceReadFailures.get(r.receipt_id)}));
   const sourceHashes=staleReceipts.length?[]:allSourceHashes;
   const historical_source_hashes=staleReceipts.length?allSourceHashes:[];
   const dependencyHashes=Object.fromEntries(paths.filter(path=>hex(context.dependencies?.[path]))
    .map(path=>[path,context.dependencies[path]]));
   const heldCellWitness=context.scope==='NATURALES-01'&&/^science-m1-biologia-celula-clasificar-(principiante|intermedio|avanzado)-[012]$/.test(row.id);
   const dependencyComplete=context.criterion_dependency_policy_complete!==false&&!heldCellWitness&&paths.length>0&&Object.keys(dependencyHashes).length===paths.length;
   const dependency_sha256=paths.length&&Object.keys(dependencyHashes).length?
    jsonSha256({criterion:k,dependencies:dependencyHashes,missing_paths:paths.filter(path=>!hex(context.dependencies?.[path]))}):null;
   const source_set_sha256=sourceHashes.length?jsonSha256({sources:sourceHashes}):null;
   const source_ref=sourceHashes.length===1?sourceHashes[0].source_ref:null;
   const source_sha256=sourceHashes.length===1?sourceHashes[0].source_sha256:null;
   const status=!dependencyComplete?'DEPENDENCY_POLICY_INCOMPLETE':
    staleReceipts.length?'STALE_7_11':
    evidence.length===0?(historicalRevisions.length?'HISTORICAL_ONLY':'MISSING_7_11'):
    criterionRow.status==='ASSESSED_SUFFICIENT'&&sourceHashes.length>0?'BOUND_7_11':'REVIEW';
   const evidence_sha256=evidence.length>0&&staleReceipts.length===0&&dependencyComplete&&hex(row.content_sha256)&&source_set_sha256&&dependency_sha256?
    jsonSha256({id:row.id,criterion:k,criteria_revision:'7.11',content_sha256:row.content_sha256,source_set_sha256,dependency_sha256}):null;
   return [k,{criteria_revision:'7.11',status,content_sha256:row.content_sha256,source_ref,source_sha256,source_set_sha256,
    source_hashes:sourceHashes,historical_source_hashes,dependency_sha256,dependency_paths:paths,evidence_sha256,
    historical_revisions:historicalRevisions,receipt_count:evidence.length,stale_receipt_count:staleReceipts.length,
    source_read_failures,source_read_failure_count:source_read_failures.length}];
  }));
  const held_cell_witness=context.scope==='NATURALES-01'&&/^science-m1-biologia-celula-clasificar-(principiante|intermedio|avanzado)-[012]$/.test(row.id);
  return {id:row.id,content_sha256:row.content_sha256,held_cell_witness,criteria:byCriterion};
 });
}

export function planCriterionImpact(index,receipts,context,readDependency=readFileSync,nativeRecords,readSource=readDependency){
 const policy=context.criterion_dependencies;
 need(context.criteria_revision==='7.11'&&policy&&Object.keys(policy).sort().join('')==='ABCDEFGH',
   'trusted criterion dependency policy required');
 need(context.dependencies&&Object.values(context.dependencies).every(hex),'invalid dependency hashes');
 for(const [path,digest] of Object.entries(context.dependencies)){
  need(createHash('sha256').update(readDependency(path)).digest('hex')===digest,
    'criterion dependency has changed: '+path);
 }
 // Keep historical 7.9/7.10 receipts in the native ledger path. The 7.11
 // planner consumes only scoped 7.11 receipts and reports legacy revisions
 // separately; it never reinterprets them under a new policy.
 const scopedReceipts=receipts.filter(r=>r.criteria_revision==='7.11');
 // Require exact source binding for new scoped receipts; evidence without it
 // is not eligible for this optimization. Preserve the native legacy path.
 const staleSourceReceiptIds=new Set(),sourceReadFailures=new Map();
 for(const r of scopedReceipts){
  need(safeEvidencePath(r.source_ref)&&hex(r.source_sha256)&&typeof r.receipt_id==='string'&&r.receipt_id.trim(),
   'invalid scoped receipt source');
  // The source bytes are authoritative. A mismatch invalidates this receipt
  // only; it is not silently refreshed from the receipt's self-declared map.
  if(own(r.dependencies??{},r.source_ref)){
   need(r.dependencies[r.source_ref]===r.source_sha256,
     'scoped receipt source not bound to its own dependency hash');
  }
  try{
   const actualSourceHash=createHash('sha256').update(readSource(r.source_ref)).digest('hex');
   if(actualSourceHash!==r.source_sha256)staleSourceReceiptIds.add(r.receipt_id);
  }catch(error){
   staleSourceReceiptIds.add(r.receipt_id);
   sourceReadFailures.set(r.receipt_id,typeof error?.code==='string'?error.code:'SOURCE_UNAVAILABLE');
  }
 }
 const assembled=assembleDossiers(index,scopedReceipts,context);
 need(assembled.new_pass===0&&assembled.publication_authorized===false,'unexpected promotion');
 // The versioned contract policy is a minimum boundary. A scoped receipt may also
 // declare additional inputs. Preserve that evidence boundary across
 // refreshed or superseding receipts for the same ID/content/criterion.
 // Missing or changed extra inputs cannot be hidden by a fresh hash.
 const receiptDependencies=new Map();
 const indexed=new Map(index.entries.map(entry=>[entry.id,entry]));
 for(const r of scopedReceipts){
  if(r.content_sha256!==indexed.get(r.id)?.content_sha256)continue;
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
 const completePolicy=context.criterion_dependency_policy_complete===true&&knownOracleCovered&&observed.every(([path])=>mappedDependencies.has(path));
 const sameSnapshot=completePolicy&&observed.length>0&&
   observed.length===Object.keys(context.dependencies).length&&
   observed.every(([path,digest])=>hex(digest)&&
     own(context.dependencies,path)&&context.dependencies[path]===digest);
 const evidenceContext={...context,criterion_dependency_policy_complete:completePolicy&&sameSnapshot};
 const criterion_evidence_index=criterionEvidenceIndex(assembled.records,receipts,evidenceContext,staleSourceReceiptIds,sourceReadFailures);
 const evidenceById=new Map(criterion_evidence_index.map(row=>[row.id,row.criteria]));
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
    row.criteria[k].status==='ASSESSED_SUFFICIENT'&&!row.pending.includes(k)&&
    row.criteria[k].evidence.some(v=>v.criteria_revision==='7.11'&&v.kind==='INDIVIDUAL_CRITERION')&&
    (!nativeById||isDeepStrictEqual(native?.criteria?.[k],row.criteria[k]))&&
    // Operations B requires independent run provenance, not a self-reported hash.
    // No authenticated run input is available in this interface yet: fail closed.
    (k!=='B'||(row.criteria[k].oracle_status==='VERIFIED'&&context.scope!=='MAT-ARIT-01'))):[];
  return {id:row.id,content_sha256:row.content_sha256,
    scope:context.scope,held_cell_witness:heldCellWitness,dependency_only:dependencyOnly,
    compatible_review_candidates:compatible,
    revalidation_candidates:criteria.filter(k=>!compatible.includes(k)),
    native_decision:nativeById?.get(row.id)?.decision??row.decision,stale_receipt_count:row.stale_receipts.length,
    criterion_evidence:evidenceById.get(row.id),
    authority:'ADVISORY_ONLY_NO_PASS_NO_REUSE'};
 });
 const candidates=records.reduce((n,r)=>n+r.compatible_review_candidates.length,0);
 return {authority:'CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE',scope:context.scope,
  repository:context.repository,criteria_revision:context.criteria_revision,
  dependency_policy_mode:context.criterion_dependency_policy_mode??'EXPLICIT_CONTRACT_MAP',
  dependency_policy_complete:completePolicy&&sameSnapshot,
  criterion_evidence_index,criterion_evidence_index_sha256:jsonSha256(criterion_evidence_index),
  records,observed_ids:records.length,
  compatible_review_candidates:candidates,
  criterion_revalidation_candidates:records.length*8-candidates,
  new_pass:0,reuse_authorized:false,publication_authorized:false,
  limitations:'7.9/7.10 remain historical. Broad dependency policy preserves full revalidation when no per-criterion contract map exists. Compatible candidates require local review and all native admission/publication gates; counts are not measured time savings.'};
}

// STEM-08 scope: productivityReview and policy_sentinel are observation-only.
// They are intentionally excluded from planner 7.11 binding; no PASS, REUSE or
// product acceptance. Receipts and bytes remain in qa/stem/STEM-08.md.


// STEM-03 · 7.11. Compare only reviewed job definitions. A declared
// command is not a successful run. Preserve both obligations and all IDs.
const stem03Sources = {
  ".github/workflows/ci.yml": "89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087",
  ".github/workflows/pages-docente.yml": "f1d677dd1120c0496ba7df7cf3d9d1e94454f46a6b9f8af85ee806f4bbc0285b",
  "scripts/phuma-pair-identity.mjs": "2635d602c8201d6b2b55eca0fa6c3bad5f4a503495e03e7cbe37ef0b3a0aea95",
  "scripts/phuma-pair-operations-index.mjs": "ac10fba257cd60bc93ad3cff738ffe4d8a3ab01a5bacd52cb3c20794f2abef27",
  "scripts/audit_stem_m0_overlap.py": "55ea32ebbc4d852dd279c2c49a18a55e70915a1e8cc43c238a8c806044f9ce58"
};
const stem03Jobs = [
  {
    "workflow": ".github/workflows/ci.yml",
    "job": "verificar",
    "obligation": "CI",
    "effect": "isolated node_modules",
    "inputs": "lockfile + CI"
  },
  {
    "workflow": ".github/workflows/pages-docente.yml",
    "job": "build",
    "obligation": "Pages",
    "effect": "isolated node_modules",
    "inputs": "lockfile + Pages"
  }
];
export function planStem03Overlap(checkout,entries,read=readFileSync){
 const hash=value=>createHash('sha256').update(value).digest('hex');
 const command='bun install --frozen-lockfile';
 const ids=new Set(), groups=new Map();
 const inventory=entries.map(row=>{
  const {id,content_sha256:content}=row;
  if(typeof id!=='string'||!id||ids.has(id)||!/^[a-f0-9]{64}$/.test(content))
   throw Error('invalid STEM-03 identity');
  ids.add(id);
  groups.set(content,(groups.get(content)??0)+1);
  return [id,content];
 });
 if(!inventory.length||!/^[a-f0-9]{40}$/.test(checkout)) throw Error('invalid STEM-03 checkout');
 const changed=[];
 for(const [path,expected] of Object.entries(stem03Sources)){
  try{if(hash(read(path))!==expected)changed.push(path)}
  catch{changed.push(path)}
 }
 return {checkout,revision:'7.11',authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',
  records:ids.size,inventory_sha256:hash(JSON.stringify(inventory)),
  repeated_content_groups:[...groups.values()].filter(n=>n>1).length,
  command,environment:'ubuntu-latest / Node 24 / Bun',jobs:stem03Jobs.map(job=>({...job})),
  result:'DECLARATIONS_ONLY',changed,decision:changed.length?'REVIEW':'KEEP_DISTINCT_OBLIGATIONS',
  new_pass:0,reuse_authorized:false,saved_seconds:0};
}

// STEM-04 · bind the existing M0 receipt to the 7.11 queue. The reviewed
// sequence includes commands and origins. Only the native verifier closes M0.
export function observeNativeM0(checkout,read=readFileSync){
 const base={revision:'7.11',checkout,authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',
  new_pass:0,reuse_authorized:false,dispatch_authorized:false};
 const fallback={...base,decision:'REVIEW_FULL_NATIVE_SCOPE'};
 try{
  const bytes=read('m0-evidence.json');
  const r=JSON.parse(bytes);
  // Los PR conservan la cola, pero el ZIP de M0 solo se archiva en main.
  // No exportar logs, reactivos ni diagnósticos libres en la cola.
  if(r.status==='FAIL'&&/^[a-f0-9]{40}$/.test(checkout)&&r.module==='M0'&&
     r.revision===checkout&&r.version===3&&Array.isArray(r.stages)&&r.stages.length===31){
   const failed_stages=r.stages.filter(s=>s.required===true&&s.status==='FAIL'&&!s.shared_execution_from)
    .map(s=>{
     if(!/^[a-z0-9_]{1,80}$/.test(s.name))throw Error('stage');
     const log=[s.stdout,s.stderr].filter(x=>typeof x==='string').join('\n');
     const files=log.match(/\b(?:src|scripts|qa)\/(?:[\w.-]+\/)*[\w.-]+\.(?:[cm]?[jt]sx?|py)\b/g)??[];
     return {name:s.name,code:Number.isInteger(s.exit_code)?s.exit_code:null,
      files:[...new Set(files.filter(f=>!f.includes('..')))].slice(0,32)};
    });
   if(failed_stages.length)return {...fallback,failed_stages,
    report_sha256:createHash('sha256').update(bytes).digest('hex')};
  }
  if(!(/^[a-f0-9]{40}$/.test(checkout)&&r.module==='M0'&&r.revision===checkout&&r.version===3&&r.status==='PASS'&&
   Array.isArray(r.stages)&&r.stages.length===31&&r.stages.every(x=>
    x.required===true&&x.status==='PASS'&&x.exit_code===0&&Number.isFinite(x.seconds)&&x.seconds>=0&&
    (!x.shared_execution_from||x.seconds===0))))return fallback;
  const shape=r.stages.map(x=>[x.name,x.shared_execution_from??null,x.command]);
  const sha=body=>createHash('sha256').update(body).digest('hex');
  const contract=sha(JSON.stringify(shape));
  if(contract!=='eb904724e6fd9b079ab5a6adc33958939f5dd5539a0ab13ffd0a8417a4bfa763')return fallback;
  return {...base,decision:'OBSERVED_NATIVE_M0',contract,report_sha256:sha(bytes),
   obligations:shape.length,actual_executions:29};
 }catch{return fallback}
}

// STEM-05. Preserve the native planner's immutable admissions. This second
// observation compares actual source bytes against the reviewed queue, even
// for criteria whose historical receipts do not authorize selective reuse.
export function planStem05Review(checkout,fronts,read=readFileSync){
 const base={checkout,revision:'7.11',authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',
  new_pass:0,reuse_authorized:false,dispatch_authorized:false,graph_complete:false,
  decision:'REVIEW_FULL_NATIVE_SCOPE'};
 const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
 const hash=value=>sha(JSON.stringify(value));
 try{
  const ref=JSON.parse(read('qa/certification/stem-adm-matrix-2026-12-16.json')).stem_revalidation_20261227_05;
  need(/^[a-f0-9]{40}$/.test(checkout)&&ref.repository==='c2melendez/desafio-gramatical'&&
   ref.checkout==='5c0418c5133bc4f4e5c783d9a601ac11805a4593'&&ref.reference.sha256==='45083ef5324be15efacbc986b3aac575923633923c4eaa1f7e6a4ff810c38727'&&fronts.length===ref.groups.length,'reference');
  const cache=new Map(),ids=new Set(),changed=[],states={},dependencies=[];
  for(const [index,front] of fronts.entries()){
   const rows=front.criterion_evidence_index;
   need(rows.length>0&&rows.length===front.entries.length,'inventory');
   const inputs=front.current_dependency_hashes;
   dependencies.push(Object.keys(inputs).sort().map(p=>[p,inputs[p]]));
   for(const [j,row] of rows.entries()){
    const live=front.entries[j];
    need(row.id&&row.id===live.id&&!ids.has(row.id)&&hex(row.content_sha256)&&row.content_sha256===live.content_sha256&&
     live.live_content_sha256===row.content_sha256&& Object.keys(row.criteria).sort().join('')==='ABCDEFGH','identity');
    ids.add(row.id);
   }
   for(const k of 'ABCDEFGH'){
    const projection=rows.map(row=>{
     const x=row.criteria[k],state=x.status,source=x.source_set_sha256;
     need(x.content_sha256===row.content_sha256&&x.criteria_revision==='7.11'&&hex(x.dependency_sha256),'criterion');
     states[state]=(states[state]??0)+1;
     const files=x.source_hashes.map(({source_ref:p,source_sha256:h})=>{
      need(typeof p==='string'&&/^[A-Za-z0-9_./-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').includes('..'),'path');
      if(!cache.has(p))cache.set(p,sha(read(p)));
      need(cache.get(p)===h,'bytes');
      return [p,h];
     });
     need(state!=='BOUND_7_11'||(hex(source)&&files.length>0),'missing source');
     return [row.id,row.content_sha256,x.content_sha256,state,source,files];
    });
    if(hash(projection)!==ref.groups[index][k])changed.push([index,k]);
   }
  }
  const dependency_sha256=hash(dependencies);
  const drift=dependency_sha256!==ref.dependency_sha256;
  return {...base,reference:ref.reference.artifact,records:ids.size,states,source_files:cache.size,
   dependency_sha256,changed,dependency_drift:drift,
   reason:drift?'DEPENDENCY_CHANGED':changed.length?'EVIDENCE_CHANGED':'MATCHED_WITH_RESIDUALS'};
 }catch{
  return {...base,reason:'INVALID_OR_MISSING_EVIDENCE'};
 }
}
