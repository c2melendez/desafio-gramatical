import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReviewActivity,SharedReview} from "@/components/review/SharedReview";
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

it("keeps the answer selectable when a caller provides an invalid option transfer",()=>{
 const task=IDEA_REVIEW.lessons[0];
 render(<ReviewActivity task={task} options={[task.answer,...task.options.slice(1,3),"Respuesta inválida"]}/>);
 expect(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:task.answer,exact:true})).toBeInTheDocument();
});

it("clears a stale selection when transfer options change",()=>{
 const task=IDEA_REVIEW.lessons[0];
 const {rerender}=render(<ReviewActivity task={task}/>);
 fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:task.options[0],exact:true}));
 rerender(<ReviewActivity task={task} options={[task.answer,...task.options.slice(1,3),"Respuesta inválida"]}/>);
 expect(screen.getByRole("button",{name:"Comprobar"})).toBeDisabled();
});

it("keeps feedback identifiers unique when the same task is mounted twice",()=>{
 const task=IDEA_REVIEW.lessons[0];
 const {container}=render(<><ReviewActivity task={task}/><ReviewActivity task={task}/></>);
 const groups=screen.getAllByRole("group",{name:"Respuestas"});
 groups.forEach(group=>fireEvent.click(within(group).getByRole("button",{name:task.options[0],exact:true})));
 screen.getAllByRole("button",{name:"Comprobar"}).forEach(button=>fireEvent.click(button));
 const feedback=[...container.querySelectorAll<HTMLElement>("[data-testid=review-feedback]")];
 expect(new Set(feedback.map(node=>node.id)).size).toBe(2);
 groups.forEach((group,index)=>expect(within(group).getByRole("button",{name:task.options[0],exact:true})).toHaveAttribute("aria-describedby",feedback[index].id));
  expect(within(group).getByRole("button",{name:task.options[0],exact:true})).toHaveAttribute("aria-controls",feedback[index].id));
});

it("returns focus to the next actionable control after retry",()=>{
 const task=IDEA_REVIEW.lessons[0];
 render(<ReviewActivity task={task}/>);
 const group=screen.getByRole("group",{name:"Respuestas"});
 fireEvent.click(within(group).getByRole("button",{name:task.options[0],exact:true}));
 fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 fireEvent.click(screen.getByRole("button",{name:"Intentar de nuevo"}));
 expect(screen.getByRole("button",{name:"Comprobar"})).toHaveFocus();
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
