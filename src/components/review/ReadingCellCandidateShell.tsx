import type {ReactNode} from "react";
import type {StudySelection} from "@/lib/study-context";
import {CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {MAIN_IDEA_REVIEW} from "@/lib/rdg/main-idea-review";
import {ReadingCellReview} from "./ReadingCellReview";
export function resolveReviewCandidate(selection:StudySelection){
 if(selection.area==="espanol"&&selection.tema==="Comprensión lectora"&&selection.subtema==="Idea principal")return MAIN_IDEA_REVIEW;
 if(selection.area==="naturales"&&selection.tema==="Biología"&&selection.subtema==="Célula")return CELULA_ROUTE;
 return null;
}
// Deliberately not wired into public navigation until the individual RDG gates pass.
export function ReadingCellCandidateShell({selection,back}:{selection:StudySelection;back:ReactNode}){
 const route=resolveReviewCandidate(selection);if(!route)return null;
 return <main id="contenido-principal" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 space-y-5">{back}<header><h1 className="text-3xl font-black">Modo Repaso: {selection.subtema}</h1><p>Aprende a tu ritmo, sin tiempo límite. El repaso no cambia tu historial ni tus logros.</p></header><ReadingCellReview key={route.id} route={route}/>{back}</main>;
}
