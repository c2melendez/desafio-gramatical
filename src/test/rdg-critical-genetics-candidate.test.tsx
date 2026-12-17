import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReviewActivity} from "@/components/review/SharedReview";
import {CRITICAL_REVIEW} from "@/lib/rdg/critical-candidate";
import {GENETICS_REVIEW} from "@/lib/rdg/genetics-candidate";
import {GENETICS_TRANSFER_CANDIDATE} from "@/lib/rdg/genetics-transfer-candidate";
import {readingPool} from "@/lib/reading";
import {scienceM3Pool} from "@/lib/science-m3";
import {LEVELS,type Mode} from "@/lib/grammar";
afterEach(cleanup);

it.each([
 ["GE-T2", "Descendencia de un cruce"],
 ["GE-T4", "Grupos sanguíneos en la descendencia"],
])("%s presenta los datos sin nombrar la regla de herencia", (id, heading) => {
 const task = GENETICS_REVIEW.transfer.find(item => item.id === id)!;
 render(<ReviewActivity task={task} transfer/>);
 const region = screen.getByRole("region", {name: heading});
 expect(within(region).getByRole("heading", {name: heading})).toBeVisible();
 expect(within(region).getByText(task.prompt)).toBeVisible();
});

it("LC-T1 contrasta la cifra del acta con las reparaciones terminadas del mismo mes",()=>{
 const transfer=CRITICAL_REVIEW.transfer.find(task=>task.id==="LC-T1")!;
 render(<ReviewActivity task={transfer} transfer/>);

 const passage=screen.getByText(/^Un acta/).textContent!;
 const claim=passage.match(/(?:en junio se repararon|se repararon) (\d+|seis) pupitres/);
 const register=passage.match(/En junio figuran (\d+) reparaciones terminadas y (\d+) pendientes; en mayo figuran (\d+) terminadas/);
 expect(claim,"El acta debe indicar la cifra y el mes que se verifican").not.toBeNull();
 expect(register,"El registro visible debe distinguir mes y estado de las reparaciones").not.toBeNull();

 const claimedCount=claim![1]==="seis"?6:Number(claim![1]);
 const [completed,pending,previousMonth]=register!.slice(1).map(Number);
 expect(completed).toBeLessThan(claimedCount);
 expect(completed+pending).toBe(claimedCount);
 expect(completed+previousMonth).toBeGreaterThan(claimedCount);
 expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
 expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();

 const answers=within(screen.getByRole("group",{name:"Respuestas"}));
 fireEvent.click(answers.getByRole("button",{name:new RegExp(`El registro contradice la cifra del acta: en junio solo constan ${completed} reparaciones terminadas`)}));
 fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByRole("status")).toHaveTextContent("¡Bien razonado!");
 expect(screen.getByRole("status")).toHaveFocus();
});

const expected:Record<string,string>={"LC-A1":"La afirmación de que es el espacio más acogedor","LC-A2":"Mediciones comparables de gradas cubiertas y descubiertas en horarios equivalentes","LC-A3":"El anuncio busca persuadir y la selección desconocida limita la generalización","LC-T1":"El registro contradice la cifra del acta: en junio solo constan 4 reparaciones terminadas","LC-T2":"Los tiempos de espera antes y después, con demanda y personal comparables","LC-T3":"La selección de casos y la ausencia de comparación impiden establecer superioridad general","GE-A1":"La información de la región de ADN se transcribe en ARN","GE-A2":"50 %","GE-A3":"El ambiente puede influir en el fenotipo aun con genotipos iguales","GE-A4":"A y O","GE-A5":"Alteración numérica cromosómica","GE-T1":"ARN mensajero","GE-T2":"25 %","GE-T3":"Una comparación directa de las secuencias de ADN relevantes","GE-T4":"A y B","GE-T5":"Secuencia con sustitución; número de cromosomas habitual."};
Object.assign(expected,{"GE-T9":String(2*18-(2*6+7)),"GE-A6":"B+","GE-A7":"Las hijas XX","GE-A8":"La variante somática se detectó en piel, sin evidencia de transmisión germinal","GE-T6":"A−","GE-T7":"De la madre","GE-T8":"Se observó un cambio de color. Falta comprobar su transmisión."});
for(const route of [CRITICAL_REVIEW,GENETICS_TRANSFER_CANDIDATE])it(route.title+" R74 every choice, transfer isolation and progressive matrix",()=>{
 for(const [transfer,tasks] of [[false,route.lessons],[true,route.transfer]] as const)for(const task of tasks){
  expect(task.answer).toBe(expected[task.id]);expect(new Set(task.options).size).toBe(4);
  for(const option of task.options){
   render(<ReviewActivity task={task} transfer={transfer}/>);
   expect(screen.queryByRole("table")).not.toBeInTheDocument();
   if(task.matrix&&!transfer){for(let i=1;i<task.bridge!.length;i++)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));expect(screen.getByRole("table",{name:task.matrix.caption})).toBeInTheDocument();}
   if(transfer){expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();}
   fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));const feedback=screen.getByRole("status");expect(feedback).toHaveTextContent(task.explanation);if(option!==task.answer)expect(feedback).toHaveTextContent(task.errors[option]);cleanup();
  }
 }
});
it("R74 screen transfer prompts against both real local banks",()=>{
 const modes:Mode[]=["clasificar","quiz","construir"];
 const pools=[LEVELS.flatMap(l=>modes.flatMap(m=>readingPool(l,"Lectura crítica",m))),LEVELS.flatMap(l=>modes.flatMap(m=>scienceM3Pool("Biología","Genética",l,m)))];
 const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g," ").trim();
 for(const [i,route] of [CRITICAL_REVIEW,GENETICS_TRANSFER_CANDIDATE].entries()){
  const bank=pools[i];expect(bank.length).toBe(450);
  const fields=bank.flatMap(q=>{const r=q as unknown as Record<string,unknown>;return ["prompt","question","passage"].flatMap(k=>typeof r[k]==="string"?[norm(r[k] as string)]:[]);});
  expect(fields.length).toBeGreaterThan(0);for(const t of route.transfer)expect(fields.includes(norm(t.prompt))).toBe(false);
  console.log("R74_CANDIDATE "+JSON.stringify({route:route.title,bank_records:bank.length,activities:route.lessons.length,transfers:route.transfer.length,exact_matches:0,authority:"LOCAL_SCREEN_ONLY",rdg_ready:false}));
 }
});

it("R74 independent cross enumeration and hidden matrix in transfer",()=>{
 const outcomes=(a:string[],b:string[])=>a.flatMap(x=>b.map(y=>x+y));
 const expectedHalf=outcomes(["R","r"],["r","r"]).filter(x=>x==="rr").length/4;
 const expectedQuarter=outcomes(["B","b"],["B","b"]).filter(x=>x==="bb").length/4;
 expect(GENETICS_REVIEW.lessons.find(x=>x.id==="GE-A2")?.answer).toBe((100*expectedHalf)+" %");
 expect(GENETICS_REVIEW.transfer.find(x=>x.id==="GE-T2")?.answer).toBe((100*expectedQuarter)+" %");
 const task=GENETICS_REVIEW.lessons.find(x=>x.id==="GE-A2")!;
 render(<ReviewActivity task={task} transfer/>);expect(screen.queryByRole("table")).not.toBeInTheDocument();expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
});

it.each([
 {
  id:"GE-T5",
  first:["Secuencia con sustitución","Secuencia sin sustitución"],
  second:["número de cromosomas habitual","número de cromosomas alterado"],
  evidence:[/se detecta una sustitución de un nucleótido/,/número habitual de cromosomas/],
  separator:"; ",
 },
 {
  id:"GE-T8",
  first:["Se observó un cambio de color","Se detectó una variante de ADN"],
  second:["Falta comprobar su transmisión","Se comprobó su transmisión"],
  evidence:[/un grupo cambia de color/,/No se analizó el ADN ni la descendencia/],
  separator:". ",
 },
])("$id exige combinar las dos observaciones del estímulo",({id,first,second,evidence,separator})=>{
 const task=GENETICS_REVIEW.transfer.find(item=>item.id===id)!;
 render(<ReviewActivity task={task} transfer/>);
 const stimulus=screen.getByText(task.prompt,{exact:true}).textContent!;
 expect(stimulus).toMatch(evidence[0]);
 expect(stimulus).toMatch(evidence[1]);
 const responses=within(screen.getByRole("group",{name:"Respuestas"}));
 const options=responses.getAllByRole("button").map(option=>option.textContent!);
 const combinations=first.flatMap(observation=>
  second.map(conclusion=>observation+separator+conclusion+".")
 );
 expect(options.toSorted()).toEqual(combinations.toSorted());

 const conclusion=first[0]+separator+second[0]+".";
 fireEvent.click(responses.getByRole("button",{name:conclusion,exact:true}));
 fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));
 expect(screen.getByRole("status")).toHaveTextContent("¡Bien razonado!");
 expect(screen.getByRole("status")).toHaveFocus();
});

// Reuse the existing Bridge. No new renderer, answer requirement or transfer aid.
it("Genética: eight visible foundations before response and optional worked examples; transfer remains isolated",()=>{
 expect(GENETICS_REVIEW.lessons).toHaveLength(8);expect(GENETICS_REVIEW.transfer).toHaveLength(8);expect(GENETICS_TRANSFER_CANDIDATE.transfer).toHaveLength(9);
 for(const task of GENETICS_REVIEW.lessons){
  expect(task.bridge!.length).toBeGreaterThanOrEqual(5);
  render(<ReviewActivity task={task}/>);
  const region=screen.getByRole("region",{name:"Organizador de razonamiento"});
  expect(region).toHaveTextContent(task.bridge![0].text);
  expect(screen.getByRole("button",{name:"Comprobar"})).toBeDisabled();
  for(let i=1;i<task.bridge!.length;i++)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
  expect(region).toHaveTextContent(task.bridge!.at(-1)!.text);
  expect(screen.getByRole("button",{name:"Revelar siguiente paso"})).toBeDisabled();cleanup();
  render(<ReviewActivity task={task} transfer/>);expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();expect(screen.queryByRole("table")).not.toBeInTheDocument();cleanup();
 }
 // Independent enumeration of the extra worked examples, not a new bank key.
 const outcomes=(a:string[],b:string[])=>a.flatMap(x=>b.map(y=>x+y));
 expect(outcomes(["M","m"],["m","m"]).filter(x=>x==="mm").length*outcomes(["N","n"],["N","n"]).filter(x=>x==="nn").length/16).toBe(1/8);
 const births=["R","d"].flatMap(a=>["R","d"].flatMap(b=>["R","d"].map(c=>a+b+c)));
 expect(births.filter(x=>[...x].filter(y=>y==="R").length===2).length/births.length).toBe(3/8);
 console.log("ADM_GENETICS_REPASO_FOUNDATIONS "+JSON.stringify({foundations:8,worked_examples:11,transfer_preserved:8,renderer:"SharedReview",rdg_ready:false,new_pass:0}));
});

it("Genética: applies codominance beyond ABO through optional guided practice",()=>{
 const task=GENETICS_REVIEW.lessons.find(lesson=>lesson.id==="GE-A2")!;
 const gametes=["L","P"];
 const offspring=gametes.flatMap(first=>gametes.map(second=>first+second));
 const expectedCount=14*offspring.filter(genotype=>new Set(genotype).size===2).length/offspring.length;
 render(<ReviewActivity task={task}/>);
 const organizer=screen.getByRole("region",{name:"Organizador de razonamiento"});
 expect(organizer).toHaveTextContent("Con codominancia se observan los dos rasgos del heterocigoto");
 expect(organizer).not.toHaveTextContent("LP × LP");
 fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
 fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
 fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
 expect(organizer).toHaveTextContent("LP × LP");
 expect(organizer).toHaveTextContent(`se esperan ${expectedCount} con líneas y puntos`);
 cleanup();
 render(<ReviewActivity task={GENETICS_REVIEW.transfer.find(item=>item.id==="GE-T2")!} transfer/>);
 expect(screen.queryByText(/LP × LP/)).not.toBeInTheDocument();
});

it("CRITICAL_REVIEW: foundations before response and optional worked examples without transfer leakage",()=>{
 const anchors=["Un hecho comprobable puede contrastarse","Una tesis es la afirmación o propuesta que se defiende","El propósito comunicativo puede ser informar"];
 for(const [index,task] of CRITICAL_REVIEW.lessons.entries()){
  render(<ReviewActivity task={task}/>);
  const organizer=screen.getByRole("region",{name:"Organizador de razonamiento"});
  expect(organizer).toHaveTextContent(anchors[index]);
  expect(organizer).not.toHaveTextContent("Ejemplo resuelto:");
  expect(screen.getByRole("button",{name:"Comprobar"})).toBeDisabled();
  expect(within(screen.getByRole("group",{name:"Respuestas"})).getAllByRole("button").every(b=>!b.hasAttribute("disabled"))).toBe(true);
  for(let i=1;i<task.bridge!.length;i++)fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
  expect(organizer).toHaveTextContent("Ejemplo resuelto:");
  cleanup();
 }
 for(const task of CRITICAL_REVIEW.transfer){
  render(<ReviewActivity task={task} transfer/>);
  expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
  expect(screen.queryByText(/Ejemplo resuelto:/)).not.toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
  cleanup();
 }
});

it.each([["LC-T2", CRITICAL_REVIEW], ["LC-T3", CRITICAL_REVIEW], ["GE-T3", GENETICS_REVIEW]] as const)("%s presenta alternativas de extensión comparable", (id, route) => {
 const task = route.transfer.find(item => item.id === id)!;
 render(<ReviewActivity task={task} transfer />);
 const options = within(screen.getByRole("group", {name:"Respuestas"})).getAllByRole("button");
 const texts = options.map(option => option.textContent!.trim());
 const lengths = texts.map(text => text.length);
 expect(lengths).toHaveLength(4);
 expect(new Set(texts.map(text => /[.!?]$/.test(text))).size).toBe(1);
 expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThanOrEqual(1.3);
});

it("Lectura crítica reserva el nombre de la estrategia para la práctica guiada",()=>{
 const contexts=["El acta de mantenimiento","Las filas del comedor","Los resultados de una academia"];
 expect(CRITICAL_REVIEW.transfer).toHaveLength(contexts.length);
 for(const [i,task] of CRITICAL_REVIEW.transfer.entries()){
  render(<ReviewActivity task={task} transfer/>);
  expect(screen.getByRole("heading",{level:2})).toHaveTextContent(contexts[i]);
  expect(screen.getByText(task.prompt)).toBeVisible();
  expect(screen.queryByText(task.explanation)).toBeNull();
  cleanup();
 }
});
