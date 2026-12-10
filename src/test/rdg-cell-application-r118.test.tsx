import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {CellApplicationLab,CELL_APPLICATIONS} from "@/components/review/CellApplicationLab";
import {ReadingCellReview} from "@/components/review/ReadingCellReview";
import {CELULA_ROUTE,IDEA_PRINCIPAL_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
afterEach(cleanup);
it("R118 eight applications, 24 choices, explicit causes, reset without persistence",()=>{
 const before=JSON.stringify(localStorage);render(<CellApplicationLab/>);
 expect(screen.queryByRole("group",{name:"Decisiones de aplicación celular"})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Construir relaciones de teoría celular y función"}));
 let paths=0;
 for(const [i,c] of CELL_APPLICATIONS.entries()){
  const buttons=within(screen.getByRole("group",{name:"Decisiones de aplicación celular"})).getAllByRole("button");
  for(const [j,b] of buttons.entries())if(j!==c[3]){fireEvent.click(b);expect(screen.getByText(c[4][j])).toBeInTheDocument();expect(screen.getByText("Relaciones aplicadas: "+i+" de 8")).toBeInTheDocument();paths++;}
  fireEvent.click(buttons[c[3]]);expect(screen.getByText(c[5])).toBeInTheDocument();expect(screen.getByText("Relaciones aplicadas: "+(i+1)+" de 8")).toBeInTheDocument();paths++;
  if(i<7)fireEvent.click(screen.getByRole("button",{name:"Aplicar siguiente relación"}));
 }
 expect(paths).toBe(24);fireEvent.click(screen.getByRole("button",{name:"Reiniciar laboratorio celular"}));expect(screen.getByText("Relaciones aplicadas: 0 de 8")).toBeInTheDocument();expect(JSON.stringify(localStorage)).toBe(before);
});
it("R118 no lab in reading or unassisted cell transfer",()=>{
 render(<ReadingCellReview route={IDEA_PRINCIPAL_ROUTE}/>);expect(screen.queryByRole("region",{name:"Laboratorio de relaciones celulares"})).not.toBeInTheDocument();cleanup();
 render(<ReadingCellReview route={CELULA_ROUTE}/>);
 for(const t of CELULA_ROUTE.lessons){
  expect(screen.getByRole("region",{name:"Laboratorio de relaciones celulares"})).toBeInTheDocument();
  for(const _ of t.bridge??[])fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
  const d=DISCOVERY[t.id];fireEvent.click(within(screen.getByRole("group",{name:"Relaciones conceptuales"})).getByRole("button",{name:d[1][d[2]]}));
  fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:t.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 }
 for(const t of CELULA_ROUTE.transfer){expect(screen.queryByRole("region",{name:"Laboratorio de relaciones celulares"})).not.toBeInTheDocument();fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:t.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Continuar"}));}
 expect(screen.getByRole("status")).toHaveTextContent("Aciertos de transferencia: 4 de 4");
});

it("R162 guided cases use distinct observations and decisions instead of rehearsing reserved transfer cases",()=>{
 const expected:Record<number,string>={0:"Las células existentes aumentaron de tamaño; no se demuestra aumento de su número.",5:"Procesos de distintos compartimentos pueden contribuir al ATP celular.",7:"Reconocer que núcleo y mitocondrias son rasgos compartidos y buscar características distintivas adicionales."};
 for(const [i,key] of Object.entries(expected)){const c=CELL_APPLICATIONS[Number(i)];expect(c[2][c[3]]).toBe(key);expect(c[2]).toHaveLength(3);expect(new Set(c[4]).size).toBe(3);}
 expect(CELL_APPLICATIONS[0][1]).toContain("mismo número de células");expect(CELL_APPLICATIONS[5][1]).toContain("fracción citosólica");expect(CELL_APPLICATIONS[7][1]).toContain("célula de músculo");
 for(const task of CELULA_ROUTE.transfer){expect(CELL_APPLICATIONS.every(c=>c[1]!==task.prompt)).toBe(true);}
});
