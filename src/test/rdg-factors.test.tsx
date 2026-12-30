import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {FACTORS_REVIEW as route} from "@/lib/rdg/factors-candidate";

it("MC · cada alternativa de Repaso y transferencia se contrasta con los datos visibles",()=>{
 const events=[[18,24],[6,9],[4,10,35],[20,30],[8,12],[6,8,48]];
 [...route.lessons,...route.transfer].forEach((task,i)=>{
  const a=events[i];
  expect(task.prompt.match(/\d+/g)?.map(Number)).toEqual(a);
  const [x,y,z]=a;
  let answer=i%3===0?Math.min(x,y):(z??0)+1;
 if(i%3===0){while(x%answer||y%answer)answer--}else{while(answer%x||answer%y)answer++}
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

it("MC-H-01 · la síntesis conecta los tres objetivos con la transferencia sin ayudas",()=>{
 render(<SharedReview route={route} back={null}/>);
 fireEvent.click(screen.getByRole("button",{name:"Síntesis"}));
 expect(screen.getByRole("heading",{name:"Conecta las ideas"})).toBeTruthy();
 expect(route.summary).toHaveLength(3);
 route.summary.forEach((step,i)=>{
  if(i)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
  expect(screen.getByText(step.text)).toBeTruthy();
 });
 fireEvent.click(screen.getByRole("button",{name:"Siguiente"}));
 expect(screen.getByText(route.transfer[0].prompt)).toBeTruthy();
 expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).toBeNull();
 cleanup();
});
