import {afterEach,expect,it} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {ReviewEntry,REVIEW_SCOPES,reviewKind} from "@/components/review/ReviewEntry";
import {AREAS} from "@/lib/phuma-catalog";
afterEach(cleanup);
it("six exact catalogue scopes, no unsupported review entry or cross-area alias",()=>{
 const all=AREAS.flatMap(a=>a.topics.flatMap(t=>t.subtopics.map(s=>[a.id,t.name,s] as const)));
 expect(all).toHaveLength(90);
 const supported=all.filter(([a,t,s])=>reviewKind(a,t,s));
 expect(supported).toHaveLength(6);
 expect(new Set(REVIEW_SCOPES.map(x=>x[3])).size).toBe(6);
 expect(reviewKind("naturales","Biología","Idea principal")).toBeUndefined();
});
for(const [area,topic,subtopic,kind] of REVIEW_SCOPES.filter(x=>x[3]!=="operations")){
 it(subtopic+" full entry renders contextual return and isolated learning",()=>{
  const href="/?"+new URLSearchParams({area,tema:topic,subtema:subtopic,modo:"quiz",nivel:"intermedio"}).toString();
  render(<ReviewEntry kind={kind} back={<a href={href}>Volver a los juegos</a>}/>);
  expect(screen.getByRole("heading",{level:1,name:"Modo Repaso: "+subtopic})).toBeInTheDocument();
  for(const link of screen.getAllByRole("link",{name:"Volver a los juegos"}))expect(link).toHaveAttribute("href",href);
  expect(screen.getByRole("main")).toHaveAttribute("id","contenido-principal");
  if(kind==="idea"||kind==="cell"){
   expect(screen.getByRole("group",{name:"Alternativas"})).toBeInTheDocument();
   fireEvent.click(screen.getByRole("button",{name:"Revelar siguiente relación"}));
   expect(screen.getByRole("img",{name:/1 de .* relaciones visibles/})).toBeInTheDocument();
  }else{
   fireEvent.click(screen.getByRole("button",{name:"Transferencia",exact:true}));
   expect(screen.queryByRole("region",{name:"Organizador de razonamiento"})).not.toBeInTheDocument();
   expect(screen.queryByRole("button",{name:"Necesito una pista"})).not.toBeInTheDocument();
   expect(within(screen.getByRole("group",{name:"Respuestas"})).getAllByRole("button")).toHaveLength(4);
  }
 });
}
