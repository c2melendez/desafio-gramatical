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
