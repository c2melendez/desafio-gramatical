import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {mathM3LivePool,mathM3R197CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR173Candidate,R173_PREDECESSORS} from "@/lib/math-operations-r173-candidate";
// @ts-expect-error native JS
import {canonicalValue,solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
// @ts-expect-error native JS
import {evaluateVisibleB,solveConstructionStep} from "../../qa/certification/rdg/operations-b-executor.mjs";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R173 repairs only eleven exact predecessors and checks independent claims and step alternatives",()=>{
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m)));
 const candidates=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m)));expect(candidates).toEqual(bank.map(repairOperationR173Candidate));const changed=bank.filter((q,i)=>hash(q)!==hash(candidates[i]));
 expect(changed).toHaveLength(11);expect(new Set(candidates.map(q=>q.id)).size).toBe(450);
 const independent=new Set<string>();
 for(const old of changed){
  expect(hash(old)).toBe(R173_PREDECESSORS[old.id]);const q=candidates.find(x=>x.id===old.id)!;
  expect(q.prompt).toBe(old.prompt);expect(q.expected).toBe(old.expected);
  if(q.mode==="clasificar"){
   expect(q.assertions).toHaveLength(3);let primary=0;
   for(const a of q.assertions){
    let result:string,declared:string;
    const m=/^En otro cálculo, la expresión (.+) vale ([-−]?\d+)\.$/.exec(a.text);
    if(m){const k=m[1].replace(/\s+/g,"");expect(independent.has(k)).toBe(false);independent.add(k);result=canonicalValue(m[1]);declared=canonicalValue(m[2]);}
    else{const v=/^El resultado solicitado es ([-−]?\d+)\.$/.exec(a.text);expect(v).not.toBeNull();result=solveVisiblePrompt(q.prompt).value;declared=canonicalValue(v![1]);primary++;}
    expect(result===declared).toBe(a.truth);expect(q.assertionExplanations?.[a.text]?.length).toBeGreaterThan(20);
   }
   expect(evaluateVisibleB(q).status).toBe("VERIFIED");
   for(let i=0;i<3;i++)expect(evaluateVisibleB({...q,assertions:q.assertions.map((a,j)=>i===j?{...a,truth:!a.truth}:a)}).status).toBe("REVIEW");
   expect(primary).toBe(1);expect(q.assertions.some(a=>a.truth)).toBe(true);expect(q.assertions.some(a=>!a.truth)).toBe(true);
  }else{
   expect(evaluateVisibleB(q).status).toBe("VERIFIED");
   const step=q.steps[0],answer=solveConstructionStep(q.prompt,step.label);expect(step.choices[step.answerIndex]).toBe(answer);
   expect(new Set(step.choices).size).toBe(4);
   const vals=(q.prompt.match(/\d+/g)??[]).map(Number),[u,v,k]=vals,w=v+(q.level==="intermedio"?2:0),f=k-(q.level==="intermedio"?1:0);
   const expected=new Set([String(u+w+f),String(u*w),String(u===w?u-w:u)]);
   expect(new Set(step.choices.filter((_,i)=>i!==step.answerIndex))).toEqual(expected);
   for(const option of expected)expect(q.stepOptionExplanations?.[option]?.length).toBeGreaterThan(20);
  }
  console.log("ADM_R173_CANDIDATE "+JSON.stringify({id:q.id,previous_sha256:hash(old),candidate_sha256:hash(q),semantic_status:"REVIEW"}));
 }
 expect(independent.size).toBe(16);
 console.log("ADM_R173 "+JSON.stringify({changed:changed.length,untouched:439,independent_claims:16,new_pass:0}));
});
 it("R197 protects every certified predecessor and changes exactly the native review queue",async()=>{
 const {readFileSync}=await import("node:fs");
 const front=JSON.parse(readFileSync("qa/certification/rdg/continuity-v190.json","utf8")).fronts[0];
 const pass=new Map<string,string>();
 for(const path of front.ledger_paths)for(const row of JSON.parse(readFileSync(path,"utf8")).records)if(row.semantic_status==="PASS_SEMANTIC"){expect(pass.has(row.id)).toBe(false);pass.set(row.id,row.content_hash);}
 expect(pass.size).toBe(439);
 const prior=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m)));
 const next=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m)));
 for(const [i,q] of prior.entries())if(pass.has(q.id)){expect(hash(q)).toBe(pass.get(q.id));expect(hash(next[i])).toBe(hash(q));}else{expect(hash(q)).toBe(R173_PREDECESSORS[q.id]);expect(hash(next[i])).not.toBe(hash(q));expect(evaluateVisibleB(next[i]).status).toBe("VERIFIED");}
 });
