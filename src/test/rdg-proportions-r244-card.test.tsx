import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {expect,it,vi} from "vitest";
import {ProportionsCandidateCard} from "@/components/games/ProportionsCandidateCard";
import {PROPORTIONS_SUCCESSORS} from "@/lib/math-proportions-r244-activation";

it("R244 card keeps causal feedback per decision for every activated Proportions successor",()=>{
 expect(PROPORTIONS_SUCCESSORS.size).toBe(15);
 expect(new Set([...PROPORTIONS_SUCCESSORS.values()].map(m=>m.mode))).toEqual(new Set(["clasificar","quiz","construir"]));
 for(const model of PROPORTIONS_SUCCESSORS.values()){
  const onResult=vi.fn();
  render(<ProportionsCandidateCard item={model} onResult={onResult} onNext={()=>{}} isLast={false}/>);
  let specificFeedback:string|undefined;
  if(model.mode==="clasificar"){
   for(const [index,claim] of model.assertions.entries()){
    const wrong=index===1;
    fireEvent.click(screen.getByRole("button",{name:claim.truth!==wrong?"Verdadero":"Falso",exact:true}));
    if(wrong)specificFeedback=model.assertionExplanations?.[claim.text];
   }
  }else{
   const steps=model.mode==="construir"?model.steps:[{choices:model.options,answerIndex:model.answerIndex}];
   for(const [index,step] of steps.entries()){
    const wrong=index===0;
    const value=step.choices[wrong?(step.answerIndex+1)%step.choices.length:step.answerIndex];
    fireEvent.click(screen.getByRole("button",{name:value,exact:true}));
    if(wrong)specificFeedback=(model.mode==="construir"?model.stepOptionExplanations:model.optionExplanations)?.[value];
   }
  }
  expect(onResult).toHaveBeenCalledExactlyOnceWith(false,expect.any(String));
  const feedback=screen.getByRole("region",{name:"Explicación del resultado"});
  expect(feedback).toHaveFocus();
  expect(feedback).toHaveTextContent(model.feedbackConcept);
  expect(feedback).toHaveTextContent(model.explanation);
  expect(specificFeedback).toBeTruthy();
  expect(feedback).toHaveTextContent(specificFeedback!);
  cleanup();
 }
},120000);
