import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {MAIN_IDEA_CHOICE_CASES} from "@/lib/main-idea-choice-cases";
import {intermediateMainIdeaChoiceCandidates,repairIntermediateMainIdeaChoice} from "@/lib/main-idea-intermediate-choice-repair";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
// Editorial reconstruction from the displayed passages; not a general NLP oracle or PASS.
const witness=[
 ["La interpretación del aumento de visitas tomando en cuenta el cambio de medición.","comparar datos bajo una misma definición"],
 ["La comparación histórica del crecimiento urbano considerando los límites de los mapas.","evitaron calcular superficies donde los datos eran insuficientes"],
 ["La formación en comunicación responsable mediante verificación y distinción entre hechos y opiniones.","distinguió hechos verificables de opiniones"],
 ["La interpretación del uso de bicicletas mediante indicadores comparables entre barrios.","comparar préstamos por estación"],
 ["La interpretación crítica de costumbres históricas mediante fuentes de distinta procedencia.","explicar la procedencia de cada fuente"],
 ["La evaluación del descenso de consumo considerando cambios simultáneos y días comparables.","comparar días equivalentes"],
 ["La comparación integral de rutas mediante traslado, espera y conexiones.","el tiempo de traslado como el de espera y las conexiones"],
 ["La necesidad de controlar variables antes de atribuir diferencias de crecimiento.","controlando el agua y midiendo la exposición luminosa"],
 ["La interpretación de preferencias lectoras reconociendo límites de la muestra y ampliando la consulta.","quienes no usan internet no estaban representados"],
 ["El seguimiento de la turbidez del río y la cautela al atribuir sus causas.","evitó culpar sin pruebas"],
 ["La verificación y la corrección transparente de datos como práctica periodística.","una nota sobre las correcciones realizadas"],
 ["La conservación contextualizada de memorias comunitarias con discrepancias aún por comprobar.","señalaron qué detalles aún debían comprobarse"]
] as const;
it("checks 12 intermediate C/E repairs against visible passage evidence without admission",()=>{
 const out=intermediateMainIdeaChoiceCandidates();
 expect(out).toHaveLength(12);
 expect(new Set(out.map(q=>q.id)).size).toBe(12);
 for(const [i,q] of out.entries()){
  const p=MAIN_IDEA_CHOICE_CASES.find(v=>v.id===q.id)!;
  expect(p).toBeDefined();
  expect(q.passage).toBe(p.passage);
  expect(q.title).toBe(p.title);
  expect(q.question).toBe(p.question);
  expect(q.level).toBe("intermedio");
  expect(q.reviewStatus).toBe("editorial-draft");
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options).size).toBe(4);
  const [synthesis,evidence]=witness[i];
  expect(q.passage).toContain(evidence);
  expect(q.options.filter(v=>v===synthesis)).toHaveLength(1);
  expect(q.options[q.answer]).toBe(synthesis);
  for(const [j,o] of q.options.entries())if(j!==q.answer)expect(q.explanation).toContain("«"+o+"»:");
  expect(hash(q)).not.toBe(hash(p));
  expect(()=>repairIntermediateMainIdeaChoice({...p,passage:p.passage+" alterado"})).toThrow(/predecessor drift/);
  expect(()=>repairIntermediateMainIdeaChoice({...p,answer:(p.answer+1)%4})).toThrow(/predecessor drift/);
  expect(()=>repairIntermediateMainIdeaChoice({...p,options:[p.options[1],p.options[0],p.options[2],p.options[3]]})).toThrow(/predecessor drift/);
  console.log("ADM_IDEA_INTERMEDIATE_REPAIR "+JSON.stringify({id:q.id,predecessor_sha256:hash(p),candidate_sha256:hash(q),semantic_status:"REVIEW"}));
 }
 expect(()=>repairIntermediateMainIdeaChoice(MAIN_IDEA_CHOICE_CASES[0])).toThrow(/predecessor drift/);
});
