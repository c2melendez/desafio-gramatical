import {useState,useEffect,useRef} from "react";
import {ReviewConceptDiagram} from "./ReviewConceptDiagram";
import {ReadingFoundationMap} from "./ReadingFoundationMap";
import {CellApplicationLab} from "./CellApplicationLab";
import {CellFoundationMap} from "./CellFoundationMap";
import {IDEA_PRINCIPAL_ROUTE,CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
type Route=typeof IDEA_PRINCIPAL_ROUTE;
export function ReadingCellReview({route}:{route:Route}){
 const feedbackRef=useRef<HTMLDivElement>(null);
 const headingRef=useRef<HTMLHeadingElement>(null),moveFocus=useRef(false);
 const [decision,setDecision]=useState<number|null>(null);
 const [index,setIndex]=useState(0),[shown,setShown]=useState(0),[chosen,setChosen]=useState<string|null>(null),[score,setScore]=useState(0);
 const tasks=[...route.lessons,...route.transfer],task=tasks[index],guided=index<route.lessons.length;
 useEffect(()=>{if(chosen!==null)feedbackRef.current?.focus()},[chosen]);
 // The Continue button disappears on navigation; move focus to the newly
 // rendered task (or completion heading), never leave keyboard focus on body.
 useEffect(()=>{if(moveFocus.current){moveFocus.current=false;headingRef.current?.focus()}},[index]);
 const restart=()=>{if(index===0)headingRef.current?.focus();else moveFocus.current=true;setIndex(0);setShown(0);setChosen(null);setScore(0);setDecision(null)};
 const title=route.id===IDEA_PRINCIPAL_ROUTE.id?"Idea principal":"Célula";
 if(!task)return <section aria-label={"Repaso candidato: "+title}><h2 ref={headingRef} tabIndex={-1}>Transferencia completada</h2><p role="status">Aciertos de transferencia: {score} de {route.transfer.length}</p><button onClick={restart}>Reiniciar repaso</button></section>;
 const bridge=guided?(task.bridge??[]):[];
 const discovery=guided?DISCOVERY[task.id]:undefined;
 const revealed=!guided||shown===bridge.length;
 const ready=revealed&&(!discovery||decision===discovery[2]);
 return <section aria-label={"Repaso candidato: "+title} className="space-y-4">
  <h2 className="text-xl font-bold">{title} · {guided?"Descubrimiento guiado":"Transferencia inédita"}</h2>
  <p aria-live="polite">Actividad {index+1} de {tasks.length}</p><progress aria-label="Avance del repaso" value={index} max={tasks.length}/>
  {guided&&route.id===CELULA_ROUTE.id&&<><CellFoundationMap/><CellApplicationLab/></>}
  {guided&&route.id===IDEA_PRINCIPAL_ROUTE.id&&<ReadingFoundationMap/>}
  <h3 ref={headingRef} tabIndex={-1} className="font-bold">{task.title}</h3>
  <p>{task.prompt}</p>
  {guided&&bridge.length>0&&<section aria-label="Organizador de razonamiento" className="space-y-2">
   <ReviewConceptDiagram taskId={task.id} shown={shown}/>
   <ol className="grid gap-2 sm:grid-cols-2">{bridge.map((step,i)=><li key={step.label} className="rounded-lg border border-foreground p-3"><strong>{step.label}</strong><p>{i<shown?step.text:"Por explorar"}</p></li>)}</ol>
   <button className="tile bg-card" disabled={revealed||chosen!==null} onClick={()=>setShown(n=>Math.min(n+1,bridge.length))}>Revelar siguiente relación</button>
   {task.hint&&shown>0&&<p>{task.hint}</p>}
  </section>}
  {discovery&&revealed&&<section aria-label="Decisión conceptual" className="rounded-lg border border-foreground p-3 space-y-2"><h4 className="font-bold">{discovery[0]}</h4><div role="group" aria-label="Relaciones conceptuales" className="grid gap-2">{discovery[1].map((option,i)=><button key={option} className="tile bg-card text-left p-3" aria-pressed={decision===i} disabled={decision===discovery[2]} onClick={()=>setDecision(i)}>{option}</button>)}</div>{decision!==null&&<p aria-live="polite">{discovery[3][decision]}</p>}</section>}
  <div role="group" aria-label="Alternativas" className="grid gap-2">{task.options.map(option=><button key={option} className="tile bg-card text-left p-3" disabled={!ready||chosen!==null} onClick={()=>{setChosen(option);if(!guided&&option===task.answer)setScore(n=>n+1)}}>{option}</button>)}</div>
  {chosen!==null&&<div ref={feedbackRef} tabIndex={-1} role="status" aria-atomic="true" className="rounded-lg border border-foreground p-3"><strong>{chosen===task.answer?"Correcto":"Revisa tu decisión"}</strong><p>{chosen!==task.answer?task.errors[chosen]:task.explanation}</p>{chosen!==task.answer&&<p>{task.explanation}</p>}<button className="tile bg-card" onClick={()=>{moveFocus.current=true;setIndex(n=>n+1);setShown(0);setChosen(null);setDecision(null)}}>Continuar</button></div>}
  <button className="tile bg-card" onClick={restart}>Reiniciar repaso</button>
 </section>;
}
// Isolated previews: public route activation requires RDG_READY and local gates.
export function IdeaPrincipalReviewCandidate(){return <ReadingCellReview route={IDEA_PRINCIPAL_ROUTE}/>}
export function CelulaReviewCandidate(){return <ReadingCellReview route={CELULA_ROUTE}/>}
