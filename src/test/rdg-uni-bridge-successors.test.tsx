import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {OperationsReviewR6,R6_STAGES} from "@/components/review/OperationsReviewR6";
import {CellReviewR4,CELL_R4_STAGES} from "@/components/review/CellReviewR4";
import {R5_STAGES} from "@/components/review/OperationsReviewR5";
import {CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {LearningBridge,LEARNING_BRIDGES} from "@/components/review/LearningBridge";
beforeEach(()=>localStorage.clear());afterEach(cleanup);
it("retains all historical learning and transfer stimuli and positions, not just counts",()=>{
 expect(R6_STAGES).toEqual(R5_STAGES);expect(CELL_R4_STAGES).toEqual(CELL_R2_STAGES);
 expect(Object.keys(LEARNING_BRIDGES).sort()).toEqual(["CE-01","CE-02","CE-03","CE-04","OP-01","OP-02","OP-03","OP-04"]);
 for(const b of Object.values(LEARNING_BRIDGES))for(const field of [b.foundation,b.rule,b.example,b.play,b.study,b.exam])expect(field.length).toBeGreaterThan(20);
});
it("Operaciones: voluntary support and direct solving before any prediction; transfer stays unaided",()=>{
 render(<OperationsReviewR6 back={<span>Regresar</span>}/>);
 fireEvent.click(screen.getByRole("button",{name:"Siguiente",exact:true}));
 const bridge=screen.getByRole("region",{name:"Fundamentos y puente a otros modos"});
 expect(bridge).toHaveTextContent("Un signo indica dirección");
 expect(screen.getByRole("button",{name:"Explorar representación"})).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Explorar representación"}));
 expect(screen.getByRole("img",{name:/Recta numérica/})).toBeInTheDocument();
 expect(screen.getByRole("button",{name:"Necesito una pista"})).toBeInTheDocument();
 const group=screen.getByRole("group",{name:"Respuestas"});
 fireEvent.click(within(group).getByRole("button",{name:"−1",exact:true}));
 fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByText("Correcto",{exact:true})).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Intentar de nuevo"}));
 fireEvent.click(screen.getByRole("button",{name:"Siguiente",exact:true}));
 expect(screen.getByRole("alert")).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeNull();
 expect(screen.queryByRole("button",{name:"Explorar representación"})).toBeNull();
 expect(screen.queryByRole("group",{name:"Decisión de razonamiento"})).toBeNull();
});
it("Célula: interactive comparisons and independent arithmetic before responding, without exam stimulus",()=>{
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 const comparison=screen.getByRole("region",{name:"Comparación de variables"});
 expect(comparison).toHaveTextContent("Solo cambia la nutrición");
 fireEvent.click(within(comparison).getByRole("button",{name:"Cambiar también temperatura"}));
 expect(comparison).toHaveTextContent("no permite atribuir el efecto a una sola variable");
 fireEvent.click(screen.getByRole("button",{name:"Estructuras, procesos y consecuencias"}));
 const balance=screen.getByRole("region",{name:"Balance de ATP"});
 const slider=within(balance).getByRole("slider");
 for(let x=0;x<=40;x+=5){fireEvent.change(slider,{target:{value:String(x)}});expect(within(balance).getByRole("status")).toHaveTextContent("ATP total medido: "+(x+10)+" unidades");}
 fireEvent.click(within(balance).getByRole("button",{name:"Reiniciar balance"}));
 expect(within(balance).getByRole("status")).toHaveTextContent("ATP total medido: 50 unidades");
 fireEvent.click(screen.getByRole("button",{name:"Siguiente",exact:true}));
 expect(screen.getByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeNull();
 expect(screen.queryByRole("slider")).toBeNull();
 expect(screen.queryByRole("region",{name:"Comparación de variables"})).toBeNull();
});
it("all eight objectives supply voluntary recovery and distinct purposes across modes",()=>{
 for(const id of Object.keys(LEARNING_BRIDGES)){render(<LearningBridge objectiveIds={[id]}/>);const b=LEARNING_BRIDGES[id];expect(screen.getByText(b.foundation)).toBeInTheDocument();expect(screen.getByText(b.play)).toBeInTheDocument();expect(screen.getByText(b.study)).toBeInTheDocument();expect(screen.getByText(b.exam)).toBeInTheDocument();cleanup();}
 console.log("ADM_UNI_BRIDGE "+JSON.stringify({objectives:8,operations_stages:R6_STAGES.length,cell_stages:CELL_R4_STAGES.length,historical_stimuli_preserved:true,rdg_ready:false,new_pass:0}));
});
