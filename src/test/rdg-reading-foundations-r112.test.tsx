import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReadingFoundationMap} from "@/components/review/ReadingFoundationMap";
import {ReadingCellReview} from "@/components/review/ReadingCellReview";
import {IDEA_PRINCIPAL_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
afterEach(cleanup);
it("R112 builds four distinct relations, explains all errors, and supports voluntary reset without persistence",()=>{
 const before=JSON.stringify(localStorage);
 render(<ReadingFoundationMap/>);
 expect(screen.queryByRole("group",{name:"Decisiones del mapa de lectura"})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Explorar mapa de tema, idea y evidencias"}));
 const routine=screen.getByRole("complementary",{name:"Rutina de comprobación de la idea principal"});expect(within(routine).getAllByRole("listitem")).toHaveLength(3);expect(routine).toHaveTextContent("elimina afirmaciones no sustentadas");
 expect(screen.getByText(/El centro comunitario organiza un taller de reparación de bicicletas/)).toBeInTheDocument();
 const keys=[0,1,2,0];let paths=0;
 for(const [step,key] of keys.entries()){
  const opts=within(screen.getByRole("group",{name:"Decisiones del mapa de lectura"})).getAllByRole("button");
  for(const [i,b] of opts.entries())if(i!==key){fireEvent.click(b);expect(screen.getByText("Relaciones construidas: "+step+" de 4")).toBeInTheDocument();expect(b).not.toBeDisabled();paths++;}
  fireEvent.click(opts[key]);expect(screen.getByText("Relaciones construidas: "+(step+1)+" de 4")).toBeInTheDocument();expect(opts[key]).toBeDisabled();paths++;
  if(step<3)fireEvent.click(screen.getByRole("button",{name:"Construir siguiente vínculo"}));
 }
 expect(paths).toBe(12);expect(screen.getByText("Detalles → apoyan la idea, no la reemplazan.")).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Reconstruir mapa de lectura"}));
 expect(screen.getByText("Relaciones construidas: 0 de 4")).toBeInTheDocument();
 expect(JSON.stringify(localStorage)).toBe(before);
});
it("R112 integrated map is voluntary and unavailable during all three transfers",()=>{
 render(<ReadingCellReview route={IDEA_PRINCIPAL_ROUTE}/>);
 for(const t of IDEA_PRINCIPAL_ROUTE.lessons){
  expect(screen.getByRole("region",{name:"Fundamentos de la idea principal"})).toBeInTheDocument();
  for(const _ of t.bridge??[])fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
  const d=DISCOVERY[t.id];fireEvent.click(within(screen.getByRole("group",{name:"Relaciones conceptuales"})).getByRole("button",{name:d[1][d[2]]}));
  fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:t.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 }
 for(const t of IDEA_PRINCIPAL_ROUTE.transfer){
  expect(screen.queryByRole("region",{name:"Fundamentos de la idea principal"})).not.toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:t.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 }
 expect(screen.getByRole("status")).toHaveTextContent("Aciertos de transferencia: 3 de 3");
});
