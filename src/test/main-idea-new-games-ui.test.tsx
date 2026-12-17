import {afterEach,describe,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ReadingDetective,ReadingReconstruct} from "@/components/games/ReadingGames";
import {MAIN_IDEA_DETECTIVE_CASES} from "@/lib/main-idea-detective-cases";
import {MAIN_IDEA_RECONSTRUCT_CASES} from "@/lib/main-idea-reconstruct-cases";

afterEach(cleanup);
describe("Idea principal: lectura independiente para clasificar y reconstruir",()=>{
 it.each(["principiante","intermedio","avanzado"] as const)("Detective reconoce las tres evidencias (%s)",level=>{
  const item=MAIN_IDEA_DETECTIVE_CASES.find(q=>q.level===level)!;
  const report=vi.fn();
  render(<ReadingDetective item={item} report={report} next={vi.fn()} isLast={false}/>);
  const labels={explicit:"Dato explícito",inference:"Inferencia razonable",unsupported:"No sustentado"};
  item.claims.forEach((claim,i)=>{
   const group=screen.getByRole("group",{name:`Clasificación de afirmación ${i+1}`});
   const button=Array.from(group.querySelectorAll("button")).find(b=>b.textContent===labels[claim.tag]);
   expect(button).toBeDefined();
   fireEvent.click(button!);
  });
  fireEvent.click(screen.getByRole("button",{name:"Comprobar las tres afirmaciones"}));
  expect(report).toHaveBeenCalledTimes(3);
  expect(report.mock.calls.every(([ok])=>ok===true)).toBe(true);
 });
 it.each(["principiante","intermedio","avanzado"] as const)("Reconstruye el texto valida secuencia (%s)",level=>{
  const item=MAIN_IDEA_RECONSTRUCT_CASES.find(q=>q.level===level)!;
  const report=vi.fn();
  render(<ReadingReconstruct item={item} report={report} next={vi.fn()} isLast={true}/>);
  for(const part of item.order.parts)fireEvent.click(screen.getByRole("button",{name:part}));
  fireEvent.click(screen.getByRole("button",{name:"Comprobar secuencia"}));
  expect(report).toHaveBeenCalledOnce();
  expect(report).toHaveBeenCalledWith(true,undefined);
 });
});

it("Reconstrucción: las seis disposiciones mantienen el orden lógico y rechazan el atajo fijo",()=>{
 const item=MAIN_IDEA_RECONSTRUCT_CASES[0],before=JSON.stringify(item);
 const orders=new Set<string>();
 const random=vi.spyOn(Math,"random");
 let shortcuts=0;
 try{
  for(let a=0;a<3;a++)for(let b=0;b<2;b++){
   for(const shortcut of [true,false]){
    random.mockReturnValueOnce((a+0.5)/3).mockReturnValueOnce((b+0.5)/2);
    const report=vi.fn();
    const view=render(<ReadingReconstruct item={item} report={report} next={vi.fn()} isLast={true}/>);
    const choices=screen.getAllByRole("button").slice(0,3);
    const order=choices.map(el=>item.order.parts.indexOf(el.textContent!));
    expect([...order].sort()).toEqual([0,1,2]);
    orders.add(order.join(""));
    const sequence=shortcut?[1,2,0]:[0,1,2].map(i=>order.indexOf(i));
    fireEvent.click(choices[sequence[0]]);
    fireEvent.click(screen.getByRole("button",{name:/Deshacer/}));
    expect(screen.getAllByRole("button").slice(0,3)).toEqual(choices);
    for(const i of sequence)fireEvent.click(choices[i]);
    fireEvent.click(screen.getByRole("button",{name:"Comprobar secuencia"}));
    const correct=sequence.every((pos,i)=>order[pos]===i);
    expect(report).toHaveBeenCalledOnce();
    expect(report.mock.calls[0][0]).toBe(correct);
    if(shortcut&&correct)shortcuts++;
    if(!shortcut)expect(correct).toBe(true);
    view.unmount();
   }
  }
  expect(orders.size).toBe(6);
  expect(shortcuts).toBe(1);
  expect(JSON.stringify(item)).toBe(before);
 }finally{random.mockRestore();}
});
