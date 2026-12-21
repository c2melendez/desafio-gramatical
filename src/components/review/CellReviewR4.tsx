import {natural} from "@/Natural";
// R4 successor: reuse R3 implementation and data; historical hash-bound R2/R3 remains unchanged until native successor activation.
import {useEffect,useRef,useState,type ReactNode} from "react";
import type {ReviewTask} from "@/lib/rdg/operations";
import {CELL_CHAPTERS,CELL_R2_LESSONS,CELL_R2_TRANSFER} from "@/lib/rdg/cell-review-r2";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
import {CELL_APPLICATIONS} from "./CellApplicationLab";
import {CellFoundationMap} from "./CellFoundationMap";
import {CellAnatomyExplorer} from "./CellAnatomyExplorer";
import {CELL_R3_DISCOVERY,CELL_R3_WORKED,CELL_R3_GUIDES} from "@/lib/rdg/cell-review-r3";
import {ReviewConceptDiagram} from "./ReviewConceptDiagram";
import {balanceTransferOptions} from "./OperationsReview";
import {LearningBridge,MODE_CONNECTIONS} from "./LearningBridge";
const tile="tile bg-card text-left p-3 min-h-11";
const tissueEvidenceTransfer: ReviewTask = {
  id: "CE-T4-R4",
  objectiveIds: ["CE-04"],
  title: "Distinguir lo observado en dos tejidos",
  prompt: "Se examinan dos tejidos del mismo tallo joven. En ambos se observan células con núcleo y pared de celulosa. Una técnica validada para ambos tejidos detecta cloroplastos solo en las células del tejido exterior. ¿Qué conclusión respalda esa comparación?",
  options: [
    "Ambos tejidos pueden fotosintetizar por igual, pues comparten las estructuras observadas en toda la muestra.",
    "Solo en el tejido exterior se detectó la estructura fotosintética; la actividad de ambos tejidos sigue sin medirse.",
    "El tejido interior corresponde a otro tipo celular, pues los cloroplastos identifican el origen vegetal.",
    "El tejido exterior realiza el proceso a mayor velocidad, como demuestra la señal que detecta los cloroplastos.",
  ],
  answer: "Solo en el tejido exterior se detectó la estructura fotosintética; la actividad de ambos tejidos sigue sin medirse.",
  explanation: "En este modelo vegetal, detectar cloroplastos identifica la estructura asociada a la fotosíntesis. Ambos tejidos pertenecen al mismo tallo, pero compartir pared y núcleo no implica compartir cloroplastos. La detección de una estructura no mide su actividad.",
  errors: {
    "Ambos tejidos pueden fotosintetizar por igual, pues comparten las estructuras observadas en toda la muestra.": "La pared y el núcleo se observan en ambos tejidos. Ninguno de esos rasgos permite confirmar que los dos tengan cloroplastos.",
    "El tejido interior corresponde a otro tipo celular, pues los cloroplastos identifican el origen vegetal.": "Ambos tejidos proceden del mismo tallo. La ausencia de cloroplastos en las células observadas no cambia su procedencia.",
    "El tejido exterior realiza el proceso a mayor velocidad, como demuestra la señal que detecta los cloroplastos.": "La técnica informa si la estructura se detecta. Para comparar velocidades habría que medir la actividad fotosintética en condiciones comparables.",
  },
};
// Replace the weak R4 decision in place to preserve saved positions and keep R2 intact.
export const CELL_R4_TRANSFER:readonly ReviewTask[]=[
  ...CELL_R2_TRANSFER.map(task => task.id === "CE-T4" ? tissueEvidenceTransfer : task),
  ...[
  {
    "id": "CE-T5-R4",
    "objectiveIds": [
      "CE-01"
    ],
    "title": "El caso de las algas unicelulares",
    "prompt": "Se desea estudiar si la salinidad del medio afecta la proliferación de un alga unicelular. ¿Qué comparación permite investigar ese factor con mayor rigor?",
    "options": [
      "Cultivos equivalentes al inicio, con distinta salinidad e iluminación y la misma duración total",
      "Cultivos equivalentes al inicio, con distinta salinidad y las demás condiciones controladas",
      "Cultivos de distinta salinidad con iluminación controlada y sin datos de partida",
      "Cultivos equivalentes al inicio, con igual salinidad y distinto tiempo de observación"
    ],
    "answer": "Cultivos equivalentes al inicio, con distinta salinidad y las demás condiciones controladas",
    "explanation": "La variable que se compara es la salinidad. Igualar las demás condiciones y registrar el estado inicial permite evaluar su efecto sobre la proliferación, sin atribuirlo a iluminación o tiempo.",
    "errors": {
      "Cultivos equivalentes al inicio, con distinta salinidad e iluminación y la misma duración total": "La iluminación también cambia; no se aísla la salinidad.",
      "Cultivos de distinta salinidad con iluminación controlada y sin datos de partida": "Sin conocer los recuentos iniciales, una diferencia final podría existir desde el comienzo. Mantener la iluminación no resuelve esa duda.",
      "Cultivos equivalentes al inicio, con igual salinidad y distinto tiempo de observación": "La salinidad no cambia; se compara la duración."
    }
  },
  {
    "id": "CE-T6-R4",
    "objectiveIds": [
      "CE-03"
    ],
    "title": "Reconstruir contribuciones de ATP",
    "prompt": "Un ensayo mide dos contribuciones de ATP. Antes de intervenir, el total es 54 unidades, de las cuales 16 corresponden a otras vías no mitocondriales. Después, el total es 42 unidades y la contribución mitocondrial es 26. ¿Qué reconstrucción es compatible con los datos?",
    "options": [
      "La contribución mitocondrial inicial era 38 y las otras vías después aportan 16",
      "La contribución mitocondrial inicial era 16 y las otras vías después aportan 26",
      "Las otras vías aportan 12 unidades después y la mitocondria no cambia",
      "La contribución mitocondrial inicial era 54 y las otras vías después aportan 42"
    ],
    "answer": "La contribución mitocondrial inicial era 38 y las otras vías después aportan 16",
    "explanation": "Antes: 54 − 16 = 38 de aporte mitocondrial. Después: 42 − 26 = 16 de otras vías. Las otras vías medidas permanecen constantes y la contribución mitocondrial disminuye 12 unidades.",
    "errors": {
      "La contribución mitocondrial inicial era 16 y las otras vías después aportan 26": "Confunde la contribución no mitocondrial inicial con la mitocondrial y el aporte mitocondrial posterior con las otras vías.",
      "Las otras vías aportan 12 unidades después y la mitocondria no cambia": "12 es la disminución total y mitocondrial, no el aporte posterior de otras vías.",
      "La contribución mitocondrial inicial era 54 y las otras vías después aportan 42": "Confunde cada total con una de sus contribuciones."
    }
  }
]];
type Chapter=typeof CELL_CHAPTERS[number];
type Stage={kind:"chapter";chapter:Chapter}|{kind:"guided";chapter:Chapter;task:ReviewTask}|{kind:"transfer";task:ReviewTask};
function application(i:number,chapter:Chapter):ReviewTask{
 const [title,prompt,options,answer,reasons,relation]=CELL_APPLICATIONS[i];
 return {id:"CE-R2-APP-"+i,objectiveIds:[chapter.id],title,prompt,options,answer:options[answer],explanation:reasons[answer]+" "+relation,errors:Object.fromEntries(options.map((o,j)=>[o,reasons[j]]).filter(([o])=>o!==options[answer])),hint:"Identifica la relación entre estructura, proceso y evidencia observada antes de elegir."};
}
export const CELL_R4_STAGES:Stage[]=[...CELL_CHAPTERS.flatMap<Stage>(chapter=>[{kind:"chapter",chapter},...CELL_R2_LESSONS.filter(t=>t.objectiveIds.includes(chapter.id)).map(task=>({kind:"guided" as const,chapter,task})),...chapter.applications.map(i=>({kind:"guided" as const,chapter,task:application(i,chapter)}))]),...CELL_R4_TRANSFER.map(task=>({kind:"transfer" as const,task}))];
const STORE="adm-rdg-celula-uni-r2-position";
const firstTransfer=CELL_R4_STAGES.findIndex(s=>s.kind==="transfer");
function restore(store=STORE){try{const raw=localStorage.getItem(store);if(raw===null)return 0;const n=Number(raw);return Number.isInteger(n)&&n>=0&&n<CELL_R4_STAGES.length?n:0;}catch{return 0;}}
// Controlled conceptual model, not a quantitative simulation. Change one
// observation while holding the other traits constant, then infer its meaning.
function CellComparison({objective,visual=false}:{objective:string;visual?:boolean}){
 const [changed,setChanged]=useState(false),[prediction,setPrediction]=useState<string|null>(null);
 const nuclear=objective==="CE-02";
 const names=nuclear?["Procariota típica","Eucariota típica"]:["Menor turgencia","Mayor turgencia"];
 const expected=changed?names[1]:names[0];
 const description=nuclear?(changed?"ADN dentro de envoltura nuclear; membrana y ribosomas presentes.":"ADN en nucleoide sin envoltura; membrana y ribosomas presentes."):(changed?"Mayor volumen vacuolar; pared intacta.":"Menor volumen vacuolar; pared intacta.");
 return <section aria-label="Modelo de contraste" className="border rounded p-3 space-y-2">
 <h3 className="font-bold">{nuclear?"Contrasta la envoltura nuclear":"Contrasta el estado hídrico"}</h3>
 <p>{visual&&nuclear?"Compara dos modelos distintos. Alternar el dibujo no convierte una bacteria en una célula eucariota.":"Modelo conceptual, no a escala ni simulación cuantitativa. Cambia solo la condición indicada y predice su efecto."}</p>
 <svg role="img" aria-label={description} viewBox="0 0 300 120" className="w-full max-w-sm"><rect x="35" y="12" width="230" height="96" rx={nuclear?44:10} fill="none" stroke="currentColor" strokeWidth="3"/>{nuclear?<><path d="M105 60 Q120 30 142 55 T180 60 T145 82" fill="none" stroke="currentColor" strokeWidth="3"/>{changed&&<ellipse cx="145" cy="60" rx="55" ry="34" fill="none" stroke="currentColor" strokeWidth="2"/>}{[65,85,215,235].map(x=><circle key={x} cx={x} cy="52" r="3" fill="currentColor"/>)}</>:<><rect x="43" y="20" width="214" height="80" rx="8" fill="none" stroke="currentColor" strokeDasharray="4 3"/><rect x={changed?65:120} y={changed?30:44} width={changed?170:60} height={changed?60:32} rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2"/></>}</svg>
 <p role="status">{description}</p><button className={tile} aria-pressed={changed} onClick={()=>{setChanged(x=>!x);setPrediction(null)}}>{nuclear?(visual?"Comparar el otro modelo":"Cambiar condición de envoltura"):"Cambiar estado hídrico"}</button>
 <div role="group" aria-label="Predicción del modelo" className="flex flex-wrap gap-2">{names.map(n=><button key={n} className={tile} aria-pressed={prediction===n} onClick={()=>setPrediction(n)}>{n}</button>)}</div>
 {prediction!==null&&<p role="status">{prediction===expected?"Correcto: ":"Reconsidera: "}{nuclear?"la envoltura del genoma distingue estos dos modelos; los rasgos compartidos permanecen.":"el estado del agua vacuolar afecta la presión interna sin exigir pérdida de pared."}</p>}
 </section>;
}
function TissueComparison(){
 return <figure aria-label="Dos dibujos del tejido" className="rounded border p-2"><svg role="img" aria-label="Tejido A: cuatro células pequeñas. Tejido B: cuatro células de mayor tamaño." viewBox="0 0 320 140" className="w-full max-w-lg bg-white rounded">
 <g fill="#0f172a" fontSize="13" fontWeight="bold" textAnchor="middle"><text x="75" y="18">Tejido A</text><text x="240" y="18">Tejido B</text></g>
 {[0,1].map(group=><g key={group}>{[0,1,2,3].map(i=><g key={i}><rect x={(group?180:38)+(i%2)*(group?51:31)} y={30+Math.floor(i/2)*(group?51:31)} width={group?49:29} height={group?49:29} rx="6" fill="#fde68a" stroke="#92400e" strokeWidth="2"/><circle cx={(group?180:38)+(i%2)*(group?51:31)+(group?24.5:14.5)} cy={30+Math.floor(i/2)*(group?51:31)+(group?24.5:14.5)} r={group?7:5} fill="#7c3aed"/></g>)}</g>)}
 </svg><figcaption>Ambos dibujos contienen cuatro células. En B cada célula ocupa más espacio. Esquema, no a escala.</figcaption></figure>;
}
function WorkedRepresentation({objective,step}:{objective:Chapter["id"];step:number}){
 if(objective==="CE-02")return <svg role="img" aria-label="Comparación: nucleoide sin envoltura y ADN dentro de núcleo delimitado" viewBox="0 0 320 140" className="w-full max-w-lg rounded bg-white">
 <g fill="#0f172a" textAnchor="middle" fontSize="13"><text x="80" y="17">Modelo A: bacteria</text><text x="240" y="17">Modelo B: animal típico</text></g><rect x="15" y="32" width="130" height="90" rx="45" fill="#ecfeff" stroke="#0e7490" strokeWidth="3"/><ellipse cx="240" cy="77" rx="64" ry="48" fill="#fff1d6" stroke="#b45309" strokeWidth="3"/><circle cx="240" cy="77" r="27" fill="#ddd6fe" stroke="#6d28d9" strokeWidth={step>=1?5:2}/><path d="M48 77 Q65 46 89 77 T109 76 T68 91" fill="none" stroke="#7c3aed" strokeWidth={step>=1?4:2}/><path d="M224 77 Q236 55 248 77 T254 88" fill="none" stroke="#7c3aed" strokeWidth="3"/>{[30,120,195,285].map(x=><circle key={x} cx={x} cy="77" r="3" fill="#334155"/>)}
 </svg>;
 if(objective==="CE-03")return <svg role="img" aria-label={["Ribosoma asociado al retículo rugoso","Proteína en el retículo rugoso","Proteína en el aparato de Golgi","Vesícula junto a la membrana"][step]} viewBox="0 0 320 120" className="w-full max-w-lg rounded bg-white">
 {[30,110,190,270].map((x,i)=><g key={i} opacity={i<=step?1:0.35}><rect x={x-27} y="40" width="54" height="60" rx="8" fill={i===step?"#fef3c7":"#f1f5f9"} stroke={i===step?"#92400e":"#64748b"} strokeWidth={i===step?3:1.5}/>{i===0?<><circle cx={x} cy="68" r="10" fill="#334155"/><path d="M10 79 h40" stroke="#2563eb" strokeWidth="3"/></>:i===1?<path d="M92 58 q18 -12 36 0 M92 70 q18 -12 36 0 M92 82 q18 -12 36 0" fill="none" stroke="#2563eb" strokeWidth="4"/>:i===2?<path d="M172 58 q18 12 36 0 M172 70 q18 12 36 0 M172 82 q18 12 36 0" fill="none" stroke="#a21caf" strokeWidth="4"/>:<><circle cx="267" cy="70" r="12" fill="#f9a8d4" stroke="#9d174d" strokeWidth="2"/><path d="M288 46 v48" stroke="#0e7490" strokeWidth="3"/></>}{i===step&&<circle cx={x} cy="87" r="4" fill="#be123c"/>}<text x={x} y="112" textAnchor="middle" fill="#0f172a" fontSize="10">{["Ribosoma","Retículo","Golgi","Vesícula"][i]}</text></g>)}
 <path d="M60 70 h10 m-4 -4 l4 4 -4 4 M140 70 h10 m-4 -4 l4 4 -4 4 M220 70 h10 m-4 -4 l4 4 -4 4" fill="none" stroke="#334155" strokeWidth="2"/>
 </svg>;
 if(objective==="CE-04")return <svg role="img" aria-label={step===2?"Menor volumen vacuolar y pared intacta":"Vacuola central y pared intacta"} viewBox="0 0 320 140" className="w-full max-w-lg rounded bg-white">
 <rect x="75" y="15" width="170" height="110" rx="10" fill="#ecfccb" stroke="#3f6212" strokeWidth={step===0?8:5}/><rect x="86" y="26" width="148" height="88" rx="6" fill="#fef9c3" stroke="#15803d" strokeWidth="2"/><rect x={step===2?133:100} y={step===2?47:35} width={step===2?54:120} height={step===2?45:70} rx="10" fill="#bae6fd" stroke="#0369a1" strokeWidth={step===1?4:2}/><text x="160" y="72" textAnchor="middle" fill="#0f172a" fontSize="12">Vacuola</text><text x="20" y="25" fill="#0f172a" fontSize="12">Pared</text><path d="M55 23 H75" stroke="#3f6212" strokeWidth="2"/>
 </svg>;
 return null;
}

function CellWorkedExample({objective}:{objective:Chapter["id"]}){
 const ex=CELL_R3_WORKED[objective],[step,setStep]=useState(0);
 return <section aria-label="Ejemplo resuelto" className="rounded-xl border p-3 space-y-3">
 <h3 className="font-bold">Ejemplo resuelto: {ex.title}</h3>
 {objective==="CE-01"&&<svg role="img" aria-label={["Una célula madre","Célula en división","Dos células descendientes"][step]} viewBox="0 0 300 100" className="w-full max-w-sm bg-white rounded">
 {step===0?<circle cx="150" cy="50" r="32" fill="#fef3c7" stroke="#92400e" strokeWidth="3"/>:step===1?<path d="M150 30 C92 -12 65 76 122 84 Q150 85 150 70 Q150 85 178 84 C235 76 208 -12 150 30Z" fill="#fef3c7" stroke="#92400e" strokeWidth="3"/>:<g>{[105,195].map(x=><circle key={x} cx={x} cy="50" r="30" fill="#fef3c7" stroke="#92400e" strokeWidth="3"/>)}</g>}
 {(step===0?[150]:step===1?[124,176]:[105,195]).map(x=><circle key={x} cx={x} cy="50" r="9" fill="#a78bfa"/>)}</svg>}
 {objective!=="CE-01"&&<WorkedRepresentation objective={objective} step={step}/>}
 <ol aria-label="Secuencia del ejemplo" className="grid gap-2 sm:grid-cols-2">{ex.steps.map(([label,detail],i)=><li key={label} className={"rounded border p-3 "+(i===step?"border-primary border-2":"")}><strong>{label}</strong><p>{i<=step?detail:"Siguiente paso"}</p></li>)}</ol>
 <p aria-live="polite">Paso {step+1} de {ex.steps.length}.</p>
 {step===ex.steps.length-1&&<p><strong>Regla:</strong> {ex.rule}</p>}
 <div className="flex flex-wrap gap-2"><button className={tile} disabled={step===0} onClick={()=>setStep(s=>s-1)}>Paso anterior del ejemplo</button><button className={tile} disabled={step===ex.steps.length-1} onClick={()=>setStep(s=>s+1)}>Siguiente paso del ejemplo</button></div>
 </section>;
}
// PC CE-01: teach biological organization explicitly before the learner
// encounters a new assessment. This example is not a reserved question.
const CELL_SCALE_LEVELS=[
 {name:"Célula",example:"Una célula muscular del estómago",detail:"Es una unidad estructural y funcional: tiene organización celular y realiza actividades como la contracción."},
 {name:"Tejido",example:"Tejido muscular de la pared del estómago",detail:"Células organizadas y sus componentes cooperan en una función, como la contracción del tejido. Entre las células hay una matriz extracelular que les da soporte. Por ejemplo, una fibra de colágeno producida por una célula forma parte del tejido, pero carece de membrana y citoplasma propios. Por eso la fibra no es otra célula."},
 {name:"Órgano",example:"Estómago",detail:"Distintos tejidos, entre ellos muscular y epitelial, cooperan para que el órgano cumpla sus funciones."},
 {name:"Organismo",example:"Persona",detail:"Los órganos y sistemas cooperan en un organismo pluricelular. Una levadura unicelular, en cambio, realiza sus funciones vitales en una sola célula."}
] as const;
function CellOrganizationScale(){
 const [selected,setSelected]=useState(0);
 const level=CELL_SCALE_LEVELS[selected];
 return <section aria-label="Niveles de organización biológica" className="rounded-lg border p-3 space-y-2">
  <h3 className="font-bold">De una célula a un organismo</h3>
  <p>Explora la organización de un ser humano. Las flechas representan relaciones entre niveles, no tamaños ni una transformación de una célula en un órgano.</p>
  <ol aria-label="Escala biológica" className="grid gap-2 sm:grid-cols-2">
   {CELL_SCALE_LEVELS.map((item,i)=><li key={item.name}><button className={tile+" w-full"} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.name}</button>{i<CELL_SCALE_LEVELS.length-1&&<span aria-hidden="true"> ↓</span>}</li>)}
  </ol>
  <div role="status" className="border rounded p-3"><strong>{level.example}</strong><p>{level.detail}</p></div>
  <p>La organización de un ser unicelular no requiere tejidos ni órganos. El mapa muestra una jerarquía propia de organismos pluricelulares con esos niveles.</p>
 </section>;
}
// Minimal prerequisite bridges required by the existing game oracles.
// Qualitative, original examples; no reserved stimuli or new assessed steps.
const osmosisBridge={label:"Ósmosis y turgencia",structure:"Membrana selectiva, vacuola y pared vegetal",normal:"En la ósmosis el agua atraviesa una membrana selectiva. En un medio isotónico no hay una tendencia neta de entrada o salida de agua por diferencia de concentración de solutos efectivos. Si el exterior tiene más solutos no permeables (medio hipertónico), puede salir agua, cuando las demás condiciones son comparables.",change:"Al salir agua puede reducirse el volumen vacuolar y la presión de turgencia aunque la pared permanezca intacta.",limit:"La dirección descrita supone solutos no permeables y condiciones comparables; no predice cantidades ni velocidad."} as const;
const CELL_MICRO_BRIDGES={
 "CE-03":[
  {label:"Gradiente de protones",structure:"Membrana interna de la mitocondria",normal:"La cadena respiratoria ayuda a mantener una diferencia de concentración de protones a ambos lados de la membrana interna mitocondrial. Esa diferencia forma parte del gradiente que almacena energía; el flujo de protones por la ATP sintasa contribuye a formar ATP.",change:"Inhibir la cadena respiratoria o disipar el gradiente puede reducir la diferencia; por ello puede disminuir el aporte mitocondrial de ATP. No se deduce que la glucólisis se detenga.",limit:"Se representa la relación, no las cantidades ni las reacciones moleculares."},
  {label:"Lumen del retículo",structure:"Espacio interior delimitado por la membrana del retículo rugoso",normal:"Una cadena destinada a secreción puede entrar en ese espacio mientras se sintetiza. Allí comienza parte de su procesamiento.",change:"Un problema de entrada al lumen altera la vía secretora aunque otras proteínas todavía se fabriquen en el citosol.",limit:"No todas las proteínas entran al retículo."},
  osmosisBridge,
  {label:"Transporte selectivo",structure:"Proteínas de la membrana plasmática",normal:"Distintas sustancias pueden atravesar la membrana por vías diferentes. Para comparar dos vías, mide el paso de cada sustancia durante el mismo tiempo y mantén las demás condiciones constantes.",change:"Si disminuye el paso de una sustancia y el de otra se mantiene, el efecto observado es selectivo. La segunda medición permite descartar una interrupción total del intercambio.",limit:"Los flujos por sí solos no identifican una proteína concreta ni demuestran que todas las demás vías funcionen."}
 ],
 "CE-04":[
  {label:"Tilacoides",structure:"Membranas internas del cloroplasto",normal:"Contienen pigmentos y maquinaria que captan energía luminosa para la fotosíntesis.",change:"Si se altera la captación útil de luz en los tilacoides, puede disminuir la fotosíntesis sin que se detenga directamente la respiración mitocondrial.",limit:"No se estudian aquí todas las reacciones de la fotosíntesis."},
  osmosisBridge
 ]
} as const;
function CellMicroBridges({objective}:{objective:"CE-03"|"CE-04"}){
 const [active,setActive]=useState(0),[changed,setChanged]=useState(false);
 const cases=CELL_MICRO_BRIDGES[objective],item=cases[active];
 return <details className="rounded-lg border p-3 space-y-2">
  <summary className="cursor-pointer min-h-11 font-bold">Aclarar términos de las aplicaciones</summary>
  <section aria-label="Puentes de estructura y función" className="space-y-2">
   <p>Elige un término para explorar qué relación permite interpretar una observación.</p>
   <div className="flex flex-wrap gap-2">{cases.map((v,i)=><button key={v.label} className={tile} aria-pressed={active===i} onClick={()=>{setActive(i);setChanged(false)}}>{v.label}</button>)}</div>
   <p><strong>Estructura:</strong> {item.structure}</p>
   <div className="grid gap-2 sm:grid-cols-2"><div className="rounded border p-2"><strong>Relación normal</strong><p>{item.normal}</p></div><div className="rounded border p-2"><strong>Si cambia la condición</strong><p role="status">{changed?item.change:"Explora el cambio para descubrir su consecuencia."}</p></div></div>
   <button className={tile} aria-pressed={changed} onClick={()=>setChanged(v=>!v)}>{changed?"Restaurar condición":"Explorar cambio"}</button>
   <p className="text-sm">{item.limit}</p>
  </section>
 </details>;
}
function ChapterIntro({chapter,visual=false}:{chapter:Chapter;visual?:boolean}){
 const [prediction,setPrediction]=useState<number|null>(null),[help,setHelp]=useState(false);
 const task=CELL_R2_LESSONS.find(t=>t.objectiveIds.includes(chapter.id))!,d=DISCOVERY[task.id];
 if(visual){
  const q=CELL_R3_DISCOVERY[chapter.id];
  return <section className="card-ink bg-card p-4 space-y-3" aria-label="Objetivo y fundamentos">
  <h2 className="text-xl font-black">{chapter.title}</h2><p><strong>Meta:</strong> {chapter.goal}</p>
  <h3 className="font-bold">Primero comprende</h3><p>{chapter.foundation}</p>
  <ul className="list-disc pl-5 space-y-1">{chapter.rules.map(rule=><li key={rule}>{rule}</li>)}</ul>
  {chapter.id==="CE-01"&&<CellOrganizationScale/>}
  {(chapter.id==="CE-03"||chapter.id==="CE-04")&&<CellMicroBridges key={chapter.id} objective={chapter.id}/> }
  <CellAnatomyExplorer initialModel={chapter.id==="CE-02"?"bacteria":chapter.id==="CE-04"?"vegetal":"animal"}/>
  <CellWorkedExample objective={chapter.id}/>
  <LearningBridge objectiveIds={[chapter.id]}/>
  <h3 className="font-bold">Ahora descubre</h3><p>{natural(q.context)}</p><p className="font-semibold">{natural(q.question)}</p>
  <div role="group" aria-label="Descubrimiento guiado" className="grid gap-2">{q.options.map((o,i)=><button key={o} className={tile} aria-pressed={prediction===i} onClick={()=>setPrediction(i)}>{natural(o)}</button>)}</div>
  {prediction!==null&&<p role="status">{prediction===q.answer?"Correcto. ":"Revisa el modelo. "}{q.feedback[prediction]}</p>}
  {(chapter.id==="CE-02"||chapter.id==="CE-04")&&<CellComparison objective={chapter.id} visual/>}
  <p>Cuando comprendas la relación, continúa a las actividades. Puedes volver al dibujo en cualquier momento.</p>
  </section>;
 }
 return <section className="card-ink bg-card p-4 space-y-3" aria-label="Objetivo y fundamentos">
 <h2 className="text-xl font-black">{chapter.title}</h2><p><strong>Meta:</strong> {chapter.goal}</p>
 <h3 className="font-bold">Comprueba lo que ya sabes</h3><p>{d[0]}</p>
 <div role="group" aria-label="Diagnóstico no punitivo" className="grid gap-2">{d[1].map((o,i)=><button key={o} className={tile} aria-pressed={prediction===i} onClick={()=>setPrediction(i)}>{natural(o)}</button>)}</div>
 {prediction!==null&&<p role="status">{d[3][prediction]} {prediction===d[2]?"Puedes continuar o revisar los fundamentos.":"Revisa los fundamentos si necesitas apoyo; puedes volver cuando quieras."}</p>}
 <button className={tile} aria-expanded={help} onClick={()=>setHelp(x=>!x)}>{help?"Ocultar fundamentos":"Consultar fundamentos y reglas"}</button>
 {help&&<div className="space-y-2"><p>{chapter.foundation}</p><ol className="list-decimal pl-5 space-y-1">{chapter.rules.map(rule=><li key={rule}>{rule}</li>)}</ol></div>}
 {chapter.id==="CE-03"&&<CellFoundationMap/>}{(chapter.id==="CE-02"||chapter.id==="CE-04")&&prediction!==null&&<CellComparison objective={chapter.id}/>}
 <p className="text-sm">Criterio de salida: explica la decisión usando evidencia del caso y aplica la relación sin ayuda en transferencia. Visitar una actividad no demuestra dominio.</p>
 </section>;
}
function Guided({task,transfer,options,onChecked,onRetry,visual=false}:{task:ReviewTask;transfer:boolean;options:readonly string[];onChecked:()=>void;onRetry:()=>void;visual?:boolean}){
 const [choice,setChoice]=useState(""),[checked,setChecked]=useState(false),[step,setStep]=useState(0),[hint,setHint]=useState(false),[predicted,setPredicted]=useState(false);
 const feedback=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(checked)feedback.current?.focus()},[checked]);
 const bridge=task.bridge??[],d=DISCOVERY[task.id],guide=visual&&!transfer?CELL_R3_GUIDES[task.id]:undefined;
 return <section className="card-ink bg-card p-4 space-y-3" aria-label={transfer?"Transferencia autónoma":"Actividad guiada"}>
 <h2 className="text-xl font-black">{task.title}</h2>{visual&&!transfer&&task.prompt.includes("¿")?<><p><strong>Situación:</strong> {natural(task.prompt.slice(0,task.prompt.indexOf("¿")).trim())}</p><p className="font-semibold">{natural(task.prompt.slice(task.prompt.indexOf("¿")))}</p></>:<p>{natural(task.prompt)}</p>}
 <p>{transfer?"Resuelve sin ayuda. La explicación se muestra después de comprobar.":visual?"Explora los apoyos si lo necesitas. Después elige y comprueba tu respuesta.":"1. Predice una respuesta antes de consultar apoyos."}</p>
 {visual&&!transfer&&task.id==="CE-R2-APP-0"&&<TissueComparison/>}
 {visual&&!transfer&&<LearningBridge objectiveIds={task.objectiveIds}/>}
 {visual&&!transfer&&(task.objectiveIds.includes("CE-03")||task.objectiveIds.includes("CE-04"))&&<CellMicroBridges key={task.objectiveIds.includes("CE-03")?"CE-03":"CE-04"} objective={task.objectiveIds.includes("CE-03")?"CE-03":"CE-04"}/>}
 {guide&&<section aria-label="Comprender la consigna" className="rounded border p-3"><p><strong>Qué observar:</strong> {guide[0]}</p><details><summary className="cursor-pointer min-h-11">Aclarar vocabulario</summary><p>{guide[1]}</p></details></section>}
 {visual&&!transfer&&<details className="rounded border p-2"><summary className="cursor-pointer min-h-11">Consultar el modelo celular</summary><CellAnatomyExplorer initialModel={task.objectiveIds.includes("CE-04")?"vegetal":"animal"}/></details>}
 <div role="group" aria-label="Respuestas" className="grid gap-2">{options.map(o=><button key={o} className={tile} aria-pressed={choice===o} disabled={checked} onClick={()=>{setChoice(o);setPredicted(true)}}>{natural(o)}</button>)}</div>
 {!transfer&&(visual||predicted)&&!checked&&<section aria-label="Exploración voluntaria" className="space-y-2">
 <h3 className="font-bold">{visual?"Apoyos para comprender":"2. Explora si necesitas apoyo"}</h3>
 {bridge.length>0&&<><button className={tile} disabled={step===bridge.length} onClick={()=>setStep(n=>n+1)}>Revelar siguiente relación</button>
 {step>0&&<><ReviewConceptDiagram taskId={task.id} shown={step}/><ol className="space-y-1">{bridge.slice(0,step).map(s=><li key={s.label}><strong>{s.label}:</strong> {natural(s.text)}</li>)}</ol></>}</>}
 <button className={tile} aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?"Ocultar pista":"Necesito una pista"}</button>
 {hint&&<p>{guide?.[2]??task.hint??d?.[0]??"Relaciona la estructura con el proceso observado y descarta las inferencias que exceden la evidencia."}</p>}
 </section>}
 {!checked?<button className="tile bg-primary text-primary-foreground" disabled={!choice} onClick={()=>{setChecked(true);onChecked()}}>Comprobar</button>:<>
 <div ref={feedback} tabIndex={-1} role="status" className="rounded border border-foreground p-3"><strong>{choice===task.answer?"Correcto":"Reconsidera la evidencia"}</strong>{choice!==task.answer&&<p>{natural(task.errors[choice])}</p>}<p>{natural(task.explanation)}</p></div>
 {!transfer&&<button className={tile} onClick={()=>{setChecked(false);setChoice("");setPredicted(false);setHint(false);setStep(0);onRetry()}}>Intentar de nuevo</button>}
 </>}
 </section>;
}
function CellReviewR4Core({back,visual=false}:{back:ReactNode;visual?:boolean}){
 const store=visual?"adm-rdg-celula-uni-r3-position":STORE;
 const [stage,setStage]=useState(0),[restored,setRestored]=useState(false),[attempted,setAttempted]=useState(false),[skip,setSkip]=useState(false);
 const [options]=useState(()=>balanceTransferOptions(CELL_R4_TRANSFER));
 const heading=useRef<HTMLHeadingElement>(null),current=CELL_R4_STAGES[stage];
 useEffect(()=>{setStage(restore(store));setRestored(true)},[]);
 useEffect(()=>{if(!restored)return;heading.current?.focus();try{localStorage.setItem(store,String(stage))}catch{/* storage optional */}},[stage,restored]);
 const go=(n:number)=>{setStage(Math.max(0,Math.min(CELL_R4_STAGES.length-1,n)));setAttempted(false);setSkip(false)};
 const next=()=>{if(current.kind!=="chapter"&&!attempted&&!skip){setSkip(true);return}go(stage+1)};
 return <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-4">
 {back}<header><h1 ref={heading} tabIndex={-1} className="text-3xl font-black">Modo Repaso: Célula</h1><p>{visual?"Observa, explora, comprende y aplica.":"Comprende, predice, explora si necesitas apoyo y aplica."} No hay puntaje ni límite de tiempo. Se guarda tu posición en este dispositivo, no una estimación de dominio.</p></header>
 <nav aria-label="Competencias" className="flex flex-wrap gap-2">{CELL_CHAPTERS.map(c=><button key={c.id} className={tile} aria-current={current.kind!=="transfer"&&current.chapter.id===c.id?"step":undefined} onClick={()=>go(CELL_R4_STAGES.findIndex(s=>s.kind==="chapter"&&s.chapter.id===c.id))}>{c.title}</button>)}<button className={tile} aria-current={current.kind==="transfer"?"step":undefined} onClick={()=>go(firstTransfer)}>Transferencia</button></nav>
 <p role="status">Paso {stage+1} de {CELL_R4_STAGES.length}. {current.kind==="transfer"?"Transferencia autónoma":current.chapter.title}</p>
 {current.kind==="chapter"?<ChapterIntro key={current.chapter.id} chapter={current.chapter} visual={visual}/>:<Guided key={current.task.id} task={current.task} transfer={current.kind==="transfer"} visual={visual} options={current.kind==="transfer"?options[current.task.id]:current.task.options} onChecked={()=>setAttempted(true)} onRetry={()=>setAttempted(false)}/>}
 {skip&&<p role="status">Todavía no has comprobado esta actividad. Puedes resolverla o elegir continuar sin registrar dominio.</p>}
 <div className="flex flex-wrap gap-2"><button className={tile} disabled={stage===0} onClick={()=>go(stage-1)}>Anterior</button>{stage<CELL_R4_STAGES.length-1?<button className={tile} onClick={next}>{skip?"Continuar sin comprobar":"Siguiente"}</button>:<p>Fin de la ruta. Puedes regresar a cualquier competencia para recuperar lo aprendido.</p>}<button className={tile} onClick={()=>go(0)}>Volver al inicio</button></div>
 <p>{MODE_CONNECTIONS} El repaso no acredita dominio por sí solo.</p>{back}</main>;
}

// Isolated R3 candidate; public dispatcher keeps R2 until native gates close.
export function CellReviewR4({back}:{back:ReactNode}){return <CellReviewR4Core back={back} visual/>;}
