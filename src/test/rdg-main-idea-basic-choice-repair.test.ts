import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {MAIN_IDEA_CHOICE_CASES} from "@/lib/main-idea-choice-cases";
import {basicMainIdeaChoiceCandidates,repairBasicMainIdeaChoice} from "@/lib/main-idea-basic-choice-repair";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
// Independent editorial witness: selected synthesis and concrete evidence in visible passage.
// Not a general NLP oracle or a PASS adjudication.
const witness=[
 ["La ampliación del horario de la biblioteca y el registro de visitas.","se registrará cuántas visitas reciben los horarios nuevos"],
 ["La observación del crecimiento y la comparación de condiciones de cultivo.","comparar las condiciones antes de afirmar"],
 ["La colaboración vecinal en la limpieza y su posible continuidad.","propusieron repetir la actividad cada mes"],
 ["El intercambio de libros usados como iniciativa para compartir lecturas.","intercambio de libros usados entre dos cursos"],
 ["La mejora del acceso al agua durante el recreo y el cuidado de las fuentes.","limpieza y mantenimiento periódico"],
 ["La recopilación de testimonios diversos para enriquecer la memoria de los juegos.","esos testimonios enriquecen la memoria local"],
 ["La documentación de dificultades de acceso escolar para gestionar una solución.","entregó las observaciones a las autoridades"]
] as const;
it("repairs C/E on seven basic candidates, preserves identity and requires individual review",()=>{
 const out=basicMainIdeaChoiceCandidates();
 expect(out).toHaveLength(7);
 expect(new Set(out.map(q=>q.id)).size).toBe(7);
 for(const [i,q] of out.entries()){
   const p=MAIN_IDEA_CHOICE_CASES.find(v=>v.id===q.id)!;
   expect(p).toBeDefined();
   expect(q.passage).toBe(p.passage);
   expect(q.question).toBe(p.question);
   expect(q.title).toBe(p.title);
   expect(q.level).toBe("principiante");
   expect(q.reviewStatus).toBe("editorial-draft");
   expect(q.options).toHaveLength(4);
   expect(new Set(q.options).size).toBe(4);
   const [synthesis,evidence]=witness[i];
   expect(q.passage).toContain(evidence);
   if(q.id==="reading-main-quiz-v1-principiante-0"){
     expect(q.passage).toContain("La biblioteca escolar anunció que abrirá tres tardes adicionales");
     expect(synthesis).not.toContain("horario escolar");
     expect(q.explanation).toContain("no a la jornada de clases");
   }
   expect(q.options.filter(v=>v===synthesis)).toHaveLength(1);
   expect(q.options[q.answer]).toBe(synthesis);
   for(const [j,o] of q.options.entries())if(j!==q.answer)expect(q.explanation).toContain("«"+o+"»:");
   expect(hash(q)).not.toBe(hash(p));
   expect(()=>repairBasicMainIdeaChoice({...p,passage:p.passage+" alterado"})).toThrow(/predecessor drift/);
   expect(()=>repairBasicMainIdeaChoice({...p,answer:(p.answer+1)%4})).toThrow(/predecessor drift/);
   expect(()=>repairBasicMainIdeaChoice({...p,options:[p.options[1],p.options[0],p.options[2],p.options[3]]})).toThrow(/predecessor drift/);
   console.log("ADM_IDEA_BASIC_REPAIR "+JSON.stringify({id:q.id,predecessor_sha256:hash(p),candidate_sha256:hash(q),semantic_status:"REVIEW"}));
 }
 expect(()=>repairBasicMainIdeaChoice(MAIN_IDEA_CHOICE_CASES[7])).toThrow(/predecessor drift/);
});
