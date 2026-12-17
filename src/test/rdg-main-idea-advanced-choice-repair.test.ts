import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {MAIN_IDEA_CHOICE_CASES} from "@/lib/main-idea-choice-cases";
import {basicMainIdeaChoiceCandidates} from "@/lib/main-idea-basic-choice-repair";
import {intermediateMainIdeaChoiceCandidates} from "@/lib/main-idea-intermediate-choice-repair";
import {advancedMainIdeaChoiceCandidates,repairAdvancedMainIdeaChoice} from "@/lib/main-idea-advanced-choice-repair";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const witness=["armonizar el indicador","sesgo de abandono","constructos comparables","comparar contextos similares","examinar ambos factores","sin descartar automáticamente la memoria oral","publicaron resultados por grupos","mayor capacidad de detección","por día de funcionamiento","inferencias causales","formularios equivalentes","una exclusión selectiva","una estimación condicionada","avisos de incidentes comprobados","zonas comparables","mantuvo abiertas las discrepancias","no permite atribuir las mejoras"];
// The passage cues above and these editorial contrasts identify the synthesis
// without consulting the predecessor answer or the candidate explanation.
const synthesis=[
 "definir de forma equivalente", "se pierde parte de la muestra", "equivalencia conceptual",
 "atribuir resultados cuando existen cambios simultáneos", "diferencias demográficas y metodológicas",
 "evaluación contextual", "heterogeneidad entre grupos", "separar cambios reales",
 "reducción monetaria y una mejora energética", "compara resultados y diseños",
 "efecto de las definiciones y preguntas", "justificar la eliminación de datos",
 "naturaleza condicional", "considerando la detección y las condiciones",
 "integrar beneficios, costos y límites", "integración cuidadosa", "selección de participantes"
];
function resolveVisible(passage:string,options:string[]){
 const topics=witness.flatMap((cue,i)=>passage.includes(cue)?[i]:[]);
 if(topics.length!==1)throw Error("ambiguous passage");
 const matches=options.filter(o=>o.includes(synthesis[topics[0]]));
 if(matches.length!==1)throw Error("ambiguous synthesis");
 return matches[0];
}
it("preserves 17 advanced answer syntheses and ties distractor feedback to the passage",()=>{
 const out=advancedMainIdeaChoiceCandidates();
 expect(out).toHaveLength(17);
 for(const [i,q] of out.entries()){
  const p=MAIN_IDEA_CHOICE_CASES.find(v=>v.id===q.id)!;
  expect(p).toBeDefined();expect(q.passage).toBe(p.passage);expect(q.title).toBe(p.title);expect(q.question).toBe(p.question);
  expect(q.level).toBe("avanzado");expect(q.reviewStatus).toBe("editorial-draft");expect(q.answer).toBe(p.answer);
  expect(q.options[q.answer]).toBe(p.options[p.answer]);expect(q.passage).toContain(witness[i]);expect(new Set(q.options).size).toBe(4);
  const expected=resolveVisible(q.passage,[...q.options].reverse());
  expect(q.options[q.answer]).toBe(expected);
  expect(()=>resolveVisible(q.passage.replace(witness[i],""),q.options)).toThrow(/passage/);
  expect(()=>resolveVisible(q.passage,Array(4).fill(expected))).toThrow(/synthesis/);
  for(const [j,o] of q.options.entries())if(j!==q.answer){expect(o).not.toBe(p.options[j]);expect(q.explanation).toContain("«"+o+"»:");}
  expect(hash(q)).not.toBe(hash(p));
  expect(()=>repairAdvancedMainIdeaChoice({...p,passage:p.passage+" alterado"})).toThrow(/predecessor drift/);
  expect(()=>repairAdvancedMainIdeaChoice({...p,answer:(p.answer+1)%4})).toThrow(/predecessor drift/);
  expect(()=>repairAdvancedMainIdeaChoice({...p,options:[p.options[1],p.options[0],p.options[2],p.options[3]]})).toThrow(/predecessor drift/);
  console.log("ADM_IDEA_ADVANCED_REPAIR "+JSON.stringify({id:q.id,predecessor_sha256:hash(p),candidate_sha256:hash(q),semantic_status:"REVIEW"}));
 }
 expect(()=>repairAdvancedMainIdeaChoice(MAIN_IDEA_CHOICE_CASES[0])).toThrow(/predecessor drift/);
});
it("reconciles the complete 36-case choice family once, without claiming PASS or activation",()=>{
 const all=[...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
 expect(all).toHaveLength(36);expect(new Set(all.map(q=>q.id)).size).toBe(36);
 expect(all.map(q=>q.id).sort()).toEqual(MAIN_IDEA_CHOICE_CASES.map(q=>q.id).sort());
 expect(all.every(q=>q.reviewStatus==="editorial-draft")).toBe(true);
 expect(all.filter(q=>q.level==="principiante")).toHaveLength(7);
 expect(all.filter(q=>q.level==="intermedio")).toHaveLength(12);
 expect(all.filter(q=>q.level==="avanzado")).toHaveLength(17);
});

it("keeps at least two choices after combining both unique-extreme filters",()=>{
 function retained(options:readonly string[]){
  const metrics=[options.map(s=>s.length),options.map(s=>s.trim().split(/\s+/).length)];
  return options.map((_,i)=>metrics.every(a=>a.filter(v=>v===a[i]).length>1 ||
   (a[i]>Math.min(...a)&&a[i]<Math.max(...a))));
 }
 const all=[...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
 for(const q of all){
  const keep=retained(q.options);
  expect(keep[q.answer],q.id).toBe(true);
  expect(keep.filter(Boolean).length,q.id).toBeGreaterThanOrEqual(2);
 }
 // Previous advanced 21. Each filter alone leaves multiple possibilities.
 const prior=advancedMainIdeaChoiceCandidates().find(q=>q.id==="reading-main-quiz-v1-avanzado-21")!;
 const old=[...prior.options];
 old[0]="La descripción de diferencias entre escalas breves y multidimensionales de bienestar.";
 expect(retained(old).filter(Boolean)).toHaveLength(1);
});
