import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_TOPICS,MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3Pool,mathM3R38CandidatePool,mathStimulusSignature} from "@/lib/math-m3";
import {verifyMathM3Cell,verifyMathM3Record} from "@/lib/math-m3-guards";
import {R36_IDS} from "@/lib/math-operations-r36-candidate";
import {R37_IDS} from "@/lib/math-operations-r37-candidate";
import {resolveR38Assertion,resolveR36Reference,parseR38Value,equalR38,evaluateR38Expression} from "@/lib/math-operations-r38-visible-oracle";
import type {MathModel} from "@/lib/math-m1";

type Entry={id:string;content_hash:string;semantic_status:string;reason_codes?:string[]};
const load=(p:string)=>(JSON.parse(readFileSync(p,"utf8")) as {records:Entry[]}).records;
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");

it("R38 joint preflight: exact scope, 9900 records, 138 visible decisions and all prior PASS preserved",()=>{
 const s=(JSON.parse(readFileSync("qa/certification/batch-state.json","utf8")) as {rdg_continuity:{v79_semantic_pass_paths:string[];r60_prior_ledger_paths?:string[];semantic_pass_ids:number}}).rdg_continuity;
 const approved=(s.r60_prior_ledger_paths??s.v79_semantic_pass_paths).flatMap(load).filter(r=>r.semantic_status==="PASS_SEMANTIC");
 const pass=new Map(approved.map(r=>[r.id,r.content_hash]));
 const reviews=load("qa/certification/rdg/evidence/MAT-ARIT-01-R34-r21-review.json");
 const scope=new Set([...R36_IDS,...R37_IDS]);
 expect(scope.size).toBe(46);expect(pass.size).toBe(s.r60_prior_ledger_paths?147:s.semantic_pass_ids);expect(pass.size).toBeGreaterThanOrEqual(141);
 expect(scope).toEqual(new Set(reviews.filter(r=>!pass.has(r.id)).map(r=>r.id)));
 const seen=new Set<string>(),expressions=new Set<string>(),confirmedPass=new Set<string>();
 const report:{id:string;previous:string;candidate:string;status:string;tupleSignal:boolean}[]=[];
 let total=0,claims=0,advanced=0,basic=0,intermediate=0,tupleSignals=0;
 let sample:MathModel|undefined;
 for(const topic of MATH_TOPICS)for(const subtopic of topic.subtopics)for(const level of MATH_LEVELS)for(const mode of MATH_MODES){
  const old=mathM3Pool(topic.name,subtopic,level,mode),next=mathM3R38CandidatePool(topic.name,subtopic,level,mode);
  expect(next.length).toBe(old.length);
  expect(verifyMathM3Cell(next,level)).toEqual([]);
  expect(new Set(next.map(mathStimulusSignature)).size).toBe(next.length);
  for(let i=0;i<next.length;i++){
   const x=old[i],y=next[i],prior=reviews.find(r=>r.id===x.id);
   expect(y.id).toBe(x.id);expect(seen.has(y.id)).toBe(false);seen.add(y.id);total++;
   if(pass.has(x.id)){expect(hash(y)).toBe(pass.get(x.id));confirmedPass.add(x.id);}
   if(!scope.has(x.id)){expect(hash(y)).toBe(hash(x));continue;}
   expect(hash(x)).toBe(prior?.content_hash);expect(hash(y)).not.toBe(hash(x));
   expect(y.subtopic).toBe("Operaciones");expect(y.mode).toBe("clasificar");expect(y.level).toBe(x.level);
   expect(y.assertions).toHaveLength(3);expect(y.assertions.filter(q=>q.truth)).toHaveLength(x.assertions.filter(q=>q.truth).length);
   for(const q of y.assertions){
    const result=resolveR38Assertion(q.text);
    expect(result.truth).toBe(q.truth);
    // Mutate the displayed claim, not merely its stored boolean: both directions
    // are tested for every actual candidate, independently of the generator.
    const value=result.calculated;
    const exact=value.d===1?String(value.n):value.n+"/"+value.d;
    const wrong=String(Math.floor(value.n/value.d)+1);
    expect(resolveR38Assertion("La expresión "+result.expression+" vale "+exact+".").truth).toBe(true);
    expect(resolveR38Assertion("La expresión "+result.expression+" vale "+wrong+".").truth).toBe(false);
    expect(resolveR38Assertion("La expresión "+result.expression+" vale "+(q.truth?wrong:exact)+".").truth).toBe(!q.truth);
    expect(expressions.has(result.expression)).toBe(false);expressions.add(result.expression);
    expect(y.assertionExplanations?.[q.text]).toBeTruthy();claims++;
   }
   if(R36_IDS.includes(y.id)){
    advanced++;sample=y;
    const exact=resolveR36Reference(y.prompt);
    expect(equalR38(exact,parseR38Value(y.expected))).toBe(true);
    expect(equalR38(exact,y.oracle.answer)).toBe(true);
    expect(new Set(y.options.map(v=>JSON.stringify(parseR38Value(v)))).size).toBe(4);
    expect(y.options.map((v,i)=>equalR38(exact,parseR38Value(v))?i:-1).filter(i=>i>=0)).toEqual([y.answerIndex]);
    expect(y.explanation).toContain(y.expected);
   }else{
    if(y.level==="principiante")basic++;else intermediate++;
    expect(y.prompt).toBe(x.prompt);expect(y.oracle).toEqual(x.oracle);
   }
   const tupleSignal=prior?.reason_codes?.includes("G_TUPLE_SIGNAL_REVIEW")??false;
   if(tupleSignal)tupleSignals++;
   report.push({id:y.id,previous:hash(x),candidate:hash(y),status:"REVIEW",tupleSignal});
  }
 }
 expect({total,claims,advanced,basic,intermediate}).toEqual({total:9900,claims:138,advanced:31,basic:4,intermediate:11});
 expect(report).toHaveLength(46);expect(confirmedPass.size).toBe(pass.size);
 if(!sample)throw Error("Missing advanced candidate");
 expect(verifyMathM3Record({...sample,id:"out-of-scope"},"avanzado")).toContain("clasificacion-invalida");
 expect(verifyMathM3Record({...sample,mode:"quiz"},"avanzado")).toContain("clasificacion-invalida");
 for(const r of report)console.log("RDG_R38_CANDIDATE "+JSON.stringify(r));
 console.log("RDG_R38_SUMMARY "+JSON.stringify({total,claims,advanced,basic,intermediate,tupleSignals,unchanged:total-report.length,preservedPass:confirmedPass.size,newPass:0}));
},90000);
it("R38 exact visible oracle rejects malformed expressions and detects non-equivalent values",()=>{
 expect(evaluateR38Expression("(7−10)÷6")).toEqual({n:-1,d:2});
 expect(evaluateR38Expression("2×(3+4)−5")).toEqual({n:9,d:1});
 expect(resolveR38Assertion("La expresión 1÷3 vale 1/3.").truth).toBe(true);
 expect(resolveR38Assertion("La expresión 1÷3 vale 333/1000.").truth).toBe(false);
 expect(()=>evaluateR38Expression("1÷0")).toThrow();
 expect(()=>evaluateR38Expression("2×(3−4")).toThrow();
 expect(()=>parseR38Value("1/0")).toThrow();
 expect(()=>resolveR36Reference("5×4=20")).toThrow();
});
