import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
import {FRACTIONS_REVIEW,PERCENTAGES_REVIEW} from "@/lib/rdg/arithmetic-pilots";
import {mathM3Pool} from "@/lib/math-m3";
import {LEVELS,type Mode} from "@/lib/grammar";

afterEach(cleanup);
const gcd=(a:number,b:number):number=>b===0?a:gcd(b,a%b);
const reduced=([a,b]:number[])=>{const factor=gcd(a,b);return a/factor+"/"+b/factor;};
const higher=([a,b,c,d]:number[])=>a*d>c*b?a+"/"+b:c+"/"+d;
const difference=([a,b,c,d,e,f]:number[])=>String(a*c/b-d*f/e);
const variation=([initial,,final]:number[])=>{
 const delta=(final-initial)*100/initial;
 const direction=delta>0?"Aumento":"Disminución";
 return direction+" del "+String(Math.abs(delta)).replace(".",",")+" %";
};
const solve:Record<string,(n:number[])=>string>={
 "FR-A1":reduced,"FR-T1":reduced,
 "FR-A2":n=>"El recipiente con "+higher(n),"FR-T2":n=>"La bobina con "+higher(n),
 "FR-A3":difference,"FR-T3":difference,
 "FR-A4":([a,b,c,d,e,f])=>String(((a*d+c*b)*f)/(b*d*e)),
 "FR-T4":([a,b,c,d,e,f])=>String(((a*d-c*b)*f)/(b*d*e)),
 "FR-A5":([total,a,b,c,d])=>String(total*(b-a)*(d-c)/(b*d)),
 "FR-T5":([a,b,c,d,saldo])=>String(saldo*b*d/((b-a)*(d-c))),
 "FR-A6":([a,b,c,d,e,f])=>reduced([a*c*f+e*b*d,b*d*f]),
 "FR-T6":([a,b,c,d,e,f,g,h])=>reduced([a*c*f*h-e*g*b*d,b*d*f*h]),
 "PC-A6":([total,a,b])=>String(total-total*(a+b)/100),
 "PC-T6":([total,a,b])=>String(total-total*(a+b)/100),
 "PC-A7":([n,m,a,b])=>String((n*a+m*b)/(n+m)),
 "PC-T7":([n,a,m,b])=>String((n*a+m*b)/(n+m)),
 "PC-A8":([initial,current])=>String((initial-current)/current*100),
 "PC-T8":([target,current])=>String((target-current)/current*100),
 "PC-A4":([before,after])=>String(after-before),"PC-T4":([before,after])=>String(after-before),
 "PC-A5":([first,total,second])=>String(total*(100-first)*(100-second)/10000),
 "PC-T5":([total,first,second])=>String(total*(100+first)*(100-second)/10000),
 "PC-A1":([base,percent])=>String(base*percent/100),"PC-T1":([base,percent])=>String(base*percent/100),
 "PC-A2":([amount,percent])=>String(amount*100/(100-percent)),"PC-T2":([percent,amount])=>String(amount*100/(100+percent)),
 "PC-A3":variation,"PC-T3":variation,
};
const normalize=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").trim().replace(/\s+/g," ");
const modes:Mode[]=["clasificar","quiz","construir"];

const contexts = [
  [FRACTIONS_REVIEW, ["El archivo de fichas", "Las bobinas de hilo", "Los talleres de lámparas", "Las tiras de papel", "La reserva de pintura", "Las porciones de masa"]],
  [PERCENTAGES_REVIEW, ["Las invitaciones al evento", "El pedido de cajas", "Los préstamos de la biblioteca", "Las entregas a tiempo", "El registro del depósito", "Las plazas del encuentro", "Los envíos de dos días", "Las reservas de papel"]],
] as const;

for(const [route, titles] of contexts){
 it(route.title+" vincula su plan a las decisiones visibles y a un oráculo independiente",()=>{
  const p=JSON.parse(readFileSync("qa/certification/rdg/plans/MATEMATICAS-01-"+route.title+".json","utf8")).route_specs[0];
  expect(p.activities.map((a:{id:string;prompt:string})=>[a.id,a.prompt])).toEqual(route.lessons.map(q=>[q.id,q.prompt]));
  expect(p.transfer_tasks.map((a:{prompt:string;solution:string;objective_ids:string[]})=>[a.prompt,a.solution,a.objective_ids])).toEqual(route.transfer.map(q=>[q.prompt,q.answer,q.objectiveIds]));
  expect(p.activities.map((a:{objective_ids:string[]})=>a.objective_ids)).toEqual(route.lessons.map(q=>q.objectiveIds));
  expect(new Set(route.lessons.map(q=>q.options.indexOf(q.answer))).size).toBe(4);
  for(const [transfer,tasks] of [[false,route.lessons],[true,route.transfer]] as const)for(const task of tasks){
   const inputs=Array.from(task.prompt.matchAll(/\d+/g),q=>Number(q[0]));
   const expected=solve[task.id](inputs);
   expect(task.answer).toBe(expected);
   expect(task.options.filter(x=>x===expected)).toHaveLength(1);
   expect(new Set(task.options).size).toBe(4);
   expect(Object.keys(task.errors).sort()).toEqual(task.options.filter(x=>x!==expected).sort());
   for(const option of task.options){
    render(<ReviewActivity task={task} transfer={transfer}/>);
    const organizer=screen.queryByRole("region",{name:"Organizador de razonamiento"});
    if(transfer){
     expect(organizer).not.toBeInTheDocument();
     expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
    }else{
     expect(organizer).toHaveTextContent(task.bridge![0].text);
     expect(organizer).not.toHaveTextContent(task.bridge![1].text);
     fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso",exact:true}));
     expect(organizer).toHaveTextContent(task.bridge![1].text);
    }
    fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));
    fireEvent.click(screen.getByRole("button",{name:"Comprobar",exact:true}));
    expect(screen.getByTestId("review-feedback")).toHaveTextContent(option===expected?task.explanation:task.errors[option]);
    expect(screen.getByTestId("review-feedback")).toHaveFocus();
    cleanup();
   }
  }
 });
 it(route.title+" conserva la salida voluntaria y distingue el piloto del banco de Juegos",()=>{
  const bank=LEVELS.flatMap(level=>modes.flatMap(mode=>mathM3Pool("Aritmética",route.title,level,mode)));
  expect(bank).toHaveLength(450);
  const visible=new Set(bank.map(q=>normalize(q.prompt)));
  for(const task of [...route.lessons,...route.transfer])expect(visible.has(normalize(task.prompt))).toBe(false);
  render(<SharedReview route={route} back={<a href="/?subtema=aritmetica">Volver a los juegos</a>}/>);
  fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
  expect(screen.getByRole("link",{name:"Volver a los juegos"})).toHaveAttribute("href","/?subtema=aritmetica");
  for (const [index, title] of titles.entries()) {
   expect(screen.getByRole("heading", { name: title })).toBeVisible();
   expect(screen.queryByRole("region", { name: "Organizador de razonamiento" })).not.toBeInTheDocument();
   if (index < titles.length - 1) fireEvent.click(screen.getByRole("button", { name: "Siguiente", exact: true }));
  }
 });
}
