import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {CELL_CHAPTERS,CELL_R2_LESSONS,CELL_R2_TRANSFER,CELL_REVIEW_PROVENANCE} from "@/lib/rdg/cell-review-r2";
import {CellReviewR2,CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {scopedReviewDependency} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
beforeEach(()=>localStorage.clear());afterEach(cleanup);
const store="adm-rdg-celula-uni-r2-position";
const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name,exact:true}));
const expected:Record<string,string>={
 "CE-A1":"Porque carece de organización celular y replicación autónoma",
 "CE-A2":"A procariota; B eucariota",
 "CE-A3":"Síntesis de proteínas",
 "CE-A4":"Pared de celulosa y cloroplastos",
 "CE-R2-LINAGE":"El registro de separación de la célula inicial",
 "CE-R2-EVIDENCE":"Si el ADN está dentro de una envoltura nuclear",
 "CE-R2-APP-0":"Las células existentes aumentaron de tamaño; no se demuestra aumento de su número.",
 "CE-R2-APP-1":"La célula es unidad estructural y funcional de los seres vivos.",
 "CE-R2-APP-2":"La organización celular y la maquinaria propia para traducir proteínas.",
 "CE-R2-APP-3":"Puede disminuir el intercambio de esa sustancia sin detener todo transporte.",
 "CE-R2-APP-4":"Los ribosomas sintetizan; el retículo y el Golgi participan en procesamiento y destino.",
 "CE-R2-APP-5":"Procesos de distintos compartimentos pueden contribuir al ATP celular.",
 "CE-R2-APP-6":"Menor turgencia por pérdida de agua, aun con pared intacta.",
 "CE-R2-APP-7":"Reconocer que núcleo y mitocondrias son rasgos compartidos y buscar características distintivas adicionales.",
 "CE-T1":"Las células nuevas provienen de células preexistentes",
 "CE-T2":"El microorganismo con envoltura nuclear presenta organización eucariota",
 "CE-T3":"Producción de ATP por respiración aerobia mitocondrial",
 "CE-T4":"Puede ser una célula vegetal no fotosintética"
};
it("preserves exact R205 stimuli, maps four competencies, and independently checks all 18 task keys and causal alternatives",()=>{
 const stages=CELL_R2_STAGES.filter(s=>s.kind!=="chapter");
 expect(CELL_R2_STAGES).toHaveLength(22);expect(stages).toHaveLength(18);
 expect(CELL_R2_LESSONS).toHaveLength(6);expect(CELL_R2_TRANSFER).toEqual(CELULA_ROUTE.transfer);
 expect(new Set(stages.map(s=>s.task.id)).size).toBe(18);
 expect(new Set(stages.map(s=>s.task.prompt)).size).toBe(18);
 expect(CELL_CHAPTERS.map(c=>c.id)).toEqual(["CE-01","CE-02","CE-03","CE-04"]);
 for(const c of CELL_CHAPTERS){expect(c.rules.length).toBeGreaterThanOrEqual(3);expect(stages.some(s=>s.kind==="guided"&&s.task.objectiveIds.includes(c.id))).toBe(true);expect(CELL_R2_TRANSFER.some(t=>t.objectiveIds.includes(c.id))).toBe(true)}
 for(const s of stages){const t=s.task;expect(t.answer,t.id).toBe(expected[t.id]);expect(t.options.filter(x=>x===expected[t.id])).toHaveLength(1);expect(new Set(t.options).size).toBe(t.options.length);expect(t.explanation.length).toBeGreaterThan(15);for(const o of t.options.filter(x=>x!==expected[t.id]))expect(t.errors[o]?.length,t.id+" "+o).toBeGreaterThan(10)}
 const historical=JSON.parse(readFileSync("qa/certification/rdg/contracts/NATURALES-01-R205.json","utf8"));
 for(const [p,h] of Object.entries(historical.dependency_hashes as Record<string,string>)){if(p==="src/routes/index.tsx")continue;expect(createHash("sha256").update(scopedReviewDependency("NATURALES-01",p,h)).digest("hex"),p).toBe(h)}
 expect(CELL_REVIEW_PROVENANCE.authority).toBe("CANDIDATE_NOT_READY");
});
it("requires prediction before optional help, checks after explicit submission, permits recovery and never counts visits as mastery",()=>{
 render(<CellReviewR2 back={<span>Regresar</span>}/>);
 expect(screen.getByRole("group",{name:"Diagnóstico no punitivo"})).toBeTruthy();
 click("Consultar fundamentos y reglas");expect(screen.getByText(/Un recuento final aislado/)).toBeTruthy();
 click("Siguiente");expect(screen.queryByRole("button",{name:"Necesito una pista"})).toBeNull();
 const group=screen.getByRole("group",{name:"Respuestas"});fireEvent.click(within(group).getByRole("button",{name:"Porque es pequeña",exact:true}));
 expect(screen.getByRole("button",{name:"Necesito una pista"})).toBeTruthy();click("Comprobar");
 expect(screen.getByText("El tamaño no determina si existe organización celular.")).toBeTruthy();
 click("Intentar de nuevo");expect(screen.queryByText("El tamaño no determina si existe organización celular.")).toBeNull();
 fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:expected["CE-A1"],exact:true}));click("Comprobar");
 expect(screen.getByText("Correcto",{exact:true})).toBeTruthy();
 expect(screen.getByText(/no una estimación de dominio/)).toBeTruthy();
});
it("manipulates two contrast models, changes the observation and requires a new prediction",()=>{
 render(<CellReviewR2 back={null}/>);click("Organización procariota y eucariota");
 const diagnostic=screen.getByRole("group",{name:"Diagnóstico no punitivo"});fireEvent.click(within(diagnostic).getAllByRole("button")[0]);
 const model=screen.getByRole("region",{name:"Modelo de contraste"});
 fireEvent.click(within(model).getByRole("button",{name:"Eucariota típica"}));expect(within(model).getByText(/^Reconsidera:/)).toBeTruthy();
 fireEvent.click(within(model).getByRole("button",{name:"Cambiar condición de envoltura"}));expect(within(model).getByRole("img",{name:/ADN dentro de envoltura/})).toBeTruthy();
 expect(within(model).queryByText(/^Reconsidera:/)).toBeNull();
 fireEvent.click(within(model).getByRole("button",{name:"Eucariota típica"}));expect(within(model).getByText(/^Correcto:/)).toBeTruthy();
 click("Modelos animal y vegetal");fireEvent.click(within(screen.getByRole("group",{name:"Diagnóstico no punitivo"})).getAllByRole("button")[0]);
 click("Cambiar estado hídrico");click("Mayor turgencia");expect(screen.getByText(/^Correcto: el estado del agua/)).toBeTruthy();
});
it("keeps transfer assistance absent, restores position, and preserves the ability to revisit foundations",()=>{
 const v=render(<CellReviewR2 back={null}/>);click("Transferencia");
 expect(screen.getByRole("region",{name:"Transferencia autónoma"})).toBeTruthy();
 expect(screen.queryByRole("button",{name:"Necesito una pista"})).toBeNull();expect(screen.queryByRole("group",{name:"Diagnóstico no punitivo"})).toBeNull();
 expect(screen.queryByText("Se observó que las células iniciales se dividieron.")).toBeNull();
 click("Siguiente");expect(screen.getByRole("button",{name:"Continuar sin comprobar"})).toBeTruthy();
 fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:expected["CE-T1"],exact:true}));click("Comprobar");expect(screen.getByText("Se observó que las células iniciales se dividieron.")).toBeTruthy();
 // No retry that could count a learned answer as new transfer.
 expect(screen.queryByRole("button",{name:"Intentar de nuevo"})).toBeNull();
 fireEvent.click(screen.getByRole("button",{name:/^(Siguiente|Continuar sin comprobar)$/}));expect(screen.getByRole("heading",{name:"Evidencia diagnóstica"})).toBeTruthy();
 v.unmount();render(<CellReviewR2 back={null}/>);expect(screen.getByRole("heading",{name:"Evidencia diagnóstica"})).toBeTruthy();
 expect(Number(localStorage.getItem(store))).toBe(CELL_R2_STAGES.findIndex(s=>s.kind==="transfer")+1);
 click("Teoría celular y límite acelular");expect(screen.getByRole("heading",{name:"Teoría celular y límite acelular"})).toBeTruthy();
});
