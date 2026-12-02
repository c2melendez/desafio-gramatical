import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {CellFoundationMap,CELL_FOUNDATIONS} from "@/components/review/CellFoundationMap";
import {ReadingCellReview} from "@/components/review/ReadingCellReview";
import {CELULA_ROUTE,IDEA_PRINCIPAL_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {DISCOVERY} from "@/lib/rdg/reading-cell-discovery";
afterEach(cleanup);
it("R71 cell: discover all eleven relationships, no hidden function before selection, and reset",()=>{
 render(<CellFoundationMap/>);
 expect(screen.queryByRole("region",{name:"Relación descubierta"})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Explorar mapa de estructuras y funciones"}));
 expect(screen.getByText("0 de 11 estructuras o modelos explorados")).toBeInTheDocument();
 expect(screen.getByRole("note")).toHaveTextContent("no está dibujado a escala");
 expect(screen.getByRole("note")).toHaveTextContent("no identifica el tipo celular");
 for(const [i,row] of CELL_FOUNDATIONS.entries()){
  expect(screen.queryByText(row.function)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:row.name,exact:true}));
  const panel=screen.getByRole("region",{name:"Relación descubierta"});
  expect(within(panel).getByText(row.function)).toBeInTheDocument();
  expect(panel).toHaveTextContent(row.example);
  expect(panel).toHaveTextContent(row.models);
  expect(screen.getByText((i+1)+" de 11 estructuras o modelos explorados")).toBeInTheDocument();
 }
 fireEvent.click(screen.getByRole("button",{name:"Reconstruir mapa desde cero"}));
 expect(screen.getByText("0 de 11 estructuras o modelos explorados")).toBeInTheDocument();
 expect(screen.queryByRole("region",{name:"Relación descubierta"})).not.toBeInTheDocument();
});
it("R71 cell map is voluntary, absent from transfer and absent from reading",()=>{
 render(<ReadingCellReview route={CELULA_ROUTE}/>);
 expect(screen.getByRole("button",{name:"Explorar mapa de estructuras y funciones"})).toBeInTheDocument();
 for(const task of CELULA_ROUTE.lessons){
  for(const _ of task.bridge??[])fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
  const d=DISCOVERY[task.id];fireEvent.click(within(screen.getByRole("group",{name:"Relaciones conceptuales"})).getByRole("button",{name:d[1][d[2]],exact:true}));
  fireEvent.click(within(screen.getByRole("group",{name:"Alternativas"})).getByRole("button",{name:task.answer,exact:true}));
  fireEvent.click(screen.getByRole("button",{name:"Continuar"}));
 }
 expect(screen.queryByRole("region",{name:"Fundamentos de la célula"})).not.toBeInTheDocument();
 cleanup();render(<ReadingCellReview route={IDEA_PRINCIPAL_ROUTE}/>);
 expect(screen.queryByRole("region",{name:"Fundamentos de la célula"})).not.toBeInTheDocument();
});
