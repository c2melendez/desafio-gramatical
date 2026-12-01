import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {repairOperationR63Candidate} from "@/lib/math-operations-r63-candidate";
import {repairOperationR93Candidate} from "@/lib/math-operations-r93-candidate";
// @ts-expect-error independent exact visible-stimulus audit
import {adjudicateCausalAlternatives} from "../../qa/certification/rdg/review-r95-causal.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R95: individually reconstruct six distractor causes for each of 62 current R63/R93 successors",()=>{
 const f=read("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const frozen=new Map<string,string>(read(f.r63_repair_path).records.map((r:{id:string;candidate_sha256:string})=>[r.id,r.candidate_sha256]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const rows=[];
 for(const old of bank){const prior=repairOperationR63Candidate(old);if(prior===old)continue;
  expect(sha(prior)).toBe(frozen.get(old.id));const q=repairOperationR93Candidate(prior),r=adjudicateCausalAlternatives(q);
  expect(r.rows).toHaveLength(6);
  rows.push({...r,hash:sha(q),prior_hash:sha(prior),family:q.operation,prompt:q.prompt});
  console.log("R95_CAUSAL_ID "+JSON.stringify(rows.at(-1)));
 }
 expect(rows).toHaveLength(62);
 // Negative controls: a changed explanation or option cannot silently inherit C/E evidence.
 const old=bank.find(q=>frozen.has(q.id))!,q=repairOperationR93Candidate(repairOperationR63Candidate(old));
 const wrong=q.options.find((_,i)=>i!==q.answerIndex)!;
 expect(adjudicateCausalAlternatives({...q,optionExplanations:{...q.optionExplanations,[wrong]:"Sin causa matemática"}}).valid).toBe(false);
 console.log("R95_CAUSAL_SUMMARY "+JSON.stringify({ids:rows.length,decisions:rows.length*6,complete:rows.filter(x=>x.valid).length,failed:rows.filter(x=>!x.valid).length,matched:rows.flatMap(x=>x.rows).filter(x=>x.match).length,new_pass:0}));
});
