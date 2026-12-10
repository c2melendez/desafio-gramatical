// DEP-04: advisory planning with the existing 7.11 assembler.
// The caller supplies the locally reviewed policy and authentic native receipts.
// No ledger write, PASS, automatic REUSE, or authorization to omit required CI.
import {assembleDossiers} from './adjudication.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
const criteria=[...'ABCDEFGH'];
const need=(ok,message)=>{if(!ok)throw Error(message)};
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const own=(x,k)=>Object.hasOwn(x,k);
// Observed execution identity, not the Node major declared in workflow YAML.
export function observedCriterionRuntime(){
 return createHash('sha256').update(JSON.stringify({versions:process.versions,
  platform:process.platform,arch:process.arch,execArgv:process.execArgv,
  nodeOptions:process.env.NODE_OPTIONS??''})).digest('hex');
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
 const indexed=new Map(index.entries.map(entry=>[entry.id,entry]));
 const nativeById=nativeRecords&&new Map(nativeRecords.map(record=>[record.id,record]));
 // A prior dossier is not interchangeable with another content or queue identity.
 // Verify the complete native row, including blockers and conflicts, before narrowing.
 const mappedDependencies=new Set(Object.values(policy).flat());
 // The review reader and the native index must describe the same dependency
 // snapshot. Older indexes lack this evidence and retain full revalidation.
 const snapshot=index.current_dependency_hashes??{};
 const observed=Object.entries(snapshot);
 // Equal snapshots are insufficient if a contract dependency has no criterion owner.
 const operationsOracleInputs=[
  'qa/certification/rdg/operations-b-executor.mjs',
  'qa/certification/rdg/visible-operation-oracle.mjs',
  'src/lib/math-operations-r41-visible-oracle.ts',
  'scripts/ts-resolve.mjs',
  '.github/workflows/ci.yml',
  'package.json'
 ];
 // Known imports and execution configuration of Operations B are a minimum,
 // not proof of full transitive closure or runtime compatibility.
 const knownOracleCovered=context.scope!=='MAT-ARIT-01'||
  operationsOracleInputs.every(path=>policy.B.includes(path)&&own(snapshot,path));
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
