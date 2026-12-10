import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReadingCellReview} from "@/components/review/ReadingCellReview";
import {REVIEW_CANDIDATE_ROUTES} from "@/lib/rdg/reading-cell-candidates";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
afterEach(cleanup);
for(const route of REVIEW_CANDIDATE_ROUTES)it(route.id+" progressive visual organizer, focus and no transfer cues",()=>{
 render(<ReadingCellReview route={route}/>);
 for(const task of route.lessons){
  expect(screen.getByRole("img",{name:/0 de .* relaciones visibles/})).toBeInTheDocument();
  for(let i=0;i<task.bridge!.length;i++){
   fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
   expect(screen.getByRole("img",{name:new RegExp((i+1)+" de "+task.bridge!.length+" relaciones visibles")})).toBeInTheDocument();
  }
  const d=DISCOVERY[task.id];fireEvent.click(within(screen.getByRole("group",{name:"Relaciones conceptuales"})).getByRole("button",{name:d[1][d[2]],exact:true}));
  fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:task.answer,exact:true}));
  expect(screen.getByRole("status")).toHaveFocus();
  fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 }
 expect(screen.queryByRole("img")).not.toBeInTheDocument();
 expect(screen.queryByRole("region",{name:"Decisión conceptual"})).not.toBeInTheDocument();
 expect(screen.queryByRole("button",{name:"Revelar siguiente relación"})).not.toBeInTheDocument();
});
