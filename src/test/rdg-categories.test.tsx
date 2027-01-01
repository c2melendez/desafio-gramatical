import {expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {ReviewActivity} from '@/components/review/SharedReview';
import {CATEGORIES_REVIEW as route} from '@/lib/rdg/categories-candidate';
import {categoryPool} from '@/lib/category-pool';
import {LEVELS} from '@/lib/grammar';
it('CG · 450 ejercicios independientes por nivel y modalidad',()=>{
 const rows=LEVELS.flatMap((l,k)=>(['clasificar','quiz','construir'] as const).flatMap(m=>{
  const r=categoryPool(l,m);
  expect(r.length).toBe([30,50,70][k]);
  return r;
 }));
 expect(new Set(rows.map(x=>x.id)).size).toBe(450);
});
it('CG · comprobar cada alternativa con el contexto visible',()=>{
 const keys=['Verbo','Adjetivo','Pronombre','Sustantivo','Adverbio','Preposición'];
 [...route.lessons,...route.transfer].forEach((task,i)=>{
  expect(task.answer).toBe(keys[i]);
  for(const option of task.options){
   render(<ReviewActivity task={task} transfer={i>=3}/>);
   if(i>=3)expect(screen.queryByText("Necesito una pista")).toBeNull();
   fireEvent.click(screen.getByRole("button",{name:option}));
   fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
   expect(screen.getByTestId("review-feedback").textContent).toContain(option===keys[i]?task.explanation:task.errors[option]);
   cleanup();
  }
 });
});
