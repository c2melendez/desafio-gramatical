import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReviewActivity,SharedReview,balanceTransferOptions} from "@/components/review/SharedReview";
import {IDEA_REVIEW,CELL_REVIEW} from "@/lib/rdg/route-candidates-v80";
afterEach(cleanup);
for(const route of [IDEA_REVIEW,CELL_REVIEW]){
 it(route.title+" candidate: shared engine, optional aids, contextual exit and transfer without hints",()=>{
  render(<SharedReview route={route} back={<a href="/?return=1">Volver a los juegos</a>}/>);
  expect(screen.getByRole("heading",{name:"Modo Repaso: "+route.title})).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Necesito una pista"}));
  expect(screen.getByRole("button",{name:"Ocultar pista"})).toHaveAttribute("aria-expanded","true");
  fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
  fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
  expect(screen.queryByRole("button",{name:/pista/i})).not.toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Revelar siguiente paso"})).not.toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Comprobar"})).toBeDisabled();
  fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:route.transfer[0].answer,exact:true}));
  fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
  expect(screen.getByRole("status")).toHaveTextContent("¡Bien razonado!");
  expect(screen.queryByRole("button",{name:"Intentar de nuevo"})).not.toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Volver a los juegos"})).toHaveAttribute("href","/?return=1");
 });
 it(route.title+" candidate: every response path and individual feedback",()=>{
  for(const [transfer,tasks] of [[false,route.lessons],[true,route.transfer]] as const)for(const task of tasks){
   expect(new Set(task.options).size).toBe(4);
   for(const option of task.options){
    render(<ReviewActivity task={task} transfer={transfer}/>);
    fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));
    fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
    const status=screen.getByTestId("review-feedback");expect(status).toHaveAttribute("aria-atomic","true");expect(status).toHaveAttribute("tabindex","-1");expect(status).toHaveFocus();expect(status).toHaveTextContent(task.explanation);
    if(option===task.answer)expect(status).toHaveTextContent("¡Bien razonado!");
    else{expect(task.errors[option]).toBeTruthy();expect(status).toHaveTextContent(task.errors[option]);}
    cleanup();
   }
  }
 });
}


it("R43: retry returns keyboard focus to the first available answer",async()=>{
 const task=IDEA_REVIEW.lessons[0];
 const incorrect=task.options.find(option=>option!==task.answer)!;
 render(<ReviewActivity task={task}/>);
 const answers=within(screen.getByRole("group",{name:"Respuestas"}));
 const first=answers.getAllByRole("button")[0];
 fireEvent.click(answers.getByRole("button",{name:incorrect,exact:true}));
 fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 fireEvent.click(screen.getByRole("button",{name:"Intentar de nuevo"}));
 await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
 expect(first).toHaveFocus();
});

it("R42: transfer keys require a new inference rather than repeating the guided examples",()=>{
 const checks=[
  [IDEA_REVIEW,"IP-T2","Los grupos ajustan y revisan sus horarios para reducir conflictos por ruido.","persisten molestias"],
  [CELL_REVIEW,"CE-T1","Las células nuevas provienen de células preexistentes.","varias divisiones"],
  [CELL_REVIEW,"CE-T2","El microorganismo con envoltura nuclear presenta organización eucariota.","envoltura membranosa"],
  [CELL_REVIEW,"CE-T4","Puede ser una célula vegetal no fotosintética.","no cloroplastos visibles"]
 ] as const;
 for(const [route,id,expected,evidence] of checks){
  const task=route.transfer.find(x=>x.id===id)!;
  expect(task).toBeTruthy();expect(task.prompt).toContain(evidence);
  expect(task.answer).toBe(expected);
  expect(route.lessons.some(x=>x.prompt===task.prompt||x.answer===task.answer)).toBe(false);
  expect(task.options.filter(x=>x===expected)).toHaveLength(1);
  expect(Object.keys(task.errors).sort()).toEqual(task.options.filter(x=>x!==expected).sort());
  expect(task.bridge).toBeUndefined();expect(task.hint).toBeUndefined();
 }
 console.log("RDG_R42_TRANSFER "+JSON.stringify({routes:2,repaired:4,transferObjectives:7,semanticPass:0}));
});

it("SharedReview opt-in: restore only the stage, isolate route revisions, preserve default non-persistence",()=>{
 const key="rdg:test:idea:r1",other="rdg:test:idea:r2",back=<a href="/?return=1">Volver a los juegos</a>;
 try{
  localStorage.setItem("rdg-test-sentinel","keep");
  render(<SharedReview route={IDEA_REVIEW} back={back} progressKey={key}/>);
  fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
  expect(localStorage.getItem(key)).toBe(String(IDEA_REVIEW.lessons.length+1));
  fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:IDEA_REVIEW.transfer[0].answer,exact:true}));
  fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));cleanup();
  render(<SharedReview route={IDEA_REVIEW} back={back} progressKey={key}/>);
  expect(screen.getByText(IDEA_REVIEW.transfer[0].prompt)).toBeVisible();
  expect(screen.getByRole("button",{name:"Comprobar"})).toBeDisabled();
  expect(screen.queryByTestId("review-feedback")).not.toBeInTheDocument();cleanup();
  localStorage.setItem(other,"9999");
  render(<SharedReview route={IDEA_REVIEW} back={back} progressKey={other}/>);
  expect(screen.getByText(IDEA_REVIEW.lessons[0].prompt)).toBeVisible();cleanup();
  const before=JSON.stringify(localStorage);
  render(<SharedReview route={IDEA_REVIEW} back={back}/>);
  fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
  expect(JSON.stringify(localStorage)).toBe(before);
  expect(localStorage.getItem("rdg-test-sentinel")).toBe("keep");
 }finally{cleanup();for(const k of [key,other,"rdg-test-sentinel"])localStorage.removeItem(k);}
});

it("SharedReview transfer options: fail closed on duplicate ids and missing per-option feedback",()=>{
 const sample=IDEA_REVIEW.transfer[0];
 expect(()=>balanceTransferOptions([sample,sample])).toThrow(/Duplicate transfer task id/);
 const incomplete={...sample,errors:{...sample.errors}};
 const wrong=sample.options.find(option=>option!==sample.answer)!;
 delete (incomplete.errors as Record<string,string>)[wrong];
 expect(()=>balanceTransferOptions([incomplete])).toThrow(/Missing transfer distractor feedback/);
 expect(()=>balanceTransferOptions([{...sample,explanation:" " }])).toThrow(/Missing transfer explanation/);
});
it("SharedReview transfer distribution: at most one more key per position",()=>{
 const template=IDEA_REVIEW.transfer[0];
 const tasks=Array.from({length:11},(_,i)=>({...template,id:"unique-transfer-"+i}));
 const ordered=balanceTransferOptions(tasks,()=>0.5);
 const counts=[0,0,0,0];
 for(const task of tasks)counts[ordered[task.id].indexOf(task.answer)]++;
 expect(Math.max(...counts)-Math.min(...counts)).toBeLessThanOrEqual(1);
});

// Cross-curricular reuse checks use existing candidate assets; no new route, items or PASS.
import {INFERENCE_REVIEW} from "@/lib/rdg/inference-candidate";
import {CRITICAL_REVIEW} from "@/lib/rdg/critical-candidate";
import {PROPORTIONS_REVIEW} from "@/lib/rdg/proportions-candidate";
import {GENETICS_REVIEW} from "@/lib/rdg/genetics-candidate";

for(const route of [INFERENCE_REVIEW,CRITICAL_REVIEW,PROPORTIONS_REVIEW,GENETICS_REVIEW]){
 it(route.title+" cross-curricular reuse: guided aids, independent transfer and causal feedback",()=>{
  expect(route.lessons.length).toBeGreaterThan(0);
  expect(route.transfer.length).toBeGreaterThan(0);
  const ids=[...route.lessons,...route.transfer].map(t=>t.id);
  expect(new Set(ids).size).toBe(ids.length);
  for(const task of [...route.lessons,...route.transfer]){
   expect(task.options).toHaveLength(4);
   expect(new Set(task.options).size).toBe(4);
   expect(task.options.filter(option=>option===task.answer)).toHaveLength(1);
   for(const wrong of task.options.filter(option=>option!==task.answer))expect(task.errors[wrong]?.trim()).toBeTruthy();
  }
  render(<SharedReview route={route} back={<a href="/?return=1">Volver a los juegos</a>}/>);
  expect(screen.getByRole("heading",{name:"Modo Repaso: "+route.title})).toBeInTheDocument();
  const lesson=route.lessons[0];
  expect(screen.getByText(lesson.prompt)).toBeVisible();
  if(lesson.hint){
   fireEvent.click(screen.getByRole("button",{name:"Necesito una pista"}));
   expect(screen.getByText(lesson.hint)).toBeVisible();
  }
  fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
  const transfer=route.transfer[0];
  expect(screen.getByText(transfer.prompt)).toBeVisible();
  expect(screen.queryByRole("button",{name:/pista/i})).not.toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Revelar siguiente paso"})).not.toBeInTheDocument();
  const group=within(screen.getByRole("group",{name:"Respuestas"}));
  const wrong=transfer.options.find(option=>option!==transfer.answer)!;
  fireEvent.click(group.getByRole("button",{name:wrong,exact:true}));
  fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
  expect(screen.getByTestId("review-feedback")).toHaveTextContent(transfer.errors[wrong]);
  expect(screen.getByTestId("review-feedback")).toHaveFocus();
  expect(screen.queryByRole("button",{name:"Intentar de nuevo"})).not.toBeInTheDocument();
  cleanup();
 });
}
