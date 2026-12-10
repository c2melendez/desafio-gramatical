import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {withAnchorFeedback} from "@/lib/anchor-feedback";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
import {socialFacts} from "@/lib/social-m1";
import {softFacts} from "@/lib/soft-m1";
import {socialM3Pool} from "@/lib/social-m3";
import {softM3Pool} from "@/lib/soft-m3";
import type {ScienceItem} from "@/lib/science-m1";
import {LEVELS,type Mode} from "@/lib/grammar";
afterEach(cleanup);
const pilots=[
 {area:"Ciencias Sociales",topic:"Historia de Honduras",sub:"Independencia",pool:socialM3Pool,facts:socialFacts("Independencia")},
 {area:"Habilidades Blandas",topic:"Toma de decisiones",sub:"Pensamiento crítico",pool:softM3Pool,facts:softFacts("Pensamiento crítico")}
];
for(const p of pilots){
 it(p.sub+": feedback matches each real choice; original native bank remains unchanged",()=>{
  let count=0,decisions=0;
  const modes:Mode[]=["quiz","construir","clasificar"];
  for(const level of LEVELS)for(const mode of modes)for(const item of p.pool(p.topic,p.sub,level,mode)){
   const original=JSON.stringify(item),next=withAnchorFeedback(item,p.facts);
   expect(JSON.stringify(item)).toBe(original);
   if(mode==="clasificar"){expect(next).toBe(item);continue;}
   count++;
   expect(next).not.toBe(item);
   const {causalFeedback,...rest}=next;
   expect(JSON.stringify(rest)).toBe(original);
   const sets=mode==="quiz"?[{choices:item.options,answerIndex:item.answerIndex,field:"property" as const,messages:causalFeedback?.optionExplanations}]:
    item.steps.map((st,i)=>({...st,field:i===0?"concept" as const:"property" as const,messages:causalFeedback?.stepOptionExplanations?.[i]}));
   for(const set of sets){
    expect(set.messages).toHaveLength(4);
    for(const [i,value] of set.choices.entries()){
     const message=set.messages![i],fact=p.facts.find(f=>f[set.field]===value)!;
     expect(fact).toBeTruthy();expect(message).toContain(fact.scenario);expect(message).toContain(item.oracle.scenario);
     if(i!==set.answerIndex)expect(message).toContain("La alternativa «"+value+"»");
     decisions++;
    }
   }
  }
  expect(count).toBe(300);expect(decisions).toBe(1800);
 });
 it(p.sub+": native card shows the explanation of the chosen distractor and reports only once",()=>{
  for(const mode of ["quiz","construir"] as const){
   const item=withAnchorFeedback(p.pool(p.topic,p.sub,"principiante",mode)[0],p.facts);
   const onResult=vi.fn();render(<ScienceExerciseCard item={item} areaLabel={p.area} onResult={onResult} onNext={()=>{}} isLast={false}/>);
   const card=screen.getByRole("region",{name:"Ejercicio de "+p.area});
   const sets=mode==="quiz"?[{choices:item.options,answerIndex:item.answerIndex}]:item.steps;
   const wrong=sets.map(x=>x.choices[(x.answerIndex+1)%4]);
   for(const value of wrong)fireEvent.click(within(card).getByRole("button",{name:value,exact:true}));
   const feedback=within(card).getByTestId("learning-feedback");
   for(const value of wrong)expect(feedback).toHaveTextContent("La alternativa «"+value+"»");
   expect(onResult).toHaveBeenCalledTimes(1);expect(onResult.mock.calls[0][0]).toBe(false);
   cleanup();
  }
 });
}
it("anchor adapter refuses ambiguous or missing mappings and preserves prior causal feedback",()=>{
 const p=pilots[0],q=p.pool(p.topic,p.sub,"principiante","quiz")[0];
 expect(withAnchorFeedback(q,[...p.facts,p.facts[0]])).toBe(q);
 const options=[...q.options];options[(q.answerIndex+1)%4]="No pertenece a un anclaje";
 const unknown:ScienceItem={...q,options};
 expect(withAnchorFeedback(unknown,p.facts)).toBe(unknown);
 const previous:ScienceItem={...q,causalFeedback:{optionExplanations:["anterior"]}};
 expect(withAnchorFeedback(previous,p.facts)).toBe(previous);
});
