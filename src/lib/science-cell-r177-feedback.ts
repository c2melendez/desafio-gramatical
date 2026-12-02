// R177 candidate-only causal feedback overlay. It does not change live pools.
// Feedback uses reviewed biological distinctions; key verification remains independent.
import type {ScienceItem} from "./science-m1";
import type {Level} from "./grammar";
import {cellR148Quiz} from "./science-cell-r148-quiz-candidate";
import {cellR149Construction} from "./science-cell-r149-construction-candidate";
const definitions:Record<string,string>={
  "membrana plasmática": "la bicapa y sus proteínas regulan selectivamente el intercambio con el medio",
  "pared celular vegetal": "la cubierta externa de celulosa aporta resistencia y soporte, no selectividad principal",
  "ribosoma": "traduce ARN mensajero y ensambla cadenas polipeptídicas",
  "aparato de Golgi": "modifica, clasifica y distribuye proteínas ya sintetizadas",
  "retículo endoplasmático rugoso": "participa en la entrada al lumen y procesamiento inicial de proteínas de secreción",
  "mitocondria": "aporta ATP por respiración aerobia; otras vías pueden persistir",
  "cloroplasto": "utiliza luz para fotosíntesis en células fotosintéticas",
  "vacuola central vegetal": "almacena agua y contribuye a la presión de turgencia",
  "núcleo eucariota": "la envoltura nuclear delimita el compartimento de cromosomas",
  "organización procariota": "posee ADN y ribosomas, sin un núcleo delimitado por membrana",
  "citoplasma": "incluye citosol y estructuras externas al núcleo",
  "entidad acelular": "carece de organización celular y depende del hospedero para multiplicarse",
  "célula procariota": "tiene organización celular, ribosomas y ADN sin envoltura nuclear",
  "organización eucariota": "en el modelo típico el ADN nuclear está en un núcleo delimitado",
  "células a partir de células preexistentes": "las células nuevas proceden de células previas, por ejemplo por división",
  "división de células preexistentes": "una nueva célula se origina de otra célula previa",
  "aparición espontánea de células": "postula células sin progenitora, incompatible con un linaje observado",
  "unidad estructural y funcional": "una célula viable puede realizar funciones vitales sin tejidos",
  "organismo multicelular obligatorio": "requeriría varias células y no explica una célula unicelular viable",
  "componentes celulares compartidos": "membrana, ADN y ribosomas aparecen en los modelos celulares comparados",
  "núcleo como componente universal": "es una generalización falsa: los procariotas no tienen envoltura nuclear"
};
const effects:Record<string,string>={
  "cambia el intercambio selectivo": "membrana plasmática",
  "disminuye el soporte mecánico": "pared celular vegetal",
  "disminuye el ensamblaje de polipéptidos": "ribosoma",
  "se altera la clasificación de proteínas hacia sus destinos": "aparato de Golgi",
  "se altera la entrada inicial de proteínas secretoras al lumen": "retículo endoplasmático rugoso",
  "disminuye el aporte de ATP de la respiración aerobia": "mitocondria",
  "disminuye la fotosíntesis del tejido iluminado": "cloroplasto",
  "disminuye la presión de turgencia": "vacuola central vegetal",
  "se pierde la delimitación del genoma nuclear": "núcleo eucariota",
  "el ADN no está en un núcleo delimitado": "organización procariota",
  "la fracción contiene citosol y estructuras fuera del núcleo": "citoplasma",
  "depende de una célula hospedera para replicarse": "entidad acelular",
  "la nueva célula procede de otra célula observada": "división de células preexistentes",
  "ambos modelos poseen ADN y ribosomas": "componentes celulares compartidos"
};
const falseEffects:Record<string,{concept:string;reason:string}>={
  "se pierde soporte por degradación de celulosa": {
    "concept": "membrana plasmática",
    "reason": "Bloquear un canal de membrana altera el paso de solutos, no demuestra degradación de celulosa."
  },
  "desaparece la traducción de ARN mensajero": {
    "concept": "pared celular vegetal",
    "reason": "Eliminar celulosa externa afecta el soporte; la traducción ocurre en ribosomas."
  },
  "se detiene directamente la fijación fotosintética de carbono": {
    "concept": "ribosoma",
    "reason": "El inhibidor afecta el ensamblaje de aminoácidos, no la fijación de carbono en cloroplastos."
  },
  "se impide directamente la lectura del ARN mensajero": {
    "concept": "aparato de Golgi",
    "reason": "El caso conserva proteínas ya formadas y afecta su destino; leer ARN es función ribosomal."
  },
  "se elimina directamente el ADN nuclear": {
    "concept": "retículo endoplasmático rugoso",
    "reason": "El bloqueo descrito afecta entrada al lumen, no elimina cromosomas nucleares."
  },
  "se pierde directamente el soporte de celulosa": {
    "concept": "mitocondria",
    "reason": "Disipar el gradiente respiratorio reduce ATP oxidativo; no degrada la pared de celulosa."
  },
  "se pierde necesariamente toda producción de ATP celular": {
    "concept": "cloroplasto",
    "reason": "La alteración fotosintética no implica pérdida de todas las vías celulares de ATP."
  },
  "desaparecen los cromosomas nucleares": {
    "concept": "vacuola central vegetal",
    "reason": "La pérdida de agua vacuolar reduce turgencia; no demuestra desaparición de cromosomas."
  },
  "se vuelve imposible todo metabolismo de forma inmediata": {
    "concept": "núcleo eucariota",
    "reason": "Alterar la envoltura nuclear no demuestra cese instantáneo de todas las reacciones metabólicas."
  },
  "la célula carece necesariamente de ribosomas": {
    "concept": "organización procariota",
    "reason": "La evidencia muestra ribosomas en bacterias; carecer de núcleo no implica carecer de ribosomas."
  },
  "la fracción contiene obligatoriamente cromosomas nucleares": {
    "concept": "citoplasma",
    "reason": "Retirar el núcleo deja una fracción citoplasmática; no exige cromosomas nucleares intactos."
  },
  "se reproduce por división celular autónoma": {
    "concept": "entidad acelular",
    "reason": "Las partículas virales requieren maquinaria de células hospedadoras; no se dividen como células."
  },
  "la nueva célula aparece sin una célula previa": {
    "concept": "división de células preexistentes",
    "reason": "El registro sigue una célula progenitora; no sustenta aparición espontánea."
  },
  "ambos modelos poseen núcleo delimitado": {
    "concept": "componentes celulares compartidos",
    "reason": "Los modelos comparados difieren en envoltura nuclear, aunque comparten ADN y ribosomas."
  }
};
const need=(v:unknown,m:string)=>{if(!v)throw Error(m)};
const define=(x:string)=>{need(definitions[x],"unreviewed concept "+x);return definitions[x]};
function compare(selected:string,correct:string,reason:string,letter:string){
 const rule=define(correct);
 if(selected===correct)return letter+": Correcto. "+reason+" Regla: "+rule+".";
 return letter+": Elegiste «"+selected+"». "+define(selected)+". En este registro corresponde «"+correct+"»: "+reason+" Regla: "+rule+".";
}
function splitPair(s:string){const m=/^A: (.+) \| B: (.+)$/.exec(s);if(!m)throw Error("invalid quiz pair");return [m[1],m[2]]}
export function addCellCausalFeedback(q:ScienceItem):ScienceItem{
 if(q.subtopic!=="Célula"||!q.family.startsWith("cell-r148-")&&!q.family.startsWith("cell-r149-"))return q;
 if(q.mode==="quiz"){
  const correct=splitPair(q.expected),m=/^Caso A: (.+)\. Caso B: (.+)$/.exec(q.explanation);
  if(!m)throw Error("invalid quiz feedback");
  const optionExplanations=q.options.map(option=>splitPair(option).map((choice,i)=>compare(choice,correct[i],m[i+1],i?"Caso B":"Caso A")).join(" "));
  return {...q,causalFeedback:{optionExplanations}};
 }
 if(q.mode==="construir"){
  const a=q.steps[0].choices[q.steps[0].answerIndex],b=q.steps[1].choices[q.steps[1].answerIndex],m=/^A: (.+)\. B: (.+)$/.exec(q.explanation);
  if(!m)throw Error("invalid construction feedback");
  const bConcept=effects[b];need(bConcept,"unknown correct conclusion "+b);
  const stepOptionExplanations=[
   q.steps[0].choices.map(v=>compare(v,a,m[1],"Registro A")),
   q.steps[1].choices.map(v=>{
    if(v===b)return "Registro B: Correcto. "+m[2]+" Regla: "+define(bConcept)+".";
    const wrong=falseEffects[v],other=effects[v];need(wrong||other,"unreviewed effect "+v);
    const cause=wrong&&wrong.concept===bConcept?wrong.reason:other?"La conclusión «"+v+"» corresponde a "+other+": "+define(other)+".":"La afirmación no está respaldada por esta evidencia; "+wrong.reason;
    return "Registro B: Elegiste «"+v+"». "+cause+" En el registro B corresponde «"+b+"»: "+m[2]+" Regla: "+define(bConcept)+".";
   })
  ];
  return {...q,causalFeedback:{stepOptionExplanations}};
 }
 throw Error("unsupported cell feedback modality");
}
export function cellR177Quiz(level:Level){return cellR148Quiz(level).map(addCellCausalFeedback)}
export function cellR177Construction(level:Level){return cellR149Construction(level).map(addCellCausalFeedback)}
