// Execute the independent visible-stimulus oracle on current, selected IDs.
// A verified B receipt is a single criterion, never PASS_SEMANTIC.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {canonicalValue,solveVisiblePrompt} from './visible-operation-oracle.mjs';
import {solveR41} from '../../../src/lib/math-operations-r41-visible-oracle.ts';
const hash=x=>createHash('sha256').update(x).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const numeric=s=>typeof s==='string'||typeof s==='number'?canonicalValue(String(s)):null;
const checkedOptions=(choices,key,expected)=>{
 need(Array.isArray(choices)&&choices.length===4&&Number.isInteger(key)&&key>=0&&key<4,'invalid visible options/key');
 const values=choices.map(numeric);
 need(values.every(v=>v!==null)&&new Set(values).size===4,'equivalent or unsupported visible options');
 need(values[key]===expected,'key differs from independent result');
 return values;
};
export function evaluateVisibleB(q){
 try{
  if(q.mode==='quiz'){
   // The existing equation oracle uses a bounded linearity check; do not
   // generalize that check to arbitrary equations or certify them here.
   need(typeof q.prompt==='string'&&!q.prompt.includes('□'),'equation needs explicit domain proof');
   const o=solveVisiblePrompt(q.prompt);
   const choices=checkedOptions(q.options,q.answerIndex,o.value);
   return {status:'VERIFIED',method:o.method,decisions:[{stimulus:q.prompt,value:o.value,choices,selected:q.answerIndex}]};
  }
  if(q.mode==='clasificar'){
   need(Array.isArray(q.assertions)&&q.assertions.length===3&&new Set(q.assertions.map(a=>a.text)).size===3,'invalid visible classification');
   const decisions=q.assertions.map(a=>{
    need(typeof a.text==='string'&&typeof a.truth==='boolean','invalid visible assertion');
    const m=/^(?:La expresión |En otro cálculo, la expresión )(.+) vale ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);
    let value,declared;
    if(m){value=canonicalValue(m[1]);declared=canonicalValue(m[2]);}
    else {const o=solveR41(a.text);value=String(o.value);declared=String(o.asserted);}
    const truth=value===declared;
    need(truth===a.truth,'assertion key differs from independent result');
    return {stimulus:a.text,value,declared,truth};
   });
   return {status:'VERIFIED',method:'exact arithmetic from each independent visible assertion',decisions};
  }
  // A complete construction requires a supported independent oracle for
  // every step label; a matching final result is not a complete B.
  if(q.mode==='construir'){
   need(typeof q.prompt==='string'&&!q.prompt.includes('□'),'equation needs explicit domain proof');
   const o=solveVisiblePrompt(q.prompt);
   return {status:'PARTIAL',method:o.method,decisions:[{stimulus:q.prompt,value:o.value}],reason:'step-specific oracle required'};
  }
  return {status:'REVIEW',reason:'unsupported modality'};
 }catch(e){return {status:'REVIEW',reason:e instanceof Error?e.message:'oracle unavailable'};}
}
export function executeOperationsB(index,items,existing,context){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&['7.9','7.10'].includes(context.criteria_revision),'invalid native scope');
 need(items instanceof Map&&Array.isArray(index.entries)&&Array.isArray(existing.records),'invalid inputs');
 const dossiers=new Map(existing.records.map(r=>[r.id,r]));
 need(dossiers.size===index.entries.length,'dossier cohort mismatch');
 const source_ref='qa/certification/rdg/operations-b-executor.mjs';
 const source_sha256=hash(readFileSync(new URL(import.meta.url)));
 const oracle_sources=Object.fromEntries(['./visible-operation-oracle.mjs','../../../src/lib/math-operations-r41-visible-oracle.ts'].map(p=>[p,hash(readFileSync(new URL(p,import.meta.url)))]));
 const seen=new Set(),records=[],receipts=[],skipped={preserved:0,stale:0,adjudicated_B:0};
 for(const e of index.entries){
  need(!seen.has(e.id)&&dossiers.has(e.id),'duplicate or missing dossier');seen.add(e.id);
  const d=dossiers.get(e.id);
  need(d.content_sha256===e.content_sha256,'dossier content mismatch');
  if(e.queue==='EVIDENCIA_VIGENTE'){skipped.preserved++;continue;}
  if(e.queue!=='REVISION_SEMANTICA'||e.live_content_sha256!==e.content_sha256){skipped.stale++;continue;}
  if(['ASSESSED_SUFFICIENT','ASSESSED_INSUFFICIENT','CONFLICT'].includes(d.criteria.B.status)){skipped.adjudicated_B++;continue;}
  const q=items.get(e.id);
  need(q&&hash(JSON.stringify(q))===e.content_sha256,'live model hash mismatch '+e.id);
  const observation=evaluateVisibleB(q);
  records.push({id:e.id,content_sha256:e.content_sha256,family:q.operation??null,mode:q.mode,...observation});
  if(observation.status==='VERIFIED'){
   receipts.push({receipt_id:e.id+':live-visible-B:'+source_sha256,id:e.id,content_sha256:e.content_sha256,
    repository:context.repository,scope:context.scope,criteria_revision:context.criteria_revision,dependencies:context.dependencies,
    criterion:'B',kind:'INDIVIDUAL_CRITERION',score:3,oracle_status:'VERIFIED',source_ref,source_sha256,
    reason:observation.method+': '+JSON.stringify(observation.decisions)+'; oracle sources '+JSON.stringify(oracle_sources)});
  }
 }
 return {authority:'B_EXECUTION_ONLY_NO_SEMANTIC_PROMOTION',source_ref,source_sha256,oracle_sources,records,receipts,skipped,
  counts:{attempted:records.length,verified:receipts.length,partial:records.filter(r=>r.status==='PARTIAL').length,review:records.filter(r=>r.status==='REVIEW').length},new_pass:0};
}
