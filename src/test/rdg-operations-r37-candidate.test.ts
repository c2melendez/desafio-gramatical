import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3Pool} from "@/lib/math-m3";
import {R37_IDS,repairOperationR37Candidate} from "@/lib/math-operations-r37-candidate";

type RecordEntry={id:string;content_hash:string;semantic_status:string;reason_codes?:string[]};
const readRecords=(p:string)=>(JSON.parse(readFileSync(p,"utf8")) as {records:RecordEntry[]}).records;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
// Evaluate the visible expression without consuming candidate oracle fields.
function evaluate(s:string):number{
 const tokens=s.match(/\d+|[()+−×]/g)??[];
 if(tokens.join("")!==s)throw Error("unknown token");
 let i=0;
 function atom():number{
  const t=tokens[i++];
  if(t==="("){const x=sum();if(tokens[i++]!==")")throw Error("unclosed group");return x;}
  if(!t||!/^\d+$/.test(t))throw Error("invalid operand");
  return Number(t);
 }
 function product():number{let x=atom();while(tokens[i]==="×"){i++;x*=atom();}return x;}
 function sum():number{let x=product();while(tokens[i]==="+"||tokens[i]==="−"){const op=tokens[i++],y=product();x=op==="+"?x+y:x-y;}return x;}
 const value=sum();if(i!==tokens.length)throw Error("trailing tokens");return value;
}
function parseClaim(s:string){
 const m=/^La expresión (.+) vale (-?\d+)\.$/.exec(s);
 if(!m)throw Error("unknown assertion");
 return {expression:m[1],asserted:Number(m[2]),correct:evaluate(m[1])};
}
it("R37: all 15 pending R21 IDs, 45 independent visible decisions, no live bank change",()=>{
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3Pool("Aritmética","Operaciones",l,m)));
 const reviews=readRecords("qa/certification/rdg/evidence/MAT-ARIT-01-R34-r21-review.json");
 const continuity=JSON.parse(readFileSync("qa/certification/batch-state.json","utf8")) as {rdg_continuity:{v79_semantic_pass_paths:string[];r60_prior_ledger_paths?:string[];semantic_pass_ids:number}};
 const pass=(continuity.rdg_continuity.r60_prior_ledger_paths??continuity.rdg_continuity.v79_semantic_pass_paths).flatMap(readRecords).filter(r=>r.semantic_status==="PASS_SEMANTIC");
 const approved=new Set(pass.map(r=>r.id));
 const pending=reviews.filter(r=>!r.id.includes("-avanzado-")&&!approved.has(r.id));
 expect(new Set(R37_IDS)).toEqual(new Set(pending.map(r=>r.id)));
 expect(pending).toHaveLength(15);expect(bank).toHaveLength(450);
 const expressions=new Set<string>();let basic=0,intermediate=0,claims=0,tupleSignals=0;
 for(const x of bank){
  const y=repairOperationR37Candidate(x);
  if(!R37_IDS.includes(x.id)){expect(y).toBe(x);continue;}
  const prior=pending.find(r=>r.id===x.id);
  expect(prior).toBeDefined();expect(hash(x)).toBe(prior?.content_hash);
  expect(approved.has(x.id)).toBe(false);
  expect(hash(y)).not.toBe(hash(x));
  expect(y.id).toBe(x.id);expect(y.level).toBe(x.level);expect(y.mode).toBe(x.mode);
  // Only diagnostic assertions change; legacy reference and oracle remain frozen.
  expect(y.prompt).toBe(x.prompt);expect(y.formula).toBe(x.formula);expect(y.oracle).toEqual(x.oracle);
  expect(y.assertions).toHaveLength(3);
  expect(y.assertions.filter(q=>q.truth)).toHaveLength(x.assertions.filter(q=>q.truth).length);
  const local=new Set<string>();
  for(const q of y.assertions){
   const v=parseClaim(q.text);
   expect(v.asserted===v.correct).toBe(q.truth);
   expect(v.asserted===v.correct).not.toBe(!q.truth);
   expect(expressions.has(v.expression)).toBe(false);expressions.add(v.expression);local.add(v.expression);
   expect(y.assertionExplanations?.[q.text]).toContain("El resultado correcto es "+v.correct+".");
   if(!q.truth)expect(y.assertionExplanations?.[q.text]).toContain("La afirmación no coincide.");
   claims++;
  }
  expect(local.size).toBe(3);
  if(x.level==="principiante")basic++;else intermediate++;
  if(prior?.reason_codes?.includes("G_TUPLE_SIGNAL_REVIEW"))tupleSignals++;
  console.log("RDG_R37_CANDIDATE "+JSON.stringify({id:x.id,previous:hash(x),candidate:hash(y),assertions:y.assertions,semantic_status:"REVIEW"}));
 }
 expect({basic,intermediate,claims,tupleSignals}).toEqual({basic:4,intermediate:11,claims:45,tupleSignals:2});
 expect(approved.size).toBe(continuity.rdg_continuity.r60_prior_ledger_paths?147:continuity.rdg_continuity.semantic_pass_ids);
 for(const r of pass)expect(hash(bank.find(x=>x.id===r.id))).toBe(r.content_hash);
 console.log("RDG_R37_SUMMARY "+JSON.stringify({basic,intermediate,claims,tupleSignals,old_pass:approved.size,new_pass:0}));
});
it("R37 visible oracle rejects malformed arithmetic and detects grouping errors",()=>{
 expect(()=>evaluate("2×(3−4")).toThrow();expect(()=>evaluate("2x3")).toThrow();
 expect(evaluate("3+4×5")).toBe(23);expect(evaluate("(3+4)×5")).toBe(35);
 expect(evaluate("((13+2)−(6−1))×4")).toBe(40);
});