import type {ScienceFact,ScienceItem} from "./science-m1";

// Presentation-only feedback. Resolve the actual selected alternative against
// the existing anchors, never by its array position or a fabricated new fact.
// Do not mutate the native model, keys, history or pre-existing feedback.
export function withAnchorFeedback(item:ScienceItem,facts:readonly ScienceFact[]):ScienceItem{
 if(item.mode==="clasificar"||item.causalFeedback)return item;
 const primary=facts.filter(f=>f.concept===item.concept&&f.property===item.expected&&f.scenario===item.oracle.scenario);
 if(primary.length!==1)return item;
 const p=primary[0];
 const explain=(choices:readonly string[],field:"concept"|"property",answerIndex:number):string[]|undefined=>{
  if(choices.length!==4||new Set(choices).size!==4||choices[answerIndex]!==p[field])return undefined;
  const result:string[]=[];
  for(const [i,value] of choices.entries()){
   const matches=facts.filter(f=>f[field]===value);
   if(matches.length!==1)return undefined;
   const f=matches[0];
   if(i===answerIndex){
    result.push("La asociación está sustentada: «"+p.scenario+"» corresponde a «"+p.concept+"», cuyo criterio es: "+p.property+".");
   }else{
    result.push("La alternativa «"+value+"» corresponde al anclaje «"+f.concept+"»: "+f.property+". Su caso de referencia es «"+f.scenario+"». En cambio, para la situación principal «"+p.scenario+"», el criterio evaluado es: "+p.property+".");
   }
  }
  return result;
 };
 if(item.mode==="quiz"){
  const optionExplanations=explain(item.options,"property",item.answerIndex);
  return optionExplanations?{...item,causalFeedback:{optionExplanations}}:item;
 }
 if(item.steps.length!==2)return item;
 const first=explain(item.steps[0].choices,"concept",item.steps[0].answerIndex);
 const second=explain(item.steps[1].choices,"property",item.steps[1].answerIndex);
 return first&&second?{...item,causalFeedback:{stepOptionExplanations:[first,second]}}:item;
}
