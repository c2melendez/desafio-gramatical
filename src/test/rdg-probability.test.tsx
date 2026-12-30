import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity} from "@/components/review/SharedReview";
import {PROBABILITY_REVIEW as route} from "@/lib/rdg/probability-candidate";

it("PB · cada alternativa de Repaso y transferencia se contrasta con el espacio muestral",()=>{
 const events=[[3,8],[7,12],[6,20],[4,10],[9,15],[12,42]];
 [...route.lessons,...route.transfer].forEach((task,i)=>{
  const [f,n]=events[i];
  const valid=task.options.filter(o=>{const [a,b]=o.split("/").map(Number);return a*n===b*f});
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
