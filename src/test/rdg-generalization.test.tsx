import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {GENERALIZATION_REVIEW as route} from "@/lib/rdg/generalization-candidate";

it("GI · cada alternativa de Repaso y transferencia se contrasta con los datos visibles",()=>{
 const events=["Útiles escolares","Ocho de las veinte familias encuestadas pidieron un parque","La sala abrió el lunes y los préstamos aumentaron el martes","Formas poéticas","Cinco tiendas visitadas ofrecen envases retornables","Menos lluvia en la costa y estabilidad en el valle"];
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

it("GI-H-01 · la síntesis conecta los tres objetivos con la transferencia sin ayudas",()=>{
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

import {writingPool} from "@/lib/writing";
it("GI-E-01 · la explicación justifica la síntesis de cada secuencia",()=>{
 for(const level of ["principiante","intermedio","avanzado"] as const){
  const items=writingPool(level,"Generalización e integración","construir");
  expect(items.length).toBe({principiante:30,intermedio:50,avanzado:70}[level]);
  for(const item of items){
   if(!("steps" in item))throw Error(item.id);
   expect(item.steps[2]).toMatch(/^En síntesis: /);
   const summary=item.steps[2]!.slice(13,-1);
   expect(summary.length).toBeGreaterThan(2);
   expect(item.explanation).toContain(summary);
  }
 }
});
