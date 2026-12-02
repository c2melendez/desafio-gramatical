import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR148Quiz} from "@/lib/science-cell-r148-quiz-candidate";
import {cellR149Construction} from "@/lib/science-cell-r149-construction-candidate";
import {cellR177Quiz,cellR177Construction} from "@/lib/science-cell-r177-feedback";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
import {createHash} from "node:crypto";
afterEach(cleanup);
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
it("R177 adds exact selected-option feedback for every one of 300 cell candidates, leaving predecessor data intact",()=>{
 let total=0,paths=0;
 for(const level of SCIENCE_LEVELS){
  const before=[...cellR148Quiz(level),...cellR149Construction(level)],after=[...cellR177Quiz(level),...cellR177Construction(level)];
  for(let i=0;i<after.length;i++){
   const q=after[i],{causalFeedback,...original}=q;expect(hash(original)).toBe(hash(before[i]));expect(causalFeedback).toBeDefined();total++;
   if(q.mode==="quiz"){
    const r=causalFeedback!.optionExplanations!;expect(r).toHaveLength(4);expect(new Set(r).size).toBe(4);
    for(const [j,reason] of r.entries()){expect(reason).toContain("Caso A");expect(reason).toContain("Caso B");expect(reason).toContain("Regla:");if(j===q.answerIndex)expect(reason.match(/Correcto/g)).toHaveLength(2);else expect(reason).toContain("Elegiste");paths++;}
   }else{
    const r=causalFeedback!.stepOptionExplanations!;expect(r).toHaveLength(2);
    for(const [s,step] of q.steps.entries()){expect(r[s]).toHaveLength(4);expect(new Set(r[s]).size).toBe(4);
     for(const [j,reason] of r[s].entries()){expect(reason).toContain("Regla:");expect(reason).toContain("Registro "+(s?"B":"A"));if(j===step.answerIndex)expect(reason).toContain("Correcto");else expect(reason).toContain(step.choices[j]);paths++;}
    }
   }
   console.log("ADM_R177_CELL_ID "+JSON.stringify({id:q.id,previous_sha256:hash(before[i]),candidate_sha256:hash(q),feedback_paths:q.mode==="quiz"?4:8,semantic_status:"REVIEW"}));
  }
 }
 expect(total).toBe(300);expect(paths).toBe(1800);
 console.log("ADM_R177_CELL_FEEDBACK "+JSON.stringify({ids:total,paths,new_pass:0}));
});
it("R177 renders the selected causal feedback in the actual game card without disclosing it before completion",()=>{
 for(const level of SCIENCE_LEVELS){
  const quiz=cellR177Quiz(level)[0];
  for(let j=0;j<4;j++){const view=render(<ScienceExerciseCard item={quiz} onResult={()=>{}} onNext={()=>{}} isLast={false}/>);expect(screen.queryByTestId("learning-feedback")).toBeNull();fireEvent.click(screen.getByRole("button",{name:quiz.options[j],exact:true}));expect(within(screen.getByTestId("learning-feedback")).getByText(new RegExp(quiz.causalFeedback!.optionExplanations![j].slice(0,25).replace(/[.*+?^$(){}|[\]\\]/g,"\\$&")))).toBeInTheDocument();view.unmount();}
  const q=cellR177Construction(level)[0];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
   const view=render(<ScienceExerciseCard item={q} onResult={()=>{}} onNext={()=>{}} isLast={false}/>);
   fireEvent.click(screen.getByRole("button",{name:q.steps[0].choices[a],exact:true}));expect(screen.queryByTestId("learning-feedback")).toBeNull();
   fireEvent.click(screen.getByRole("button",{name:q.steps[1].choices[b],exact:true}));
   const text=screen.getByTestId("learning-feedback").textContent;
   expect(text).toContain(q.causalFeedback!.stepOptionExplanations![0][a]);expect(text).toContain(q.causalFeedback!.stepOptionExplanations![1][b]);view.unmount();
  }
 }
});
