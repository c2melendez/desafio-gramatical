import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity} from "@/components/review/SharedReview";
import {DISPERSION_REVIEW as route} from "@/lib/rdg/dispersion-candidate";

it("DD · cada alternativa de Repaso y transferencia se contrasta con los datos visibles",()=>{
 const events=[[18,12,21,18],[5,10,15,8,10,12],[3,3,7,7],[30,25,30,36,28],[12,15,18,8,15,22],[7,9,10,11,13]];
 const span=(a:number[])=>Math.max(...a)-Math.min(...a);
 [...route.lessons,...route.transfer].forEach((task,i)=>{
  const a=events[i],mean=a.reduce((u,v)=>u+v)/a.length;
  expect(task.prompt.match(/\d+/g)?.map(Number)).toEqual(a);
  const answer=[span(a),Math.abs(span(a.slice(0,3))-span(a.slice(3))),Math.sqrt(a.reduce((s,x)=>s+(x-mean)**2,0)/a.length)][i%3];
  const valid=task.options.filter(o=>Number(o)===answer);
  expect(valid).toEqual([task.answer]);
  for(const option of task.options){
   render(<ReviewActivity task={task} transfer={i>=3}/>);
   if(i>=3)expect(screen.queryByText("Necesito una pista")).toBeNull();
   fireEvent.click(screen.getByRole("button",{name:option}));
   fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
   expect(screen.getByTestId("review-feedback").textContent).toContain(option===valid[0]?task.explanation:task.errors[option]);
   cleanup();
  }
 });
});
