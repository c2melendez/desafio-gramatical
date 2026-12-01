import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {projectR99Activation} from "@/lib/math-operations-r99-activation";
import {repairOperationR101Candidate,R101_IDS} from "@/lib/math-operations-r101-candidate";
import {verifyMathM3Record} from "@/lib/math-m3-guards";
// @ts-expect-error independent exact visible solver
import {solveVisiblePrompt,canonicalValue} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
// Independent hand-derived mistake expressions, not generator keys or inputs.
const cases=[
 ["78+18",["(78+18)/6","(78-18)/6-7","(78+18)/6+7"],["78","78-18","-78-18"]],
 ["84-28",["(84-28)/4","(84-28)/4+3","(28-84)/4-3"],["84+28","28","28-84"]],
 ["86-3*7",["(86-3*7)/5","(86-3*7)/5-2","86-3*7+2"],["86","86+3*7","3*7"]],
 ["92-8",["(92-8)/3","(92-8)/3-42","42+(92-8)/3"],["92","92+8","8-92"]],
 ["14-8",["72/(14-8)","72/(14-8)-9","72+9"],["14+8","14","8-14"]],
 ["96/(8-2)",["92/4","(92+96/(8-2))/4","92-96/(8-2)"],["8-2","96/8","96/8-2"]],
 ["36/4",["(103+36/4)/7","(103+36/4)/7+5","103+36/4-5"],["36","4","36-4"]],
 ["65/5",["30-65/5","30-65/5+4","65/5-30+4"],["65","65*5","-65/5"]]
] as const;
it("R101: eight actual candidate replacements, exact independent key and 48 causal alternatives; preserve certified content",()=>{
 const front=read("qa/certification/rdg/continuity-v80.json").fronts[0];
 const evidence=read("qa/certification/rdg/evidence/MAT-ARIT-01-R99-adjudicated.json");
 const rejected=evidence.records.filter((q:{activation_decision:string})=>q.activation_decision==="REPAIR_BEFORE_ACTIVATION").map((q:{id:string})=>q.id);
 expect([...R101_IDS].sort()).toEqual(rejected.sort());
 const certified=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC").map((q:{id:string;content_hash:string})=>[q.id,q.content_hash]));
 const active=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const base=active.map(projectR99Activation),future=base.map(repairOperationR101Candidate);
 const changed=future.filter((q,i)=>sha(q)!==sha(base[i]));expect(changed).toHaveLength(8);expect(future).toHaveLength(450);
 expect(new Set(changed.map(q=>q.prompt.replace(/\d+/g,"#"))).size).toBe(8);
 for(const q of future)if(certified.has(q.id))expect(sha(q)).toBe(certified.get(q.id));
 for(const q of changed){
  const [step,final,mid]=cases[R101_IDS.indexOf(q.id)];
  expect(verifyMathM3Record(q,q.level)).toEqual([]);
  expect(solveVisiblePrompt(q.prompt).value).toBe(q.expected);
  expect(q.steps[0].choices[q.steps[0].answerIndex]).toBe(canonicalValue(step));
  expect(q.options.filter((_,i)=>i!==q.answerIndex).sort()).toEqual(final.map(canonicalValue).sort());
  expect(q.steps[0].choices.filter((_,i)=>i!==q.steps[0].answerIndex).sort()).toEqual(mid.map(canonicalValue).sort());
  expect(q.steps[1].choices[q.steps[1].answerIndex]).toBe(q.expected);
  expect(future.filter(x=>x.id!==q.id&&x.prompt===q.prompt)).toHaveLength(0);
  console.log("R101_REPAIR "+JSON.stringify({id:q.id,hash:sha(q),prompt:q.prompt,expected:q.expected,step:canonicalValue(step),semantic_status:"REVIEW"}));
 }
 console.log("R101_SUMMARY "+JSON.stringify({repaired:changed.length,causal_alternatives:48,preserved:certified.size,new_pass:0}));
});
