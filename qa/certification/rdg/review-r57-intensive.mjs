import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {mathM3R50ActivationPool} from "../../../src/lib/math-m3.ts";
import {MATH_LEVELS,MATH_MODES} from "../../../src/lib/math-m1.ts";
import {resolveR38Assertion} from "../../../src/lib/math-operations-r38-visible-oracle.ts";
import {solveR41} from "../../../src/lib/math-operations-r41-visible-oracle.ts";
import {verifyMathM3Record} from "../../../src/lib/math-m3-guards.ts";
import {selectOperationsRotation,visibleDecisionFamily} from "../../../src/lib/operations-rotation.ts";
import {emptyRotation,recordRotation} from "../../../src/lib/rotation.ts";
import {OPERATIONS_ROUTE} from "../../../src/lib/rdg/operations.ts";
import {solveVisiblePrompt,canonicalValue} from "./visible-operation-oracle.mjs";
const load=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const need=(c,m)=>{if(!c)throw Error(m)};
const front=load("qa/certification/rdg/continuity-v80.json").fronts.find(x=>x.block_id==="MAT-ARIT-01");
const state=load("qa/certification/batch-state.json").rdg_continuity;
const contract=load(front.contract_path);
const passes=new Map((front.r60_prior_ledger_paths??front.ledger_paths).flatMap(p=>load(p).records).filter(x=>x.semantic_status==="PASS_SEMANTIC").map(x=>[x.id,x]));
const selections=new Map((front.r64_previous_selection_paths??front.selection_paths).flatMap(p=>load(p).items).map(x=>[x.id,x]));
const successor=new Map(load("qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json").records.map(x=>[x.id,x]));
const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R50ActivationPool("Aritmética","Operaciones",l,m)));
need(bank.length===450&&new Set(bank.map(x=>x.id)).size===450&&passes.size===147&&successor.size===46&&selections.size===450,"scope mismatch");
for(const q of bank){need(selections.get(q.id)?.content_sha256===sha(q),"selection mismatch "+q.id);if(passes.has(q.id))need(passes.get(q.id).content_hash===sha(q),"prior PASS changed "+q.id)}
const priorPaths=[...new Set([...state.review_evidence,"qa/certification/rdg/evidence/MAT-ARIT-01-R27-individual-review.json","qa/certification/rdg/evidence/MAT-ARIT-01-R34-r21-review.json","qa/certification/rdg/evidence/MAT-ARIT-01-R32-r21-basic-review.json"])];
const history=new Map();
for(const path of priorPaths){const data=load(path);for(const x of data.records??[]){
 const item=selections.get(x.id);
 if(!item||item.content_sha256!==(x.content_hash??x.content_sha256))continue;
 const list=history.get(x.id)??[];list.push({path,record:x});history.set(x.id,list);
}}
const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[−–—]/g,"-").replace(/\s+/g,"");
const visible=q=>q.mode==="clasificar"&&visibleDecisionFamily(q)?q.assertions.map(a=>a.text.replace(/^La expresión (.+) vale -?\d+(?:\/\d+)?\.$/,"$1").replace(/ El resultado es -?\d+(?:\/\d+)?\.$/,"")):[q.prompt];
const visibleIndex=bank.flatMap(q=>visible(q).map(t=>({id:q.id,key:norm(t)})));
const reviewTasks=[...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(t=>({id:t.id,key:norm(t.prompt)}));
const pending=bank.filter(q=>!passes.has(q.id));
const records=pending.map(q=>{
 const reasons=[],hash=sha(q),isSuccessor=successor.has(q.id),prior=history.get(q.id)??[];
 const issues=verifyMathM3Record(q,q.level);
 if(issues.length)reasons.push("MODEL_GUARD");
 let oracle=null,oracleError=null,claims=[];
 if(isSuccessor){
  claims=q.assertions.map(a=>{try{
   const o=a.text.startsWith("La expresión ")?resolveR38Assertion(a.text):solveR41(a.text);
   return {text:a.text,declared:a.truth,computed:o.truth,verified:o.truth===a.truth,feedback:q.assertionExplanations?.[a.text]??null};
  }catch(e){return {text:a.text,declared:a.truth,verified:false,error:String(e)}}});
  if(claims.every(a=>a.verified))oracle={method:"independent visible claims",status:"VERIFIED"};else reasons.push("CLAIM_ORACLE_MISMATCH");
 }else{
  try{const v=solveVisiblePrompt(q.prompt);oracle={...v,status:canonicalValue(q.expected)===v.value?"VERIFIED_REFERENCE":"MISMATCH"};
   if(oracle.status==="MISMATCH")reasons.push("KEY_MISMATCH");
   if(v.step!==null&&canonicalValue(q.steps[0].choices[q.steps[0].answerIndex])!==v.step)reasons.push("STEP_MISMATCH");
  }catch(e){oracleError=String(e);reasons.push("VISIBLE_ORACLE_UNSUPPORTED")}
  if(q.mode==="clasificar")reasons.push("ASSERTIONS_REQUIRE_INDIVIDUAL_ORACLE");
  if(q.mode==="construir"&&oracle?.step===null)reasons.push("FIRST_STEP_REQUIRES_INDEPENDENT_ORACLE");
 }
 const wrong=q.options.filter((_,i)=>i!==q.answerIndex),stepWrong=q.steps[0].choices.filter((_,i)=>i!==q.steps[0].answerIndex);
 if(q.mode!=="clasificar"){
  try{const values=q.options.map(canonicalValue);if(new Set(values).size!==4)reasons.push("EQUIVALENT_OPTIONS")}catch{reasons.push("OPTION_PARSE_REVIEW")}
  if(wrong.some(v=>!q.optionExplanations?.[v]?.trim()))reasons.push("MISSING_CAUSAL_FEEDBACK");
  if(q.mode==="construir"&&stepWrong.some(v=>!q.stepOptionExplanations?.[v]?.trim()))reasons.push("MISSING_STEP_FEEDBACK");
 }else if(q.assertions.some(a=>!q.assertionExplanations?.[a.text]?.trim()))reasons.push("MISSING_CLAIM_FEEDBACK");
 const keys=visible(q).map(norm);
 const gameMatches=[...new Set(visibleIndex.filter(x=>x.id!==q.id&&keys.includes(x.key)).map(x=>x.id))];
 const rdgMatches=[...new Set(reviewTasks.filter(x=>keys.includes(x.key)).map(x=>x.id))];
 if(gameMatches.length)reasons.push("G_VISIBLE_GAME_COLLISION");
 if(rdgMatches.length)reasons.push("G_VISIBLE_REVIEW_COLLISION");
 const exactHistory=prior.filter(x=>(x.record.oracle_status??x.record.oracle?.status??x.record.oraculo_independiente?.status)==="VERIFIED").map(x=>({path:x.path,revision:x.record.criteria_revision,dependency_match:Object.entries(contract.dependency_hashes).every(([k,v])=>x.record.dependency_hashes?.[k]===v),reason_codes:x.record.reason_codes??[]}));
 return {id:q.id,content_hash:hash,level:q.level,mode:q.mode,objective_ids:selections.get(q.id).objective_ids,operation:q.operation,successor:isSuccessor,visible_stimuli:visible(q),oracle,oracleError,claims,guardIssues:issues,gameMatches,rdgMatches,history:exactHistory,reason_codes:[...new Set([...reasons,"INDIVIDUAL_A_H_AND_PUBLICATION_REQUIRED"])],semantic_status:"REVIEW",model:q};
});
need(records.length===303&&records.filter(x=>!x.successor).length===257,"pending scope mismatch");
const distribution=[];
for(const l of MATH_LEVELS)for(const m of MATH_MODES){
 const cell=bank.filter(q=>q.level===l&&q.mode===m);
 for(let seed=1;seed<=12;seed++){
  let n=seed,history=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
  for(let session=0;session<8;session++){
   const chosen=selectOperationsRotation(cell,history,10,random);need(chosen.length===10,"round count");
   const families=new Map(),visible=new Map();
   for(const q of chosen){families.set(q.operation,(families.get(q.operation)??0)+1);const f=visibleDecisionFamily(q);if(f)visible.set(f,(visible.get(f)??0)+1);history=recordRotation(history,q.id,session%2===0)}
   need(Math.max(...families.values())<=3&&Math.max(0,...visible.values())<=3,"family saturation");
  }
 }
 distribution.push({level:l,mode:m,pool:cell.length,sessions:96});
}
const counts={pending:303,successors:46,remaining_other:257,registered_pass:147,
  successor_verified:records.filter(x=>x.successor&&x.oracle?.status==="VERIFIED").length,
  other_reference_verified:records.filter(x=>!x.successor&&x.oracle?.status==="VERIFIED_REFERENCE").length,
  other_reference_unsupported:records.filter(x=>!x.successor&&x.oracleError).length,
  other_key_mismatch:records.filter(x=>!x.successor&&x.reason_codes.includes("KEY_MISMATCH")).length,
  other_exact_history:records.filter(x=>!x.successor&&x.history.length).length,
  reasons:Object.fromEntries([...new Set(records.flatMap(x=>x.reason_codes))].map(k=>[k,records.filter(x=>x.reason_codes.includes(k)).length])),
  sessions:distribution.reduce((n,x)=>n+x.sessions,0),new_pass:0};
const result={authority:"INDIVIDUAL_DIAGNOSTIC_NO_SEMANTIC_PROMOTION",scope:"MAT-ARIT-01",checkout:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),counts,distribution,records};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(result,null,2)+"\n");
console.log("R57_INTENSIVE "+JSON.stringify(counts));
