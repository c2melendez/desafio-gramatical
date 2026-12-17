import {prepareVocabularyQuizRepairs} from "../../qa/certification/rdg/vocabulary-quiz-ce";
import {afterEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReadingInference} from "@/components/games/ReadingGames";
import {MAIN_IDEA_CHOICE_CASES} from "@/lib/main-idea-choice-cases";
afterEach(cleanup);
describe("Idea principal: textos originales y respuesta explicada",()=>{
 it.each(["principiante","intermedio","avanzado"] as const)("permite elegir la idea principal correcta (%s)",level=>{
  const q=MAIN_IDEA_CHOICE_CASES.find(x=>x.level===level)!;
  const report=vi.fn();
  render(<ReadingInference item={q} report={report} next={vi.fn()} isLast={false}/>);
  expect(screen.getByText(q.passage)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:q.options[q.answer]}));
  expect(report).toHaveBeenCalledWith(true,undefined);
  expect(screen.getByText(/¡Correcto!/)).toBeInTheDocument();
 });
 it.each(["principiante","intermedio","avanzado"] as const)("documenta la respuesta incorrecta y su clave (%s)",level=>{
  const q=MAIN_IDEA_CHOICE_CASES.find(x=>x.level===level)!;
  const wrong=q.options.findIndex((_,i)=>i!==q.answer);const report=vi.fn();
  render(<ReadingInference item={q} report={report} next={vi.fn()} isLast={true}/>);
  fireEvent.click(screen.getByRole("button",{name:q.options[wrong]}));
  expect(report).toHaveBeenCalledOnce();
  expect(report.mock.calls[0][0]).toBe(false);
  expect(report.mock.calls[0][1].correct).toBe(q.options[q.answer]);
 });
});

it("IP-03 cambia la presentación por ronda sin cambiar el índice evaluado ni los datos",()=>{
 const item=MAIN_IDEA_CHOICE_CASES[0],before=JSON.stringify(item);
 const report=vi.fn(),props={item,report,next:vi.fn(),isLast:false};
 const order=()=>screen.getAllByRole("button").map(button=>button.textContent);
 const random=vi.spyOn(Math,"random").mockReturnValue(0);
 try{
  const view=render(<ReadingInference {...props}/>);
  const rotated=[...item.options.slice(1),item.options[0]];
  expect(order()).toEqual(rotated);
  random.mockReturnValue(0.999);
  view.rerender(<ReadingInference {...props}/>);
  expect(order()).toEqual(rotated);
  fireEvent.click(screen.getByRole("button",{name:item.options[item.answer]}));
  expect(report).toHaveBeenCalledExactlyOnceWith(true,undefined);
  view.unmount();
  render(<ReadingInference {...props}/>);
  expect(order()).toEqual(item.options);
  expect(JSON.stringify(item)).toBe(before);
 }finally{random.mockRestore();}
});

it("VC: las siete bases en revisión permutan la presentación conservando la respuesta y los errores",()=>{
 const rows=prepareVocabularyQuizRepairs();
 expect(rows).toHaveLength(7);
 const random=vi.spyOn(Math,"random").mockReturnValue(0);
 try{
  for(const {candidate:item} of rows){
   const before=JSON.stringify(item);
   for(const [index,choice] of item.options.entries()){
    const report=vi.fn();
    const view=render(<ReadingInference item={item} report={report} next={vi.fn()} isLast={false}/>);
    const visible=screen.getAllByRole("button");
    expect(visible.map(b=>b.textContent)).toEqual([...item.options.slice(1),item.options[0]]);
    fireEvent.click(screen.getByRole("button",{name:choice}));
    expect(report).toHaveBeenCalledExactlyOnceWith(index===item.answer,index===item.answer?undefined:
      expect.objectContaining({given:choice,correct:item.options[item.answer],exp:item.explanation}));
    view.unmount();
   }
   expect(JSON.stringify(item)).toBe(before);
  }
 }finally{random.mockRestore();}
});

it("Lectura mezcla por ronda en los siete subtemas y conserva el índice de cada decisión",async()=>{
 const {readingPool,READING_SUBTOPICS}=await import("@/lib/reading");
 const random=vi.spyOn(Math,"random").mockReturnValue(0);
 try{
  for(const topic of READING_SUBTOPICS){
   const item=readingPool("avanzado",topic,"quiz").find(q=>q.id.startsWith("m2-"))!;
   if(!("options" in item))throw Error("Falta quiz M2");
   const options=("sourceContrast" in item&&item.sourceContrast||item).options;
   const report=vi.fn();
   const view=render(<ReadingInference item={item} report={report} next={vi.fn()} isLast={false}/>);
   const buttons=screen.getAllByRole("button");
   expect(buttons.map(b=>b.textContent),topic).toEqual([...options.slice(1),options[0]]);
   fireEvent.click(buttons[(item.answer+3)%4]!);
   expect(report).toHaveBeenCalledExactlyOnceWith(true,undefined);
   view.unmount();
  }
 }finally{random.mockRestore();}
});

it("Vocabulario M3 mezcla la combinación final sin perdonar una fuente incorrecta",async()=>{
 const {readingPool}=await import("@/lib/reading");
 const {sourceColumns}=await import("@/lib/vocabulary-source-check");
 const item=readingPool("avanzado","Vocabulario en contexto","quiz").find(q=>q.id.startsWith("m3-")&&"sourceContrast" in q&&q.sourceContrast)!;
 if(!("sourceContrast" in item&&item.sourceContrast))throw Error("Falta contraste real");
 const {options}=item.sourceContrast;
 const key=sourceColumns(options[item.answer]!);
 const random=vi.spyOn(Math,"random").mockReturnValue(0);
 try{
  for(const trial of ["ok","source","final"]){
   const report=vi.fn();
   const view=render(<ReadingInference item={item} report={report} next={vi.fn()} isLast={false}/>);
   screen.getAllByRole("group").forEach((field,j)=>{
    const label=[...field.querySelectorAll("label")].find(l=>(l.textContent===key[j])!==(trial==="source"&&j===1))!;
    fireEvent.click(label.querySelector("input")!);
   });
   fireEvent.click(screen.getByRole("button",{name:"Confirmar las tres elecciones"}));
   const buttons=screen.getAllByRole("button");
   expect(buttons.map(b=>b.textContent)).toEqual([...options.slice(1),options[0]]);
   fireEvent.click(buttons[trial==="final"?item.answer:(item.answer+3)%4]!);
   expect(report).toHaveBeenCalledExactlyOnceWith(trial==="ok",trial==="ok"?undefined:expect.objectContaining({correct:options[item.answer]}));
   view.unmount();
  }
 }finally{random.mockRestore();}
});
