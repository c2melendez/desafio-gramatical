import {useEffect,useRef,useState} from "react";
import type {ReviewTask} from "@/lib/rdg/operations";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";

const tile="tile bg-card text-left p-3 min-h-11";
// Balance answer positions across a transfer session without changing any stimulus or key.
export function balanceTransferOptions(tasks:readonly ReviewTask[], random:()=>number=Math.random):Record<string,readonly string[]> {
 const shuffled=<T,>(values:readonly T[])=>{
  const result=[...values];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
 };
 const slots=shuffled(tasks.map((_,i)=>i%4));
 const order:Record<string,readonly string[]>={};
 tasks.forEach((task,i)=>{
  if(task.options.length!==4||new Set(task.options).size!==4||!task.options.includes(task.answer))throw Error("Invalid transfer options: "+task.id);
  const options=shuffled(task.options.filter(x=>x!==task.answer));
  options.splice(slots[i],0,task.answer);
  order[task.id]=options;
 });
 return order;
}
function Visual({kind}:{kind:NonNullable<ReviewTask["visual"]>}){
 const [selected,setSelected]=useState<string[]>([]);
 const [position,setPosition]=useState(-4);
 const [operands,setOperands]=useState([31,11]);
 const [order,setOrder]=useState(["18 − 5","42 ÷ 7","6 × 3"]);
 const [reveal,setReveal]=useState(false);
 const [root,setRoot]=useState("");
 const [thirds,setThirds]=useState("");
 const toggle=(x:string)=>setSelected(old=>old.includes(x)?old.filter(y=>y!==x):[...old,x]);
 const move=(i:number,delta:number)=>setOrder(old=>{const next=[...old],j=i+delta;if(j<0||j>=next.length)return old;[next[i],next[j]]=[next[j],next[i]];return next;});
 if(kind==="line")return <div className="space-y-3">
  <p className="text-sm">Una posición negativa está a la izquierda de cero. Sumar una cantidad positiva mueve a la derecha; restarla mueve a la izquierda.</p>
  <svg role="img" aria-label={"Recta numérica de −10 a 10; posición actual "+position} viewBox="0 0 340 76" className="w-full max-w-md" >
   <path d="M10 33 H330" stroke="currentColor" strokeWidth="2"/>
   {Array.from({length:21},(_,i)=>i-10).map(n=><g key={n}><path d={"M"+(170+n*15)+" 28v10"} stroke="currentColor"/>{n%2===0&&<text x={170+n*15} y="53" textAnchor="middle" fontSize="10" fill="currentColor">{n}</text>}</g>)}
   <circle cx={170+position*15} cy="33" r="6" fill="currentColor"/><text x={170+position*15} y="19" textAnchor="middle" fontSize="12" fill="currentColor">{position}</text>
  </svg>
  <div className="flex flex-wrap gap-2">{[6,-3].map(d=><button key={d} className={tile} disabled={position+d>10||position+d< -10} onClick={()=>setPosition(n=>n+d)}>{d>0?"+6":"−3"}</button>)}<button className={tile} onClick={()=>setPosition(-4)}>Reiniciar recta</button></div>
  <p aria-live="polite">Posición actual: {position}</p>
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
 return <div className="space-y-3"><p>El radical encierra 9/49. Escoge la raíz principal; debe ser no negativa.</p><div className="flex items-center gap-4 flex-wrap"><svg viewBox="0 0 98 98" className="w-28" role="img" aria-label="Cuadrado de siete por siete partes iguales: nueve celdas forman un cuadrado de lado tres séptimos">{Array.from({length:49},(_,i)=><rect key={i} x={(i%7)*14} y={Math.floor(i/7)*14} width="14" height="14" stroke="currentColor" strokeWidth=".6" fill={i%7<3&&Math.floor(i/7)<3?"currentColor":"none"}/>)}</svg><p className="text-sm">Área sombreada: 9/49. Lado: 3/7 de la unidad. Comprueba que (3/7)² = 9/49.</p></div><div className="flex flex-wrap gap-2">{["3/7","−3/7","9/7"].map(x=><button key={x} className={tile} aria-pressed={root===x} onClick={()=>setRoot(x)}>{x}</button>)}</div><p aria-live="polite">{root?(root==="3/7"?"Correcto: (3/7)² = 9/49.":"Comprueba el cuadrado y el signo no negativo."):""}</p><p>Una banda de siete partes iguales representa una unidad.</p><div className="grid grid-cols-7 border border-foreground rounded overflow-hidden" role="img" aria-label="Siete partes iguales, cinco marcadas: tres séptimos más dos séptimos">{Array.from({length:7},(_,i)=><span key={i} className={"border-r border-foreground text-center py-3 "+(i<5?"bg-success-soft":"bg-card")}>{i<3?"R":i<5?"+":"·"}</span>)}</div><p className="text-sm">R: tres séptimos de la raíz; +: dos séptimos añadidos. Ahora resta seis séptimos.</p><div className="flex flex-wrap gap-2">{["5/7 − 6/7","5/14 − 6/7"].map(x=><button key={x} className={tile} aria-pressed={thirds===x} onClick={()=>setThirds(x)}>{x}</button>)}</div><p aria-live="polite">{thirds?(thirds==="5/7 − 6/7"?"Correcto: conserva las unidades de séptimo.":"No sumes denominadores iguales."):""}</p></div>;
}
function Bridge({steps}:{steps:NonNullable<ReviewTask["bridge"]>}){
 const [visible,setVisible]=useState(1);
 return <section aria-label="Organizador de razonamiento" className="space-y-2"><p>Conecta los pasos del procedimiento.</p><ol className="space-y-2">{steps.map((s,i)=><li key={s.label} className="rounded-lg border border-foreground p-3"><strong>{i+1}. {s.label}</strong>{i<visible?<p className="mt-1">{s.text}</p>:<p className="text-sm text-muted-foreground">Paso por explorar</p>}</li>)}</ol><button className={tile} disabled={visible>=steps.length} onClick={()=>setVisible(n=>Math.min(steps.length,n+1))}>Revelar siguiente paso</button><p aria-live="polite" className="text-sm">{visible} de {steps.length} pasos visibles</p></section>;
}
// Guided retrieval of the decision behind the existing worked examples; optional, unscored.
export const SYNTHESIS_DECISIONS = [
  {
    "title": "Divisor agrupado",
    "question": "En 84 ÷ (5 + 7), ¿qué representa el divisor completo?",
    "options": [
      "5",
      "5 + 7",
      "84 + 7"
    ],
    "correct": 1,
    "feedback": [
      "El 5 es solo una parte del divisor.",
      "El paréntesis completo es el divisor: primero suma 5 y 7, luego divide.",
      "84 es el dividendo, no parte del divisor."
    ]
  },
  {
    "title": "Saldo con dos compras",
    "question": "Tienes L 200; compras seis artículos a L 7 y otro por L 20. ¿Qué expresión representa lo que queda?",
    "options": [
      "200 − 6 × 7 + 20",
      "(200 − 6) × 7 − 20",
      "200 − (6 × 7 + 20)"
    ],
    "correct": 2,
    "feedback": [
      "El último gasto también reduce el saldo.",
      "Seis es la cantidad de artículos, no un gasto en lempiras.",
      "Suma los dos gastos y resta el total del saldo inicial."
    ]
  },
  {
    "title": "Cajas restantes y cambio por caja",
    "question": "De 12 cajas con 8 piezas, retiras 3 cajas y agregas 2 piezas por caja restante. ¿Qué expresión modela el nuevo total?",
    "options": [
      "(12 − 3) × (8 + 2)",
      "12 × 8 − 3 + 2",
      "(12 − 3) × 8 + 2"
    ],
    "correct": 0,
    "feedback": [
      "Primero cambia la cantidad de cajas y luego las piezas de cada caja.",
      "Mezclas cajas con piezas; las unidades deben conservarse.",
      "Solo agregas dos piezas en total, pero el aumento es por cada caja."
    ]
  },
  {
    "title": "Dos flujos independientes",
    "question": "Entran 4 paquetes de 9 unidades y salen 2 de 5. ¿Cómo representas el cambio neto?",
    "options": [
      "(4 − 2) × (9 − 5)",
      "4 × 9 − 2 × 5",
      "4 × 9 + 2 × 5"
    ],
    "correct": 1,
    "feedback": [
      "Los paquetes de entrada y salida tienen tamaños distintos: calcula cada flujo por separado.",
      "Multiplica cada flujo y resta el total que sale.",
      "La salida se resta, no se suma."
    ]
  },
  {
    "title": "Raíz, producto y resta",
    "question": "En √49 + 4 × 3 − 5, ¿qué valores debes obtener antes de sumar y restar?",
    "options": [
      "49 y 12",
      "7 y 7",
      "7 y 12"
    ],
    "correct": 2,
    "feedback": [
      "√49 no es 49: busca su raíz principal.",
      "4 × 3 es 12, no 4 + 3.",
      "La raíz principal y el producto tienen prioridad sobre suma y resta."
    ]
  },
  {
    "title": "Diferencia con factor común",
    "question": "¿Qué expresión conserva 15 × 6 − (15 − 4) × 6 al extraer el factor común?",
    "options": [
      "[15 − (15 − 4)] × 6",
      "(15 − 15 − 4) × 6",
      "15 − (15 − 4)"
    ],
    "correct": 0,
    "feedback": [
      "El factor 6 multiplica la diferencia de ambos términos completos.",
      "Al quitar el paréntesis precedido por menos, cambia también el signo de −4.",
      "Falta mantener el factor 6."
    ]
  },
  {
    "title": "Raíz racional y diferencia agrupada",
    "question": "En √(4/25) − (3/5 − 1/10), ¿cuál es el paso equivalente en décimos?",
    "options": [
      "4/10 − 6/10 − 1/10",
      "4/10 − (6/10 − 1/10)",
      "2/10 − (3/10 − 1/10)"
    ],
    "correct": 1,
    "feedback": [
      "Al distribuir la resta externa, el último término pasa a positivo.",
      "Convierte la raíz a 2/5 y conserva la agrupación al pasar a décimos.",
      "Cambiar solo el denominador altera el valor de la fracción."
    ]
  },
  {
    "title": "Factor y raíz racional",
    "question": "En 2 × (√(9/100) − 1/5) + 1/10, ¿cuál es el valor del paréntesis?",
    "options": [
      "2/10",
      "4/10",
      "1/10"
    ],
    "correct": 2,
    "feedback": [
      "2/10 es el sustraendo equivalente, no la diferencia.",
      "No sumes ni dupliques el grupo antes de resolverlo.",
      "La raíz es 3/10 y 1/5 equivale a 2/10; la diferencia es 1/10."
    ]
  },
  {
    "title": "Productos distintos",
    "question": "Para 9 × (4 − 2) − 2 × (4 + 2), ¿cuál es el paso correcto tras resolver los paréntesis?",
    "options": [
      "18 − 12",
      "18 + 12",
      "18 − 8 + 4"
    ],
    "correct": 0,
    "feedback": [
      "Los productos son 18 y 12; se resta el segundo completo.",
      "El signo entre los productos es una resta.",
      "Al distribuir el signo exterior, también se resta 2 × 2."
    ]
  },
  {
    "title": "Raíz, producto y cociente agrupado",
    "question": "En 15 − √25 × 2 + (10 − 4) ÷ 3, ¿cuál es el paso tras resolver raíz, grupo, producto y cociente?",
    "options": [
      "(15 − 5) × 2 + 2",
      "15 − 10 + 2",
      "15 − 10 + 6"
    ],
    "correct": 1,
    "feedback": [
      "No agrupes 15 − 5 antes del producto.",
      "√25 × 2 vale 10 y (10 − 4) ÷ 3 vale 2.",
      "Falta dividir el grupo entre 3."
    ]
  },
  {
    "title": "Raíz y productos racionales",
    "question": "En √(4/81) + 2 × (1/9) − 5/18, ¿qué expresión usa dieciochavos correctamente?",
    "options": [
      "2/18 + 2/18 − 5/18",
      "4/18 + 2/18 − 5/18",
      "4/18 + 4/18 − 5/18"
    ],
    "correct": 2,
    "feedback": [
      "Convertir novenos a dieciochavos requiere multiplicar numerador y denominador por 2.",
      "El producto 2 × 1/9 también equivale a 4/18.",
      "La raíz y el producto valen ambos 2/9, equivalentes a 4/18."
    ]
  }
] as const;
function SynthesisDecision({decision}:{decision:typeof SYNTHESIS_DECISIONS[number]}){
 const [chosen,setChosen]=useState<number|null>(null);
 return <section aria-label={"Decisión guiada: "+decision.title} className="rounded-lg border border-foreground p-3 space-y-2">
  <p className="font-bold">{decision.question}</p>
  <div role="group" aria-label="Elige el paso correcto" className="grid gap-2">{decision.options.map((option,i)=><button key={option} className={tile} aria-pressed={chosen===i} onClick={()=>setChosen(i)}>{option}</button>)}</div>
  {chosen!==null&&<p role="status" className="text-sm">{chosen===decision.correct?"Correcto. ":"Revisa el procedimiento. "}{decision.feedback[chosen]}</p>}
  <p className="text-xs text-muted-foreground">Puedes probar otra opción o consultar el ejemplo completo sin penalización.</p>
 </section>;
}
function Task({task,transfer=false,options=task.options}:{task:ReviewTask;transfer?:boolean;options?:readonly string[]}){
 const [choice,setChoice]=useState("");
 const [checked,setChecked]=useState(false);
 const [hint,setHint]=useState(false);
 const feedback=useRef<HTMLElement>(null);
 const firstOption=useRef<HTMLButtonElement>(null);
 const correct=choice===task.answer;
 useEffect(()=>{if(checked)feedback.current?.focus()},[checked]);
 const retry=()=>{setChecked(false);setChoice("");requestAnimationFrame(()=>firstOption.current?.focus());};
 return <section aria-labelledby={"task-"+task.id} className="card-ink bg-card p-4 sm:p-6 space-y-4">
  <h2 id={"task-"+task.id} className="text-2xl font-black">{task.title}</h2>
  {!transfer&&task.visual&&<Visual kind={task.visual}/>}
  {!transfer&&task.bridge&&<Bridge steps={task.bridge}/>}
  <p className="font-bold text-lg">{task.prompt}</p>
  {!transfer&&task.hint&&<><button className={tile} onClick={()=>setHint(v=>!v)} aria-expanded={hint}>{hint?"Ocultar pista":"Necesito una pista"}</button>{hint&&<p className="bg-accent/40 rounded p-3">{task.hint}</p>}</>}
  <div role="group" aria-label="Respuestas" className="grid grid-cols-1 sm:grid-cols-2 gap-2">{options.map(x=><button key={x} className={tile+(choice===x?" ring-2 ring-primary":"")} disabled={checked} aria-pressed={choice===x} ref={x===options[0]?firstOption:undefined} onClick={()=>setChoice(x)}>{choice===x?"✓ ":""}{x}</button>)}</div>
  {!checked?<button className="tile w-full bg-primary text-primary-foreground" disabled={!choice} onClick={()=>setChecked(true)}>Comprobar</button>:<><section ref={feedback} tabIndex={-1} role="status" aria-atomic="true" data-testid="operations-feedback" className={"rounded-lg border-2 border-foreground p-3 space-y-2 "+(correct?"bg-success-soft":"bg-destructive-soft")}><p className="font-bold">{correct?"¡Bien razonado!":"Revisa este paso"}</p><p>{!correct&&task.errors[choice]}</p><p>{task.explanation}</p></section>{!transfer&&<button className={tile} onClick={retry}>Intentar de nuevo</button>}</>}
 </section>;
}
export function OperationsReview({back}:{back:React.ReactNode}){
 const [stage,setStage]=useState(0);
 const heading=useRef<HTMLHeadingElement>(null);
 const lessons=OPERATIONS_ROUTE.lessons,transfer=OPERATIONS_ROUTE.transfer,summary=lessons.length,firstTransfer=summary+1,total=firstTransfer+transfer.length;
 // The initial SSR view is a lesson; randomized transfer options are only rendered after navigation.
 const [transferOptions]=useState(()=>balanceTransferOptions(transfer));
 useEffect(()=>heading.current?.focus(),[stage]);
 const change=(n:number)=>setStage(Math.max(0,Math.min(total-1,n)));
 return <main id="contenido-principal" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 space-y-5">
  <div>{back}</div><header className="space-y-2"><p className="text-sm font-bold text-primary">Matemáticas · Aritmética</p><h1 ref={heading} tabIndex={-1} className="text-3xl font-black">Modo Repaso: Operaciones</h1><p>Aprende a decidir qué calcular primero, cambiar datos, distribuir factores y combinar raíces y fracciones. Sin puntaje ni tiempo límite.</p></header>
  <nav aria-label="Etapas de aprendizaje" className="flex flex-wrap gap-2">{[{label:"Fundamentos",n:0},{label:"Procedimientos",n:2},{label:"Síntesis",n:summary},{label:"Transferencia",n:firstTransfer}].map(x=><button key={x.label} className={tile} aria-current={stage===x.n?"step":undefined} onClick={()=>change(x.n)}>{x.label}</button>)}</nav>
  {stage<summary?<Task key={lessons[stage].id} task={lessons[stage]}/>:stage===summary?<section className="card-ink bg-card p-4 space-y-4"><h2 className="text-2xl font-black">Conecta las reglas</h2><ol className="space-y-2"><li>1. Agrupaciones: resuelve primero el contenido agrupado.</li><li>2. Potencias y raíces: respeta el alcance de cada operador.</li><li>3. Productos y divisiones: de izquierda a derecha.</li><li>4. Sumas y restas: de izquierda a derecha.</li></ol><p>Los signos se conservan. Los denominadores deben ser compatibles antes de sumar o restar.</p><section aria-label="Condiciones y contraejemplos" className="rounded-lg border border-foreground p-3 space-y-2"><h3 className="font-bold">Comprueba los límites de las reglas</h3><p>0 ÷ 9 = 0, pero 9 ÷ 0 no está definido: ningún número multiplicado por cero da nueve.</p><p>√0 = 0. √(−9) no tiene valor real porque ningún cuadrado real es negativo. √9 = 3: la raíz principal no es ±3.</p><p>Si los denominadores son distintos, transforma primero a fracciones equivalentes con denominador común.</p></section>{OPERATIONS_ROUTE.workedExamples.map(e=>{const decision=SYNTHESIS_DECISIONS.find(d=>d.title===e.title);return <div key={e.title} className="space-y-2">{decision&&<SynthesisDecision decision={decision}/>}<details className="border border-foreground rounded p-3"><summary className="font-bold cursor-pointer">{e.title}: ver ejemplo resuelto</summary><p className="mt-2">{e.text}</p></details></div>;})}<p>Ahora prueba casos nuevos sin ayudas reveladoras.</p></section>:<Task key={transfer[stage-firstTransfer].id} task={transfer[stage-firstTransfer]} options={transferOptions[transfer[stage-firstTransfer].id]} transfer/>}
  <div className="flex items-center justify-between flex-wrap gap-3"><button className={tile} onClick={()=>change(stage-1)} disabled={stage===0}>Anterior</button><span aria-live="polite" className="text-sm">{stage+1} de {total} · {stage>=firstTransfer?"Transferencia":"Aprendizaje"}</span>{stage<total-1?<button className="tile bg-primary text-primary-foreground" onClick={()=>change(stage+1)}>Siguiente</button>:back}</div>
  <p className="text-xs text-muted-foreground">Puedes volver a los juegos en cualquier momento. El repaso no altera tu historial ni acredita dominio.</p>
 </main>;
}
