import {useState} from "react";
export const CELL_APPLICATIONS=[
  [
    "Teoría celular: origen",
    "Se observa que una población de células aumenta después de sucesivas divisiones. ¿Qué relación explica el aumento?",
    [
      "Las células nuevas proceden de células preexistentes.",
      "Toda célula contiene cloroplastos.",
      "Una célula surge cuando se mezclan sustancias sin organización celular."
    ],
    0,
    [
      "La división de células existentes explica directamente el aumento.",
      "La presencia de cloroplastos no es universal ni explica la división.",
      "El caso muestra divisiones, no aparición espontánea."
    ],
    "Célula preexistente → división → células hijas."
  ],
  [
    "Teoría celular: unidad funcional",
    "Un tejido conserva su forma, pero muchas de sus células pierden la capacidad de transportar sustancias. ¿Qué postulado ayuda a interpretar la pérdida funcional?",
    [
      "Los tejidos funcionan independientemente de sus células.",
      "La célula es unidad estructural y funcional de los seres vivos.",
      "Cada organelo es un organismo completo."
    ],
    1,
    [
      "Las funciones tisulares dependen de actividades celulares.",
      "La función de las células contribuye a la función del tejido.",
      "Los organelos son componentes de las células."
    ],
    "Células organizadas → tejido → función."
  ],
  [
    "Organización celular",
    "Una estructura tiene membrana, ADN y ribosomas; otra solo material genético rodeado de proteínas y depende de una célula para multiplicarse. ¿Cuál distingue a la primera?",
    [
      "La presencia de material genético por sí sola.",
      "El tamaño de la estructura.",
      "La organización celular y la maquinaria propia para traducir proteínas."
    ],
    2,
    [
      "Ambas estructuras pueden contener material genético.",
      "El tamaño no establece organización celular.",
      "La maquinaria celular, incluidos ribosomas, distingue estos modelos."
    ],
    "Organización celular ≠ partícula acelular."
  ],
  [
    "Intercambio selectivo",
    "Se altera un canal de membrana que permite el paso de una sustancia; otros canales funcionan. ¿Qué predicción está justificada?",
    [
      "Puede disminuir el intercambio de esa sustancia sin detener todo transporte.",
      "Se pierde necesariamente toda la pared celular.",
      "Se detiene de inmediato toda traducción de ARN."
    ],
    0,
    [
      "La selectividad depende de rutas específicas de intercambio.",
      "La pared y los canales de membrana cumplen funciones diferentes.",
      "No se ha demostrado daño directo a los ribosomas."
    ],
    "Membrana → transporte selectivo → equilibrio."
  ],
  [
    "Síntesis y distribución",
    "Una célula fabrica una proteína de secreción, pero la clasificación posterior falla. ¿Qué relación distingue ambos procesos?",
    [
      "El Golgi fabrica todas las proteínas y el ribosoma las distribuye.",
      "Los ribosomas sintetizan; el retículo y el Golgi participan en procesamiento y destino.",
      "La vacuola traduce ARN y la pared selecciona el destino."
    ],
    1,
    [
      "Invierte síntesis y distribución.",
      "La traducción y el procesamiento posterior son etapas diferenciables.",
      "Vacuola y pared no realizan esas funciones."
    ],
    "Ribosoma asociado al RER → procesamiento → Golgi → destino."
  ],
  [
    "Energía celular",
    "Una célula animal recibe glucosa y oxígeno; disminuye la respiración mitocondrial. ¿Qué afirmación evita una inferencia excesiva?",
    [
      "Toda producción de ATP termina necesariamente.",
      "La célula comienza a realizar fotosíntesis.",
      "Disminuye la contribución mitocondrial al ATP, pero pueden persistir otras vías."
    ],
    2,
    [
      "La glucólisis puede producir ATP fuera de la mitocondria.",
      "No se deduce la presencia de maquinaria fotosintética.",
      "Distingue contribución mitocondrial y producción total."
    ],
    "Respiración mitocondrial → ATP; otras vías pueden contribuir."
  ],
  [
    "Soporte vegetal",
    "Dos células vegetales tienen pared intacta. Una pierde agua de su vacuola. ¿Qué relación explica su menor firmeza?",
    [
      "Menor turgencia por pérdida de agua, aun con pared intacta.",
      "Desaparición inmediata de toda celulosa.",
      "Pérdida necesaria de todos los cloroplastos."
    ],
    0,
    [
      "La presión interna depende del estado hídrico; la pared aporta soporte.",
      "No se describe degradación de la pared.",
      "No se deduce pérdida de organelos."
    ],
    "Vacuola + agua → presión interna; pared → resistencia."
  ],
  [
    "Comparación de modelos",
    "Una célula no presenta cloroplastos, pero posee pared de celulosa y núcleo. ¿Qué conclusión es compatible?",
    [
      "Solo puede ser animal.",
      "Puede corresponder a un tejido vegetal no fotosintético.",
      "Debe ser procariota por no tener cloroplastos."
    ],
    1,
    [
      "La pared de celulosa apoya la posibilidad de organización vegetal.",
      "Las células vegetales no fotosintéticas no requieren cloroplastos funcionales.",
      "La envoltura nuclear indica organización eucariota."
    ],
    "Vegetal no implica fotosíntesis en cada célula."
  ]
] as const;
// Guided, unscored applications. No transfer prompt is exposed.
export function CellApplicationLab(){
 const [open,setOpen]=useState(false),[step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null);
 const c=CELL_APPLICATIONS[step],done=choice===c[3];
 return <section aria-label="Laboratorio de relaciones celulares" className="rounded-lg border border-foreground p-3 space-y-3">
 <button className="tile bg-card w-full text-left" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"Cerrar laboratorio celular":"Construir relaciones de teoría celular y función"}</button>
 {open&&<><ol aria-label="Mapa de aplicaciones celulares" className="grid gap-2 sm:grid-cols-2">{CELL_APPLICATIONS.map((x,i)=><li key={x[0]} className="rounded border p-2"><strong>{x[0]}</strong><p>{i<step||(i===step&&done)?x[5]:"Por descubrir"}</p></li>)}</ol>
 <p aria-live="polite">Relaciones aplicadas: {step+(done?1:0)} de {CELL_APPLICATIONS.length}</p>
 <h4 className="font-bold">{c[1]}</h4><div role="group" aria-label="Decisiones de aplicación celular" className="grid gap-2">{c[2].map((o,i)=><button key={o} className="tile bg-card text-left" aria-pressed={choice===i} disabled={done} onClick={()=>setChoice(i)}>{o}</button>)}</div>
 {choice!==null&&<p aria-live="polite">{c[4][choice]}</p>}
 {done&&step<CELL_APPLICATIONS.length-1&&<button className="tile bg-card" onClick={()=>{setStep(s=>s+1);setChoice(null)}}>Aplicar siguiente relación</button>}
 <button className="tile bg-card" onClick={()=>{setStep(0);setChoice(null)}}>Reiniciar laboratorio celular</button></>}
 </section>;
}
