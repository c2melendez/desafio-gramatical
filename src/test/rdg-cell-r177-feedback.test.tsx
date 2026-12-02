import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR147Classification} from "@/lib/science-cell-r147-candidate";
import {assessCellR147} from "@/lib/science-cell-r147-oracle";
import {cellR148Quiz} from "@/lib/science-cell-r148-quiz-candidate";
import {cellR149Construction} from "@/lib/science-cell-r149-construction-candidate";
import {assessCellQuiz,assessCellConstruction} from "@/lib/science-cell-r175-oracles";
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

it("R179 reconstructs B on every exact R177 successor and exercises every alternative in the real game card",()=>{
 const ids=new Set<string>();let quizPaths=0,constructionPaths=0,decisions=0;
 for(const level of SCIENCE_LEVELS){
  const quiz=cellR177Quiz(level),construction=cellR177Construction(level);
  const oldQuiz=cellR148Quiz(level),oldConstruction=cellR149Construction(level);
  expect(quiz.length).toBe(oldQuiz.length);expect(construction.length).toBe(oldConstruction.length);
  for(const [i,q] of quiz.entries()){
   expect(ids.has(q.id)).toBe(false);ids.add(q.id);
   expect(q.id).toBe(oldQuiz[i].id);expect(hash(q)).not.toBe(hash(oldQuiz[i]));
   const reconstructed=assessCellQuiz(q);
   expect(reconstructed).toEqual(assessCellQuiz(oldQuiz[i]));
   expect(reconstructed).toHaveLength(2);decisions+=2;
   for(let choice=0;choice<4;choice++){
    const view=render(<ScienceExerciseCard item={q} onResult={()=>{}} onNext={()=>{}} isLast={false}/>);
    try{
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     fireEvent.click(screen.getByRole("button",{name:q.options[choice],exact:true}));
     expect(screen.getByTestId("learning-feedback").textContent).toContain(q.causalFeedback!.optionExplanations![choice]);
     quizPaths++;
    }finally{view.unmount();}
   }
   console.log("ADM_R179_CELL_ID "+JSON.stringify({id:q.id,predecessor_hash:hash(oldQuiz[i]),candidate_hash:hash(q),B:{status:"VERIFIED",decisions:reconstructed},option_paths:4,semantic_status:"REVIEW",limits:"DOM, not complete H or RDG"}));
  }
  for(const [i,q] of construction.entries()){
   expect(ids.has(q.id)).toBe(false);ids.add(q.id);
   expect(q.id).toBe(oldConstruction[i].id);expect(hash(q)).not.toBe(hash(oldConstruction[i]));
   const reconstructed=assessCellConstruction(q);
   expect(reconstructed).toEqual(assessCellConstruction(oldConstruction[i]));
   expect(reconstructed.keys).toHaveLength(2);decisions+=2;
   // Rotate pairings so every option of both steps is exercised, including the
   // fully correct pair. Existing R177 test retains the full Cartesian check
   // for one witness per level, including mixed correct/incorrect states.
   const offset=(q.steps[1].answerIndex-q.steps[0].answerIndex+4)%4;
   for(let a=0;a<4;a++){
    const b=(a+offset)%4;
    const view=render(<ScienceExerciseCard item={q} onResult={()=>{}} onNext={()=>{}} isLast={false}/>);
    try{
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     fireEvent.click(screen.getByRole("button",{name:q.steps[0].choices[a],exact:true}));
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     fireEvent.click(screen.getByRole("button",{name:q.steps[1].choices[b],exact:true}));
     const feedback=screen.getByTestId("learning-feedback").textContent;
     expect(feedback).toContain(q.causalFeedback!.stepOptionExplanations![0][a]);
     expect(feedback).toContain(q.causalFeedback!.stepOptionExplanations![1][b]);
     constructionPaths++;
    }finally{view.unmount();}
   }
   console.log("ADM_R179_CELL_ID "+JSON.stringify({id:q.id,predecessor_hash:hash(oldConstruction[i]),candidate_hash:hash(q),B:{status:"VERIFIED",decisions:reconstructed},step_option_paths:8,paired_ui_paths:4,semantic_status:"REVIEW",limits:"DOM, not complete H or RDG"}));
  }
 }
 expect(ids.size).toBe(300);expect(decisions).toBe(600);
 expect(quizPaths).toBe(600);expect(constructionPaths).toBe(600);
 console.log("ADM_R179_CELL "+JSON.stringify({ids:ids.size,B_verified:ids.size,decisions,ui_paths:quizPaths+constructionPaths,alternative_decisions:quizPaths+2*constructionPaths,new_pass:0}));
},180000);

it("R192 checks every mixed construction outcome and independent correctness against the visible-case oracle",()=>{
 let ids=0,paths=0;
 for(const level of SCIENCE_LEVELS)for(const q of cellR177Construction(level)){
  if(q.mode!=="construir")throw Error("construction scope");
  const truth=assessCellConstruction(q).keys;
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
   const view=render(<ScienceExerciseCard item={q} onResult={()=>{}} onNext={()=>{}} isLast={false}/>);
   try{
    fireEvent.click(screen.getByRole("button",{name:q.steps[0].choices[a],exact:true}));
    expect(screen.queryByTestId("learning-feedback")).toBeNull();
    fireEvent.click(screen.getByRole("button",{name:q.steps[1].choices[b],exact:true}));
    const feedback=screen.getByTestId("learning-feedback").textContent;
    for(const [s,j] of [a,b].entries()){
     const reason=q.causalFeedback!.stepOptionExplanations![s][j];
     expect(feedback).toContain(reason);
     expect(reason.includes("Correcto.")).toBe(q.steps[s].choices[j]===truth[s]);
     if(q.steps[s].choices[j]!==truth[s])expect(reason).toContain(truth[s]);
    }
    paths++;
   }finally{view.unmount();}
  }
  ids++;
 }
 expect(ids).toBe(150);expect(paths).toBe(2400);
 console.log("ADM_R192_CELL "+JSON.stringify({ids,paths,new_pass:0,limits:"DOM causal correctness; not full E/H/RDG"}));
},240000);

it("R193 verifies the repaired respiration/fotosynthesis distinction for each affected quiz successor",()=>{
 let affected=0;
 for(const level of SCIENCE_LEVELS)for(const q of cellR177Quiz(level)){
  if(q.mode!=="quiz")throw Error("quiz scope");
  const decisions=assessCellQuiz(q);
  for(const [i,d] of decisions.entries())if(d.answer==="mitocondria"){
   affected++;
   for(const [j,option] of q.options.entries()){
    const chosen=option.split(" | ")[i].slice(3);
    const reason=q.causalFeedback!.optionExplanations![j];
    expect(reason).toContain("el cloroplasto realiza fotosíntesis");
    expect(reason).toContain("la glucólisis puede continuar en el citosol");
    if(chosen==="cloroplasto")expect(reason).toContain("Elegiste «cloroplasto»");
   }
  }
 }
 expect(affected).toBeGreaterThan(0);
 console.log("ADM_R193_CELL "+JSON.stringify({affected,new_pass:0}));
});

it("R201 exercises shared focus, one score event and continuation for every exact Cell candidate",()=>{
 const hashes=new Set<string>();let routes=0;
 for(const level of SCIENCE_LEVELS){
  const bank=[...cellR147Classification(level),...cellR177Quiz(level),...cellR177Construction(level)];
  for(const q of bank){
   const key=q.mode==="clasificar"?assessCellR147(q).decisions.map(d=>d.truth?0:1):q.mode==="quiz"?[q.options.indexOf("A: "+assessCellQuiz(q)[0].answer+" | B: "+assessCellQuiz(q)[1].answer)]:assessCellConstruction(q).keys.map((v,i)=>q.steps[i].choices.indexOf(v));
   expect(key.every(v=>v>=0)).toBe(true);
   for(const good of [true,false]){
    const events:boolean[]=[];let advanced=0;
    const view=render(<ScienceExerciseCard item={q} onResult={ok=>events.push(ok)} onNext={()=>{advanced++}} isLast={false}/>);
    try{
     expect(screen.getByRole("heading",{name:q.prompt})).toHaveFocus();
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     expect(screen.queryByRole("button",{name:"Continuar",exact:true})).toBeNull();
     const chosen=key.map((v,i)=>!good&&i===0?(v+1)%(q.mode==="clasificar"?2:4):v);
     for(const [i,v] of chosen.entries()){
      const label=q.mode==="clasificar"?(v===0?"Verdadero":"Falso"):q.mode==="quiz"?q.options[v]:q.steps[i].choices[v];
      fireEvent.click(screen.getByRole("button",{name:label,exact:true}));
      if(i<chosen.length-1){
       expect(events).toEqual([]);expect(screen.queryByTestId("learning-feedback")).toBeNull();
       const group=q.mode==="clasificar"?"Afirmación "+(i+2)+" de 3":"Alternativas del paso "+(i+2)+" de 2";
       expect(screen.getByRole("group",{name:group})).toHaveFocus();
      }
     }
     expect(events).toEqual([good]);expect(screen.getByRole("group",{name:"Resultado y continuación"})).toHaveFocus();
     expect(screen.getByTestId("learning-feedback")).toHaveTextContent(good?"¡Correcto!":"Revisa tu respuesta.");
     fireEvent.click(screen.getByRole("button",{name:"Continuar",exact:true}));
     expect(advanced).toBe(1);expect(events).toEqual([good]);routes++;
    }finally{view.unmount();}
   }
   const h=hash(q);expect(hashes.has(h)).toBe(false);hashes.add(h);
   console.log("ADM_R201_CELL_H "+JSON.stringify({id:q.id,hash:h,paths:2,focus:true,one_score:true,no_early_feedback:true,continuation:true,authority:"COMPONENT_DOM_SUBCHECK_NO_PASS"}));
  }
 }
 expect(hashes.size).toBe(450);expect(routes).toBe(900);
 console.log("ADM_R201_CELL_H_SUMMARY "+JSON.stringify({ids:450,paths:routes,new_pass:0,limitations:"Candidate DOM; real browser, route, privacy and publication evidence required separately"}));
},240000);
