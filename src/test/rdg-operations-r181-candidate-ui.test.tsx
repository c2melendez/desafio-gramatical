import {expect,it,afterEach,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {createHash} from "node:crypto";
import {mathM3LivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR173Candidate,R173_PREDECESSORS} from "@/lib/math-operations-r173-candidate";
import {MathExerciseCardR181 as MathExerciseCard} from "@/components/games/MathExerciseCardR181";
// @ts-expect-error native JS
import {evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
afterEach(cleanup);
it("R181 repairs the instructions for all eight independent-classification successors and checks all eleven exact candidates",()=>{
 const rows=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m)));
 let ids=0,paths=0,decisions=0;
 for(const old of rows.filter(q=>Object.hasOwn(R173_PREDECESSORS,q.id))){
  const q=repairOperationR173Candidate(old);expect(hash(old)).toBe(R173_PREDECESSORS[q.id]);expect(hash(q)).not.toBe(hash(old));
  expect(evaluateVisibleB(q).status).toBe("VERIFIED");ids++;
  const before=paths;
  if(q.mode==="clasificar"){
   for(let mask=0;mask<8;mask++){
    const onResult=vi.fn(),view=render(<MathExerciseCard item={q} onResult={onResult} onNext={()=>{}} isLast={false}/>);
    try{
     expect(screen.getByText(/resuelve por separado los otros dos cálculos/)).toBeInTheDocument();
     expect(screen.queryByText(/dos afirmaciones relacionadas/)).toBeNull();
     for(let i=0;i<3;i++){
      expect(screen.getByText(q.assertions[i].text,{exact:true})).toBeInTheDocument();
      expect(screen.queryByTestId("learning-feedback")).toBeNull();
      fireEvent.click(screen.getByRole("button",{name:(mask&(1<<i))?"Verdadero":"Falso",exact:true}));decisions++;
     }
     expect(onResult).toHaveBeenCalledTimes(1);
     expect(onResult.mock.calls[0][0]).toBe(q.assertions.every((a,i)=>Boolean(mask&(1<<i))===a.truth));
     const feedback=screen.getByTestId("learning-feedback").textContent;
     for(const a of q.assertions)expect(feedback).toContain(q.assertionExplanations![a.text]);
     paths++;
    }finally{view.unmount();}
   }
  }else if(q.mode==="construir"){
   for(const [i,a] of q.steps[0].choices.entries())for(const [j,b] of q.steps[1].choices.entries()){
    const onResult=vi.fn(),view=render(<MathExerciseCard item={q} onResult={onResult} onNext={()=>{}} isLast={false}/>);
    try{
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     fireEvent.click(screen.getByRole("button",{name:a,exact:true}));
     expect(screen.queryByTestId("learning-feedback")).toBeNull();
     fireEvent.click(screen.getByRole("button",{name:b,exact:true}));decisions+=2;
     expect(onResult).toHaveBeenCalledTimes(1);
     expect(onResult.mock.calls[0][0]).toBe(i===q.steps[0].answerIndex&&j===q.steps[1].answerIndex);
     const feedback=screen.getByTestId("learning-feedback").textContent;
     if(i!==q.steps[0].answerIndex)expect(feedback).toContain(q.stepOptionExplanations![a]);
     paths++;
    }finally{view.unmount();}
   }
  }else throw Error("unexpected modality "+q.id);
  console.log("ADM_R181_ID "+JSON.stringify({id:q.id,previous_sha256:hash(old),candidate_sha256:hash(q),B:"VERIFIED",paths:paths-before,semantic_status:"REVIEW"}));
 }
 expect(ids).toBe(11);expect(paths).toBe(112);expect(decisions).toBe(288);
 console.log("ADM_R181 "+JSON.stringify({ids,paths,decisions,new_pass:0}));
},120000);
