import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {SharedReview,ReviewActivity} from "@/components/review/SharedReview";
import {INFERENCE_REVIEW} from "@/lib/rdg/inference-candidate";
import {readingPool} from "@/lib/reading";
import {LEVELS,type Mode} from "@/lib/grammar";
afterEach(cleanup);
const expected:Record<string,string>={"IN-A1":"El grupo probablemente no verá esa función","IN-A2":"La humedad dificultó que las piezas estuvieran listas","IN-A3":"El sistema nuevo pudo contribuir, pero no se aisló su efecto","IN-T1":"Nuria probablemente busca algo que olvidó","IN-T2":"Dependía de información que todavía no estaba disponible","IN-T3":"El horario pudo ayudar, pero la gratuidad también pudo influir"};
it("R72 inference: six original stimuli, independent keyed reconstruction and all 24 feedback paths",()=>{
 for(const [transfer,tasks] of [[false,INFERENCE_REVIEW.lessons],[true,INFERENCE_REVIEW.transfer]] as const)for(const task of tasks){
  expect(task.answer).toBe(expected[task.id]);expect(new Set(task.options).size).toBe(4);
  for(const option of task.options){render(<ReviewActivity task={task} transfer={transfer}/>);fireEvent.click(within(screen.getByRole("group",{name:"Respuestas"})).getByRole("button",{name:option,exact:true}));fireEvent.click(screen.getByRole("button",{name:"Comprobar"}));const feedback=screen.getByRole("status");expect(feedback).toHaveTextContent(task.explanation);if(option!==task.answer)expect(feedback).toHaveTextContent(task.errors[option]);cleanup();}
 }
});
it("R72 inference: voluntary navigation, conceptual reveal, no hints during transfer",()=>{
 render(<SharedReview route={INFERENCE_REVIEW} back={<a href="/?subtema=Inferencias">Volver a los juegos</a>}/>);
 expect(screen.getByRole("heading",{name:"Modo Repaso: Inferencias"})).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente paso"}));
 expect(screen.getByText("2 de 3 pasos visibles")).toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
 expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
 expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
 expect(screen.getByRole("link",{name:"Volver a los juegos"})).toHaveAttribute("href","/?subtema=Inferencias");
});
it("IN-T3 counts the visitors affected by free registration in both months",()=>{
 const task=INFERENCE_REVIEW.transfer.find(({id})=>id==="IN-T3")!;
 render(<ReviewActivity task={task} transfer/>);
 const passage=screen.getByText(/¿Qué inferencia respeta los datos\?/);
 expect(passage).toHaveTextContent(/contó a todas las personas.*tanto socios como visitantes/);
 expect(passage).toHaveTextContent(/marzo.*mañana.*inscripción tenía costo/);
 expect(passage).toHaveTextContent(/abril.*tarde.*inscripción gratuita a los visitantes/);
 expect(passage).toHaveTextContent(/abril.*más asistentes que en marzo/);
});
it("R72 local transfer screen on actual Inferencias pool, no semantic claim",()=>{
 const modes:Mode[]=["clasificar","quiz","construir"];
 const bank=LEVELS.flatMap(l=>modes.flatMap(m=>readingPool(l,"Inferencias",m)));
 expect(bank.length).toBe(450);
 const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g," ").trim();
 const fields=bank.flatMap(q=>{const r=q as unknown as Record<string,unknown>;return ["prompt","question","passage"].flatMap(k=>typeof r[k]==="string"?[norm(r[k] as string)]:[]);});
 expect(fields.length).toBeGreaterThan(0);
 for(const t of INFERENCE_REVIEW.transfer)expect(fields.includes(norm(t.prompt))).toBe(false);
 console.log("R72_INFERENCE_CANDIDATE "+JSON.stringify({bank_records:bank.length,activities:3,transfers:3,exact_matches:0,authority:"LOCAL_SCREEN_ONLY",rdg_ready:false}));
});

it("INFERENCE_REVIEW: foundations before response and optional worked examples without transfer leakage",()=>{
 const anchors=["Un dato explícito es lo que el texto dice","Una condición necesaria debe cumplirse","Una asociación muestra que dos hechos varían juntos"];
 for(const [index,task] of INFERENCE_REVIEW.lessons.entries()){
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
 for(const task of INFERENCE_REVIEW.transfer){
  render(<ReviewActivity task={task} transfer/>);
  expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
  expect(screen.queryByText(/Ejemplo resuelto:/)).not.toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
  cleanup();
 }
});

it.each([["IN-T1", INFERENCE_REVIEW], ["IN-T2", INFERENCE_REVIEW], ["IN-T3", INFERENCE_REVIEW]] as const)("%s presenta alternativas de extensión comparable", (id, route) => {
 const task = route.transfer.find(item => item.id === id)!;
 render(<ReviewActivity task={task} transfer />);
 const options = within(screen.getByRole("group", {name:"Respuestas"})).getAllByRole("button");
 const texts = options.map(option => option.textContent!.trim());
 const lengths = texts.map(text => text.length);
 expect(lengths).toHaveLength(4);
 expect(new Set(texts.map(text => /[.!?]$/.test(text))).size).toBe(1);
 expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThanOrEqual(1.3);
});

it("presenta la situación sin anticipar la estrategia de transferencia", () => {
  const titles = ["En la sala de ensayo", "El cierre de la revista", "Los encuentros del club"];
  expect(INFERENCE_REVIEW.transfer).toHaveLength(titles.length);
  for (const [index, task] of INFERENCE_REVIEW.transfer.entries()) {
    render(<ReviewActivity task={task} transfer />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(titles[index]);
    expect(screen.getByText(task.prompt)).toBeVisible();
    cleanup();
  }
});
