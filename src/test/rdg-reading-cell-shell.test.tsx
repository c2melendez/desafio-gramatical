import {afterEach,expect,it} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import {ReadingCellCandidateShell,resolveReviewCandidate} from "@/components/review/ReadingCellCandidateShell";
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
