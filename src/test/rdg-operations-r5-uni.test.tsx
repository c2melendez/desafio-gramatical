import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
import {CHAPTERS,DECISIONS,R5_LESSONS,R5_EXAMPLES,R5_TRANSFER} from "@/lib/rdg/operations-r5";
import {OperationsReviewR5,R5_STAGES} from "@/components/review/OperationsReviewR5";
beforeEach(()=>localStorage.clear());
afterEach(cleanup);
it("retains all 20 guided decisions, adds 5 distinct advanced bridges, 8 optional examples and 13 transfer items; no count-only PASS",()=>{
 expect(R5_LESSONS).toHaveLength(25);expect(new Set(R5_LESSONS.filter(t=>!t.id.endsWith('-R5')).map(t=>t.id))).toEqual(new Set(OPERATIONS_ROUTE.lessons.map(t=>t.id)));
 expect(R5_EXAMPLES).toHaveLength(8);expect(R5_TRANSFER).toHaveLength(13);expect(R5_STAGES).toHaveLength(42);
 expect(Object.keys(DECISIONS).sort()).toEqual(R5_LESSONS.map(t=>t.id).sort());
 for(const c of CHAPTERS){
  expect(c.rules.length).toBeGreaterThanOrEqual(4);expect(c.goal).toBeTruthy();expect(c.foundation).toBeTruthy();
  expect(c.ids.every(id=>R5_LESSONS.find(t=>t.id===id)?.objectiveIds.includes(c.id))).toBe(true);
  expect(R5_TRANSFER.some(t=>t.objectiveIds.includes(c.id))).toBe(true);
 }
 const answers:Record<string,string>={
 A1:String(-4+6-3).replace("-","−"),A11:String(8-(-3)-2),A12:String(-6*3+2).replace("-","−"),A2:[11-3*2,(11-3)*2].join(" y "),A3:String(42/7*3-5),A13:String(20-(7-2*(6-1))),
 A4:String((31-3+29)*(11+2)),A7:String((76+8)/7),A10:String(11*16+7-(11*13+30)),A17:String((14+8+3)*(6-2)-(14+8)*6).replace("-","−"),A18:String(100+9-4*6),A19:String((10*8-2*5)/7),
 A5:String(7*(12-5)-7*12).replace("-","−"),A14:String(12*7-12*2+3*7-3*2),A15:String(6*(5-2)-5*(6-3)),A8:String(6*(15+3)-6*(15-4)),A16:String((6*(8+8)-6*8)/3),
 "A21-R5":String((43-30+8)/3-2),"A22-R5":String(25-(50+6)/4),"A23-R5":String((3*7+8-5)/(5-3)),"A24-R5":String((79+5)/(Math.sqrt(81)-2)-Math.sqrt(16)),"A25-R5":String(((20-6)*9-(20-6)*4)/5-3),
 A6:"−1/7",A9:"1/8",A20:String((Math.sqrt(64)-3)*(4+Math.sqrt(9))-2),
 T5:String(14-Math.sqrt(36)+3*5-24/8),T10:String(-7-(-5)).replace("-","−"),T12:String(25-(11-3*5)),T17:String(0/5+12),T19:"−1/8",T26:String((27-8)*(13+4)),T27:String(17*(11-4)-6*(11+4)),T29:"4/7",
 "T30-R5":"No está definida","T31-R5":"(48 − 5 × 6) ÷ 3","T32-R5":"El resultado es 4 × 2","T33-R5":String((31-10)/(7-4)),"T34-R5":String((2*19-Math.sqrt(36))/4+2)};
 for(const t of [...R5_LESSONS,...R5_TRANSFER]){
  expect(t.answer,t.id).toBe(answers[t.id]);expect(new Set(t.options).size).toBe(4);expect(t.options.includes(t.answer)).toBe(true);
  expect(Object.keys(t.errors).sort()).toEqual(t.options.filter(x=>x!==t.answer).sort());expect(Object.values(t.errors).every(Boolean)).toBe(true);
 }
 expect((Math.sqrt(9)/7+2/7-6/7)).toBeCloseTo(-1/7);expect((Math.sqrt(49)/11-3/22)/4).toBeCloseTo(1/8);
 expect(Math.sqrt(25)/12-(7/12-1/24)).toBeCloseTo(-1/8);expect(Math.sqrt(25)/14+3*2/7-9/14).toBeCloseTo(4/7);
 expect(4-4).toBe(0);expect((48-5*6)/3).toBe(6);expect(4*(9+2)-4*9).toBe(4*2);
});
it("shows prompt before support; decision, wrong final feedback, retry and ordered visual movement",()=>{
 render(<OperationsReviewR5 back={<a href="/games">Volver a juegos</a>}/>);
 expect(screen.getByText(/Reglas y condiciones indispensables/)).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Siguiente"}));
 expect(screen.getByText(OPERATIONS_ROUTE.lessons[0].prompt)).toBeInTheDocument();
 expect(screen.queryByRole("group",{name:"Respuestas"})).not.toBeInTheDocument();
 const decisions=screen.getByRole("group",{name:"Decisión de razonamiento"});
 fireEvent.click(within(decisions).getByRole("button",{name:DECISIONS.A1.options[1]}));
 expect(screen.getByText(/La primera acción suma una cantidad positiva/)).toBeInTheDocument();
 fireEvent.click(within(decisions).getByRole("button",{name:DECISIONS.A1.options[0]}));
 fireEvent.click(screen.getByRole("button",{name:"Explorar representación"}));
 expect(screen.getByRole("button",{name:"−3",exact:true})).toBeDisabled();
 fireEvent.click(screen.getByRole("button",{name:"+6",exact:true}));
 expect(screen.getByRole("button",{name:"+6",exact:true})).toBeDisabled();
 fireEvent.click(screen.getByRole("button",{name:"−3",exact:true}));
 expect(screen.getByText(/Recorrido completo/)).toBeInTheDocument();
 const group=screen.getByRole("group",{name:"Respuestas"});
 fireEvent.click(within(group).getByRole("button",{name:"5",exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByText(OPERATIONS_ROUTE.lessons[0].errors["5"])).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Intentar de nuevo"}));fireEvent.click(within(group).getByRole("button",{name:"−1",exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByText(OPERATIONS_ROUTE.lessons[0].explanation)).toBeInTheDocument();
});
it("supports explicit skipping, local resumption and transfer without revealing hints",()=>{
 render(<OperationsReviewR5 back={<a href="/games">Volver a juegos</a>}/>);
 fireEvent.click(screen.getByRole("button",{name:"Siguiente"}));fireEvent.click(screen.getByRole("button",{name:"Siguiente"}));
 expect(screen.getByRole("alert")).toHaveTextContent("no demuestra aprendizaje");
 fireEvent.click(screen.getByRole("button",{name:"Saltar sin comprobar"}));
 expect(screen.getByRole("heading",{name:"Restar un número negativo"})).toBeInTheDocument();
 cleanup();render(<OperationsReviewR5 back={<a href="/games">Volver a juegos</a>}/>);
 expect(screen.getByRole("heading",{name:"Restar un número negativo"})).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("group",{name:"Decisión de razonamiento"})).not.toBeInTheDocument();expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
 expect(screen.getByRole("group",{name:"Respuestas"})).toBeInTheDocument();
});
