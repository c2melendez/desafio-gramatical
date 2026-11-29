import type {MathModel} from "./math-m1";
import {r23TruthMask} from "./math-operations-r23-candidate";
import {r21Mask} from "./math-operations-classification-r21-candidate";
import {R36_IDS} from "./math-operations-r36-candidate";
import {R37_IDS} from "./math-operations-r37-candidate";
import {operationClassificationR20TruthCount} from "./math-operations-classification-r20";

// R5: M3 non-rational classification. R6 extends this to M1/M2 at the cumulative runtime boundary.
export function isOperationClassificationR5(item:MathModel):boolean{
 return item.subtopic==="Operaciones"&&item.mode==="clasificar"&&item.oracle.kind==="Operaciones"&&item.id.startsWith("math-m3-");
}
export function isOperationClassificationR6(item:MathModel):boolean{
 return item.subtopic==="Operaciones"&&item.mode==="clasificar"&&item.oracle.kind==="Operaciones"&&/^math-m[12]-/.test(item.id);
}
const masks=[[true,true,false],[false,true,false],[true,false,true],[false,false,true],[true,false,false],[false,true,true]];
function maskFor(item:MathModel){
 const index=Number(item.id.split("-").at(-1));
 if(!Number.isInteger(index)||index<0)throw Error("R5: invalid index");
 return masks[index%masks.length];
}
export function expectedOperationClassificationTruthCount(item:MathModel):number{
 // R38: only the frozen candidate scopes may use the new schedules.
 if(item.modeOperation==="contrastar-expresiones-independientes-r36-candidate"){
  if(!R36_IDS.includes(item.id)||item.subtopic!=="Operaciones"||item.level!=="avanzado"||item.mode!=="clasificar"||item.oracle.kind!=="Operaciones-R36-candidate")return -1;
  return r21Mask(item.id)?.filter(Boolean).length??-1;
 }
 if(item.modeOperation==="contrastar-expresiones-independientes-r37-candidate"){
  if(!R37_IDS.includes(item.id)||item.subtopic!=="Operaciones"||item.mode!=="clasificar"||item.oracle.kind!=="Operaciones"||item.level!==(item.id.includes("-principiante-")?"principiante":"intermedio"))return -1;
  return r21Mask(item.id)?.filter(Boolean).length??-1;
 }
 // R23 is a structural schedule, not an oracle of mathematical truth. Reject a misplaced
 // revision marker rather than allowing it to fall through to a legacy truth-count rule.
 if(item.modeOperation==="contrastar-tres-decisiones-distintas-r23"){
  const match=/^math-m2-aritmetica-operaciones-clasificar-intermedio-(1[2-7])$/.exec(item.id);
  if(!match||item.subtopic!=="Operaciones"||item.level!=="intermedio"||item.mode!=="clasificar"||item.oracle.kind!=="Operaciones-decision")return -1;
  const expectedOperation=Number(match[1])<=14?"comparar-ofertas-con-cargos-fijos":"cociente-de-diferencia-racional-con-raiz";
  if(item.operation!==expectedOperation)return -1;
  const mask=r23TruthMask(item);return Number.isInteger(mask)&&mask>=0&&mask<=7?Number(Boolean(mask&4))+Number(Boolean(mask&2))+Number(Boolean(mask&1)):-1;
 }
 if(item.modeOperation==="evaluar-tres-decisiones-operaciones-r21"&&item.oracle.kind==="Operaciones"&&item.mode==="clasificar")return r21Mask(item.id)?.filter(Boolean).length??-1;
 if(item.modeOperation==="evaluar-tres-decisiones-operaciones-r20"&&item.oracle.kind==="Operaciones"&&item.mode==="clasificar")return operationClassificationR20TruthCount(item.id);
 if(item.modeOperation==="evaluar-tres-decisiones-racionales-r17"&&item.oracle.kind==="Operaciones-racionales"&&item.mode==="clasificar"){const slot=Number(item.id.split("-").at(-1))-(item.level==="avanzado"?22:12);return item.level==="avanzado"?slot===0?2:1:slot===1?1:2;}
 if(item.oracle.kind==="Operaciones-contraste"||item.oracle.kind==="Operaciones-avanzadas"||item.oracle.kind==="Operaciones-decision")return item.mode==="clasificar"&&Number(item.id.split("-").at(-1))%3===0?2:1;
 if((item.oracle.kind==="Operaciones-diversidad"||item.oracle.kind==="Operaciones-mixtas"||item.oracle.kind==="Operaciones-transferencia")&&item.mode==="clasificar")return Number(item.id.split("-").at(-1))%2===0?2:1;
 return isOperationClassificationR5(item)||isOperationClassificationR6(item)?maskFor(item).filter(Boolean).length:1;
}
export function repairOperationClassification(item:MathModel):MathModel{
 if(!isOperationClassificationR5(item)&&!isOperationClassificationR6(item))return item;
 const [u,v,w]=item.oracle.inputs;
 const advanced=item.level==="avanzado";
 const result=(u+v)*w,step=u+v;
 const [finalTrue,stepTrue,equivalenceTrue]=maskFor(item);
 const label=advanced?"Después de distribuir y cancelar el producto repetido, el sumando restante es":item.level==="intermedio"?"Después de los cambios, la suma dentro del paréntesis es":"La suma dentro del paréntesis es";
 const claims=[
  {text:"El valor de la expresión solicitada es "+(finalTrue?result:advanced?-result:u*w)+".",truth:finalTrue},
  {text:label+" "+(stepTrue?step:advanced?-v:u-v)+".",truth:stepTrue},
  {text:"La expresión solicitada equivale a "+(advanced?(equivalenceTrue?v:-v)+"×"+w:u+"×"+w+"+"+v+"×"+(equivalenceTrue?w:0))+".",truth:equivalenceTrue}
 ];
 const shift=item.seed%3;
 return {...item,assertions:[...claims.slice(shift),...claims.slice(0,shift)]};
}

/** Feedback for the revised assertion schema; legacy and rational claims retain their own explanations. */
export function operationClassificationReason(item:MathModel,text:string):string|undefined{
 if(item.subtopic!=="Operaciones"||item.oracle.kind!=="Operaciones")return undefined;
 const [u,v,w]=item.oracle.inputs,answer=item.expected,step=item.oracle.intermediate.n;
 if(text.startsWith("El valor de la expresión solicitada es ")){
  const claimed=text.match(/(-?\d+)\.$/)?.[1];
  if(claimed===undefined)return undefined;
  const procedure=item.level==="avanzado"?`Al cancelar los productos iguales queda ${v}×${w}=${answer}.`:`Al respetar el paréntesis, (${u}+${v})×${w}=${answer}.`;
  return procedure+` El valor afirmado es ${claimed}; ${claimed===answer?"coincide":"no coincide"} con el valor correcto.`;
 }
 if(text.startsWith("La expresión solicitada equivale a ")){
  const m=text.match(/a (-?\d+)×(\d+)(?:\+(\d+)×(\d+))?\.$/);
  if(!m)return undefined;
  const value=Number(m[1])*Number(m[2])+(m[3]?Number(m[3])*Number(m[4]):0);
  return `La expresión propuesta vale ${value} y la solicitada vale ${answer}; ${String(value)===answer?"son equivalentes porque conservan":"no son equivalentes porque alteran"} el resultado. `+(item.level==="avanzado"?"Cancelar términos opuestos no cambia el signo del término restante.":"La distributiva exige multiplicar ambos sumandos por el factor común.");
 }
 if(text.startsWith("La suma dentro del paréntesis es ")||text.startsWith("Después de los cambios, la suma dentro del paréntesis es ")||text.startsWith("Después de distribuir y cancelar el producto repetido, el sumando restante es ")){
  const claimed=text.match(/(-?\d+)\.$/)?.[1];
  if(claimed===undefined)return undefined;
  return (item.level==="avanzado"?`Solo se cancela el primer producto; el sumando restante es ${step}.`:`Se deben sumar los dos operandos vigentes: ${u}+${v}=${step}.`)+` El valor afirmado es ${claimed}; ${claimed===String(step)?"coincide":"no coincide"} con el paso correcto.`;
 }
 return undefined;
}
