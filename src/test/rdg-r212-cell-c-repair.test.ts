import {expect,it} from "vitest";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR177Construction} from "@/lib/science-cell-r177-feedback";
import {assessCellConstruction} from "@/lib/science-cell-r175-oracles";
import {cellR212Repairs} from "@/lib/science-cell-r212-c-repair";
import selection from "../../qa/certification/rdg/selections/NATURALES-01-R205.json";
// Independent, explicitly reviewed interpretation of each new visible A case.
// Neither generator metadata nor its answer index is used as the expected key.
const interpretations:Record<string,string>={
 "Una doble envoltura separa los cromosomas del resto del interior; se rompe esa envoltura mientras la membrana plasmática permanece intacta":"núcleo eucariota",
 "Una sustancia disipa el gradiente de protones a través de la membrana interna plegada del organelo respiratorio":"mitocondria",
 "Se bloquea el canal que permite el ingreso de cadenas secretoras al lumen del compartimento membranoso asociado a ribosomas":"retículo endoplasmático rugoso",
 "Se rompe selectivamente la doble envoltura que separa los cromosomas del citosol":"núcleo eucariota",
 "La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del compartimento membranoso donde comienza su procesamiento":"retículo endoplasmático rugoso",
 "Tras aumentar la concentración de solutos externos, se reduce el volumen del gran compartimento acuoso central y la presión sobre la pared que sigue intacta":"vacuola central vegetal",
 "En un modelo se altera la doble envoltura que separa los cromosomas del citosol mientras membrana plasmática y enzimas citosólicas permanecen funcionales":"núcleo eucariota",
 "En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente de protones de la membrana interna del organelo respiratorio mientras continúa la glucólisis":"mitocondria",
 "Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas situadas fuera del compartimento cromosómico":"citoplasma"
};
const parse=(p:string)=>/^Registro A: (.+)\. Registro B: (.+)\. Construye dos conclusiones independientes\.$/.exec(p)!;
it("R212 repairs exactly the held IDs, preserves their keys and independently checks the nine revised statements",()=>{
 const active=new Set(selection.items.map(q=>q.id));
 const repairs=SCIENCE_LEVELS.flatMap(cellR212Repairs);
 const previous=SCIENCE_LEVELS.flatMap(cellR177Construction);
 expect(repairs.length).toBe(75);
 expect(new Set(repairs.map(r=>r.id))).toEqual(new Set(previous.filter(q=>!active.has(q.id)).map(q=>q.id)));
 expect(repairs.filter(r=>r.changedStimulus)).toHaveLength(38);
 expect(repairs.filter(r=>r.changedDistractor)).toHaveLength(49);
 const seen=new Set<string>();
 for(const r of repairs){
  const {predecessor:p,successor:q}=r;
  const old=assessCellConstruction(p),before=parse(p.prompt),after=parse(q.prompt);
  expect(q.id).toBe(p.id);expect(q.level).toBe(p.level);expect(q.expected).toBe(p.expected);
  expect(q.explanation).toBe(p.explanation);expect(q.steps[1]).toEqual(p.steps[1]);
  expect(after[2]).toBe(before[2]);
  const keyA=r.changedStimulus?interpretations[after[1]]:old.keys[0];
  expect(keyA).toBe(old.keys[0]);
  const keys=[keyA,old.keys[1]];
  for(let i=0;i<2;i++){
   expect(new Set(q.steps[i].choices).size).toBe(4);
   expect(q.steps[i].choices[q.steps[i].answerIndex]).toBe(keys[i]);
   expect(q.steps[i].choices.filter(c=>c===keys[i])).toHaveLength(1);
   expect(q.causalFeedback?.stepOptionExplanations?.[i]).toHaveLength(4);
  }
  if(!r.changedStimulus)expect(assessCellConstruction(q).keys).toEqual(keys);
  else seen.add(after[1]);
  expect(r.semantic_status).toBe("REVIEW");
 }
 expect(seen.size).toBe(9);
 console.log("ADM_R212_CELL_C_REPAIR "+JSON.stringify({repaired:repairs.length,stimuli:38,distractors:49,retainedKeys:75,semantic_pass:0,activated:0}));
});
