import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {TEXT_ANALYSIS_REVIEW as route} from "@/lib/rdg/textanalysis-candidate";

it("AX · cada alternativa de Repaso y transferencia se contrasta con los datos visibles",()=>{
 const events=["Proteger la salud visual", "Construir el puente", "Hubo más visitas, sin aislar la causa", "Mejorar el acceso al centro", "Conservar el mercado", "Hubo una caída de causa incierta"];
 [...route.lessons,...route.transfer].forEach((task,i)=>{
  const valid=task.options.filter(o=>o===events[i]);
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

it("AX-H-01 · la síntesis conecta los tres objetivos con la transferencia sin ayudas",()=>{
 render(<SharedReview route={route} back={null}/>);
 fireEvent.click(screen.getByRole("button",{name:"Síntesis"}));
 expect(screen.getByRole("heading",{name:"Conecta las ideas"})).toBeTruthy();
 expect(route.summary).toHaveLength(3);
 route.summary.forEach((step,i)=>{
  if(i)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
  expect(screen.getByText(step.text)).toBeTruthy();
 });
 fireEvent.click(screen.getByRole("button",{name:"Siguiente"}));
 expect(screen.getByText(route.transfer[0]!.prompt)).toBeTruthy();
 expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).toBeNull();
 cleanup();
});
