import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {repairOperationR63Candidate,R63_IDS} from "@/lib/math-operations-r63-candidate";
import {verifyMathM3Record} from "@/lib/math-m3-guards";
// @ts-expect-error independent JS exact rational parser
import {solveVisiblePrompt,evaluateVisibleExpression,canonicalValue} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
afterEach(cleanup);
function stepFromPrompt(prompt:string,label:string){
 const n=prompt.match(/\d+/g)!.map(Number),[a,b,c,d,e,f,g,h]=n;
 switch(label){
 case "Determina el coeficiente de □ al distribuir ambos productos":return String(a-c);
 case "Determina el valor necesario del producto dentro del corchete":return String(e-a+b);
 case "Calcula el numerador completo antes de dividir":{const m=/^Calcula \((.+)\)÷\d+\./.exec(prompt);if(!m)throw Error("numerator syntax");const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];return d===1n?String(n):n+"/"+d;}
 case "Resuelve el segundo paréntesis antes de multiplicar":return String(f-g-h);
 case "Evalúa el primer paréntesis y su raíz principal":return String(Math.sqrt(a)-b);
 case "Determina el coeficiente positivo de □ al reunir las incógnitas":return String(a+c);
 case "Evalúa el corchete completo antes de la resta exterior":{const m=/^Calcula \d+−\[(.+)\]\+/.exec(prompt);if(!m)throw Error("bracket syntax");const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];return d===1n?String(n):n+"/"+d;}
 case "Determina la diferencia entre los factores exteriores tras extraer el grupo común":return String(c-f);
 default:throw Error("unknown visible step "+label);
 }
}
it("R63: all 62 advanced replacements, exact independent key and step, eight families and exhaustive UI feedback",()=>{
 const front=read("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const passed=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const changed=[],families=new Set<string>(),stimuli=new Set<string>();let routes=0;
 for(const old of bank){
  const q=repairOperationR63Candidate(old);if(passed.has(old.id))expect(sha(q)).toBe(passed.get(old.id));
  if(q===old)continue;
  expect(R63_IDS).toContain(q.id);expect(q.level).toBe("avanzado");expect(verifyMathM3Record(q,"avanzado")).toEqual([]);
  const k=solveVisiblePrompt(q.prompt).value as string,s=stepFromPrompt(q.prompt,q.steps[0].label);
  expect(q.expected,q.id).toBe(k);expect(q.steps[0].choices[q.steps[0].answerIndex],q.id).toBe(s);
  expect(q.explanation).toContain(k);expect(q.formula).toContain(k);
  expect(stimuli.has(q.prompt)).toBe(false);stimuli.add(q.prompt);families.add(q.operation!);
  expect(bank.some(x=>x.id!==q.id&&x.prompt===q.prompt)).toBe(false);
  const lists=q.mode==="quiz"?[q.options]:q.steps.map(s=>s.choices),keys=q.mode==="quiz"?[q.answerIndex]:q.steps.map(s=>s.answerIndex);
  const expected=q.mode==="quiz"?[k]:[s,k];
  for(let j=0;j<lists.length;j++){
   const v=lists[j].map(canonicalValue);expect(new Set(v).size).toBe(4);expect(v[keys[j]]).toBe(expected[j]);
   for(let i=0;i<4;i++)if(i!==keys[j])expect(v[i]).not.toBe(expected[j]);
  }
  // Exhaust the Cartesian product: simultaneous wrong decisions must preserve both causal explanations.
  const variants=lists.reduce<number[][]>((paths,options)=>paths.flatMap(path=>options.map((_,i)=>[...path,i])),[[]]);
  for(const picks of variants){
   const report=vi.fn(),next=vi.fn(),values=picks.map((i,j)=>lists[j][i]);render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   for(let j=0;j<values.length;j++){
    fireEvent.click(screen.getByRole("button",{name:values[j],exact:true}));
    if(j<values.length-1){expect(report).not.toHaveBeenCalled();expect(screen.queryByTestId("learning-feedback")).not.toBeInTheDocument();}
   }
   expect(report).toHaveBeenCalledExactlyOnceWith(picks.every((x,i)=>x===keys[i]),values.join(" → "));
   const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
   for(let j=0;j<picks.length;j++)if(picks[j]!==keys[j]){
    const cause=(q.mode==="construir"&&j===0?q.stepOptionExplanations:q.optionExplanations)?.[values[j]];expect(cause).toBeTruthy();expect(fb).toHaveTextContent(cause!);
   }
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();routes++;
  }
  changed.push({id:q.id,previous_sha256:sha(old),candidate_sha256:sha(q),family:q.operation,prompt:q.prompt,key:k,step:s,semantic_status:"REVIEW"});
 }
 expect(changed).toHaveLength(62);expect(new Set(changed.map(x=>x.id))).toEqual(new Set(R63_IDS));expect(families.size).toBe(8);expect(routes).toBe(620);
 if(front.r63_repair_path){
  const receipt=read(front.r63_repair_path);
  expect(receipt.authority).toBe("RECONCILED_CANDIDATE_NO_PASS_NO_ACTIVATION");
  const frozen=new Map<string,{id:string;previous_sha256:string;candidate_sha256:string;family:string;prompt:string;key:string;step:string;semantic_status:string}>(receipt.records.map((x:{id:string})=>[x.id,x]));
  expect(frozen.size).toBe(62);
  for(const x of changed){const f=frozen.get(x.id);expect(f).toBeDefined();expect(f).toMatchObject(x);}
 }
 for(const x of changed)console.log("R63_INDIVIDUAL "+JSON.stringify(x));
 console.log("R63_SUMMARY "+JSON.stringify({replaced:62,unique_stimuli:stimuli.size,families:families.size,ui_paths:routes,preserved:passed.size,new_pass:0}));
},120000);
