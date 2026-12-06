import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
import {CHAPTERS,R5_LESSONS,R5_EXAMPLES,R5_TRANSFER} from "@/lib/rdg/operations-r5";
// @ts-expect-error native JS
import {readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
// Explicit pedagogical links; this is a proposed C09 mapping, not semantic closure.
const links:Record<string,string[]>={
 "prioridad-de-operaciones":["A2","A3","T5"],"resta-de-entero-negativo":["A11","T10"],"cociente-con-agrupacion":["A3","Divisor agrupado"],"producto-negativo-y-suma":["A12"],"cero-dividido-por-no-cero":["OP-01","T17","T30-R5"],"division-producto-izquierda-derecha":["A3","T5"],"enteros-desplazamiento-signos":["A1"],"precedencia-sin-parentesis":["A2","A3"],
 "modificar-parentesis-y-factor":["A4"],"presupuesto-dos-compras":["Saldo con dos compras"],"reconstruir-inventario-inicial":["A18"],"comparar-cambios-compensados":["A17"],"reconstruir-cantidad-por-grupo":["A7"],"comparar-ofertas-con-cargos-fijos":["A10"],"cociente-de-diferencia-racional-con-raiz":["A9"],"cambio-contextual-inventario":["A4","Cajas restantes y cambio por caja","T26"],"inventario-flujos-independientes":["Dos flujos independientes","A18"],"reparto-neto-exacto":["A19","T31-R5"],
 "raiz-producto-suma-resta":["A20","T5"],"raiz-racionales-signos":["A6","T29"],"distributiva-y-cancelacion":["A5","T32-R5"],"factor-comun-diferencia-compuesta":["Diferencia con factor común","A25-R5"],"resta-anidada-distributiva":["A13","T12"],"cancelacion-cruzada-de-productos":["A15"],"dos-raices-en-producto-agrupado":["A20"],"completar-igualdad-distributiva":["A8"],"factor-desconocido-tras-cancelar":["A16"],"raiz-racional-resta-agrupada":["Raíz racional y diferencia agrupada","T19"],"distribuir-sobre-raiz-racional":["Factor y raíz racional","A9"],"distributiva-signo-negativo":["A5","A15"],"factor-comun-dos-grupos":["A14"],"diferencia-productos-no-identicos":["Productos distintos","T27"],"raiz-producto-cociente-agrupado":["A3","A20","T5"],"raiz-producto-racionales-combinados":["A6","A9","T29"],
 "jerarquía de operaciones":["OP-01","A2","A3"],"interpretación y modificación de operandos":["OP-02","A4"],"distributividad, signos y agrupación":["OP-03","A5","A13"],
 "r63-inversa-corchete":["A21-R5","A22-R5"],"r93-grupos-distintos-y-factor-faltante":["T27","A16"],"r63-no-cancelacion-grupos-distintos":["Productos distintos","T27"],"r63-inversa-dos-raices":["A24-R5","T34-R5"],"r93-cancelacion-y-equilibrio":["A5","A16","A21-R5"],"r63-raiz-corchete-dos-productos":["A13","A20","T5"],"r63-factor-comun-cociente-traslado":["A25-R5"],"r101-aislar-producto-tras-otro-producto":["A21-R5","T34-R5"],"r101-incognita-como-sustraendo-interior":["A22-R5"],"r101-cociente-agrupado-y-factor":["A16","Divisor agrupado","T34-R5"],"r101-recuperar-cociente-y-desagrupar":["A21-R5","Divisor agrupado"],"r101-invertir-factor-y-corchete":["A21-R5","A22-R5"],"r119-diferencia-productos-misma-incognita":["A23-R5","A15"],"r119-sustraendo-frente-producto-dos-miembros":["A23-R5","A22-R5"],"r119-factor-agrupado-y-comparar-coeficientes":["A23-R5","A14","T33-R5"]
};
type Admission={id:string;operation:string;objective_ids:string[];semantic_status:string;content_hash:string};
type Selection={id:string;objective_ids:string[];content_sha256:string};
it("R5 checks disposition of every historical and new learning stimulus; no quota or PASS inferred",()=>{
 const audit=read("qa/certification/rdg/evidence/MAT-ARIT-01-R5-UNI-review.json");
 expect(audit.authority).toBe("PEDAGOGICAL_REVIEW_CANDIDATE_NO_PASS");
 expect(Object.keys(audit.guided).sort()).toEqual(R5_LESSONS.map(t=>t.id).sort());
 expect(Object.keys(audit.examples).sort()).toEqual(OPERATIONS_ROUTE.workedExamples.map(e=>e.title).sort());
 expect(Object.keys(audit.transfer).sort()).toEqual([...OPERATIONS_ROUTE.transfer.map(t=>t.id),...R5_TRANSFER.filter(t=>t.id.endsWith("-R5")).map(t=>t.id)].sort());
 expect(Object.entries(audit.examples).filter(([,v])=>(v as string[])[0]==="KEEP").map(([k])=>k).sort()).toEqual(R5_EXAMPLES.map(e=>e.title).sort());
 expect(Object.entries(audit.transfer).filter(([,v])=>(v as string[])[0]!=="REMOVE").map(([k])=>k).sort()).toEqual(R5_TRANSFER.map(t=>t.id).sort());
});
it("R5 reconciles 450 native PASS and links every certified operation to retained/new instruction; reports objective discrepancies separately",async()=>{
 const front=read("qa/certification/rdg/continuity-v224.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 // Native reuse is verified by the existing mandatory M0 regression. Here only
 // reconcile the exact frozen selection and native PASS records; do not rebuild
 // the global catalog a second time merely to test pedagogical links.
 const records:Admission[]=(await Promise.all((front.ledger_paths as string[]).map(p=>readNativeLedger(p)))).flatMap(d=>d.records.filter((x:Admission)=>x.semantic_status==="PASS_SEMANTIC"));
 const selection:Selection[]=(front.selection_paths as string[]).flatMap(p=>read(p).items);
 expect(records).toHaveLength(450);expect(new Set(records.map(r=>r.id)).size).toBe(450);expect(selection).toHaveLength(450);
 const selected=new Map(selection.map(r=>[r.id,r])),nodes=new Set([...CHAPTERS.map(c=>c.id),...R5_LESSONS.map(t=>t.id),...R5_TRANSFER.map(t=>t.id),...R5_EXAMPLES.map(e=>e.title)]);
 const unmapped:string[]=[],objectiveDisagreements:string[]=[],families=new Set<string>();
 for(const record of records){const row=selected.get(record.id);expect(row?.content_sha256,record.id).toBe(record.content_hash);families.add(record.operation);
  if(!links[record.operation]?.length||links[record.operation].some(n=>!nodes.has(n)))unmapped.push(record.id+":"+record.operation);
  if(JSON.stringify([...record.objective_ids].sort())!==JSON.stringify([...(row?.objective_ids??[])].sort()))objectiveDisagreements.push(record.id);
 }
 const advanced=records.filter(r=>/^r(63|93|101|119)-/.test(r.operation));expect(advanced).toHaveLength(62);
 expect(unmapped).toEqual([]);
 // Objective differences are explicit holds; never overwrite selection or ledger to force equivalence.
 console.log("ADM_R5_C09_CANDIDATE "+JSON.stringify({authority:"PROPOSED_LINKS_NOT_C09_PASS",ids:records.length,families:families.size,advanced:advanced.length,unmapped,objectiveDisagreements,unused_nodes:[...nodes].filter(n=>!Object.values(links).some(v=>v.includes(n))),c09:"OPEN"}));
},120000);
