import {selectRotation,type RotationState} from "./rotation";
import {solveR41} from "./math-operations-r41-visible-oracle";
export const OPERATIONS_FAMILY_CAP=3;
type RotationItem={id:string;operation?:string;modeOperation?:string;assertions?:readonly {text:string;truth:boolean}[]};
export function visibleDecisionFamily(item:RotationItem):string|null{
 if(!["contrastar-expresiones-independientes-r36-candidate","contrastar-expresiones-independientes-r37-candidate"].includes(item.modeOperation??""))return null;
 if(item.assertions?.length!==3)throw Error("Alcance de decisiones independientes inválido");
 const shapes=item.assertions.map(a=>{
  const m=/^La expresión (.+) vale -?\d+(?:\/\d+)?\.$/.exec(a.text);
  return m?m[1].replace(/\d+/g,"#"):solveR41(a.text).shape;
 });
 return shapes.sort().join("|");
}
/** Limit any one cognitive family to three of ten rounds. Preserve rotation
 * priority within each family; skip only items exceeding the cap. */
export function selectOperationsRotation<T extends RotationItem>(pool:readonly T[],state:RotationState,count:number,random:()=>number=Math.random):T[]{
 if(!Number.isInteger(count)||count<0)throw new RangeError("Número de rondas inválido");
 if(pool.some(x=>!x.operation))throw Error("Familia de Operaciones ausente");
 if(count===0)return [];
 const ranked=selectRotation(pool,state,pool.length,random);
 const result:T[]=[],families=new Map<string,number>(),visibleFamilies=new Map<string,number>();
 for(const item of ranked){const family=item.operation!,n=families.get(family)??0;
  const visible=visibleDecisionFamily(item),v=visible?visibleFamilies.get(visible)??0:0;
  if(n>=OPERATIONS_FAMILY_CAP||v>=OPERATIONS_FAMILY_CAP)continue;
  result.push(item);families.set(family,n+1);if(visible)visibleFamilies.set(visible,v+1);
  if(result.length===count)return result;
 }
 throw Error("Capacidad insuficiente para una partida diversa de Operaciones");
}
