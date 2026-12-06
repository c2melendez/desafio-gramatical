// R6 successor: reuse R5 implementation and data; historical hash-bound R5 remains unchanged until native successor activation.
import {useEffect,useRef,useState,type ReactNode} from "react";
import type {ReviewTask} from "@/lib/rdg/operations";
import {CHAPTERS,DECISIONS,R5_LESSONS,R5_EXAMPLES,R5_TRANSFER} from "@/lib/rdg/operations-r5";
import {balanceTransferOptions} from "./OperationsReview";
import {LearningBridge,MODE_CONNECTIONS} from "./LearningBridge";
const tile="tile bg-card text-left p-3 min-h-11";
function Visual({kind}:{kind:NonNullable<ReviewTask["visual"]>}){
 const [selected,setSelected]=useState<string[]>([]);
 const [position,setPosition]=useState(-4);
 const [movement,setMovement]=useState(0);
 const [operands,setOperands]=useState([31,11]);
 const [order,setOrder]=useState(["18 − 5","42 ÷ 7","6 × 3"]);
 const [reveal,setReveal]=useState(false);
 const [root,setRoot]=useState("");
 const [fractionStep,setFractionStep]=useState("");
 const toggle=(x:string)=>setSelected(old=>old.includes(x)?old.filter(y=>y!==x):[...old,x]);
 const move=(i:number,delta:number)=>setOrder(old=>{const next=[...old],j=i+delta;if(j<0||j>=next.length)return old;[next[i],next[j]]=[next[j],next[i]];return next;});
 if(kind==="line")return <div className="space-y-3">
  <p className="text-sm">Una posición negativa está a la izquierda de cero. Sumar una cantidad positiva mueve a la derecha; restarla mueve a la izquierda.</p>
  <svg role="img" aria-label={"Recta numérica de −10 a 10; posición actual "+position} viewBox="0 0 340 76" className="w-full max-w-md" >
   <path d="M10 33 H330" stroke="currentColor" strokeWidth="2"/>
   {Array.from({length:21},(_,i)=>i-10).map(n=><g key={n}><path d={"M"+(170+n*15)+" 28v10"} stroke="currentColor"/>{n%2===0&&<text x={170+n*15} y="53" textAnchor="middle" fontSize="10" fill="currentColor">{n}</text>}</g>)}
   <circle cx={170+position*15} cy="33" r="6" fill="currentColor"/><text x={170+position*15} y="19" textAnchor="middle" fontSize="12" fill="currentColor">{position}</text>
  </svg>
  <div className="flex flex-wrap gap-2">{[6,-3].map(d=><button key={d} className={tile} disabled={movement!== (d===6?0:1)} onClick={()=>{setPosition(n=>n+d);setMovement(n=>n+1);}}>{d>0?"+6":"−3"}</button>)}<button className={tile} onClick={()=>{setPosition(-4);setMovement(0);}}>Reiniciar recta</button></div>
  <p aria-live="polite">Posición actual: {position}. {movement===0?"Primero suma 6.":movement===1?"Ahora resta 3.":"Recorrido completo; compara la posición final con tu predicción."}</p>
 </div>;
 if(kind==="tree")return <div className="space-y-3">
  <p>Elige la primera operación de cada expresión. Un nodo hijo se resuelve antes de su padre.</p>
  {([{expr:"11 − 3 × 2",nodes:["11 − 3","3 × 2"]},{expr:"(11 − 3) × 2",nodes:["11 − 3","3 × 2"]}]).map((row,i)=><div key={row.expr} className="rounded-lg border border-foreground p-3 text-center space-y-2">
   <p className="font-bold">{row.expr}</p><div aria-hidden="true">↙ ↘</div><div className="grid grid-cols-2 gap-2">{row.nodes.map((x,j)=><button key={x} className={tile} aria-pressed={selected.includes(i+":"+j)} onClick={()=>setSelected(old=>[...old.filter(y=>!y.startsWith(i+":")),i+":"+j])}>{x}</button>)}</div>
   <p aria-live="polite" className="text-sm">{selected.some(x=>x.startsWith(i+":"))?(selected.includes(i+":"+(i===0?1:0))?"Bien: este nodo debe resolverse primero.":"Revisa: el paréntesis o la prioridad del producto determina el primer nodo."):"Selecciona un nodo."}</p>
  </div>)}
 </div>;
 if(kind==="sequence")return <div className="space-y-2"><p>Ordena los pasos: las operaciones de igual prioridad van de izquierda a derecha.</p><ol className="space-y-2">{order.map((x,i)=><li key={x} className="flex items-center flex-wrap gap-2 border border-foreground rounded-lg p-2"><span className="flex-1">{i+1}. {x}</span><button className={tile} aria-label={"Subir "+x} disabled={i===0} onClick={()=>move(i,-1)}>↑</button><button className={tile} aria-label={"Bajar "+x} disabled={i===order.length-1} onClick={()=>move(i,1)}>↓</button></li>)}</ol><p aria-live="polite">{order.join("|")==="42 ÷ 7|6 × 3|18 − 5"?"Secuencia válida: ya puedes terminar el cálculo.":"Comprueba el orden antes de calcular."}</p></div>;
 if(kind==="change")return <div className="space-y-2"><p>Modifica los datos en la tabla, no el resultado final.</p><div className="grid grid-cols-3 gap-2 text-center"><div>Primer sumando<br/><strong>{operands[0]}</strong><button className={tile+" w-full"} onClick={()=>setOperands(v=>[v[0]===31?28:31,v[1]])}> {operands[0]===31?"−3":"Deshacer"}</button></div><div>Segundo sumando<br/><strong>29</strong></div><div>Factor<br/><strong>{operands[1]}</strong><button className={tile+" w-full"} onClick={()=>setOperands(v=>[v[0],v[1]===11?13:11])}>{operands[1]===11?"+2":"Deshacer"}</button></div></div><p aria-live="polite" className="font-bold text-center">({operands[0]} + 29) × {operands[1]}</p></div>;
 if(kind==="distribution")return <div className="space-y-2"><p>Distribuye el factor en las dos ramas. Selecciona los términos que se cancelan entre sí.</p><button className={tile} onClick={()=>setReveal(v=>!v)} aria-expanded={reveal}>{reveal?"Ocultar distribución":"Ver las dos ramas"}</button>{reveal&&<><div className="text-center font-bold">7(12 − 5) − 7 × 12</div><div className="grid gap-2 sm:grid-cols-3">{["7 × 12","−7 × 5","−7 × 12"].map(x=><button key={x} className={tile} aria-pressed={selected.includes(x)} onClick={()=>toggle(x)}>{selected.includes(x)?"✓ ":""}{x}</button>)}</div><p aria-live="polite">{selected.length===2?(selected.includes("7 × 12")&&selected.includes("−7 × 12")?"Correcto: los productos opuestos se cancelan.":"Solo se cancelan términos de igual magnitud y signo opuesto."):"Marca los dos términos opuestos."}</p></>}</div>;
 return <div className="space-y-3"><p>El radical encierra 9/49. Escoge la raíz principal; debe ser no negativa.</p><div className="flex items-center gap-4 flex-wrap"><svg viewBox="0 0 98 98" className="w-28" role="img" aria-label="Cuadrado de siete por siete partes iguales: nueve celdas forman un cuadrado de lado tres séptimos">{Array.from({length:49},(_,i)=><rect key={i} x={(i%7)*14} y={Math.floor(i/7)*14} width="14" height="14" stroke="currentColor" strokeWidth=".6" fill={i%7<3&&Math.floor(i/7)<3?"currentColor":"none"}/>)}</svg><p className="text-sm">Área sombreada: 9/49. Lado: 3/7 de la unidad. Comprueba que (3/7)² = 9/49.</p></div><div className="flex flex-wrap gap-2">{["3/7","−3/7","9/7"].map(x=><button key={x} className={tile} aria-pressed={root===x} onClick={()=>setRoot(x)}>{x}</button>)}</div><p aria-live="polite">{root?(root==="3/7"?"Correcto: (3/7)² = 9/49.":"Comprueba el cuadrado y el signo no negativo."):""}</p><p>Una banda de siete partes iguales representa una unidad.</p><div className="grid grid-cols-7 border border-foreground rounded overflow-hidden" role="img" aria-label="Siete partes iguales, cinco marcadas: tres séptimos más dos séptimos">{Array.from({length:7},(_,i)=><span key={i} className={"border-r border-foreground text-center py-3 "+(i<5?"bg-success-soft":"bg-card")}>{i<3?"R":i<5?"+":"·"}</span>)}</div><p className="text-sm">R: tres séptimos de la raíz; +: dos séptimos añadidos. Ahora resta seis séptimos.</p><div className="flex flex-wrap gap-2">{["5/7 − 6/7","5/14 − 6/7"].map(x=><button key={x} className={tile} aria-pressed={fractionStep===x} onClick={()=>setFractionStep(x)}>{x}</button>)}</div><p aria-live="polite">{fractionStep?(fractionStep==="5/7 − 6/7"?"Correcto: conserva las unidades de séptimo.":"No sumes denominadores iguales."):""}</p></div>;
}

type Chapter=typeof CHAPTERS[number];
type Stage={kind:"chapter";chapter:Chapter}|{kind:"lesson";chapter:Chapter;task:ReviewTask}|{kind:"transfer";task:ReviewTask};
export const R6_STAGES:Stage[]=[...CHAPTERS.flatMap<Stage>(chapter=>[{kind:"chapter",chapter},...chapter.ids.map(id=>({kind:"lesson" as const,chapter,task:R5_LESSONS.find(t=>t.id===id)!}))]),...R5_TRANSFER.map(task=>({kind:"transfer" as const,task}))];
const STORE="adm-rdg-operations-r5-position";
function initial(){try{const n=Number(localStorage.getItem(STORE));return Number.isInteger(n)&&n>=0&&n<R6_STAGES.length?n:0;}catch{return 0;}}
function Guided({task,transfer,options,onChecked,onRetry}:{task:ReviewTask;transfer:boolean;options:readonly string[];onChecked:()=>void;onRetry:()=>void}){
 const [prediction,setPrediction]=useState<number|null>(null),[choice,setChoice]=useState(""),[checked,setChecked]=useState(false),[hint,setHint]=useState(false),[step,setStep]=useState(0),[model,setModel]=useState(false);
 const decision=DECISIONS[task.id];
 const feedback=useRef<HTMLDivElement>(null),first=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(checked)feedback.current?.focus()},[checked]);
 return <section aria-labelledby={"r5-"+task.id} className="card-ink bg-card p-4 space-y-4">
 <h2 id={"r5-"+task.id} className="text-xl font-black">{task.title}</h2>
 <p className="font-bold text-lg">{task.prompt}</p>
 {!transfer&&<><LearningBridge objectiveIds={task.objectiveIds}/><section aria-label="Descubrimiento" className="space-y-2"><h3 className="font-bold">Predice el procedimiento (opcional)</h3><p>{decision.question}</p><div role="group" aria-label="Decisión de razonamiento" className="grid gap-2">{decision.options.map((x,i)=><button className={tile} key={x} aria-pressed={prediction===i} onClick={()=>setPrediction(i)}>{x}</button>)}</div>{prediction!==null&&<p role="status">{prediction===decision.correct?"Correcto. ":"Reconsidera. "}{decision.why[prediction]}</p>}</section>
 {<section aria-label="Exploración opcional" className="space-y-2"><h3 className="font-bold">Explora antes o después de predecir</h3>{task.visual&&<><button className={tile} aria-expanded={model} onClick={()=>setModel(x=>!x)}>{model?"Ocultar representación":"Explorar representación"}</button>{model&&<Visual kind={task.visual}/>}</>}{task.bridge&&<><p>Si necesitas ayuda, revela un paso a la vez. Intenta anticiparlo antes de abrirlo.</p><ol className="space-y-2">{task.bridge.slice(0,step).map(s=><li key={s.label}><strong>{s.label}</strong><p>{s.text}</p></li>)}</ol><button className={tile} disabled={step>=task.bridge.length} onClick={()=>setStep(n=>n+1)}>Revelar siguiente paso</button></>}{task.hint&&<><button className={tile} aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?"Ocultar pista":"Necesito una pista"}</button>{hint&&<p>{task.hint}</p>}</>}</section>}</>}
 {<section aria-label="Resolver" className="space-y-2"><h3 className="font-bold">{transfer?"Resuelve sin ayuda":"Resuelve y verifica"}</h3><div role="group" aria-label="Respuestas" className="grid gap-2 sm:grid-cols-2">{options.map((x,i)=><button ref={i===0?first:undefined} key={x} disabled={checked} aria-pressed={choice===x} className={tile} onClick={()=>setChoice(x)}>{x}</button>)}</div>{!checked?<button className="tile bg-primary text-primary-foreground" disabled={!choice} onClick={()=>{setChecked(true);onChecked();}}>Comprobar</button>:<><div ref={feedback} tabIndex={-1} role="status" className="border rounded-lg p-3"><strong>{choice===task.answer?"Correcto":"Revisa el procedimiento"}</strong>{choice!==task.answer&&<p>{task.errors[choice]}</p>}<p>{task.explanation}</p></div>{!transfer&&<button className={tile} onClick={()=>{setChecked(false);setChoice("");onRetry();requestAnimationFrame(()=>first.current?.focus());}}>Intentar de nuevo</button>}</>}</section>}
 </section>;
}
export function OperationsReviewR6({back}:{back:ReactNode}){
 const [stage,setStage]=useState(0),[restored,setRestored]=useState(false),[attempted,setAttempted]=useState(false),[confirmSkip,setConfirmSkip]=useState(false);
 const [transferOptions]=useState(()=>balanceTransferOptions(R5_TRANSFER));
 const heading=useRef<HTMLHeadingElement>(null),current=R6_STAGES[stage];
 useEffect(()=>{setStage(initial());setRestored(true);},[]);
 useEffect(()=>{if(!restored)return;heading.current?.focus();try{localStorage.setItem(STORE,String(stage));}catch{/* optional storage */}},[stage,restored]);
 const go=(n:number)=>{setStage(Math.max(0,Math.min(R6_STAGES.length-1,n)));setAttempted(false);setConfirmSkip(false);};
 const next=()=>{if(current.kind!=="chapter"&&!attempted&&!confirmSkip){setConfirmSkip(true);return;}go(stage+1);};
 return <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-4">
 {back}<header><h1 ref={heading} tabIndex={-1} className="text-3xl font-black">Modo Repaso: Operaciones</h1><p>Comprende primero, practica después. Lee el objetivo, consulta fundamentos o explora cuando lo necesites; puedes predecir o resolver directamente. No hay puntaje ni límite de tiempo.</p><p>Se guarda tu posición en este dispositivo, no una estimación de dominio.</p></header>
 <nav aria-label="Competencias" className="flex flex-wrap gap-2">{CHAPTERS.map(c=><button className={tile} key={c.id} aria-current={current.kind!=="transfer"&&current.chapter.id===c.id?"step":undefined} onClick={()=>go(R6_STAGES.findIndex(s=>s.kind==="chapter"&&s.chapter.id===c.id))}>{c.title}</button>)}<button className={tile} aria-current={current.kind==="transfer"?"step":undefined} onClick={()=>go(R6_STAGES.findIndex(s=>s.kind==="transfer"))}>Transferencia</button></nav>
 <p role="status">Paso {stage+1} de {R6_STAGES.length}. {current.kind==="transfer"?"Transferencia autónoma":current.chapter.title}</p>
 {current.kind==="chapter"?<section className="card-ink bg-card p-4 space-y-3"><h2 className="text-xl font-black">{current.chapter.title}</h2><p><strong>Meta:</strong> {current.chapter.goal}</p><p><strong>Fundamento:</strong> {current.chapter.foundation}</p><h3 className="font-bold">Reglas y condiciones indispensables</h3><ol className="list-decimal pl-5 space-y-2">{current.chapter.rules.map(rule=><li key={rule}>{rule}</li>)}</ol><h3 className="font-bold">Ejemplos de consulta</h3><p>Abre solo el ejemplo que necesites; después explica qué regla justifica cada paso.</p>{R5_EXAMPLES.filter(e=>(current.chapter.examples as readonly string[]).includes(e.title)).map(e=><details key={e.title} className="border rounded p-3"><summary>{e.title}</summary><p>{e.text}</p></details>)}<LearningBridge objectiveIds={[current.chapter.id]}/><p>Continúa para comprobar que puedes tomar una decisión sin memorizar el ejemplo.</p></section>:<Guided key={current.task.id} task={current.task} transfer={current.kind==="transfer"} options={current.kind==="transfer"?transferOptions[current.task.id]:current.task.options} onChecked={()=>setAttempted(true)} onRetry={()=>setAttempted(false)}/>}
 {confirmSkip&&<p role="alert">Todavía no has comprobado una respuesta. Puedes intentarlo o saltar esta actividad; saltarla no demuestra aprendizaje.</p>}
 <div className="flex gap-2 flex-wrap"><button className={tile} onClick={()=>go(stage-1)} disabled={stage===0}>Anterior</button>{stage<R6_STAGES.length-1?<button className={tile} onClick={next}>{confirmSkip?"Saltar sin comprobar":"Siguiente"}</button>:back}<button className={tile} onClick={()=>go(0)}>Volver al inicio</button></div>
 <p>{MODE_CONNECTIONS} El repaso no acredita dominio por sí solo.</p></main>;
}
