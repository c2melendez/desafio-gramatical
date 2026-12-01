import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {mathM3ActivePool,mathM3R50ActivationPool} from "@/lib/math-m3";
import {MATH_TOPICS,MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {verifyMathM3Cell} from "@/lib/math-m3-guards";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
// @ts-expect-error independent exact parser
import {evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const norm=(s:string)=>s.normalize("NFKC").replace(/[−–]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"");
const expr=(s:string)=>(norm(s).match(/[\d()+*/\-√[\]]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/-]/.test(x));
it("R64: exact 51 replacements, all 450 selections and 193 prior PASS; global regression and visible G screen",()=>{
 const f=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const ledger=load(f.r64_repair_path).records;
 const map=new Map<string,{previous_sha256:string;candidate_sha256:string;assertion:{text:string;truth:boolean}}>(ledger.map((q:{id:string;previous_sha256:string;candidate_sha256:string;assertion:{text:string;truth:boolean}})=>[q.id,q]));
 const live=new Map<string,ReturnType<typeof mathM3ActivePool>[number]>(),changed=new Set<string>();
 for(const t of MATH_TOPICS)for(const s of t.subtopics)for(const l of MATH_LEVELS)for(const m of MATH_MODES){
  const a=mathM3R50ActivationPool(t.name,s,l,m),b=mathM3ActivePool(t.name,s,l,m);
  expect(b.length).toBe(a.length);expect(verifyMathM3Cell(b,l)).toEqual([]);
  for(let i=0;i<a.length;i++){expect(a[i].id).toBe(b[i].id);const q=map.get(a[i].id);
   if(q){expect(sha(a[i])).toBe(q.previous_sha256);expect(sha(b[i])).toBe(q.candidate_sha256);expect(b[i].assertions).toContainEqual(q.assertion);changed.add(a[i].id);}
   else expect(sha(a[i])).toBe(sha(b[i]));
   if(s==="Operaciones")live.set(b[i].id,b[i]);
  }
 }
 expect(changed.size).toBe(51);expect(live.size).toBe(450);
 const selected=f.selection_paths.flatMap((p:string)=>load(p).items);expect(selected).toHaveLength(450);expect(new Set(selected.map((q:{id:string})=>q.id)).size).toBe(450);
 for(const q of selected)expect(sha(live.get(q.id))).toBe(q.content_sha256);
 const priorPaths=[...f.r60_prior_ledger_paths,"qa/certification/rdg/evidence/MAT-ARIT-01-R60-pass.json"];
 const prior=priorPaths.flatMap((p:string)=>load(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC");
 expect(prior).toHaveLength(193);expect(new Set(prior.map((q:{id:string})=>q.id)).size).toBe(193);
 for(const q of prior)expect(changed.has(q.id)).toBe(false);
 const pass=f.ledger_paths.flatMap((p:string)=>load(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC");
 expect(pass).toHaveLength(f.registered_pass);expect(pass.length).toBeGreaterThanOrEqual(193);
 expect(new Set(pass.map((q:{id:string})=>q.id)).size).toBe(pass.length);
 for(const q of pass){
  expect(sha(live.get(q.id))).toBe(q.content_hash);
  if(changed.has(q.id)){
   const successor=map.get(q.id)!;
   expect(q.predecessor_sha256).toBe(successor.previous_sha256);
   expect(q.content_hash).toBe(successor.candidate_sha256);
   expect(q.oracle_status).toBe("VERIFIED");expect(q.reason_codes).toEqual([]);
   expect(Object.keys(q.rubric).sort().join("")).toBe("ABCDEFGH");
   for(const v of Object.values(q.rubric) as {score:number;reason:string}[])expect(v.score>=3&&v.score<=4&&v.reason.trim().length>0).toBe(true);
  }
 }
 const references=[...live.values()].flatMap(q=>[{id:q.id,text:q.prompt},...q.assertions.map(a=>({id:q.id,text:a.text}))]).concat([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(q=>({id:q.id,text:q.prompt})));
 for(const [id,q] of map){
  const m=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(q.assertion.text);if(!m)throw Error("visible claim");
  const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];expect(n===BigInt(m[2])*d).toBe(q.assertion.truth);
  const key=norm(m[1]),signals=references.filter(x=>x.id!==id&&expr(x.text).includes(key)).map(x=>x.id);
  console.log("R64_VISIBLE_G "+JSON.stringify({id,expression:m[1],matches:[...new Set(signals)],semantic_pass:0}));
 }
 console.log("R64_ACTIVATION "+JSON.stringify({changed:changed.size,selected:selected.length,registered_pass:pass.length,new_pass:0}));
},90000);
