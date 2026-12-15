import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {OperationsReviewR6,R6_STAGES,R6_TRANSFER} from "@/components/review/OperationsReviewR6";
import {CellReviewR4,CELL_R4_STAGES,CELL_R4_TRANSFER} from "@/components/review/CellReviewR4";
import {R5_STAGES} from "@/components/review/OperationsReviewR5";
import {CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {CELL_CHAPTERS} from "@/lib/rdg/cell-review-r2";
import {SCIENCE_LEVELS,SCIENCE_MODES} from "@/lib/science-m1";
import {scienceCE01FullCandidatePool,CE01_APPROVED_PROJECTION} from "@/lib/science-cell-ce01-provider";
import {scienceR229CandidatePool} from "@/lib/science-cell-r229-provider";
import {assessCellR147} from "@/lib/science-cell-r147-oracle";
import {assessCellQuiz,assessCellConstruction} from "@/lib/science-cell-r175-oracles";
import {assessCellR212Successor} from "@/lib/science-cell-r212-oracle";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {LearningBridge,LEARNING_BRIDGES} from "@/components/review/LearningBridge";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {R123_IDS} from "@/lib/math-operations-r123-candidate";
import {R119_IDS} from "@/lib/math-operations-r119-candidate";
import {R37_IDS} from "@/lib/math-operations-r37-candidate";
import {reconstructOperationsGameBasicIntermediate,reconstructOperationsGameCalculation,reconstructOperationsGameRational,reconstructOperationsGameRationalAssertion,reconstructOperationsGameAdvanced,reconstructOperationsGameNumericClaim} from "@/lib/rdg/operations-game-pc";
beforeEach(()=>localStorage.clear());afterEach(cleanup);
it("preserves the saved Célula positions and all stimuli except the CE-04 successor",()=>{
 expect(R6_STAGES.slice(0,R5_STAGES.length)).toEqual(R5_STAGES);expect(R6_STAGES.length).toBe(R5_STAGES.length+4);const historicalT4 = CELL_R2_STAGES.findIndex(stage => stage.kind === "transfer" && stage.task.id === "CE-T4");
 expect(historicalT4).toBeGreaterThan(-1);
 expect(CELL_R4_STAGES[historicalT4]).toMatchObject({kind:"transfer",task:{id:"CE-T4-R4",objectiveIds:["CE-04"]}});
 expect(CELL_R4_STAGES.slice(0,CELL_R2_STAGES.length).filter((_, index) => index !== historicalT4))
   .toEqual(CELL_R2_STAGES.filter((_, index) => index !== historicalT4));expect(CELL_R4_STAGES.length).toBe(CELL_R2_STAGES.length+2);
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
 const details=screen.getByText("Consultar regla y ejemplo: Observaciones y controles").closest("details")!;details.open=true;
 const comparison=screen.getByRole("region",{name:"Comparación de variables"});
 expect(comparison).toHaveTextContent("Solo cambia la nutrición");
 expect(comparison).toHaveTextContent("A, 21 − 12 = 9; B, 15 − 12 = 3");
 expect(comparison).toHaveTextContent("Para generalizar hacen falta mediciones repetidas");
 fireEvent.click(within(comparison).getByRole("button",{name:"Cambiar también temperatura"}));
 expect(comparison).toHaveTextContent("no permite atribuir el efecto a una sola variable");
 expect(comparison).toHaveTextContent("A, 21 − 12 = 9; B, 15 − 12 = 3");
 expect(comparison).toHaveTextContent("no predicciones del efecto de la temperatura");
 fireEvent.click(screen.getByRole("button",{name:"Estructuras, procesos y consecuencias"}));
 screen.getByText("Consultar regla y ejemplo: Separar procesos, fuentes y efectos").closest("details")!.open=true;
 const balance=screen.getByRole("region",{name:"Balance de ATP"});
 const slider=within(balance).getByRole("slider");
 for(let x=0;x<=40;x+=5){fireEvent.change(slider,{target:{value:String(x)}});const status=within(balance).getByRole("status");expect(status).toHaveTextContent("ATP total medido: "+(x+10)+" unidades");expect(status).toHaveTextContent("Reducción del total inicial: "+(40-x)+" ÷ 50 × 100 = "+((40-x)*2)+" %");}
 fireEvent.change(slider,{target:{value:"20"}});expect(within(balance).getByRole("status")).toHaveTextContent("20 ÷ 50 × 100 = 40 %");
 fireEvent.click(within(balance).getByRole("button",{name:"Reiniciar balance"}));
 expect(within(balance).getByRole("status")).toHaveTextContent("ATP total medido: 50 unidades");
 expect(within(balance).getByRole("status")).toHaveTextContent("No hay disminución respecto al inicio.");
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

it("new Cell transfer independently reconstructs controls and component balances; no hints or shared examples",()=>{
 const [control,balance]=CELL_R4_TRANSFER.slice(-2);
 const expectedControl=control.options.filter(x=>x.includes("distinta salinidad")&&x.includes("demás condiciones controladas"));
 expect(expectedControl).toEqual([control.answer]);
 const before=54-16,after=42-26;
 expect(balance.answer).toBe("La contribución mitocondrial inicial era "+before+" y las otras vías después aportan "+after);
 expect(before-26).toBe(12);expect(after).toBe(16);
 for(const q of [control,balance]){expect(new Set(q.options).size).toBe(4);expect(Object.keys(q.errors).sort()).toEqual(q.options.filter(x=>x!==q.answer).sort());expect(q.hint).toBeUndefined();expect(q.bridge).toBeUndefined();}
 localStorage.setItem("adm-rdg-celula-uni-r3-position",String(CELL_R4_STAGES.length-2));
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 expect(screen.getByText(control.prompt)).toBeInTheDocument();
 expect(screen.queryByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeNull();
 fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:control.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 fireEvent.click(screen.getByRole("button",{name:"Siguiente",exact:true}));
 expect(screen.getByText(balance.prompt)).toBeInTheDocument();expect(screen.queryByRole("slider")).toBeNull();
 fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:balance.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByText(balance.explanation)).toBeInTheDocument();
});

it("native UNI structural profiles cover all four objectives in both successor plans",async()=>{
 const {readFileSync}=await import("node:fs");
 const {execFileSync}=await import("node:child_process");
 // @ts-expect-error native JS validator
 const {validateUniReview}=await import("../../qa/certification/rdg/validate.mjs");
 for(const path of ["qa/certification/rdg/plans/MAT-ARIT-01-R6-UNI-candidate.json","qa/certification/rdg/plans/NATURALES-01-Celula-R4-UNI-candidate.json"]){const p=JSON.parse(readFileSync(path,"utf8"));const spec=p.route_specs[0];const stages=path.includes("MAT-ARIT")?R6_STAGES:CELL_R4_STAGES;const guided=stages.flatMap(x=>x.kind==="lesson"||x.kind==="guided"?[x.task]:[]);const transfers=stages.flatMap(x=>x.kind==="transfer"?[x.task]:[]);expect(spec.activities.map((x:{id:string;prompt:string})=>[x.id,x.prompt])).toEqual(guided.map(q=>[q.id,q.prompt]));expect(spec.transfer_tasks.map((x:{prompt:string})=>x.prompt)).toEqual(transfers.map(q=>q.prompt));expect(validateUniReview(spec)).toMatchObject({status:"PASS_STRUCTURAL",profiles:path.includes("MAT-ARIT")?8:4});const report=JSON.parse(execFileSync(process.execPath,["--import","./scripts/ts-resolve.mjs","qa/certification/rdg/validate.mjs",path,"--uni"],{encoding:"utf8"}));expect(report.status).toBe("PASS_STRUCTURAL");expect(report.uni).toEqual([expect.objectContaining({profiles:path.includes("MAT-ARIT")?8:4,status:"PASS_STRUCTURAL"})]);}
},120000);

it("Cell R4 explains nutrition and both tissue examples, without adding a reserved stimulus",()=>{
 render(<LearningBridge objectiveIds={["CE-03","CE-04"]}/>);
 expect(screen.getByText(/La nutrición aporta materia y energía/)).toHaveTextContent("heterótrofa obtiene materia orgánica del entorno");
 expect(screen.getByText(/Un tejido es un conjunto organizado/)).toHaveTextContent("el xilema vegetal conduce agua y minerales");
 expect(screen.getByText(/Un tejido es un conjunto organizado/)).toHaveTextContent("tejido muscular animal");
 expect(screen.getByText(/Para expresar una reducción como porcentaje/)).toHaveTextContent("divide la disminución entre el total inicial");
});

it("R6 T35: recover initial inventory with independent forward oracle, no help or answer before checking",()=>{
 const q=R6_TRANSFER.find(x=>x.id==="T35-R6")!;expect(q.id).toBe("T35-R6");const initial=94-(-5*8+3*12+6);expect(initial).toBe(92);expect(initial-40+36+6).toBe(94);expect(q.answer).toBe("94 + 5 × 8 − 3 × 12 − 6");expect(new Set(q.options).size).toBe(4);expect(Object.keys(q.errors).sort()).toEqual(q.options.filter(x=>x!==q.answer).sort());expect(q.hint).toBeUndefined();expect(q.bridge).toBeUndefined();
 localStorage.setItem("adm-rdg-operations-r5-position",String(R6_STAGES.findIndex(s=>s.kind==="transfer"&&s.task.id===q.id)));render(<OperationsReviewR6 back={<span>Regresar</span>}/>);expect(screen.getByText(q.prompt)).toBeInTheDocument();expect(screen.queryByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeNull();expect(screen.queryByRole("group",{name:"Decisión de razonamiento"})).toBeNull();expect(screen.queryByText(q.explanation)).toBeNull();fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:q.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));expect(screen.getByText(q.explanation)).toBeInTheDocument();
});

it("R6 T36–T38: independent oracles, exact choices and unaided feedback",()=>{
 const left=(72/8)*3;expect(left).toBe(27);expect(72/(8*3)).toBe(3);
 const direct=((23-11)*9-(23-11)*4)/6-2,distributed=12*(9-4)/6-2;expect(direct).toBe(8);expect(distributed).toBe(direct);
 const unknown=45/(Math.sqrt(81)-4)-Math.sqrt(16);expect(unknown).toBe(5);expect((Math.sqrt(81)-4)*(unknown+Math.sqrt(16))).toBe(45);
 const expected=["72 ÷ 8 primero; "+left,"12 × (9 − 4) ÷ 6 − 2",String(unknown)];
 for(const [i,q] of R6_TRANSFER.slice(-3).entries()){
  expect(q.id).toBe("T"+(36+i)+"-R6");expect(q.answer).toBe(expected[i]);expect(new Set(q.options).size).toBe(4);
  expect(Object.keys(q.errors).sort()).toEqual(q.options.filter(x=>x!==q.answer).sort());expect(q.hint).toBeUndefined();expect(q.bridge).toBeUndefined();
  localStorage.setItem("adm-rdg-operations-r5-position",String(R6_STAGES.findIndex(s=>s.kind==="transfer"&&s.task.id===q.id)));render(<OperationsReviewR6 back={<span>Regresar</span>}/>);
  expect(screen.getByText(q.prompt)).toBeInTheDocument();expect(screen.queryByRole("region",{name:"Fundamentos y puente a otros modos"})).toBeNull();expect(screen.queryByRole("group",{name:"Decisión de razonamiento"})).toBeNull();expect(screen.queryByText(q.explanation)).toBeNull();
  fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:q.answer,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));expect(screen.getByText(q.explanation)).toBeInTheDocument();cleanup();
 }
});

it("ADM v1.11: Cell foundations teach the actual procedures before guided decisions, not only the objective label",()=>{
 render(<LearningBridge objectiveIds={["CE-01","CE-03"]}/>);
 expect(screen.getByText(/Distingue linaje, recuento/)).toHaveTextContent("proliferación es aumento del número de células");
 expect(screen.getByText(/Distingue linaje, recuento/)).toHaveTextContent("función de un tejido depende de la actividad");
 expect(screen.getByText(/Una cadena proteica puede/)).toHaveTextContent("incorporar azúcares");
 expect(screen.getByText(/Una cadena proteica puede/)).toHaveTextContent("la glucólisis ocurre allí");
 const details=screen.getByText("Consultar regla y ejemplo: Separar procesos, fuentes y efectos").closest("details")!;details.open=true;
 const table=screen.getByRole("region",{name:"Interpretar fracciones celulares"});
 expect(within(table).getByRole("table",{name:"Observaciones de una preparación separada"})).toBeInTheDocument();
 expect(table).toHaveTextContent("No conocemos cuánto aporta cada una en la célula intacta");
 expect(table).toHaveTextContent("mediciones separadas en condiciones comparables");
 cleanup();
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("region",{name:"Interpretar fracciones celulares"})).toBeNull();
});

it("ADM v1.11: teach inverse division and domain before guided evaluation; keep transfer unaided",()=>{
 const divisor=56/7;const unknown=divisor-2;expect(divisor).toBe(8);expect(unknown).toBe(6);expect(56/(unknown+2)).toBe(7);
 render(<LearningBridge objectiveIds={["OP-03"]}/>);
 const details=screen.getByText("Consultar regla y ejemplo: Equivalencia y operaciones inversas").closest("details")!;details.open=true;
 expect(screen.getByText(/Si el divisor es desconocido/)).toHaveTextContent("verifica que el divisor obtenido no sea cero");
 expect(screen.getByText(/En 56 ÷/)).toHaveTextContent("56 ÷ (6 + 2) = 7");
 expect(screen.getByText(/En 56 ÷/)).toHaveTextContent("Si el cociente es cero, no uses esa división inversa");
 cleanup();
 render(<OperationsReviewR6 back={<span>Regresar</span>}/>);
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByText(/En 56 ÷/)).toBeNull();
});

// Independent affine reconstruction from the visible expression, not provider keys.
// Exact integer coefficients in this reviewed cohort; reject nonlinear inputs.
function visibleAffine(source:string):[number,number] {
 const s=source.replace(/\s/g,"").replace(/−/g,"-").replace(/\[/g,"(").replace(/\]/g,")");
 const tokens=s.match(/\d+|[□()+×÷-]/g)??[];
 if(tokens.join("")!==s)throw Error("unsupported affine stimulus");
 let i=0;
 const atom=():[number,number]=>{
  const x=tokens[i++];
  if(x==="("){const v=sum();if(tokens[i++]!==")")throw Error("missing close");return v;}
  if(x==="-"){const [a,b]=atom();return [-a,-b];}
  if(x==="□")return [1,0];
  if(!/^\d+$/.test(x??""))throw Error("expected visible integer");
  return [0,Number(x)];
 };
 const product=():[number,number]=>{
  let [a,b]=atom();
  while(tokens[i]==="×"||tokens[i]==="÷"){
   const op=tokens[i++],[c,d]=atom();
   if(op==="×"){if(a&&c)throw Error("nonlinear");[a,b]=[a*d+b*c,b*d];}
   else {if(c||!d)throw Error("invalid divisor");[a,b]=[a/d,b/d];}
  }
  return [a,b];
 };
 const sum=():[number,number]=>{
  let [a,b]=product();
  while(tokens[i]==="+"||tokens[i]==="-"){const sign=tokens[i++]==="+"?1:-1,[c,d]=product();a+=sign*c;b+=sign*d;}
  return [a,b];
 };
 const value=sum();
 if(i!==tokens.length||!value.every(Number.isSafeInteger))throw Error("incomplete or noninteger affine result");
 return value;
}
it("ADM v1.11: actual Operations games, identity versus equation, no exam-form requirement",()=>{
 const pool=MATH_LEVELS.flatMap(level=>MATH_MODES.flatMap(mode=>mathM3R197CandidatePool("Aritmética","Operaciones",level,mode)));
 expect(pool).toHaveLength(450);expect(new Set(pool.map(q=>q.id)).size).toBe(450);
 for(const level of MATH_LEVELS)for(const mode of MATH_MODES)expect(pool.filter(q=>q.level===level&&q.mode===mode)).toHaveLength({principiante:30,intermedio:50,avanzado:70}[level]);
 const identityIds=new Set<string>(),equationIds=new Set<string>();
 for(const q of pool.filter(q=>R123_IDS.includes(q.id))){
  const claims=q.assertions.filter(a=>a.text.includes(" equivale para todo entero □ a "));
  if(!claims.length)continue;
  expect(q.level).toBe("avanzado");expect(q.mode).toBe("clasificar");expect(claims).toHaveLength(1);
  const a=claims[0],m=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(a.text);
  expect(m).not.toBeNull();
  const left=visibleAffine(m![1]),right=visibleAffine(m![2]);
  expect(left[0]===right[0]&&left[1]===right[1]).toBe(a.truth);
  expect(q.assertionExplanations?.[a.text]).toBeTruthy();identityIds.add(q.id);
 }
 expect(identityIds.size).toBe(12);
 for(const q of pool.filter(q=>R119_IDS.includes(q.id))){
  const m=/^Completa (.+)\. El mismo entero sustituye ambos cuadros\. ¿Cuál es\?$/.exec(q.prompt);
  expect(m).not.toBeNull();const [l,r]=m![1].split(" = "),[a,b]=visibleAffine(l),[c,d]=visibleAffine(r);
  expect(a-c).not.toBe(0);const x=(d-b)/(a-c);expect(Number.isSafeInteger(x)).toBe(true);
  expect(q.options[q.answerIndex]).toBe(String(x));expect(a*x+b).toBe(c*x+d);equationIds.add(q.id);
 }
 expect(equationIds.size).toBe(3);
 expect(visibleAffine("4×(□+3)−□")).toEqual(visibleAffine("3×□+12"));
 expect(visibleAffine("3×□−12")).not.toEqual(visibleAffine("3×□+12"));
 expect(()=>visibleAffine("□×□")).toThrow("nonlinear");
 expect(()=>visibleAffine("3÷□")).toThrow("invalid divisor");
 render(<LearningBridge objectiveIds={["OP-03"]}/>);
 const details=screen.getByText("Consultar regla y ejemplo: Equivalencia y operaciones inversas").closest("details")!;details.open=true;
 expect(screen.getByText(/Una identidad conserva/)).toHaveTextContent("una ecuación puede cumplirse solo para algunos valores");
 expect(screen.getByText(/Probar un solo número/)).toHaveTextContent("compara el coeficiente y el término constante");
 expect(screen.getByText(/es una identidad/)).toHaveTextContent("basta probar □ = 0");
 console.log("ADM_OPERATIONS_GAME_PC_FOCAL "+JSON.stringify({inventory:pool.length,identity_claims:identityIds.size,equation_items:equationIds.size,ids:[...identityIds,...equationIds],pf:"NOT_APPLICABLE_GAMES",authority:"FOCAL_PROCEDURE_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11: validate all three visible R37/R41 decisions per game against taught procedures",()=>{
 const pool=MATH_LEVELS.flatMap(level=>mathM3R197CandidatePool("Aritmética","Operaciones",level,"clasificar"));
 const scope=pool.filter(q=>R37_IDS.includes(q.id));expect(scope).toHaveLength(15);
 const records=scope.map(q=>{
  expect(q.assertions).toHaveLength(3);
  const decisions=q.assertions.map(a=>{
   const x=reconstructOperationsGameBasicIntermediate(a.text);
   expect(x,a.text).not.toBeNull();
   expect(x!.value===x!.claimed,a.text).toBe(a.truth);
   expect(x!.objective).toBe(q.level==="principiante"?"OP-01":"OP-02");
   expect(q.assertionExplanations?.[a.text]).toBeTruthy();
   return x!.procedure;
  });
  return {id:q.id,level:q.level,decisions};
 });
 expect(records.filter(q=>q.level==="principiante")).toHaveLength(4);
 expect(records.filter(q=>q.level==="intermedio")).toHaveLength(11);
 expect(reconstructOperationsGameBasicIntermediate("La expresión (8+3)×2 vale 22.")?.value).toBe(22);
 expect(reconstructOperationsGameBasicIntermediate("En (16−5)×3, aumenta el sustraendo en 2 y aumenta el factor en 1. El resultado es 52.")?.value).toBe(36);
 expect(reconstructOperationsGameBasicIntermediate("Hay 4 cajas de 9 fichas. Se retiran 2 fichas de cada caja y se agregan 1 fichas sueltas al total. El resultado es 35.")?.value).toBe(29);
 expect(reconstructOperationsGameBasicIntermediate("La expresión no tiene datos suficientes.")).toBeNull();
 render(<LearningBridge objectiveIds={["OP-02"]}/>);
 const details=screen.getByText("Consultar regla y ejemplo: Cantidades, unidades y cambios").closest("details")!;details.open=true;
 expect(screen.getByText(/si aumenta el sustraendo/)).toHaveTextContent("disminuye la diferencia");
 expect(screen.getByText(/retirar 2 de cada caja/)).toHaveTextContent("retirar solo 2 del total");
 console.log("ADM_OPERATIONS_GAME_R37_R41_PC "+JSON.stringify({ids:records.length,decisions:records.reduce((n,q)=>n+q.decisions.length,0),basic:4,intermediate:11,pf:"NOT_APPLICABLE_GAMES",authority:"PROCEDURE_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11: consolidate existing basic/intermediate Quiz and Construir procedures with independent visible calculations",()=>{
 const pool=MATH_LEVELS.filter(l=>l!=="avanzado").flatMap(level=>MATH_MODES.filter(m=>m!=="clasificar").flatMap(mode=>mathM3R197CandidatePool("Aritmética","Operaciones",level,mode)));
 expect(pool).toHaveLength(160);
 const rows=pool.flatMap(q=>{
  const x=reconstructOperationsGameCalculation(q.prompt);if(!x)return [];
  expect(q.options[q.answerIndex],q.id).toBe(String(x.value));
  if(q.mode==="construir"){
   expect(q.steps).toHaveLength(2);
   // Unknown step wording is not silently certified; retain only the final decision.
   if(q.steps[0].label===x.stepLabel)expect(q.steps[0].choices[q.steps[0].answerIndex],q.id).toBe(String(x.intermediate));
   expect(q.steps[1].label,q.id).toBe("Resultado final");
   expect(q.steps[1].choices[q.steps[1].answerIndex],q.id).toBe(String(x.value));
  }
  return [{id:q.id,level:q.level,mode:q.mode,objective:x.objective,first_step_linked:q.mode==="construir"&&q.steps[0].label===x.stepLabel}];
 });
 expect(rows.length).toBeGreaterThanOrEqual(30);
 expect(new Set(rows.map(q=>q.level+"/"+q.mode)).size).toBe(4);
 expect(reconstructOperationsGameCalculation("Calcula 18 − (−7) − 4. ¿Cuál es el resultado?")?.value).toBe(21);
 expect(reconstructOperationsGameCalculation("Calcula (12 − 12) ÷ 3 + 8. ¿Cuál es el resultado?")?.value).toBe(8);
 expect(()=>reconstructOperationsGameCalculation("Calcula (12 − 12) ÷ 0 + 8. ¿Cuál es el resultado?")).toThrow("noninteger calculation");
 expect(reconstructOperationsGameCalculation("Calcula un valor sin datos.")).toBeNull();
 console.log("ADM_OPERATIONS_GAME_CALC_PC "+JSON.stringify({inventory:pool.length,linked:rows.length,construction_first_steps:rows.filter(q=>q.first_step_linked).length,by_level_mode:Object.fromEntries([...new Set(rows.map(q=>q.level+"/"+q.mode))].map(k=>[k,rows.filter(q=>q.level+"/"+q.mode===k).length])),unlinked:pool.length-rows.length,authority:"VISIBLE_CALCULATION_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11: exact rational reconstruction covers remaining intermediate calculations and R17/R23 classifications",()=>{
 const pool=MATH_LEVELS.flatMap(level=>MATH_MODES.flatMap(mode=>mathM3R197CandidatePool("Aritmética","Operaciones",level,mode)));
 const middle=pool.filter(q=>q.level==="intermedio"&&q.mode!=="clasificar");
 const rational=middle.filter(q=>!reconstructOperationsGameCalculation(q.prompt));
 expect(rational).toHaveLength(18);
 for(const q of rational){
  const x=reconstructOperationsGameRational(q.prompt);expect(x,q.id).not.toBeNull();
  expect(q.options[q.answerIndex],q.id).toBe(x!.value);
  if(q.mode==="construir"){
   expect(q.steps[0].label).toBe(x!.stepLabel);expect(q.steps[0].choices[q.steps[0].answerIndex]).toBe(x!.intermediate);
   expect(q.steps[1].label).toBe(x!.finalLabel);expect(q.steps[1].choices[q.steps[1].answerIndex]).toBe(x!.value);
  }
 }
 const classification=pool.filter(q=>q.mode==="clasificar"&&(q.modeOperation==="evaluar-tres-decisiones-racionales-r17"||(q.level==="intermedio"&&q.operation==="cociente-de-diferencia-racional-con-raiz")));
 expect(classification).toHaveLength(9);
 for(const q of classification){
  expect(q.assertions).toHaveLength(3);
  for(const a of q.assertions){
   const x=reconstructOperationsGameRationalAssertion(q.prompt,a.text);expect(x,a.text).not.toBeNull();expect(x!.truth,a.text).toBe(a.truth);
  }
 }
 const sample="Calcula (√(16/81) − 1/6) ÷ 2. Expresa una fracción simplificada.";
 expect(reconstructOperationsGameRational(sample)?.value).toBe("5/36");
 expect(reconstructOperationsGameRational(sample)?.intermediate).toBe("5/18");
 expect(reconstructOperationsGameRationalAssertion(sample,"La raíz cuadrada principal es -4/9.")?.truth).toBe(false);
 expect(()=>reconstructOperationsGameRational(sample.replace("÷ 2","÷ 0"))).toThrow("invalid rational");
 expect(()=>reconstructOperationsGameRational(sample.replace("16/81","15/81"))).toThrow("nonexact radical");
 expect(reconstructOperationsGameRational("Calcula √(16/81) + 1/3) − 2/9.")).toBeNull();
 console.log("ADM_OPERATIONS_RATIONAL_PC "+JSON.stringify({calculation_ids:rational.length,construction_steps:rational.filter(q=>q.mode==="construir").length,classification_ids:classification.length,classification_decisions:classification.length*3,authority:"EXACT_VISIBLE_RATIONAL_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11: advanced Quiz and Construir reuse exact visible procedures; preserve unknowns as REVIEW",()=>{
 const pool=MATH_MODES.filter(m=>m!=="clasificar").flatMap(mode=>mathM3R197CandidatePool("Aritmética","Operaciones","avanzado",mode));
 expect(pool).toHaveLength(140);
 const unmatched:string[]=[],rows=pool.flatMap(q=>{
  const x=reconstructOperationsGameAdvanced(q.prompt,q.steps[0].label);
  if(!x){unmatched.push(q.id);return [];}
  expect(q.options[q.answerIndex],q.id).toBe(x.value);
  expect(q.steps[0].choices[q.steps[0].answerIndex],q.id).toBe(x.intermediate);
  expect(q.steps[1].label,q.id).toBe(x.finalLabel);
  expect(q.steps[1].choices[q.steps[1].answerIndex],q.id).toBe(x.value);
  return [{id:q.id,mode:q.mode,objective:x.objective}];
 });
 expect(rows).toHaveLength(140);expect(unmatched).toEqual([]);
 expect(R119_IDS.every(id=>rows.some(q=>q.id===id))).toBe(true);
 expect(reconstructOperationsGameAdvanced("Completa 12×(5+3)−12×5 = 4×□. ¿Qué entero sustituye □?","Determina el valor del miembro izquierdo después de cancelar los productos iguales")?.value).toBe("9");
 expect(reconstructOperationsGameAdvanced("Completa 12×(5+3)−12×5 = 4×□. ¿Qué entero sustituye □?","Pregunta no enseñada")).toBeNull();
 expect(()=>reconstructOperationsGameAdvanced("Completa 12×(5+3)−12×5 = 0×□. ¿Qué entero sustituye □?","Determina el valor del miembro izquierdo después de cancelar los productos iguales")).toThrow("invalid advanced calculation");
 console.log("ADM_OPERATIONS_ADVANCED_CALC_PC "+JSON.stringify({inventory:pool.length,linked:rows.length,quiz:rows.filter(q=>q.mode==="quiz").length,construction:rows.filter(q=>q.mode==="construir").length,unmatched,authority:"VISIBLE_ADVANCED_PROCEDURE_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11: self-contained classification claims have independent visible numerical evidence",()=>{
 const pool=MATH_LEVELS.flatMap(level=>mathM3R197CandidatePool("Aritmética","Operaciones",level,"clasificar"));
 expect(pool).toHaveLength(150);
 const records=pool.flatMap(q=>{
  // These are the independent numerical assertions, not the full game.
  const decisions=q.assertions.flatMap((a,index)=>{
   const x=reconstructOperationsGameNumericClaim(a.text);if(!x)return [];
   expect(x.truth,a.text).toBe(a.truth);
   return [{index,objective:x.objective}];
  });
  return decisions.length?[{id:q.id,level:q.level,decisions}]:[];
 });
 expect(records.length).toBeGreaterThanOrEqual(40);
 expect(reconstructOperationsGameNumericClaim("La expresión (18−7)×3 vale 33.")?.truth).toBe(true);
 expect(reconstructOperationsGameNumericClaim("En otro cálculo, la expresión (√169 − 4) × (7 + √64) − 6 vale 129.")?.truth).toBe(true);
 expect(reconstructOperationsGameNumericClaim("La expresión 2÷3 vale 2/3.")?.truth).toBe(true);
 expect(reconstructOperationsGameNumericClaim("La expresión 1÷3 vale 1/2.")?.truth).toBe(false);
 expect(reconstructOperationsGameNumericClaim("La expresión □+2 vale 5.")).toBeNull();
 expect(()=>reconstructOperationsGameNumericClaim("La expresión 2÷0 vale 0.")).toThrow("invalid rational");
 expect(()=>reconstructOperationsGameNumericClaim("La expresión (2+3] vale 5.")).toThrow("unclosed visible group");
 console.log("ADM_OPERATIONS_NUMERIC_CLAIMS_PC "+JSON.stringify({inventory:pool.length,linked_ids:records.length,decisions:records.reduce((n,q)=>n+q.decisions.length,0),all_three:records.filter(q=>q.decisions.length===3).length,authority:"VISIBLE_NUMERIC_ASSERTION_REVIEW_NO_PASS",new_pass:0}));
});

it("ADM v1.11 CE-01 teaches the complete organization hierarchy before answering without revealing reserved items",()=>{
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 const map=screen.getByRole("region",{name:"Niveles de organización biológica"});
 expect(within(map).getAllByRole("button").map(x=>x.textContent)).toEqual(["Célula","Tejido","Órgano","Organismo"]);
 expect(within(map).getByRole("status")).toHaveTextContent("unidad estructural y funcional");
 fireEvent.click(within(map).getByRole("button",{name:"Tejido"}));
 expect(within(map).getByRole("status")).toHaveTextContent("Células organizadas");
 expect(within(map).getByRole("status")).toHaveTextContent(/matriz extracelular.*fibra de colágeno.*carece de membrana y citoplasma propios/);
 fireEvent.click(within(map).getByRole("button",{name:"Órgano"}));
 expect(within(map).getByRole("status")).toHaveTextContent("muscular y epitelial");
 expect(map).not.toHaveTextContent("fibra de colágeno");
 expect(within(map).getByRole("button",{name:"Órgano"})).toHaveAttribute("aria-pressed","true");
 fireEvent.click(within(map).getByRole("button",{name:"Organismo"}));
 expect(within(map).getByRole("status")).toHaveTextContent("levadura unicelular");
 expect(map).toHaveTextContent("no requiere tejidos ni órganos");
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("region",{name:"Niveles de organización biológica"})).toBeNull();
});

it("ADM v1.11 teaches only the four concrete game prerequisites with voluntary condition changes",()=>{
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 for(const [chapter,examples] of [
  ["Estructuras, procesos y consecuencias",[["Gradiente de protones","ATP sintasa","puede disminuir el aporte mitocondrial"],["Lumen del retículo","Espacio interior delimitado","aunque otras proteínas"]]],
  ["Modelos animal y vegetal",[["Tilacoides","Membranas internas del cloroplasto","puede disminuir la fotosíntesis"],["Ósmosis y turgencia","medio hipertónico","presión de turgencia"]]]
 ] as const){
  fireEvent.click(screen.getByRole("button",{name:chapter,exact:true}));
  const summary=screen.getByText("Aclarar términos de las aplicaciones");const details=summary.closest("details")!;
  expect(details.open).toBe(false);details.open=true;
  const panel=screen.getByRole("region",{name:"Puentes de estructura y función"});
  for(const [name,normal,changed] of examples){
   fireEvent.click(within(panel).getByRole("button",{name,exact:true}));
   expect(panel).toHaveTextContent(normal);
   expect(within(panel).getByRole("status")).toHaveTextContent("Explora el cambio");
   fireEvent.click(within(panel).getByRole("button",{name:"Explorar cambio"}));
   expect(within(panel).getByRole("status")).toHaveTextContent(changed);
   fireEvent.click(within(panel).getByRole("button",{name:"Restaurar condición"}));
   expect(within(panel).getByRole("status")).toHaveTextContent("Explora el cambio");
  }
 }
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByText("Aclarar términos de las aplicaciones")).toBeNull();
});

// PC is about the actual decision, not a family label. Native independent
// oracles reconstruct the observation/decision; the route supplies the rule.
const pcRules:Record<string,readonly [string,string,number,string,RegExp]>={
 "unidad estructural y funcional":["CE-01","CE-01",0,"Reconocer actividad vital de una unidad celular sin órganos.",/unidad estructural y funcional/],
 "unidad funcional":["CE-01","CE-01",0,"Reconocer actividad vital de una unidad celular sin órganos.",/unidad estructural y funcional/],
 "células a partir de células preexistentes":["CE-01","CE-R2-LINAGE",1,"Distinguir registro temporal de recuento.",/proceden de células preexistentes/],
 "división de células preexistentes":["CE-01","CE-R2-LINAGE",1,"Distinguir registro temporal de recuento.",/recuento final aislado no demuestra linaje/],
 "procedencia celular":["CE-01","CE-R2-LINAGE",1,"Vincular descendientes con unidad inicial.",/proceden de células preexistentes/],
 "entidad acelular":["CE-01","CE-A1",2,"Distinguir dependencia de hospedero y organización celular.",/dependen de maquinaria hospedera/],
 "límite acelular":["CE-01","CE-A1",2,"Distinguir genoma de organización celular.",/carecen de organización celular/],
 "componentes celulares compartidos":["CE-02","CE-R2-EVIDENCE",0,"Separar rasgos comunes de diagnósticos.",/membrana, citoplasma, ADN y ribosomas/],
 "organización procariota":["CE-02","CE-R2-EVIDENCE",1,"Localizar ADN sin envoltura.",/ADN se organiza sin envoltura nuclear/],
 "núcleo eucariota":["CE-02","CE-A2",1,"Relacionar envoltura con delimitación nuclear.",/núcleo delimitado/],
 "membrana plasmática":["CE-03","CE-R2-APP-3",0,"Predecir cambio de intercambio sin atribuirlo a soporte.",/regula intercambio selectivo/],
 "citoplasma":["CE-03","CE-03",0,"Distinguir citosol y estructuras extranucleares.",/citosol y estructuras extranucleares/],
 "ribosoma":["CE-03","CE-A3",1,"Distinguir traducción y procesamiento.",/Ribosoma: traducción/],
 "retículo endoplasmático rugoso":["CE-03","CE-R2-APP-4",1,"Distinguir entrada y procesamiento inicial.",/entrada y procesamiento inicial/],
 "aparato de Golgi":["CE-03","CE-R2-APP-4",1,"Separar modificación, clasificación y entrega.",/Golgi: modificación, clasificación y distribución/],
 "mitocondria":["CE-03","CE-R2-APP-5",2,"Inferir disminución de aporte respiratorio sin negar otras vías.",/otras vías, como glucólisis, también aportan ATP/],
 "cloroplasto":["CE-04","CE-R2-APP-7",1,"Distinguir fotosíntesis de respiración y excepción de raíz.",/una raíz puede no tener cloroplastos/],
 "pared celular vegetal":["CE-04","CE-A4",1,"Distinguir soporte de intercambio.",/Pared de celulosa y cloroplastos/],
 "vacuola central vegetal":["CE-04","CE-R2-APP-6",2,"Relacionar agua y turgencia sin inferir ruptura de pared.",/perder firmeza sin perder su pared/]
};
const pcNeeds=[
 {id:"gradiente",objective:"CE-03",label:"Gradiente de protones",pattern:/gradiente (?:de protones|mitocondrial)|cadena respiratoria/i,normal:"ATP sintasa",effect:"puede disminuir el aporte mitocondrial"},
 {id:"lumen",objective:"CE-03",label:"Lumen del retículo",pattern:/\blumen\b|entrada de proteínas de secreción|entrada de cadenas secretoras/i,normal:"Espacio interior delimitado",effect:"aunque otras proteínas"},
 {id:"tilacoides",objective:"CE-04",label:"Tilacoides",pattern:/tilacoi/i,normal:"Membranas internas del cloroplasto",effect:"puede disminuir la fotosíntesis"},
 {id:"osmosis",objective:"CE-04",label:"Ósmosis y turgencia",pattern:/hipertónic|isotónic|cambio osmótico|concentración de solutos externos/i,normal:"medio hipertónico",effect:"presión de turgencia"}
] as const;
it("ADM v1.11 R4 local PC: bind all 450 native game identities to independently reconstructed decisions and actual taught rules",()=>{
 const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
 const bytes=(p:string)=>readFileSync(p);
 const exact=(p:string,pin:string)=>{const b=bytes(p);expect(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")).toBe(pin);return JSON.parse(b.toString("utf8"));};
 const old=exact("qa/certification/rdg/selections/NATURALES-01-R205.json","8f560f89e19a8cf180efdc6357cd9888c452e869"),added=exact("qa/certification/rdg/selections/NATURALES-01-R230.json","892fb244df80d002aad42c1bba7f86fb910ac867");
 const selected=new Map<string,string>([...old.items,...added.items].map((q:{id:string;content_sha256:string})=>[q.id,q.content_sha256]));
 const addedIds=new Set<string>(added.items.map((q:{id:string})=>q.id));
 const changed=new Map<string,string>(CE01_APPROVED_PROJECTION.map(x=>[x.id,x.successor]));
 changed.set("science-m1-biologia-celula-clasificar-intermedio-1","49df716c97fffd6a8fdcbcf58357a17878fce7f25b0ea0f77dcfc7b80e0d73aa");
 expect(selected.size).toBe(450);expect(changed.size).toBe(9);
 const nodes=new Set(CELL_R4_STAGES.map(s=>s.kind==="chapter"?s.chapter.id:s.task.id));
 for(const [concept,[objective,node,index,,anchor]] of Object.entries(pcRules)){
  const chapter=CELL_CHAPTERS.find(c=>c.id===objective)!;
  expect(chapter.rules[index],concept).toMatch(anchor);expect(nodes.has(node),concept).toBe(true);
 }
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 for(const objective of ["CE-03","CE-04"]){
  const chapter=CELL_CHAPTERS.find(c=>c.id===objective)!;
  fireEvent.click(screen.getByRole("button",{name:chapter.title,exact:true}));
  screen.getByText("Aclarar términos de las aplicaciones").closest("details")!.open=true;
  const panel=screen.getByRole("region",{name:"Puentes de estructura y función"});
  if(objective==="CE-03")expect(panel).toHaveTextContent("La cadena respiratoria ayuda a mantener");
  for(const x of pcNeeds.filter(x=>x.objective===objective)){
   fireEvent.click(within(panel).getByRole("button",{name:x.label,exact:true}));expect(panel).toHaveTextContent(x.normal);
   if(x.id==="osmosis")expect(panel).toHaveTextContent("medio isotónico no hay una tendencia neta");
   fireEvent.click(within(panel).getByRole("button",{name:"Explorar cambio"}));expect(within(panel).getByRole("status")).toHaveTextContent(x.effect);
  }
 }
 const effects:Record<string,string>={"cambia el intercambio selectivo":"membrana plasmática","disminuye el soporte mecánico":"pared celular vegetal","disminuye el ensamblaje de polipéptidos":"ribosoma","se altera la clasificación de proteínas hacia sus destinos":"aparato de Golgi","se altera la entrada inicial de proteínas secretoras al lumen":"retículo endoplasmático rugoso","disminuye el aporte de ATP de la respiración aerobia":"mitocondria","disminuye la fotosíntesis del tejido iluminado":"cloroplasto","disminuye la presión de turgencia":"vacuola central vegetal","se pierde la delimitación del genoma nuclear":"núcleo eucariota","el ADN no está en un núcleo delimitado":"organización procariota","la fracción contiene citosol y estructuras fuera del núcleo":"citoplasma","depende de una célula hospedera para replicarse":"entidad acelular","la nueva célula procede de otra célula observada":"división de células preexistentes","ambos modelos poseen ADN y ribosomas":"componentes celulares compartidos"};
 const rows:{id:string;hash:string;mode:string;level:string;status:string;links:{concept:string;objective:string;node:string;procedure:string;rule:number}[];prerequisites:string[]}[]=[];
 const reverse:Record<string,string[]>=Object.fromEntries(Object.keys(pcRules).map(k=>[k,[]]));
 const needs:Record<string,string[]>=Object.fromEntries(pcNeeds.map(x=>[x.id,[]]));
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const baseline=scienceR229CandidatePool("Biología","Célula",level,mode),pool=scienceCE01FullCandidatePool("Biología","Célula",level,mode);
  expect(pool.map(q=>q.id)).toEqual(baseline.map(q=>q.id));
  for(const [i,q] of pool.entries()){
   expect(hash(baseline[i]),q.id).toBe(selected.get(q.id));
   const successor=changed.get(q.id),content=hash(q);expect(content,q.id).toBe(successor??selected.get(q.id));
   let concepts:string[],objectives:string[];
   if(mode==="clasificar"){
    const b=assessCellR147(successor?baseline[i]:q);
    concepts=b.decisions.map(d=>d.concept);objectives=b.objectives;
    if(successor){
     const v=/^Tres registros independientes de .+?: A\) (.+); B\) (.+); C\) (.+)\. Clasifica cada atribución como verdadera o falsa\.$/.exec(q.prompt);
     expect(v,q.id).not.toBeNull();expect(v!.slice(2)).toEqual(b.decisions.slice(1).map(d=>d.visible));
     expect(q.assertions.slice(1)).toEqual(baseline[i].assertions.slice(1));
     const visible=v![1],actual=q.assertions[0].text;
     let concept:string,correct:string,wrong:string;
     if(/ciliado aislado|protistas individuales|protista aislado/.test(visible)){
      concept="unidad funcional";correct="unidad estructural y funcional";wrong=/ciliado/.test(visible)?"necesidad de tejidos para toda función vital":/protistas/.test(visible)?"dependencia obligatoria de órganos diferenciados":"suficiencia de componentes aislados para toda actividad coordinada";
     }else if(/dos descendientes|señales distintas|sucesivas divisiones/.test(visible)){
      concept="procedencia celular";correct="procedencia de células nuevas a partir de otras células";wrong=/dos descendientes/.test(visible)?"formación de células sin progenitor":/señales distintas/.test(visible)?"aparición de células independientes de las unidades iniciales":"prueba de origen espontáneo por el aumento de recuento";
     }else if(/partícula|partículas/.test(visible)&&/susceptibles/.test(visible)){
      concept="límite acelular";correct="entidad acelular dependiente de hospedero";wrong=/cubierta proteica/.test(visible)?"organismo celular con metabolismo propio":/preparación sin células/.test(visible)?"multiplicación por división de unidades celulares propias":"organización celular con traducción propia";
     }else throw Error("Unreviewed CE-01 successor "+q.id);
     expect([correct,wrong].map(x=>"Registro A: la función o rasgo indicado corresponde a "+x+"."),q.id).toContain(actual);
     expect(q.assertions[0].truth,q.id).toBe(actual==="Registro A: la función o rasgo indicado corresponde a "+correct+".");
     concepts=[concept,...concepts.slice(1)];objectives=["CE-01",...b.decisions.slice(1).map(x=>x.objective)];
    }
   }else if(mode==="quiz"){
    const b=assessCellQuiz(q);concepts=b.map(d=>d.answer);objectives=b.map(d=>d.objective);
   }else{
    const b=addedIds.has(q.id)?assessCellR212Successor(q):assessCellConstruction(q);
    expect(effects[b.keys[1]],q.id).toBeDefined();concepts=[b.keys[0],effects[b.keys[1]]];objectives=b.objectives;
   }
   expect(concepts,q.id).toEqual(q.concept.split(" / "));
   const links=concepts.map(concept=>{const r=pcRules[concept];expect(r,q.id).toBeDefined();reverse[concept].push(q.id);return {concept,objective:r[0],node:r[1],rule:r[2],procedure:r[3]};});
   expect([...new Set(links.map(x=>x.objective))].sort(),q.id).toEqual([...new Set(objectives)].sort());
   const prerequisites=pcNeeds.filter(x=>x.pattern.test(q.prompt)).map(x=>{expect(links.some(k=>k.objective===x.objective),q.id).toBe(true);needs[x.id].push(q.id);return x.id;});
   rows.push({id:q.id,hash:content,mode,level,status:successor?"SUCCESSOR_PC_CANDIDATE":"HISTORICAL_ID_PC_REVIEW",links,prerequisites});
  }
 }
 expect(rows.length).toBe(450);expect(new Set(rows.map(x=>x.id)).size).toBe(450);
 expect(rows.filter(x=>x.status==="SUCCESSOR_PC_CANDIDATE")).toHaveLength(9);expect(Object.values(reverse).every(x=>x.length>0)).toBe(true);expect(Object.values(needs).every(x=>x.length>0)).toBe(true);
 for(const row of rows)console.log("ADM_CELL_R4_GAME_PC_ID "+JSON.stringify(row));
 console.log("ADM_CELL_R4_GAME_PC "+JSON.stringify({authority:"CURRENT_ROUTE_LOCAL_PC_REVIEW_NO_PASS",route_sha256:createHash("sha256").update(bytes("src/components/review/CellReviewR4.tsx")).digest("hex"),plan_sha256:createHash("sha256").update(bytes("qa/certification/rdg/plans/NATURALES-01-Celula-R4-UNI-candidate.json")).digest("hex"),ids:rows.length,historical:441,successors:9,concepts:Object.fromEntries(Object.entries(reverse).map(([k,v])=>[k,new Set(v).size])),prerequisites:Object.fromEntries(Object.entries(needs).map(([k,v])=>[k,v.length])),affected:new Set(Object.values(needs).flat()).size,pf:"NOT_REQUIRED_FOR_GAMES",c09_integral:"OPEN",new_pass:0}));
});
it("switching prerequisite chapters resets the voluntary condition",()=>{
 render(<CellReviewR4 back={<span>Regresar</span>}/>);
 fireEvent.click(screen.getByRole("button",{name:"Estructuras, procesos y consecuencias"}));
 screen.getByText("Aclarar términos de las aplicaciones").closest("details")!.open=true;
 let panel=screen.getByRole("region",{name:"Puentes de estructura y función"});
 fireEvent.click(within(panel).getByRole("button",{name:"Lumen del retículo"}));fireEvent.click(within(panel).getByRole("button",{name:"Explorar cambio"}));
 fireEvent.click(screen.getByRole("button",{name:"Modelos animal y vegetal"}));
 const d=screen.getByText("Aclarar términos de las aplicaciones").closest("details")!;expect(d.open).toBe(false);d.open=true;
 panel=screen.getByRole("region",{name:"Puentes de estructura y función"});
 expect(within(panel).getByRole("button",{name:"Tilacoides"})).toHaveAttribute("aria-pressed","true");
 expect(within(panel).getByRole("status")).toHaveTextContent("Explora el cambio");
});

it("ADM v1.11: the reticulum lumen prerequisite is not triggered by vacuolar volume",()=>{
 const lumen=pcNeeds.find(x=>x.id==="lumen")!;
 expect(lumen.pattern.test("disminuye el volumen vacuolar")).toBe(false);
 expect(lumen.pattern.test("la proteína entra al lumen del retículo")).toBe(true);
 expect(lumen.pattern.test("se bloquea la entrada de cadenas secretoras")).toBe(true);
});

it("Célula CE-04: compare the observation across tissues without inferring origin or activity", () => {
 const position = CELL_R4_STAGES.findIndex(stage => stage.kind === "transfer" && stage.task.id === "CE-T4-R4");
 localStorage.setItem("adm-rdg-celula-uni-r3-position", String(position));
 const alternatives = [
  [/pueden fotosintetizar por igual/, /Ninguno de esos rasgos permite confirmar/],
  [/corresponde a otro tipo celular/, /no cambia su procedencia/],
  [/realiza el proceso a mayor velocidad/, /habría que medir la actividad fotosintética/],
  [/Solo en el tejido exterior se detectó/, /La detección de una estructura no mide su actividad/],
 ] as const;
 for (const [option, explanation] of alternatives) {
  const view = render(<CellReviewR4 back={<span>Regresar</span>}/>);
  expect(screen.getByText(/dos tejidos del mismo tallo joven.*detecta cloroplastos solo en las células del tejido exterior/)).toBeInTheDocument();
  expect(screen.queryByText(/La detección de una estructura no mide su actividad/)).toBeNull();
  expect(screen.queryByRole("region", {name:"Fundamentos y puente a otros modos"})).toBeNull();
  expect(screen.queryByRole("button", {name:"Necesito una pista"})).toBeNull();
  fireEvent.click(within(screen.getByRole("group", {name:"Respuestas"})).getByRole("button", {name:option}));
  fireEvent.click(screen.getByRole("button", {name:"Comprobar"}));
  expect(screen.getByText(explanation)).toBeInTheDocument();
  expect(document.activeElement).toHaveTextContent(explanation);
  view.unmount();
 }
});

it("CE-T5 distingue tres errores sin pistas en el título ni en la longitud de la clave",()=>{
 const task=CELL_R4_TRANSFER.find(t=>t.id==="CE-T5-R4")!;
 const sizes=task.options.map(o=>o.length);
 expect(Math.max(...sizes)/Math.min(...sizes)).toBeLessThan(1.2);
 expect(task.answer.length).toBeLessThan(Math.max(...sizes));
 const errors=[
  ["distinta salinidad e iluminación","La iluminación también cambia"],
  ["sin datos de partida","Sin conocer los recuentos iniciales"],
  ["igual salinidad","La salinidad no cambia"]
 ];
 for(const [cue,cause] of errors){
  localStorage.setItem("adm-rdg-celula-uni-r3-position",String(CELL_R4_STAGES.length-2));
  render(<CellReviewR4 back={<span>Regresar</span>}/>);
  expect(screen.getByRole("heading",{name:"El caso de las algas unicelulares"})).toBeVisible();
  expect(screen.queryByText(task.explanation)).toBeNull();
  const option=task.options.find(o=>o.includes(cue))!;
  expect(option).not.toBe(task.answer);
  fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));
  fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
  expect(task.errors[option]).toContain(cause);
  expect(screen.getByText(task.errors[option],{exact:false})).toBeVisible();
  cleanup();
 }
});
