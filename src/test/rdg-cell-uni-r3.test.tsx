import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {CellAnatomyExplorer} from "@/components/review/CellAnatomyExplorer";
import {CellReviewR3,CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {CELL_R3_DISCOVERY,CELL_R3_WORKED,CELL_R3_GUIDES} from "@/lib/rdg/cell-review-r3";
import {CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
beforeEach(()=>localStorage.clear());afterEach(cleanup);
const button=(name:string)=>screen.getByRole("button",{name,exact:true});
it("three distinct anatomical models expose structures via SVG and accessible list",()=>{
 render(<CellAnatomyExplorer/>);
 fireEvent.click(button("Localizar Núcleo"));expect(screen.getByText(/Contiene la mayor parte del ADN/)).toBeTruthy();
 fireEvent.keyDown(button("Localizar Mitocondria"),{key:"Enter"});expect(screen.getByText(/Realiza etapas de la respiración/)).toBeTruthy();
 fireEvent.click(button("Célula vegetal de hoja"));expect(screen.queryByText(/Realiza etapas de la respiración/)).toBeNull();
 fireEvent.click(button("Localizar Cloroplasto"));expect(screen.getByText(/Contiene la maquinaria fotosintética/)).toBeTruthy();
 fireEvent.click(button("Localizar Vacuola central"));expect(screen.getByText(/Almacena agua y solutos/)).toBeTruthy();
 fireEvent.click(button("Bacteria (procariota)"));expect(screen.queryByRole("button",{name:"Localizar Núcleo"})).toBeNull();expect(screen.queryByRole("button",{name:"Localizar Mitocondria"})).toBeNull();
 fireEvent.click(button("Localizar Nucleoide"));expect(screen.getByText(/se concentra el ADN bacteriano/)).toBeTruthy();
 fireEvent.click(button("5. Ribosomas"));expect(screen.getByText(/Traduce el ARN mensajero/)).toBeTruthy();
});
it("R3 teaches before asking, supports exploration before a response, and isolates unassisted transfer",()=>{
 render(<CellReviewR3 back={<span>Regresar</span>}/>);
 expect(screen.getByText(/Una célula integra estructuras/)).toBeTruthy();
 expect(screen.getByRole("region",{name:"Explorador anatómico de células"})).toBeTruthy();
 expect(screen.getByText(CELL_R3_DISCOVERY["CE-01"].question)).toBeTruthy();
 fireEvent.click(within(screen.getByRole("group",{name:"Descubrimiento guiado"})).getByRole("button",{name:"El virus",exact:true}));expect(screen.getByText(/El virus no es una célula y no se divide/)).toBeTruthy();
 fireEvent.click(button("Siguiente"));expect(button("Necesito una pista")).toBeTruthy();expect(screen.getByText("Consultar el modelo celular")).toBeTruthy();
 fireEvent.click(button("Transferencia"));expect(screen.queryByText("Consultar el modelo celular")).toBeNull();expect(screen.queryByRole("button",{name:"Necesito una pista"})).toBeNull();
 expect(CELL_R2_STAGES.filter(s=>s.kind==="transfer").map(s=>s.task)).toEqual(CELULA_ROUTE.transfer);
 expect(localStorage.getItem("adm-rdg-celula-uni-r2-position")).toBeNull();
});
it("four discovery questions are individually scoped and explain every choice",()=>{
 const expected=[["CE-01","La levadura"],["CE-02","La envoltura nuclear"],["CE-03","La síntesis de proteínas"],["CE-04","El cloroplasto"]] as const;
 for(const [id,answer] of expected){const q=CELL_R3_DISCOVERY[id];expect(q.options[q.answer]).toBe(answer);expect(q.feedback).toHaveLength(q.options.length);expect(q.feedback.every(f=>f.length>20)).toBe(true);expect(q.context.length).toBeGreaterThan(35);}
});

it("worked examples and contextual supports cover all guided decisions and never appear in autonomous transfer",()=>{
 const guided=CELL_R2_STAGES.filter(s=>s.kind==="guided");
 expect(guided).toHaveLength(14);
 expect(Object.keys(CELL_R3_GUIDES).sort()).toEqual(guided.map(s=>s.task.id).sort());
 expect(Object.keys(CELL_R3_WORKED)).toHaveLength(4);
 render(<CellReviewR3 back={<span>Regresar</span>}/>);
 const ex=screen.getByRole("region",{name:"Ejemplo resuelto"});
 expect(within(ex).getByRole("img",{name:"Una célula madre"})).toBeTruthy();
 fireEvent.click(within(ex).getByRole("button",{name:"Siguiente paso del ejemplo"}));
 expect(within(ex).getByRole("img",{name:"Célula en división"})).toBeTruthy();
 fireEvent.click(within(ex).getByRole("button",{name:"Siguiente paso del ejemplo"}));
 expect(within(ex).getByRole("img",{name:"Dos células descendientes"})).toBeTruthy();
 expect(within(ex).getByText(/Crecer no equivale/)).toBeTruthy();
 fireEvent.click(button("Siguiente"));expect(screen.getByRole("region",{name:"Comprender la consigna"})).toBeTruthy();
 fireEvent.click(button("Necesito una pista"));expect(screen.getByText(CELL_R3_GUIDES["CE-A1"][2])).toBeTruthy();
 fireEvent.click(button("Transferencia"));expect(screen.queryByRole("region",{name:"Comprender la consigna"})).toBeNull();expect(screen.queryByRole("region",{name:"Ejemplo resuelto"})).toBeNull();
});

it("R3 provides actual stimulus for the two-drawings activity and explains nuclear contrast without implying conversion",()=>{
 render(<CellReviewR3 back={<span>Regresar</span>}/>);
 for(let i=0;i<3;i++){fireEvent.click(button("Siguiente"));if(i>0)fireEvent.click(button("Continuar sin comprobar"));}
 expect(screen.getByRole("img",{name:/Tejido A: cuatro células/})).toBeTruthy();
 fireEvent.click(button("Organización procariota y eucariota"));
 expect(screen.getByText(/Alternar el dibujo no convierte/)).toBeTruthy();
 fireEvent.click(button("Comparar el otro modelo"));
 expect(screen.getByText(/ADN dentro de envoltura nuclear/)).toBeTruthy();
});
