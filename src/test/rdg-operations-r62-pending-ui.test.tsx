import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R50ActivationPool,mathM3ActivePool} from "@/lib/math-m3";
import {operationStepReason} from "@/lib/math-operations-distractors";
// @ts-expect-error JS independent oracle used by CI and Vitest
import {auditSubdecisions} from "../../qa/certification/rdg/review-r62-subdecisions.mjs";
// @ts-expect-error JS exact rational parser
import {canonicalValue,evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
const certified=new Set((front.r60_prior_ledger_paths??front.ledger_paths).flatMap((p:string)=>load(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string})=>x.id));
const successor=new Set(load("qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json").records.map((x:{id:string})=>x.id));
const selections=new Map<string,string>(front.selection_paths.flatMap((p:string)=>load(p).items).map((x:{id:string;content_sha256:string})=>[x.id,x.content_sha256]));
const repairs=new Map<string,{previous_sha256:string;candidate_sha256:string}>(load(front.r64_repair_path).records.map((x:{id:string;previous_sha256:string;candidate_sha256:string})=>[x.id,x]));
const partial=load("qa/certification/rdg/evidence/MAT-ARIT-01-R76-third-claim-review.json");
const partialById=new Map<string,{content_hash:string;subdecision:{visible:string;reconstructed:string;truth:boolean;feedback:string};semantic_status:string}>(partial.records.map((x:{id:string})=>[x.id,x]));
afterEach(cleanup);
for(const level of MATH_LEVELS)it("R75 live per-ID UI and subdecision checks "+level,()=>{
 const bank=MATH_MODES.flatMap(m=>mathM3R50ActivationPool("Aritmética","Operaciones",level,m)).filter(q=>!certified.has(q.id)&&!successor.has(q.id));
 const live=new Map(MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",level,m)).map(q=>[q.id,q]));
 let totalPaths=0,repaired=0,fallback=0;
 for(const old of bank){
  const audit=auditSubdecisions(old);
  const q=live.get(old.id);if(!q)throw Error("live ID missing "+old.id);
  const baseline=sha(old),candidate=sha(q),changed=baseline!==candidate,repair=repairs.get(old.id);
  expect(candidate,old.id+" current selection").toBe(selections.get(old.id));
  if(repair){expect(baseline).toBe(repair.previous_sha256);expect(candidate).toBe(repair.candidate_sha256);expect(changed).toBe(true);}
  else expect(changed).toBe(false);
  if(changed)repaired++;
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
   if(changed){
    const reviewed=partialById.get(q.id);expect(reviewed?.semantic_status).toBe("REVIEW");expect(reviewed?.content_hash).toBe(candidate);
    const claim=q.assertions.find(a=>a.text.startsWith("En otro cálculo, la expresión "));if(!claim||!reviewed)throw Error("review scope "+q.id);
    const m=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(claim.text);if(!m)throw Error("visible claim");
    const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];expect(reviewed.subdecision.visible).toBe(claim.text);expect(d).toBe(1n);expect(String(n)).toBe(reviewed.subdecision.reconstructed);expect(claim.truth).toBe(reviewed.subdecision.truth);expect(q.assertionExplanations?.[claim.text]).toBe(reviewed.subdecision.feedback);
   }
   // For repaired claims verify all combinations, not just uniform inversion.
   for(const mask of (changed?[0,1,2,3,4,5,6,7]:[0,7])){
    render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
    const chosen=decisions.map((v,i)=>(mask&(1<<i)?!v:v)?"Verdadero":"Falso");
    for(let i=0;i<3;i++){expect(screen.getByText(q.assertions[i].text,{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));}
    expect(report).toHaveBeenCalledExactlyOnceWith(mask===0,chosen.join(" · "));
    const fb=screen.getByTestId("learning-feedback");
    if(mask===7||changed)for(const a of q.assertions){expect(q.assertionExplanations?.[a.text]).toBeTruthy();expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);}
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
  totalPaths+=routes;console.log("R75_LIVE_UI_ID "+JSON.stringify({id:q.id,baseline:sha(old),candidate:sha(q),routes,changed,semantic_pass:0}));
 }
 const counts={principiante:56,intermedio:79,avanzado:122};
 expect(bank).toHaveLength(counts[level]);
 expect(repaired).toBe(bank.filter(q=>repairs.has(q.id)).length);
 expect(partialById.size).toBe(repairs.size);
 expect(partial.authority).toBe("PARTIAL_REVIEW_NO_PASS_NO_LEDGER");
 console.log("R75_LIVE_UI_SUMMARY "+JSON.stringify({level,ids:bank.length,paths:totalPaths,repair_candidates:repaired,fallback,semantic_pass:0}));
},120000);
