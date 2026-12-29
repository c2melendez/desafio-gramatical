// Observe the resolved runtime inputs for the nine CE01 classification rows.
// The historical receipt stays the authority for the reviewed first claim.
import {beforeGenetics} from './route-scope-compatibility.mjs';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {observedCriterionRuntime,reviewedM4Pair,reviewedNodeManifestPair} from './criterion-impact.mjs';

const providerPath='src/lib/science-cell-ce01-provider.ts';
const oraclePath='src/lib/science-cell-r147-oracle.ts';
const roots=[providerPath,oraclePath];
const receiptPath='qa/certification/rdg/evidence/NATURALES-01-CE01-pass.json';
const currentReceiptPath='qa/certification/rdg/evidence/NATURALES-01-CE01-current-revalidation.json';
const reviewedReceiptDigest='4f34cbc435751dc016653ad2c868fbbda700e1bf2fbe11b0f6bebc4bd0e5b262';
const runnerInputs=['scripts/ts-resolve.mjs','.github/workflows/ci.yml','package.json'];
const reviewInputs=['src/test/rdg-cell-ce01-classification.test.ts','src/test/rdg-cell-r2-c09-bidirectional.test.ts',
 'src/test/rdg-uni-bridge-successors.test.tsx','src/components/games/ScienceExerciseCard.tsx',
 'src/components/games/LearningFeedback.tsx','src/routes/naturales.tsx','scripts/inventory-items.mjs'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const modelHash=model=>hash(JSON.stringify(model));
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const need=(ok,message)=>{if(!ok)throw Error(message)};

export function bindCellCE01Graph(graph,readAtCheckout,read=readFileSync){
 const files={};
 for(const path of [...new Set([...Object.keys(graph),...runnerInputs])].sort()){
  const bytes=read(path),committed=readAtCheckout(path);
  files[path]={sha256:hash(bytes),checkout_sha256:hash(committed),blob:blob(committed)};
 }
 return files;
}

// A current checkout match is not historical provenance. Every transitive
// runtime path must also be pinned by the reviewed receipt before records bind.
export function cellCE01HistoricalBindingCoverage(graph,sourceBlobPins,files){
 const missing=Object.keys(graph).filter(path=>sourceBlobPins[path]!==files[path]?.blob).sort();
 return {complete:missing.length===0,missing};
}

// Keep the historical claim unbound. A reviewed current checkout can carry
// independent revalidation of the same active identities.
export function observeCurrentCE01Revalidation(proof,{files,historical,live,historicalBlob,missing,read=readFileSync}){
 // Bind the submitted object to the same reviewed bytes as the Node
 // projection before checking the full graph. Valid-looking run IDs or
 // self-consistent checkout fields are not evidence of provenance.
 let bytes;
 try{bytes=read(currentReceiptPath);}catch(error){
  if(error.code==='ENOENT')return null;
  throw error;
 }
 if(!(typeof bytes==='string'||Buffer.isBuffer(bytes))||hash(bytes)!==reviewedReceiptDigest||
    !isDeepStrictEqual(proof,JSON.parse(bytes)))return null;
 const dependencies=[...Object.keys(files),...reviewInputs].sort();
 if(proof.schema!==1||proof.scope!=='NATURALES-01'||proof.authority!=='NATIVE_CE01_CURRENT_REVALIDATION_NO_NEW_PASS'||
    proof.historical_receipt_blob!==historicalBlob||proof.new_pass!==0||
    JSON.stringify(proof.missing_historical_bindings)!==JSON.stringify(missing)||
    JSON.stringify(Object.keys(proof.dependencies).sort())!==JSON.stringify(dependencies)||
    !/^[a-f0-9]{40}$/.test(proof.checkout)||proof.checkout!==proof.pages.checkout||
    proof.ci.event!=='push'||proof.ci.conclusion!=='success'||
    ![proof.ci.run,proof.ci.job,proof.ci.queue_artifact,proof.ci.m0_artifact,proof.pages.run].every(id=>Number.isSafeInteger(id)&&id>0)||
    ![proof.ci.queue_sha256,proof.ci.m0_sha256].every(digest=>/^[a-f0-9]{64}$/.test(digest))||
    proof.suite.positions!==450||proof.suite.unchanged!==441||proof.suite.revalidated!==9||
    proof.suite.external_signals!==0||proof.suite.reserved_signals!==0)return null;
 if(!dependencies.every(path=>proof.dependencies[path]===hash(read(path))&&
     (!files[path]||files[path].sha256===files[path].checkout_sha256)))return null;
 if(proof.records.length!==9||new Set(proof.records.map(row=>row.id)).size!==9)return null;
 for(const row of proof.records){
  const item=live.get(row.id);
  if(!item||historical.get(row.id)?.successor!==row.content_sha256||modelHash(item)!==row.content_sha256||
     row.oracle_status!=='VERIFIED'||row.scores.length!==8||
     !row.scores.every(score=>Number.isInteger(score)&&score>=3&&score<=4)||
     row.teacher_status!=='PENDING'||row.empirical_status!=='NOT_RUN'||row.ui_paths!==8||
     JSON.stringify(row.visible_decisions)!==JSON.stringify(item.assertions.map(a=>a.truth)))return null;
 }
 return {authority:proof.authority,checkout:proof.checkout,ci_run:proof.ci.run,pages_run:proof.pages.run,
  records:proof.records,positions:proof.suite.positions,new_pass:0};
}

// Separate projection. The full receipt still requires strict equality above.
export function observeCE01NodeIdentity(bytes,input){
 if(hash(bytes)!==reviewedReceiptDigest)return null;
 const proof=JSON.parse(bytes),{files,live,historical,historicalBlob,missing,read=readFileSync}=input;
 const baseline=proof.dependencies['package.json'],current=files['package.json']?.sha256;
 if(!reviewedNodeManifestPair(baseline,current)||historicalBlob!==proof.historical_receipt_blob||
    JSON.stringify(missing)!==JSON.stringify(proof.missing_historical_bindings))return null;
 const paths=[...Object.keys(files),...reviewInputs].sort();
 if(JSON.stringify(paths)!==JSON.stringify(Object.keys(proof.dependencies).sort()))return null;
 for(const path of paths){
  const actual=hash(beforeGenetics(path,read(path),read));
  const expected=path==='package.json'?current:proof.dependencies[path];
  if(actual!==expected&&!(path==='.github/workflows/ci.yml'&&reviewedM4Pair(expected,actual)))return null;
  if(!reviewInputs.includes(path)&&(files[path]?.sha256!==actual||files[path]?.checkout_sha256!==actual))return null;
 }
 for(const row of proof.records){
  const item=live.get(row.id);
  if(!item||modelHash(item)!==row.content_sha256||historical.get(row.id)?.successor!==row.content_sha256)return null;
 }
 return {authority:'NODE_IDENTITY_OBSERVATION_ONLY',baseline_manifest:baseline,current_manifest:current,
  matching_models:proof.records.length,new_pass:0,reuse_authorized:false,publication_authorized:false};
}

// Scoped comparison against the reviewed main queue, not a replacement
// for missing source pins in the older adjudication. Always run the oracle
// again for retained assertions. Never inherit the original first decision.
export function currentCellGraph(imports,files,runtime){
 // Current producer evidence is scoped to retained decisions. Never fill
 // absent historical pins, or infer equivalence from a Node version.
 if(modelHash(imports)==='51751cb2dbce89003d6eb4f8d72aedb2e9df18a15bfe7fdf382a805f52226699'&&
    modelHash(files)==='51018d6d7c3b9a3d681e833925447f6caed49045a159c7ef6e418227a9228750'&&
    runtime==='a889f4edc948a5e3341a728d87d1e5d43bceb6d71704f0d809dd7e48c925e78d'){
  return {authority:'NODE_IDENTITY_OBSERVATION_ONLY',checkout:'617a6d78b5441c5fee02f1be500f335169da99d3',
   run:52047024411,job:160929091506,attempt:1,artifact:17949974604,
   sha256:'6c12429e9607e5fe23214821049db8163ddd9f1f3239940325d7821a876b6b8f',
   same_runtime:true,reuse_authorized:false,publication_authorized:false,new_pass:0};
 }
 if(modelHash(imports)!=='51751cb2dbce89003d6eb4f8d72aedb2e9df18a15bfe7fdf382a805f52226699'||
    // Run 50935176281: only package.json changed (jsdom parser override).
    // The import graph and historical receipt remain pinned independently.
    modelHash(files)!=='e3ed9bb4244da39aad09e3e819ab413e1411cfd11b5537e0bf8c8064585d5b8a'||
    !/^[a-f0-9]{64}$/.test(runtime))return null;
 return {checkout:'0411fec7fca321739f16202e230770d3e68a987f',run:50111209417,job:154508616928,attempt:1,
  artifact:17142878201,sha256:'1a8d5da3a0940c38e16fd9af998d2ce3416aae850eb6f0621d63eaab7465c319',
  same_runtime:runtime==='7fc148c74b8d623b3a5328cea239e324c2bb866c2d01db83362f1902eb4939bc',
  reuse_authorized:false,new_pass:0};
}

async function observeCellCE01(){
 // Run in a clean process so previously loaded inventory modules cannot hide
 // dependency edges. Observe imports through the native TypeScript resolver.
 const resolved=new Map();
 const hook=registerHooks({resolve(specifier,context,next){
  const result=next(specifier,context);
  if(result.url.startsWith('file:')&&context.parentURL?.startsWith('file:')){
   const parent=relative(process.cwd(),fileURLToPath(context.parentURL));
   const child=relative(process.cwd(),fileURLToPath(result.url));
   if(!resolved.has(parent))resolved.set(parent,new Set());
   resolved.get(parent).add(child);
  }
  return result;
 }});
 let provider,oracle,classification,science;
 try{
  provider=await import('../../../'+providerPath);
  oracle=await import('../../../'+oraclePath);
  classification=await import('../../../src/lib/science-cell-ce01-classification.ts');
  science=await import('../../../src/lib/science-m1.ts');
 }finally{hook.deregister();}
 const graph={};
 function visit(path){
  if(Object.hasOwn(graph,path))return;
  need(path.startsWith('src/lib/')||path.startsWith('qa/certification/rdg/'),'unexpected CE01 runtime input '+path);
  graph[path]=[...(resolved.get(path)??[])].sort();
  graph[path].forEach(visit);
 }
 roots.forEach(visit);
 const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const atCheckout=path=>execFileSync('git',['show',checkout+':'+path]);
 const bytes=readFileSync(receiptPath);
 need(blob(bytes)==='47c29de2361dfd30a6a6de295fdfe2b5e17dae18'&&bytes.equals(atCheckout(receiptPath)),
  'CE01 receipt does not match the checkout');
 const receipt=JSON.parse(bytes);
 const files=bindCellCE01Graph(graph,atCheckout);
 const ci=process.env.GITHUB_ACTIONS==='true';
 const env=process.env;
 const producerBound=ci&&env.GITHUB_SHA===checkout&&env.GITHUB_REPOSITORY==='c2melendez/desafio-gramatical'&&
  env.GITHUB_JOB==='verificar'&&/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ID??'')&&/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ATTEMPT??'');
 const pinsMatch=Object.entries(receipt.source_blob_pins).every(([path,pin])=>
  blob(readFileSync(path))===pin&&blob(atCheckout(path))===pin);
 const historicalBindings=cellCE01HistoricalBindingCoverage(graph,receipt.source_blob_pins,files);
 const missing=historicalBindings.missing;
 const checkoutMatches=Object.values(files).every(f=>f.sha256===f.checkout_sha256);
 const bound=pinsMatch&&historicalBindings.complete&&checkoutMatches&&(!ci||producerBound);
 const historical=new Map(receipt.lineage.map(row=>[row.id,row]));
 const live=new Map(),candidates=[];
 for(const level of science.SCIENCE_LEVELS){
  for(const item of provider.scienceCE01FullCandidatePool('Biología','Célula',level,'clasificar')){
   need(!live.has(item.id),'duplicate live CE01 classification ID');
   live.set(item.id,item);
  }
  candidates.push(...classification.cellCE01ClassificationCandidates(level));
 }
 need(candidates.length===historical.size&&new Set(candidates.map(row=>row.id)).size===historical.size,'unexpected CE01 cohort');
 const recheck=row=>{
  const entry=historical.get(row.id),item=live.get(row.id);
  const reviewedSuccessor=row.id===provider.CE01_HELD_ID?provider.cellCE01HeldRepair().successor:row.successor;
  need(entry&&item&&modelHash(item)===entry.successor&&modelHash(reviewedSuccessor)===entry.successor&&
   modelHash(row.predecessor)===entry.previous,'CE01 model identity differs from receipt');
  need(modelHash({...item,explanation:row.successor.explanation})===modelHash(row.successor),
   'CE01 active successor alters a reviewed decision');
  const retained=oracle.assessCellR147(row.predecessor).decisions.slice(1);
  need(retained.length===2&&JSON.stringify(item.assertions.slice(1))===JSON.stringify(row.predecessor.assertions.slice(1)),
   'CE01 retained claims differ from independent predecessor check');
  return {id:row.id,content_sha256:entry.successor,historical_first_claim:'EXACT_REVIEWED_IDENTITY',
   independently_rechecked_claims:retained.length,retained_decisions_sha256:modelHash(retained)};
 };
 const records=bound?candidates.map(recheck):[];
 let currentRevalidation=null,nodeIdentity=null;
 try{
  const observed=readFileSync(currentReceiptPath);
  if(!ci||observed.equals(atCheckout(currentReceiptPath))){
   const input={files,historical,live,historicalBlob:blob(bytes),missing};
   currentRevalidation=observeCurrentCE01Revalidation(JSON.parse(observed),input);
   if(checkoutMatches&&(!ci||producerBound))nodeIdentity=observeCE01NodeIdentity(observed,input);
  }
 }catch(error){
  if(error.code!=='ENOENT')throw error;
 }
 const runtime=observedCriterionRuntime();
 const reference=nodeIdentity&&reviewInputs.every(p=>readFileSync(p).equals(atCheckout(p)))?
  currentCellGraph(graph,files,runtime):null;
 const currentOnly=reference?.authority==='NODE_IDENTITY_OBSERVATION_ONLY';
 // A GE-only import can retain the two independently rechecked claims.
 // Keep bound above strict: this does not restore transitive historical identity.
 const retainedPins=Object.entries(receipt.source_blob_pins).every(([path,pin])=>
  blob(beforeGenetics(path,readFileSync(path)))===pin&&
  blob(beforeGenetics(path,atCheckout(path),atCheckout))===pin);
 if(currentOnly&&producerBound&&retainedPins){
  nodeIdentity.retained_assertions={reference,criterion:'B',scope:'RETAINED_ASSERTIONS_ONLY',
   records:candidates.map(recheck)};
 }
 const fresh=reference&&!currentOnly?{reference,criterion:'B',scope:'RETAINED_ASSERTIONS_ONLY',
  records:bound?records:candidates.map(recheck)}:null;
 return {fresh_recheck:fresh,authority:'OBSERVATION_ONLY_NO_PASS_NO_REUSE',scope:'NATURALES-01',criterion:'B',checkout,
  checkout_status:!bound?'UNBOUND':producerBound?'CI_CHECKOUT_MATCH':'LOCAL_CHECKOUT_MATCH',
  producer:producerBound?{repository:env.GITHUB_REPOSITORY,run_id:env.GITHUB_RUN_ID,attempt:env.GITHUB_RUN_ATTEMPT,job:env.GITHUB_JOB}:null,
  historical_receipt_blob:blob(bytes),runtime_sha256:observedCriterionRuntime(),roots,imports:graph,files,
  historical_bindings_complete:historicalBindings.complete,missing_historical_bindings:missing,records,
  revalidation:'FULL_PENDING_REVIEWED_TRANSITIVE_RECEIPT',current_revalidation:currentRevalidation,node_identity:nodeIdentity};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 console.log(JSON.stringify(await observeCellCE01()));
}
