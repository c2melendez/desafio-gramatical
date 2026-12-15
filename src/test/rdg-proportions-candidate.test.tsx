import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {PROPORTIONS_REVIEW as route} from "@/lib/rdg/proportions-candidate";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {LEVELS,type Mode} from "@/lib/grammar";
import {readFileSync} from "node:fs";
afterEach(cleanup);
// Independent numeric reconstruction: only visible prompt numbers, no generator or key input.
const solve:Record<string,(n:number[])=>number>={
 "PR-A1":([m,c,w])=>c*w/m,"PR-T1":([first,firstTime,second,secondTime,gap])=>gap/(second/secondTime-first/firstTime),
 "PR-A2":([a,b,c])=>b*c/(100*a),"PR-T2":([drawing,real,scale,length])=>length*real/(drawing*scale),
 "PR-A3":([hours])=>5*hours/15,"PR-T3":([hours,elapsed])=>8*(hours-elapsed)/6,
 "PR-A4":([sum,a,b])=>sum*b/(a+b),"PR-T4":([a,b,x,y,added])=>added*y/x,
 "PR-A5":([p,t,w])=>p/(3*t)*5*w,"PR-T5":([r,t,s,total])=>(total-r*t)/s,
 "PR-A6":([v,a,b,w,c,d])=>v*a/(a+b)+w*c/(c+d),"PR-T6":([v,a,b,w,c,d])=>100*(v*a/(a+b)+w*c/(c+d))/(v+w),
 "PR-A7":([price,total])=>price/4*(total-2),"PR-T7":([price,delivered,free,discount])=>price/6*(delivered-free)*(100-discount)/100
};
it("Proporciones: every real candidate decision, voluntary examples, feedback and no transfer aids",()=>{
 const plan=JSON.parse(readFileSync("qa/certification/rdg/plans/MATEMATICAS-01-Proporciones.json","utf8")).route_specs[0];
 expect(plan.activities.map((x:{id:string})=>x.id)).toEqual(route.lessons.map(t=>t.id));
 expect(plan.transfer_tasks.map((x:{prompt:string})=>x.prompt)).toEqual(route.transfer.map(t=>t.prompt));
 for(const [transfer,tasks] of [[false,route.lessons],[true,route.transfer]] as const)for(const task of tasks){
  const n=Array.from(task.prompt.matchAll(/\d+/g),m=>Number(m[0]));
  expect(n.length,task.id+' visible quantities').toBeGreaterThan(0);
  const expected=solve[task.id](n);expect(Number.isFinite(expected),task.id+' independent calculation').toBe(true);expect(Number(task.answer)).toBeCloseTo(expected);expect(task.options.filter(x=>Number(x)===expected)).toHaveLength(1);expect(new Set(task.options).size).toBe(4);
  for(const option of task.options){render(<ReviewActivity task={task} transfer={transfer}/>);
   if(transfer){expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();}
   else {const bridge=screen.getByRole("region",{name:"Organizador de razonamiento"});expect(bridge).toHaveTextContent(task.bridge![0].text);expect(bridge).not.toHaveTextContent(task.bridge![2].text);for(let i=1;i<task.bridge!.length;i++)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));expect(bridge).toHaveTextContent(task.bridge![2].text);}
   fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));const feedback=screen.getByTestId("review-feedback");expect(feedback).toHaveTextContent(task.explanation);expect(feedback).toHaveFocus();if(option!==task.answer)expect(feedback).toHaveTextContent(task.errors[option]);cleanup();
  }
 }
});
it.each([
 ["PR-T1", "Dos equipos de registro"],
 ["PR-T2", "El dibujo de una pasarela"],
 ["PR-T3", "Cambio de equipos"],
 ["PR-T4", "Piezas de una colección"],
 ["PR-T5", "Un encargo de impresión"],
 ["PR-T6", "Dos recipientes de colorante"],
 ["PR-T7", "Una promoción de marcadores"],
])("%s presenta la situación antes de elegir un procedimiento", (id, heading) => {
 const task = route.transfer.find(item => item.id === id)!;
 render(<ReviewActivity task={task} transfer/>);
 const region = screen.getByRole("region", {name: heading});
 expect(within(region).getByRole("heading", {name: heading})).toBeVisible();
 expect(within(region).getByText(task.prompt)).toBeVisible();
});
it("Proporciones: no exact local transfer prompt in real 450-game pool, voluntary exit",()=>{
 const modes:Mode[]=["clasificar","quiz","construir"];const bank=LEVELS.flatMap(level=>modes.flatMap(mode=>mathM3R197CandidatePool("Aritmética","Proporciones",level,mode)));expect(bank.length).toBe(450);
 const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g," ").trim();const visible=new Set(bank.map(q=>norm(q.prompt)));
 for(const task of [...route.lessons,...route.transfer])expect(visible.has(norm(task.prompt))).toBe(false);
 render(<SharedReview route={route} back={<a href="/?subtema=Proporciones">Volver a los juegos</a>}/>);fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();expect(screen.getByRole("link",{name:"Volver a los juegos"})).toHaveAttribute("href","/?subtema=Proporciones");
});
