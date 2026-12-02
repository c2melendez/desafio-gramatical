// Isolated successors for the 75 exact construction holds from R205.
// Keep original key, level, ID and valid decisions; repair C only.
// Do not activate or grant PASS from this function.
import type {Level} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {cellR177Construction,addCellCausalFeedback} from "./science-cell-r177-feedback";
import selected from "../../qa/certification/rdg/selections/NATURALES-01-R205.json" with {type:"json"};

const rephrased:Record<string,string>={
 "Una doble envoltura delimita cromosomas nucleares; se rompe esa envoltura mientras la membrana plasmática permanece intacta":"Una doble envoltura separa los cromosomas del resto del interior; se rompe esa envoltura mientras la membrana plasmática permanece intacta",
 "Una sustancia disipa el gradiente de protones de la membrana interna mitocondrial":"Una sustancia disipa el gradiente de protones a través de la membrana interna plegada del organelo respiratorio",
 "Se bloquea el canal que permite el ingreso de cadenas secretoras al retículo":"Se bloquea el canal que permite el ingreso de cadenas secretoras al lumen del compartimento membranoso asociado a ribosomas",
 "Se rompe selectivamente la envoltura del compartimento cromosómico nuclear":"Se rompe selectivamente la doble envoltura que separa los cromosomas del citosol",
 "La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del retículo":"La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del compartimento membranoso donde comienza su procesamiento",
 "Tras aumentar la concentración de solutos externos, se reduce el volumen vacuolar y la presión sobre la pared que sigue intacta":"Tras aumentar la concentración de solutos externos, se reduce el volumen del gran compartimento acuoso central y la presión sobre la pared que sigue intacta",
 "En un modelo se altera la envoltura nuclear mientras membrana plasmática y enzimas citosólicas permanecen funcionales":"En un modelo se altera la doble envoltura que separa los cromosomas del citosol mientras membrana plasmática y enzimas citosólicas permanecen funcionales",
 "En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente mitocondrial mientras continúa la glucólisis":"En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente de protones de la membrana interna del organelo respiratorio mientras continúa la glucólisis",
 "Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas citoplasmáticas":"Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas situadas fuera del compartimento cromosómico"
};
const rivals:Record<string,string[]>={"membrana plasmática":["pared celular vegetal","vacuola central vegetal","núcleo eucariota","retículo endoplasmático rugoso"],"pared celular vegetal":["membrana plasmática","vacuola central vegetal","cloroplasto"],"ribosoma":["aparato de Golgi","retículo endoplasmático rugoso","mitocondria"],"aparato de Golgi":["ribosoma","retículo endoplasmático rugoso","núcleo eucariota"],"retículo endoplasmático rugoso":["ribosoma","aparato de Golgi","núcleo eucariota","membrana plasmática"],"mitocondria":["cloroplasto","ribosoma","membrana plasmática"],"cloroplasto":["mitocondria","pared celular vegetal","vacuola central vegetal"],"vacuola central vegetal":["pared celular vegetal","membrana plasmática","núcleo eucariota"],"núcleo eucariota":["organización procariota","citoplasma","membrana plasmática"],"organización procariota":["núcleo eucariota","entidad acelular","componentes celulares compartidos"],"citoplasma":["núcleo eucariota","membrana plasmática","retículo endoplasmático rugoso"],"entidad acelular":["organización procariota","división de células preexistentes","componentes celulares compartidos"],"división de células preexistentes":["entidad acelular","componentes celulares compartidos","organización procariota"],"componentes celulares compartidos":["organización procariota","núcleo eucariota","división de células preexistentes"]};
const active=new Set(selected.items.map(r=>r.id));
const roots:Record<string,string>={"retículo endoplasmático rugoso":"retículo","mitocondria":"mitocondri","vacuola central vegetal":"vacuol","núcleo eucariota":"nuclear","citoplasma":"citoplasm"};
const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g," ").trim();
function repair(q:ScienceItem){
 const m=/^Registro A: (.+)\. Registro B: (.+)\. Construye dos conclusiones independientes\.$/.exec(q.prompt);
 if(!m||q.steps.length!==2)throw Error("invalid predecessor "+q.id);
 const a=q.steps[0],concept=a.choices[a.answerIndex],effect=q.steps[1].choices[q.steps[1].answerIndex];
 const direct=norm(m[1]).includes(norm(concept))||Boolean(roots[concept]&&norm(m[1]).includes(roots[concept]));
 const hasRival=a.choices.some(x=>x!==concept&&rivals[concept]?.includes(x));
 if(active.has(q.id)){if(direct||!hasRival)throw Error("selected ID unexpectedly affected "+q.id);return null;}
 if(!direct&&hasRival)throw Error("unclassified hold "+q.id);
 const text=direct?rephrased[m[1]]:m[1];
 if(!text||norm(text).includes(norm(concept))||(roots[concept]&&norm(text).includes(roots[concept]))||norm(m[2]).includes(norm(effect)))throw Error("unresolved lexical cue "+q.id);
 const choices=[...a.choices];
 if(!hasRival){
  const rival=rivals[concept]?.find(x=>!choices.includes(x));
  const position=choices.findIndex((_,i)=>i!==a.answerIndex);
  if(!rival||position<0)throw Error("no approved rival "+q.id);
  choices[position]=rival;
 }
 if(new Set(choices).size!==4||choices[a.answerIndex]!==concept||!choices.some(x=>x!==concept&&rivals[concept].includes(x)))throw Error("invalid repaired choices "+q.id);
 const successor=addCellCausalFeedback({...q,prompt:"Registro A: "+text+". Registro B: "+m[2]+". Construye dos conclusiones independientes.",steps:[{...a,choices},q.steps[1]]});
 return {id:q.id,predecessor:q,successor,changedStimulus:direct,changedDistractor:!hasRival,criterion:"C",semantic_status:"REVIEW"} as const;
}
export function cellR212Repairs(level:Level){return cellR177Construction(level).map(repair).filter(r=>r!==null);}
