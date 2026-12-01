import {expect,it,afterEach,vi} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {repairOperationR63Candidate} from "@/lib/math-operations-r63-candidate";
import {repairOperationR93Candidate,R93_IDS} from "@/lib/math-operations-r93-candidate";
import {verifyMathM3Record} from "@/lib/math-m3-guards";
// @ts-expect-error independent exact visible-stimulus oracle
import {solveVisiblePrompt,evaluateVisibleExpression,canonicalValue} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
afterEach(cleanup);
it("R93: repair all 24 A/F-insufficient R63 candidates; independent B and every quiz/building path",()=>{
 const f=read("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const frozen=new Map<string,{candidate_sha256:string;family:string}>(read(f.r63_repair_path).records.map((r:{id:string;candidate_sha256:string;family:string})=>[r.id,r]));
 const passed=new Map<string,string>(f.ledger_paths.flatMap((p:string)=>read(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC").map((q:{id:string;content_hash:string})=>[q.id,q.content_hash]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const rows=[],stimuli=new Set<string>(),family=new Set<string>();let paths=0;
 const evalAt=(s:string,x=0n)=>{const [n,d]=evaluateVisibleExpression(s,[x,1n]) as [bigint,bigint];expect(d).toBe(1n);return n;};
 for(const live of bank){
  const prior=repairOperationR63Candidate(live),q=repairOperationR93Candidate(prior);
  if(passed.has(live.id))expect(sha(q)).toBe(passed.get(live.id));
  if(q===prior)continue;
  expect(R93_IDS).toContain(q.id);expect(sha(prior)).toBe(frozen.get(q.id)?.candidate_sha256);expect(passed.has(q.id)).toBe(false);expect(verifyMathM3Record(q,"avanzado")).toEqual([]);
  expect(q.prompt.match(/□/g)?.length).toBe(2); // one unknown in equality, one in the question
  const match=/^Completa (.+) = (.+)\. ¿Qué entero sustituye □\?$/.exec(q.prompt);expect(match).not.toBeNull();
  const [left,right]=match!.slice(1);
  const solved=solveVisiblePrompt(q.prompt).value as string;
  const step=String(evalAt(left));
  expect(q.expected).toBe(solved);expect(q.steps[0].choices[q.steps[0].answerIndex]).toBe(step);
  expect(evalAt(left,BigInt(solved))).toBe(evalAt(right,BigInt(solved)));
  expect(evalAt(left,BigInt(solved)+1n)).not.toBe(evalAt(right,BigInt(solved)+1n));
  expect(stimuli.has(q.prompt)).toBe(false);stimuli.add(q.prompt);family.add(q.operation!);
  expect(bank.some(v=>v.id!==q.id&&v.prompt===q.prompt)).toBe(false);
  const lists=q.mode==="quiz"?[q.options]:q.steps.map(s=>s.choices),keys=q.mode==="quiz"?[q.answerIndex]:q.steps.map(s=>s.answerIndex);
  const expected=q.mode==="quiz"?[solved]:[step,solved];
  for(let j=0;j<lists.length;j++){const v=lists[j].map(canonicalValue);expect(new Set(v).size).toBe(4);expect(v[keys[j]]).toBe(expected[j]);}
  for(const picks of lists.reduce<number[][]>((acc,opts)=>acc.flatMap(a=>opts.map((_,i)=>[...a,i])),[[]])){
   const report=vi.fn(),next=vi.fn(),values=picks.map((i,j)=>lists[j][i]);render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   for(const value of values)fireEvent.click(screen.getByRole("button",{name:value,exact:true}));
   expect(report).toHaveBeenCalledExactlyOnceWith(picks.every((x,i)=>x===keys[i]),values.join(" → "));
   const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
   for(let j=0;j<picks.length;j++)if(picks[j]!==keys[j]){const reason=(q.mode==="construir"&&j===0?q.stepOptionExplanations:q.optionExplanations)?.[values[j]];expect(reason).toBeTruthy();expect(fb).toHaveTextContent(reason!);}
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();paths++;
  }
  rows.push({id:q.id,prior_sha256:sha(prior),candidate_sha256:sha(q),prompt:q.prompt,key:solved,step,family:q.operation,semantic_status:"REVIEW"});
 }
 expect(rows.length).toBe(24);expect(family.size).toBe(3);expect(paths).toBe(240);
 for(const row of rows)console.log("R93_REPAIR_ID "+JSON.stringify(row));
 console.log("R93_REPAIR_SUMMARY "+JSON.stringify({ids:rows.length,families:family.size,ui_paths:paths,preserved:passed.size,new_pass:0}));
},120000);
