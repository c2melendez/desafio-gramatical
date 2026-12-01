import type {ReactNode} from "react";
import {OperationsReview} from "./OperationsReview";
import {ReadingCellReview} from "./ReadingCellReview";
import {SharedReview} from "./SharedReview";
import {IDEA_PRINCIPAL_ROUTE,CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {INFERENCE_REVIEW} from "@/lib/rdg/inference-candidate";
import {CRITICAL_REVIEW} from "@/lib/rdg/critical-candidate";
import {GENETICS_REVIEW} from "@/lib/rdg/genetics-candidate";

// Release validation branch: these routes require individual G-REPASO
// evidence before this branch can be merged. No RDG_READY is granted here.
export const REVIEW_SCOPES=[
 ["matematicas","Aritmética","Operaciones","operations"],
 ["espanol","Comprensión lectora","Idea principal","idea"],
 ["espanol","Comprensión lectora","Inferencias","inference"],
 ["espanol","Comprensión lectora","Lectura crítica","critical"],
 ["naturales","Biología","Célula","cell"],
 ["naturales","Biología","Genética","genetics"],
] as const;
type ReviewKind=typeof REVIEW_SCOPES[number][3];
export function reviewKind(area:string,topic:string,subtopic:string):ReviewKind|undefined {
 return REVIEW_SCOPES.find(([a,t,s])=>a===area&&t===topic&&s===subtopic)?.[3];
}
export function ReviewEntry({kind,back}:{kind:ReviewKind;back:ReactNode}){
 if(kind==="operations")return <OperationsReview back={back}/>;
 if(kind==="idea"||kind==="cell"){
  const title=kind==="idea"?"Idea principal":"Célula";
  return <main id="contenido-principal" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 space-y-5">
   {back}<header><h1 className="text-3xl font-black">Modo Repaso: {title}</h1>
   <p>Explora las relaciones, comprueba tus decisiones y aplica lo aprendido a situaciones nuevas. Sin puntaje de juego ni tiempo límite.</p></header>
   <ReadingCellReview key={kind} route={kind==="idea"?IDEA_PRINCIPAL_ROUTE:CELULA_ROUTE}/>
   {back}<p className="text-xs text-muted-foreground">El repaso no modifica tus logros ni acredita dominio.</p>
  </main>;
 }
 return <SharedReview key={kind} route={kind==="inference"?INFERENCE_REVIEW:kind==="critical"?CRITICAL_REVIEW:GENETICS_REVIEW} back={back}/>;
}
