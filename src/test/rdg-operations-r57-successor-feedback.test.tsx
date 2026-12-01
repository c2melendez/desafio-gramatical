import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS} from "@/lib/math-m1";
import {resolveR38Assertion} from "@/lib/math-operations-r38-visible-oracle";
import {solveR41} from "@/lib/math-operations-r41-visible-oracle";
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const ledger=JSON.parse(readFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json","utf8")).records;
afterEach(cleanup);
for(const level of MATH_LEVELS)it("R57: every successor in "+level+" has independent visible truth and both UI feedback paths",()=>{
 const rows=ledger.filter((x:{nivel:string})=>x.nivel===level);
 const bank=mathM3ActivePool("Aritmética","Operaciones",level,"clasificar");
 let claims=0;
 for(const f of rows){
  const q=bank.find(x=>x.id===f.id);
  if(!q)throw Error("missing "+f.id);
  expect(sha(q)).toBe(f.content_hash);
  const decisions=q.assertions.map(a=>a.text.startsWith("La expresión ")?resolveR38Assertion(a.text):solveR41(a.text));
  for(let j=0;j<3;j++)expect(decisions[j].truth).toBe(q.assertions[j].truth);
  for(const invert of [false,true]){
   const report=vi.fn(),next=vi.fn();
   render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   const chosen=decisions.map(d=>(invert?!d.truth:d.truth)?"Verdadero":"Falso");
   for(let j=0;j<3;j++){
    expect(screen.getByText(q.assertions[j].text,{exact:true})).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:chosen[j],exact:true}));
   }
   expect(report).toHaveBeenCalledExactlyOnceWith(!invert,chosen.join(" · "));
   const fb=screen.getByTestId("learning-feedback");
   for(const a of q.assertions){
    expect(q.assertionExplanations?.[a.text]).toBeTruthy();
    expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);
    claims++;
   }
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
   expect(next).toHaveBeenCalledTimes(1);cleanup();
  }
 }
 expect(rows).toHaveLength({principiante:4,intermedio:11,avanzado:31}[level]);
 expect(claims).toBe(rows.length*6);
 console.log("R57_SUCCESSOR_UI "+JSON.stringify({level,ids:rows.map((x:{id:string})=>x.id),claims,paths:rows.length*2,semantic_pass:0}));
},90000);
