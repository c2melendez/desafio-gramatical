import {useState} from "react";
// Original worked examples, never scored or included in transfer.
const example="El taller de costura del centro comunitario recupera prendas dañadas. Enseña a colocar parches y a cambiar cierres para prolongar su uso.";
const nodes=[
 {id:"tema",label:"Tema",question:"¿De qué asunto habla el texto?",options:["La reparación de prendas","La duración de todas las prendas","Los cierres de metal"],key:0,why:["Identifica el asunto común a las acciones del taller.","No se habla de todas las prendas ni de su duración exacta.","Es un detalle; el material de los cierres no se especifica."],relation:"Asunto: reparación de prendas."},
 {id:"idea",label:"Idea principal",question:"¿Qué se afirma sobre ese asunto?",options:["El taller vende prendas nuevas.","El taller enseña a reparar prendas para prolongar su uso.","Los cierres son el único problema."],key:1,why:["El texto describe recuperación, no venta.","Integra la acción de enseñar a reparar y su finalidad.","Reduce el texto a una técnica y añade exclusividad."],relation:"Proposición central: reparación para prolongar el uso."},
 {id:"detalle",label:"Evidencias",question:"¿Qué dato respalda la idea central sin sustituirla?",options:["El taller cerró sus puertas.","Todos dejaron de comprar ropa.","Enseña a colocar parches y cambiar cierres."],key:2,why:["No se menciona un cierre del taller.","Prolongar el uso no implica que todos dejen de comprar.","Son ejemplos concretos de las técnicas de reparación."],relation:"Detalles → apoyan la idea, no la reemplazan."},
 {id:"limite",label:"Fidelidad",question:"¿Qué límite debe respetar la síntesis?",options:["No afirmar que se eliminan todos los residuos textiles.","Afirmar que nadie compra ropa nueva.","Asegurar que todas las prendas se reparan."],key:0,why:["El propósito de prolongar el uso no prueba eliminación total de residuos.","El texto no informa hábitos de compra de todos.","El texto no garantiza reparación universal."],relation:"Alcance: no añadir resultados no demostrados."}
] as const;
export function ReadingFoundationMap(){
 const [open,setOpen]=useState(false),[step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null);
 const node=nodes[step],done=choice===node.key;
 return <section aria-label="Fundamentos de la idea principal" className="rounded-lg border border-foreground p-3 space-y-3">
 <button className="tile bg-card w-full text-left" aria-expanded={open} onClick={()=>setOpen(x=>!x)}>{open?"Cerrar mapa de lectura":"Explorar mapa de tema, idea y evidencias"}</button>
 {open&&<><p>{example}</p><aside aria-label="Rutina de comprobación de la idea principal" className="rounded border p-2"><h4 className="font-bold">Comprueba tu síntesis</h4><ol className="list-decimal pl-5"><li>Identifica de quién o de qué habla el fragmento.</li><li>Formula en una oración lo más importante que afirma.</li><li>Contrasta esa oración con los datos y elimina afirmaciones no sustentadas.</li></ol></aside><ol aria-label="Mapa construido" className="grid gap-2 sm:grid-cols-2">{nodes.map((n,i)=><li key={n.id} className="rounded border p-2"><strong>{n.label}</strong><p>{i<step||(i===step&&done)?n.relation:"Por descubrir"}</p></li>)}</ol>
 <p aria-live="polite">Relaciones construidas: {step+(done?1:0)} de {nodes.length}</p>
 <h4 className="font-bold">{node.question}</h4><div role="group" aria-label="Decisiones del mapa de lectura" className="grid gap-2">{node.options.map((o,i)=><button key={o} className="tile bg-card text-left" aria-pressed={choice===i} disabled={done} onClick={()=>setChoice(i)}>{o}</button>)}</div>
 {choice!==null&&<p aria-live="polite">{node.why[choice]}</p>}
 {done&&step<nodes.length-1&&<button className="tile bg-card" onClick={()=>{setStep(s=>s+1);setChoice(null)}}>Construir siguiente vínculo</button>}
 <button className="tile bg-card" onClick={()=>{setStep(0);setChoice(null)}}>Reconstruir mapa de lectura</button></>}
 </section>;
}
