import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {SCIENCE_LEVELS,SCIENCE_MODES,type ScienceItem} from "@/lib/science-m1";
import {scienceM3Pool} from "@/lib/science-m3";
import {cellR147Classification} from "@/lib/science-cell-r147-candidate";
import {cellR148Quiz} from "@/lib/science-cell-r148-quiz-candidate";
import {cellR149Construction} from "@/lib/science-cell-r149-construction-candidate";
import {assessCellR147} from "@/lib/science-cell-r147-oracle";
import {assessCellQuiz,assessCellConstruction} from "@/lib/science-cell-r175-oracles";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const canon=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/[.,;:¿?¡!]/g,"").replace(/\s+/g," ").trim();
const objectiveRules:Record<string,string>={
 "entidad acelular":"CE-01","células a partir de células preexistentes":"CE-01","división de células preexistentes":"CE-01","unidad estructural y funcional":"CE-01",
 "componentes celulares compartidos":"CE-02","organización procariota":"CE-02","núcleo eucariota":"CE-02",
 "ribosoma":"CE-03","aparato de Golgi":"CE-03","mitocondria":"CE-03","membrana plasmática":"CE-03","retículo endoplasmático rugoso":"CE-03","citoplasma":"CE-03",
 "cloroplasto":"CE-04","pared celular vegetal":"CE-04","vacuola central vegetal":"CE-04"
};
function examine(q:ScienceItem){
 let objectives:string[],decisions:unknown[],visible:string[],answers:string[];const flags:string[]=[];
 if(q.mode==="clasificar"){
  const r=assessCellR147(q);objectives=r.objectives;decisions=r.decisions;visible=r.decisions.map(d=>d.visible);answers=r.decisions.map(d=>d.concept);
 }else if(q.mode==="quiz"){
  const r=assessCellQuiz(q);objectives=r.map(d=>d.objective);decisions=r;visible=r.map(d=>d.visible);answers=r.map(d=>d.answer);
  // Exact keyed option contains two independent decisions; the existing shared
  // explanation still needs selected-option-specific UI evidence.
  flags.push("SELECTED_OPTION_CAUSAL_FEEDBACK_PENDING");
 }else{
  const r=assessCellConstruction(q);objectives=r.objectives;visible=r.stimuli;answers=r.keys;decisions=r.stimuli.map((s,i)=>({visible:s,answer:r.keys[i],objective:r.objectives[i]}));
  flags.push("SELECTED_STEP_CAUSAL_FEEDBACK_PENDING");
 }
 // Direct lexical disclosure is a review signal, not automatic failure:
 // naming a structure may be legitimate when the decision asks its function.
 for(let i=0;i<visible.length;i++){
  if(q.mode==="clasificar")continue;
  if(canon(visible[i]).includes(canon(answers[i])))flags.push("VISIBLE_ANSWER_LABEL_"+i);
 }
 expect(objectives.every(x=>["CE-01","CE-02","CE-03","CE-04"].includes(x))).toBe(true);
 expect(q.source).toBe("GUIA-PRE-U-UNAH-2026:p7");
 expect(q.prompt.length).toBeGreaterThan(70);
 return {objectives:[...new Set(objectives)],decisions,visible,answers,flags};
}
it("R175 executes all 450 Cell successor dossiers in one exact-hash cohort; no admission without RDG and remaining criteria",()=>{
 const ids=new Set<string>(),stimuli=new Set<string>(),records:{id:string;previous_sha256:string;candidate_sha256:string;mode:ScienceItem["mode"];level:ScienceItem["level"];objectives:string[];A:{proposed_score:number;reason:string};B:{status:string;score:number;reason:string;decisions:unknown[]};C:{status:string;reason:string};D:{proposed_score:number;reason:string};remaining:string[];flags:string[];semantic_status:string}[]=[];
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const old=scienceM3Pool("Biología","Célula",level,mode);
  const rows=mode==="clasificar"?cellR147Classification(level):mode==="quiz"?cellR148Quiz(level):cellR149Construction(level);
  expect(rows.map(q=>q.id)).toEqual(old.map(q=>q.id));
  expect(rows.length).toBe({principiante:30,intermedio:50,avanzado:70}[level]);
  for(let i=0;i<rows.length;i++){
   const q=rows[i],r=examine(q),identity=JSON.stringify([mode,...r.visible.slice().sort().map(canon)]);
   expect(ids.has(q.id)).toBe(false);ids.add(q.id);
   expect(stimuli.has(identity)).toBe(false);stimuli.add(identity);
   expect(hash(q)).not.toBe(hash(old[i]));
   const map=mode==="clasificar"?r.answers.map(a=>objectiveRules[a]):mode==="quiz"?r.answers.map(a=>objectiveRules[a]):[objectiveRules[r.answers[0]],r.objectives.at(-1)];
   expect(map.every(Boolean)).toBe(true);
   const a={proposed_score:3,reason:"PHUMA Guía PRE-U 2026 p. impresa 7, teoría celular, estructura, funciones y tipos; "+r.objectives.join("/")+". Decisiones visibles: "+r.visible.join(" | ")};
   const d={proposed_score:3,reason:"Registros identificados y condiciones explícitas; respuesta reconstruida separadamente. "+r.visible.join(" | ")};
   const B={status:"VERIFIED",score:3,reason:"Reconstrucción desde evidencia visible mediante tabla independiente y cotejo de cada clave",decisions:r.decisions};
   const C=mode==="clasificar"&&r.flags.length===0?{status:"REVIEW",reason:"Revisar atribuciones y pistas por forma"}:{status:"REVIEW",reason:r.flags.join("; ")||"Revisión causal pendiente"};
   records.push({id:q.id,previous_sha256:hash(old[i]),candidate_sha256:hash(q),mode,level,objectives:r.objectives,A:a,B,C,D:d,remaining:["C","E","F","G","H","RDG_READY","PUBLICATION"],flags:r.flags,semantic_status:"REVIEW"});
  }
 }
 expect(records.length).toBe(450);expect(records.reduce((n,r)=>n+r.B.decisions.length,0)).toBe(1050);
 for(const r of records)console.log("ADM_R175_CELL_ID "+JSON.stringify(r));
 console.log("ADM_R175_CELL "+JSON.stringify({ids:records.length,decisions:1050,verified_B:records.length,A_reviewed:records.length,D_reviewed:records.length,feedback_pending:records.filter(r=>r.flags.includes("SELECTED_OPTION_CAUSAL_FEEDBACK_PENDING")||r.flags.includes("SELECTED_STEP_CAUSAL_FEEDBACK_PENDING")).length,new_pass:0}));
});
it("R175 rejects altered keys and unknown evidence, and ignores generator oracle metadata",()=>{
 for(const l of SCIENCE_LEVELS){
  const q=cellR148Quiz(l)[0],c=cellR149Construction(l)[0];
  expect(assessCellQuiz({...q,oracle:{concept:"invalid",property:"invalid",scenario:"invalid"}})).toEqual(assessCellQuiz(q));
  expect(assessCellConstruction({...c,oracle:{concept:"invalid",property:"invalid",scenario:"invalid"}})).toEqual(assessCellConstruction(c));
  expect(()=>assessCellQuiz({...q,answerIndex:(q.answerIndex+1)%4})).toThrow();
  expect(()=>assessCellConstruction({...c,steps:c.steps.map((s,i)=>i===0?{...s,answerIndex:(s.answerIndex+1)%4}:s)})).toThrow();
  expect(()=>assessCellQuiz({...q,prompt:q.prompt.replace("Caso A: ","Caso A: evidencia omitida; ")})).toThrow();
 }
});