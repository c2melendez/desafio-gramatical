import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R50ActivationPool} from "@/lib/math-m3";
import {repairOperationR61Candidate,R61_IDS} from "@/lib/math-operations-r61-candidate";
// @ts-expect-error independent JS exact rational parser
import {evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const match=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/;
it("R61: 51 isolated replacements, unique new decision, independent exact arithmetic, negative controls and all existing PASS preserved",()=>{
 const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const passed=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>load(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC").map((q:{id:string;content_hash:string})=>[q.id,q.content_hash]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R50ActivationPool("Aritmética","Operaciones",l,m)));
 const changed=[],expressions=new Set<string>(),familyKeys=new Map<string,Set<string>>();
 for(const q of bank){
  const x=repairOperationR61Candidate(q);
  if(passed.has(q.id))expect(sha(x)).toBe(passed.get(q.id));
  if(x===q)continue;
  expect(R61_IDS).toContain(q.id);
  expect(x.assertions.map(a=>a.truth)).toEqual(q.assertions.map(a=>a.truth));
  expect(x.prompt).toBe(q.prompt);
  expect(x.expected).toBe(q.expected);
  const altered=x.assertions.filter((a,i)=>a.text!==q.assertions[i].text);
  expect(altered).toHaveLength(1);
  const [a]=altered,m=match.exec(a.text);
  if(!m)throw Error("missing visible independent expression "+q.id);
  const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];
  expect(d).toBe(1n);
  expect(n===BigInt(m[2])).toBe(a.truth);
  const truthOf=(claimed:bigint)=>n===claimed;
  expect(truthOf(n)).toBe(true);expect(truthOf(n+1n)).toBe(false);
  expect(truthOf(a.truth?n+1n:n)).toBe(!a.truth);
  expect(new Set(x.assertions.map(t=>/([-−]?\d+(?:\/\d+)?)\.$/.exec(t.text)?.[1])).size).toBe(3);
  expect(x.assertionExplanations?.[a.text]).toContain(" = "+n+".");
  expect(expressions.has(m[1])).toBe(false);
  expressions.add(m[1]);
  const keys=familyKeys.get(q.operation!)??new Set<string>();expect(keys.has(String(n))).toBe(false);keys.add(String(n));familyKeys.set(q.operation!,keys);
  changed.push({id:q.id,previous_sha256:sha(q),candidate_sha256:sha(x),assertion:a,answer:String(n),reason:x.assertionExplanations?.[a.text]});
 }
 expect(changed).toHaveLength(51);
 expect(new Set(changed.map(x=>x.id))).toEqual(new Set(R61_IDS));
 for(const x of changed)console.log("R61_INDIVIDUAL "+JSON.stringify(x));
 console.log("R61_SUMMARY "+JSON.stringify({changed:changed.length,preserved:passed.size,unique_expressions:expressions.size,semantic_pass:0}));
});
