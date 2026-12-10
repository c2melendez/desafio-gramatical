import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReadingCellCandidateShell,resolveReviewCandidate} from "@/components/review/ReadingCellCandidateShell";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
import {supportsReview} from "@/lib/rdg/operations";
import type {StudySelection} from "@/lib/study-context";
afterEach(cleanup);
const selections:StudySelection[]=[{area:"espanol",tema:"Comprensión lectora",subtema:"Idea principal",modo:"quiz",nivel:"avanzado"},{area:"naturales",tema:"Biología",subtema:"Célula",modo:"construir",nivel:"intermedio"}];
for(const s of selections)it(s.subtema+" candidate shell preserves contextual return without activating public route",()=>{
 const before=JSON.stringify(localStorage);const href="/?"+new URLSearchParams(s).toString();
 render(<ReadingCellCandidateShell selection={s} back={<a href={href}>Volver a los juegos</a>}/>);
 expect(screen.getByRole("heading",{name:"Modo Repaso: "+s.subtema})).toBeInTheDocument();
 for(const link of screen.getAllByRole("link",{name:"Volver a los juegos"}))expect(link).toHaveAttribute("href",href);
 expect(JSON.stringify(localStorage)).toBe(before);
 expect(resolveReviewCandidate({...s,subtema:"Operaciones"})).toBeNull();
 expect(supportsReview(s.area,s.tema,s.subtema)).toBe(false);
});

const idea = selections[0];
const target = "Cómo conservar y organizar las fotografías familiares";
const cases = [
 ["Cómo proteger del deterioro las fotografías familiares", "Le falta la propuesta de ordenarlas por fecha"],
 ["Cómo ordenar por fecha las fotografías familiares", "Le falta la recomendación de protegerlas del deterioro"],
 ["Cómo conservar y digitalizar las fotografías familiares", "añade la digitalización"],
 [target, "El título reúne ambas ideas"],
];
for(const [title,feedback] of cases)it("IP-T3 explica la cobertura de «"+title+"»",()=>{
 const route=resolveReviewCandidate(idea)!;
 render(<ReadingCellCandidateShell selection={idea} back={null}/>);
 const choices=()=>within(screen.getByRole("group",{name:"Alternativas"}));
 const continueReview=()=>fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 for(const task of route.lessons){
  for(const _ of task.bridge??[])fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
  const [,,key]=DISCOVERY[task.id];
  fireEvent.click(within(screen.getByRole("group",{name:"Relaciones conceptuales"})).getAllByRole("button")[key]);
  fireEvent.click(choices().getByRole("button",{name:task.answer,exact:true}));
  continueReview();
 }
 for(const task of route.transfer.slice(0,-1)){
  fireEvent.click(choices().getByRole("button",{name:task.answer,exact:true}));
  continueReview();
 }
 expect(screen.getByRole("heading",{name:"Una síntesis para el taller"})).toBeVisible();
 expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
 expect(screen.queryByRole("status")).not.toBeInTheDocument();
 fireEvent.click(choices().getByRole("button",{name:title,exact:true}));
 expect(screen.getByRole("status")).toHaveTextContent(title===target?"Correcto":"Revisa tu decisión");
 expect(screen.getByRole("status")).toHaveTextContent(feedback);
 continueReview();
 expect(screen.getByRole("status")).toHaveTextContent(title===target?"3 de 3":"2 de 3");
});
