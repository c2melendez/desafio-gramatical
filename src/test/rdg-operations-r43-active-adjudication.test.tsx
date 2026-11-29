import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3Pool} from "@/lib/math-m3";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const normalize=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[−–]/g,"-").replace(/\s+/g,"");
const old=JSON.parse(readFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-09-R9-review.json","utf8"));
const selection=JSON.parse(readFileSync("qa/certification/rdg/selections/MAT-ARIT-01-R4-09.json","utf8"));
const ids=["principiante","intermedio"].flatMap(l=>[0,1,2].map(i=>"math-m3-aritmetica-operaciones-quiz-"+l+"-"+i));
function oracle(prompt:string){
 const m=/^Calcula (\d+)÷(\d+)×(\d+)−(\d+)\. ¿Cuál es el resultado\?$/.exec(prompt);
 if(m){const [n,d,c,b]=m.slice(1).map(Number);let step=0,remaining=n;while(remaining>=d){remaining-=d;step++;}if(remaining)throw Error("non-exact division");let total=0;for(let k=0;k<c;k++)total+=step;
 return {key:total-b,step,errors:[total,step-b,total+b],objective:"OP-01",family:"division-producto-izquierda-derecha"};}
 const p=/^Una bodega tiene (\d+) cajas con (\d+) piezas cada una\. Retira (\d+) cajas completas y agrega (\d+) piezas a cada caja restante\. ¿Cuántas piezas quedan en total\?$/.exec(prompt);
 if(p){const [n,u,r,e]=p.slice(1).map(Number);const boxes=Array.from({length:n},()=>u);boxes.splice(0,r);const step=boxes.length,initial=boxes.reduce((a,b)=>a+b,0);
 return {key:boxes.map(x=>x+e).reduce((a,b)=>a+b,0),step,errors:[n*(u+e),initial,initial+e],objective:"OP-02",family:"cambio-contextual-inventario"};}
 throw Error("unknown visible stimulus");
}
afterEach(cleanup);
it("R43: six active R9 IDs, exact source hashes, mathematical decisions, UI and individual G screen",()=>{
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3Pool("Aritmética","Operaciones",l,m)));
 const rdg=[...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer];
 expect(bank).toHaveLength(450);
 let paths=0,clear=0;
 for(const id of ids){
  const q=bank.find(x=>x.id===id)!,f=old.records.find((x:{id:string})=>x.id===id),s=selection.items.find((x:{id:string})=>x.id===id);
  expect(sha(q)).toBe(f.content_sha256);expect(sha(q)).toBe(s.content_sha256);expect(q.prompt).toBe(f.stimulus);
  const v=oracle(q.prompt);
  expect(q.expected).toBe(String(v.key));expect(q.options[q.answerIndex]).toBe(String(v.key));expect(q.steps[0].choices[q.steps[0].answerIndex]).toBe(String(v.step));
  expect(q.operation).toBe(v.family);expect(s.objective_ids).toEqual([v.objective]);
  expect(q.options.filter((_,i)=>i!==q.answerIndex).map(Number).sort((a,b)=>a-b)).toEqual(v.errors.sort((a,b)=>a-b));
  expect(new Set(q.options).size).toBe(4);
  for(const option of q.options){
   const report=vi.fn(),next=vi.fn();render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   fireEvent.click(screen.getByRole("button",{name:option,exact:true}));
   expect(report).toHaveBeenCalledWith(option===String(v.key),option);
   const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
   if(option!==String(v.key)){expect(q.optionExplanations?.[option]).toBeTruthy();expect(fb).toHaveTextContent(q.optionExplanations![option]);}
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);
   cleanup();paths++;
  }
  const promptSignals=bank.filter(x=>x.id!==id&&normalize(x.prompt)===normalize(q.prompt)).map(x=>x.id);
  const tupleSignals=bank.filter(x=>x.id!==id&&x.operation===q.operation&&x.expected===q.expected&&x.steps[0].choices[x.steps[0].answerIndex]===String(v.step)).map(x=>x.id);
  const rdgSignals=rdg.filter(x=>normalize(x.prompt)===normalize(q.prompt)).map(x=>x.id);
  const cell=bank.filter(x=>x.level===q.level&&x.mode===q.mode),familyCount=cell.filter(x=>x.operation===q.operation).length;
  if(!promptSignals.length&&!tupleSignals.length&&!rdgSignals.length&&familyCount<=3)clear++;
  console.log("RDG_R43_ACTIVE_REVIEW "+JSON.stringify({id,hash:sha(q),stimulus:q.prompt,objective:v.objective,family:v.family,key:v.key,step:v.step,errors:q.optionExplanations,explanation:q.explanation,level:q.level,mode:q.mode,promptSignals,tupleSignals,rdgSignals,familyCount,cellSize:cell.length,uiPaths:4,semantic_status:"REVIEW"}));
 }
 expect(paths).toBe(24);
 console.log("RDG_R43_SUMMARY "+JSON.stringify({reviewed:ids.length,uiPaths:paths,localClear:clear,semanticPass:0}));
},90000);
