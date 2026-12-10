import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {repairOperationR63Candidate} from "@/lib/math-operations-r63-candidate";
// @ts-expect-error independent JS review helper
import {reviewCandidate,screenLocal} from "../../qa/certification/rdg/review-r90-r63.mjs";
// @ts-expect-error independent JS oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
it("R90: review 62 R63 candidates against the current 450 inventory and individual curriculum anchors",()=>{
 const route=read("qa/certification/rdg/plans/MAT-ARIT-01-R4-candidate.json").route_specs[0];
 const receipt=read("qa/certification/rdg/evidence/MAT-ARIT-01-R63-reconciled.json");
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 expect(bank.length).toBe(450);
 const byId=new Map(bank.map(q=>[q.id,q]));
 const records=receipt.records.map((r:{id:string;previous_sha256:string;candidate_sha256:string;prompt:string;key:string;step:string;family:string;semantic_status:string})=>{
  const prev=byId.get(r.id);expect(prev).toBeDefined();
  expect(sha(prev)).toBe(r.previous_sha256);
  const candidate=repairOperationR63Candidate(prev!);
  expect(sha(candidate)).toBe(r.candidate_sha256);
  expect(candidate.prompt).toBe(r.prompt);
  expect(solveVisiblePrompt(candidate.prompt).value).toBe(r.key);
  expect(candidate.steps[0].choices[candidate.steps[0].answerIndex]).toBe(r.step);
  return r;
 });
 expect(records.length).toBe(62);
 const reviews=records.map((r:unknown)=>reviewCandidate(r,route)),screens=screenLocal(records,bank,route);
 expect(new Set(reviews.map((x:{id:string})=>x.id)).size).toBe(62);
 expect(screens.length).toBe(62);
 for(let i=0;i<reviews.length;i++)console.log("R90_R63_ID "+JSON.stringify({...reviews[i],local:screens[i]}));
 console.log("R90_R63_SUMMARY "+JSON.stringify({ids:reviews.length,inventory:bank.length,A_sufficient:reviews.filter((x:{rubric:{A:{score:number}}})=>x.rubric.A.score>=3).length,F_sufficient:reviews.filter((x:{rubric:{F:{score:number}}})=>x.rubric.F.score>=3).length,exact: screens.filter((x:{exact:unknown[]})=>x.exact.length).length,structural:screens.filter((x:{structural:unknown[]})=>x.structural.length).length,new_pass:0}));
});
it("R90: detects equivalent notation and excludes superseded version of same ID",()=>{
 const row={id:"p",candidate_sha256:"a".repeat(64),prompt:"Calcula 42×(5−2)."};
 const route={activities:[{id:"A1",prompt:"Calcula 42 * (5 - 2)."}],transfer_tasks:[],worked_examples:[]};
 const result=screenLocal([row],[{id:"p",prompt:row.prompt},{id:"other",prompt:"Calcula 21×(7−2)."}],route)[0];
 expect(result.exact).toEqual([{id:"A1",scope:"repaso"}]);
 expect(result.structural.some((x:{id:string})=>x.id==="other")).toBe(true);
 expect(()=>screenLocal([row,row],[],route)).toThrow();
});
