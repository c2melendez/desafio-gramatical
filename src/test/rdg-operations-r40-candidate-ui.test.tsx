import {createHash} from "node:crypto";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {mathM3R38CandidatePool,mathM3Pool} from "@/lib/math-m3";
import {MATH_LEVELS} from "@/lib/math-m1";
import {R36_IDS} from "@/lib/math-operations-r36-candidate";
import {R37_IDS} from "@/lib/math-operations-r37-candidate";
import {resolveR38Assertion} from "@/lib/math-operations-r38-visible-oracle";
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
afterEach(cleanup);
it("R40: all 46 isolated successors present and explain their own three decisions on both paths",()=>{
 const ids=new Set([...R36_IDS,...R37_IDS]);
 const rows=MATH_LEVELS.flatMap(l=>mathM3R38CandidatePool("Aritmética","Operaciones",l,"clasificar")).filter(x=>ids.has(x.id));
 expect(rows).toHaveLength(46);
 let verified=0;
 for(const item of rows){
  const before=hash(item);
  const truths=item.assertions.map(a=>resolveR38Assertion(a.text).truth);
  expect(truths).toEqual(item.assertions.map(a=>a.truth));
  for(const invert of [false,true]){
   const report=vi.fn(),next=vi.fn();
   render(<MathExerciseCard item={item} onResult={report} onNext={next} isLast={false}/>);
   expect(screen.getByRole("heading",{name:"Clasifica las tres afirmaciones independientes."})).toBeTruthy();
   expect(screen.queryByText(item.prompt,{exact:true})).toBeNull();
   const chosen=truths.map(v=>(invert?!v:v)?"Verdadero":"Falso");
   for(let i=0;i<3;i++){
    expect(screen.getByText(item.assertions[i].text,{exact:true})).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));
    if(i<2)expect(report).not.toHaveBeenCalled();
   }
   expect(report).toHaveBeenCalledTimes(1);
   expect(report).toHaveBeenCalledWith(!invert,chosen.join(" · "));
   const feedback=screen.getByTestId("learning-feedback");
   for(const a of item.assertions){
    expect(feedback).toHaveTextContent(a.text);
    expect(feedback).toHaveTextContent(item.assertionExplanations![a.text]);
    verified++;
   }
   expect(feedback).not.toHaveTextContent("Procedimiento comprobable:");
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
   expect(next).toHaveBeenCalledTimes(1);
   cleanup();
  }
  expect(hash(item)).toBe(before);
 }
 expect(verified).toBe(276);
 // The current production bank must still use its original predecessors.
 const active=MATH_LEVELS.flatMap(l=>mathM3Pool("Aritmética","Operaciones",l,"clasificar"));
 for(const q of rows)expect(hash(active.find(x=>x.id===q.id))).not.toBe(hash(q));
 console.log("RDG_R40_UI "+JSON.stringify({ids:rows.length,decision_feedback_paths:verified,semantic_pass:0}));
},90000);
