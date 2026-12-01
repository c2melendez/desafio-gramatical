import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R50ActivationPool} from "@/lib/math-m3";
import {operationStepReason} from "@/lib/math-operations-distractors";
import {repairOperationR61Candidate} from "@/lib/math-operations-r61-candidate";
// @ts-expect-error JS independent oracle used by CI and Vitest
import {auditSubdecisions} from "../../qa/certification/rdg/review-r62-subdecisions.mjs";
// @ts-expect-error JS exact rational parser
import {canonicalValue,evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
const certified=new Set((front.r60_prior_ledger_paths??front.ledger_paths).flatMap((p:string)=>load(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string})=>x.id));
const successor=new Set(load("qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json").records.map((x:{id:string})=>x.id));
afterEach(cleanup);
for(const level of MATH_LEVELS)it("R62 per-ID UI and subdecision checks "+level,()=>{
 const bank=MATH_MODES.flatMap(m=>mathM3R50ActivationPool("Aritmética","Operaciones",level,m)).filter(q=>!certified.has(q.id)&&!successor.has(q.id));
 let totalPaths=0,repaired=0,fallback=0;
 for(const old of bank){
  const audit=auditSubdecisions(old);
  const q=repairOperationR61Candidate(old);const changed=q!==old;if(changed)repaired++;
  let routes=0;
  const report=vi.fn(),next=vi.fn();
  if(q.mode==="clasificar"){
   const decisions=q.assertions.map(a=>{
    const m=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(a.text);
    if(m){const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];return n===BigInt(m[2])*d;}
    const v=audit.claims.find((v:{text:string})=>v.text===a.text);
    if(!v)throw Error("unknown claim "+a.text);return v.truth as boolean;
   });
   expect(decisions).toEqual(q.assertions.map(a=>a.truth));
   for(const invert of [false,true]){
    render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
    const chosen=decisions.map(v=>(invert?!v:v)?"Verdadero":"Falso");
    for(let i=0;i<3;i++){expect(screen.getByText(q.assertions[i].text,{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));}
    expect(report).toHaveBeenCalledExactlyOnceWith(!invert,chosen.join(" · "));
    const fb=screen.getByTestId("learning-feedback");
    if(invert||changed)for(const a of q.assertions){expect(q.assertionExplanations?.[a.text]).toBeTruthy();expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);}
    fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();report.mockClear();next.mockClear();routes++;
   }
  }else{
   const lists=q.mode==="quiz"?[q.options]:q.steps.map(s=>s.choices);
   const keys=q.mode==="quiz"?[q.answerIndex]:q.steps.map(s=>s.answerIndex);
   const expected=q.mode==="quiz"?[audit.oracle.value]:[audit.oracle.step,audit.oracle.value];
   for(let j=0;j<lists.length;j++){const values=lists[j].map(canonicalValue);expect(new Set(values).size).toBe(4);expect(values[keys[j]]).toBe(expected[j]);}
   const cases=[keys,...keys.flatMap((k,j)=>lists[j].map((_,i)=>i).filter(i=>i!==k).map(i=>keys.map((key,p)=>p===j?i:key)))];
   for(const selection of cases){
    render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
    const values=selection.map((idx,j)=>lists[j][idx]);const ok=selection.every((idx,j)=>idx===keys[j]);
    for(const v of values)fireEvent.click(screen.getByRole("button",{name:v,exact:true}));
    expect(report).toHaveBeenCalledExactlyOnceWith(ok,values.join(" → "));
    const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
    for(let j=0;j<selection.length;j++)if(selection[j]!==keys[j]){
     const wrong=values[j];const explicit=q.mode==="construir"&&j===0?q.stepOptionExplanations?.[wrong]:q.optionExplanations?.[wrong];
     const cause=explicit??(q.mode==="construir"&&j===0?operationStepReason(q,wrong):undefined);
     expect(cause,q.id+" "+wrong).toBeTruthy();expect(fb).toHaveTextContent(cause!);
     if(!explicit)fallback++;
    }
    fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();report.mockClear();next.mockClear();routes++;
   }
  }
  totalPaths+=routes;console.log("R62_UI_ID "+JSON.stringify({id:q.id,baseline:sha(old),candidate:sha(q),routes,changed,semantic_pass:0}));
 }
 const counts={principiante:56,intermedio:79,avanzado:122};
 expect(bank).toHaveLength(counts[level]);
 console.log("R62_UI_SUMMARY "+JSON.stringify({level,ids:bank.length,paths:totalPaths,repair_candidates:repaired,fallback,semantic_pass:0}));
},120000);
