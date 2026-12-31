import {expect,it} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {ELISION_REVIEW as route} from "@/lib/rdg/elision-candidate";

it("EA · cada alternativa de Repaso y transferencia se contrasta con los datos visibles",()=>{
 const events=["Sin costo","Lleva una linterna","Siete de doce eligieron pintura","Para quienes empiezan","durante veinte minutos","Nueve de las quince revisadas necesitaban frenos nuevos"];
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

it("EA-H-01 · la síntesis conecta los tres objetivos con la transferencia sin ayudas",()=>{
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
it("EA-E-01 · la explicación distingue el dato nuevo de la repetición y la omisión",()=>{
 for(const level of ["principiante","intermedio"] as const){
  const items=writingPool(level,"Elisión y adición","construir");
  expect(items.length).toBe(level==="principiante"?30:50);
  for(const item of items){
   if(!("steps" in item))throw Error(item.id);
   expect(item.explanation).not.toMatch(/otras opciones|otros tres datos aportan/);
   const preserved=level==="principiante"?item.steps[1].split("junto con ")[1]:item.steps[2].split("«")[1].split("»")[0];
   expect(preserved).toBeTruthy();
   expect(item.explanation).toContain(preserved);
  }
 }
});
