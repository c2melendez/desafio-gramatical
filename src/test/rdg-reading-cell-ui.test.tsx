import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReadingCellReview} from "@/components/review/ReadingCellReview";
import {REVIEW_CANDIDATE_ROUTES} from "@/lib/rdg/reading-cell-candidates";
afterEach(cleanup);
for(const route of REVIEW_CANDIDATE_ROUTES){
 it(route.id+" guided discovery, all alternative feedback, independent transfer, restart",()=>{
  const tasks=[...route.lessons,...route.transfer];
  for(let target=0;target<tasks.length;target++)for(const choice of tasks[target].options){
   render(<ReadingCellReview route={route}/>);
   for(let i=0;i<=target;i++){
    const task=tasks[i],guided=i<route.lessons.length;
    const group=screen.getByRole("group",{name:"Alternativas"});
    if(guided){
     expect(within(group).getByRole("button",{name:task.answer,exact:true})).toBeDisabled();
     for(const step of task.bridge??[]){fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));expect(screen.getByText(step.text,{exact:true})).toBeInTheDocument()}
    }else expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
    const selected=i===target?choice:task.answer;
    fireEvent.click(within(group).getByRole("button",{name:selected,exact:true}));
    expect(screen.getByRole("status")).toHaveTextContent(selected===task.answer?task.explanation:task.errors[selected]);
    expect(within(group).getByRole("button",{name:task.answer,exact:true})).toBeDisabled();
    fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
   }
   if(target===tasks.length-1)expect(screen.getByRole("status")).toHaveTextContent("Aciertos de transferencia: "+(route.transfer.length-(choice===tasks[target].answer?0:1))+" de "+route.transfer.length);
   fireEvent.click(screen.getByRole("button",{name:"Reiniciar repaso"}));expect(screen.getByText("Actividad 1 de "+tasks.length)).toBeInTheDocument();cleanup();
  }
 },90000);
}
