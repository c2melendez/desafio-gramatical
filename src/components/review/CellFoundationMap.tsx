import {useState} from "react";
// Original functional map aligned to CE-02/03/04 and the ten concepts in science-m1.
// A relationship is revealed only after the learner selects its structure.
export const CELL_FOUNDATIONS=[
 {id:"membrana",group:"Intercambio y soporte",name:"Membrana plasmática",function:"Regula selectivamente el intercambio entre célula y entorno.",example:"Si cambia su permeabilidad, puede alterarse el equilibrio de sustancias.",models:"Procariota y eucariota."},
 {id:"pared",group:"Intercambio y soporte",name:"Pared celular vegetal",function:"Aporta soporte y protección por fuera de la membrana plasmática.",example:"Ayuda a resistir la presión interna; no reemplaza el control selectivo de la membrana.",models:"Vegetal; otros grupos tienen paredes de composición diferente."},
 {id:"vacuola",group:"Intercambio y soporte",name:"Vacuola central",function:"Almacena agua y solutos y contribuye a mantener la turgencia.",example:"Al perder agua, disminuye la presión que sostiene los tejidos vegetales.",models:"Característica de muchas células vegetales maduras."},
 {id:"citoplasma",group:"Intercambio y soporte",name:"Citoplasma",function:"Comprende el citosol y estructuras celulares internas; en eucariotas excluye el núcleo.",example:"Numerosas reacciones metabólicas ocurren en el citosol.",models:"Procariota y eucariota."},
 {id:"nucleo",group:"Información y fabricación",name:"Núcleo eucariota",function:"Contiene la mayor parte del ADN celular dentro de una envoltura nuclear.",example:"Una bacteria tiene ADN, pero no un núcleo delimitado por membrana.",models:"Eucariota típica; algunas células especializadas lo pierden."},
 {id:"ribosoma",group:"Información y fabricación",name:"Ribosoma",function:"Traduce el ARN mensajero para sintetizar proteínas.",example:"Si se inhibe su actividad, disminuye directamente la síntesis de proteínas.",models:"Procariota y eucariota."},
 {id:"rer",group:"Información y fabricación",name:"Retículo endoplasmático rugoso",function:"Sus ribosomas asociados sintetizan proteínas destinadas a secreción, membranas u otros compartimentos; el retículo participa en su procesamiento inicial.",example:"Una proteína secretada puede pasar del retículo al Golgi para su modificación y distribución.",models:"Eucariota."},
 {id:"golgi",group:"Información y fabricación",name:"Aparato de Golgi",function:"Modifica, clasifica y distribuye proteínas y lípidos.",example:"Si falla la clasificación, algunos productos no llegan al destino correspondiente.",models:"Eucariota típica."},
 {id:"mitocondria",group:"Transformación de energía",name:"Mitocondria",function:"Realiza etapas de la respiración aerobia y contribuye a producir ATP.",example:"Una célula vegetal también puede obtener ATP por respiración mitocondrial.",models:"Eucariota típica, animal y vegetal."},
 {id:"cloroplasto",group:"Transformación de energía",name:"Cloroplasto",function:"Contiene la maquinaria fotosintética; transforma energía luminosa y permite fijar carbono.",example:"En una hoja iluminada, los cloroplastos transforman energía luminosa; las mitocondrias también contribuyen al ATP celular.",models:"Células vegetales fotosintéticas y muchas algas."},
 {id:"procariota",group:"Comparación de modelos",name:"Organización procariota",function:"Presenta membrana, citoplasma, ribosomas y ADN sin envoltura nuclear.",example:"No debe confundirse con un virus: posee organización celular.",models:"Bacterias y arqueas."}
] as const;
export function CellFoundationMap(){
 const [open,setOpen]=useState(false);
 const [seen,setSeen]=useState<string[]>([]);
 const [active,setActive]=useState<string|null>(null);
 const groups=[...new Set(CELL_FOUNDATIONS.map(x=>x.group))];
 const selected=CELL_FOUNDATIONS.find(x=>x.id===active);
 const reveal=(id:string)=>{setActive(id);setSeen(old=>old.includes(id)?old:[...old,id]);};
 return <section aria-label="Fundamentos de la célula" className="rounded-lg border border-foreground p-3 space-y-3">
 <button className="tile bg-card text-left w-full" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"Cerrar mapa de estructuras":"Explorar mapa de estructuras y funciones"}</button>
 {open&&<><p>Construye el mapa por sistemas funcionales. Selecciona una estructura para descubrir su función, un ejemplo y los modelos celulares en que aparece.</p>
 <p role="note">Este mapa es funcional y no está dibujado a escala. El tamaño de los recuadros no identifica el tipo celular; compara estructuras observadas y su función.</p>
 <p aria-live="polite">{seen.length} de {CELL_FOUNDATIONS.length} estructuras o modelos explorados</p>
 <div className="grid gap-3 sm:grid-cols-2">{groups.map(group=><section key={group} aria-label={group} className="rounded border p-2 space-y-2"><h4 className="font-bold">{group}</h4><div className="grid gap-1">{CELL_FOUNDATIONS.filter(x=>x.group===group).map(x=><button key={x.id} className={"tile bg-card text-left min-h-11 "+(active===x.id?"ring-2 ring-primary":"")} aria-pressed={active===x.id} onClick={()=>reveal(x.id)}>{seen.includes(x.id)?"✓ ":""}{x.name}</button>)}</div></section>)}</div>
 {selected&&<section aria-live="polite" aria-label="Relación descubierta" className="rounded border-2 border-primary p-3 space-y-2"><h4 className="font-bold">{selected.name} → función</h4><p>{selected.function}</p><p><strong>Ejemplo:</strong> {selected.example}</p><p><strong>Modelos:</strong> {selected.models}</p></section>}
 <button className="tile bg-card" onClick={()=>{setSeen([]);setActive(null)}}>Reconstruir mapa desde cero</button></>}
 </section>;
}
