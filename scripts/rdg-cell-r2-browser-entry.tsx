// Candidate harness; never mounted in public navigation before RDG gates.
import {createRoot} from "react-dom/client";
import {CellReviewR2,CellReviewR3} from "../src/components/review/CellReviewR2";
import {ScienceExerciseCard} from "../src/components/games/ScienceExerciseCard";
import {scienceCE01FullCandidatePool} from "../src/lib/science-cell-ce01-provider";
declare const RDG_CELL_R3:boolean;
const Review=RDG_CELL_R3?CellReviewR3:CellReviewR2;
const root=createRoot(document.getElementById("app")!);
if(!RDG_CELL_R3 && location.hash==="#ce01"){
 const pool=(["principiante","intermedio","avanzado"] as const).flatMap(level=>
  scienceCE01FullCandidatePool("Biología","Célula",level,"clasificar"));
 let attempt=0;
 const events:{ok:boolean;given:string}[]=[];
 Object.assign(window,{ce01:{
  events,
  mount(id:string){
   const matches=pool.filter(q=>q.id===id);
   const item=matches[0];
   if(!item||matches.length!==1||item.mode!=="clasificar")throw Error("CE01 identity missing or ambiguous");
   events.length=0;
   root.render(<div data-attempt={++attempt}><ScienceExerciseCard key={attempt} item={item}
    isLast={true} onResult={(ok,given)=>events.push({ok,given})} onNext={()=>{}}/></div>);
   return {attempt,model:JSON.stringify(item)};
  }
 }});
}else root.render(<Review back={<a href="/">Volver a juegos</a>}/>);