import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {createHash} from "node:crypto";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR212Repairs} from "@/lib/science-cell-r212-c-repair";
import {assessCellConstruction} from "@/lib/science-cell-r175-oracles";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
afterEach(cleanup);
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R215: exercise all sixteen mixed outcomes for each exact repaired construction candidate",()=>{
 const rows=SCIENCE_LEVELS.flatMap(cellR212Repairs);
 expect(rows).toHaveLength(75);
 const ids=new Set<string>();let paths=0;
 for(const {id,predecessor,successor:q} of rows){
  if(q.mode!=="construir")throw Error("wrong modality "+id);
  expect(ids.has(id)).toBe(false);ids.add(id);
  // R212 separately validates nine rewritten visible statements and unchanged keys.
  // Here the predecessor's independent oracle is a regression expectation, not a new B receipt.
  const truth=assessCellConstruction(predecessor).keys;
  expect(q.steps.map(s=>s.choices[s.answerIndex])).toEqual(truth);
  expect(hash(q)).not.toBe(hash(predecessor));
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
   const events:boolean[]=[];let continued=0;
   const view=render(<ScienceExerciseCard item={q} onResult={ok=>events.push(ok)} onNext={()=>{continued++}} isLast={false}/>);
   try{
    expect(screen.getByRole("heading",{name:q.prompt})).toHaveFocus();
    expect(screen.queryByTestId("learning-feedback")).toBeNull();
    fireEvent.click(screen.getByRole("button",{name:q.steps[0].choices[a],exact:true}));
    expect(events).toEqual([]);
    expect(screen.queryByTestId("learning-feedback")).toBeNull();
    expect(screen.getByRole("group",{name:"Alternativas del paso 2 de 2"})).toHaveFocus();
    fireEvent.click(screen.getByRole("button",{name:q.steps[1].choices[b],exact:true}));
    const correct=q.steps[0].choices[a]===truth[0]&&q.steps[1].choices[b]===truth[1];
    expect(events).toEqual([correct]);
    const feedback=screen.getByTestId("learning-feedback");
    for(const [s,j] of [a,b].entries()){
     const reason=q.causalFeedback!.stepOptionExplanations![s][j];
     expect(feedback.textContent).toContain(reason);
     expect(reason.includes("Correcto.")).toBe(q.steps[s].choices[j]===truth[s]);
     if(q.steps[s].choices[j]!==truth[s])expect(reason).toContain(truth[s]);
    }
    expect(screen.getByRole("group",{name:"Resultado y continuación"})).toHaveFocus();
    fireEvent.click(screen.getByRole("button",{name:"Continuar",exact:true}));
    expect(continued).toBe(1);expect(events).toEqual([correct]);paths++;
   }finally{view.unmount();}
  }
  console.log("ADM_R215_CELL_H "+JSON.stringify({id,hash:hash(q),predecessor_hash:hash(predecessor),paths:16,focus:true,one_score:true,no_early_feedback:true,continuation:true,authority:"COMPONENT_DOM_SUBCHECK_NO_PASS"}));
 }
 expect(ids.size).toBe(75);expect(paths).toBe(1200);
 console.log("ADM_R215_CELL_H_SUMMARY "+JSON.stringify({ids:ids.size,paths,new_pass:0,limits:"Exact candidate DOM; shared browser, route, G and publication evidence separate"}));
},240000);
