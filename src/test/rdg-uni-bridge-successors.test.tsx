import {afterEach,beforeEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {OperationsReviewR6,R6_STAGES,R6_TRANSFER} from "@/components/review/OperationsReviewR6";
import {CellReviewR4,CELL_R4_STAGES,CELL_R4_TRANSFER} from "@/components/review/CellReviewR4";
import {R5_STAGES} from "@/components/review/OperationsReviewR5";
import {CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {LearningBridge,LEARNING_BRIDGES} from "@/components/review/LearningBridge";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {R123_IDS} from "@/lib/math-operations-r123-candidate";
import {R119_IDS} from "@/lib/math-operations-r119-candidate";
import {R37_IDS} from "@/lib/math-operations-r37-candidate";
import {reconstructOperationsGameBasicIntermediate,reconstructOperationsGameCalculation,reconstructOperationsGameRational,reconstructOperationsGameRationalAssertion,reconstructOperationsGameAdvanced,reconstructOperationsGameNumericClaim} from "@/lib/rdg/operations-game-pc";
beforeEach(()=>localStorage.clear());afterEach(cleanup);
it("retains all historical learning and transfer stimuli and positions, not just counts",()=>{
 expect(R6_STAGES.slice(0,R5_STAGES.length)).toEqual(R5_STAGES);expect(R6_STAGES.length).toBe(R5_STAGES.length+4);expect(CELL_R4_STAGES.slice(0,CELL_R2_STAGES.length)).toEqual(CELL_R2_STAGES);expect(CELL_R4_STAGES.length).toBe(CELL_R2_STAGES.length+2);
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
 fireEvent.click(within(map).getByRole("button",{name:"Órgano"}));
 expect(within(map).getByRole("status")).toHaveTextContent("muscular y epitelial");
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
