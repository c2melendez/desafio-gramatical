import type {MathModel} from "./math-m1";
import {R37_IDS} from "./math-operations-r37-candidate";

// R41 succeeds R37 only in the isolated intermediate cohort. Keep historical
// R37/R38 artifacts intact. Each task translates a stated change or context,
// rather than evaluating three already-translated expressions of the same type.
export const R41_IDS=R37_IDS.slice(4);
type Decision={text:string;correct:number;wrong:number;reason:string;error:string};
const triples=[
 [0,3,6],[1,4,7],[2,5,8],[0,4,8],[1,5,6],[2,3,7],
 [0,5,7],[1,3,8],[2,4,6],[0,1,6],[3,5,8]
] as const;
function task(slot:number,j:number,kind:number):Decision{
 const a=12+slot*3+j,b=5+(slot+j)%6,c=4+(slot+2*j)%5,u=2+(slot+j)%3,v=1+(slot+j)%2;
 switch(kind){
 case 0:return {text:`En (${a}+${b})×${c}, aumenta el segundo sumando en ${u} y disminuye el factor en ${v}.`,correct:(a+b+u)*(c-v),wrong:(a+b)*(c-v),reason:`Modifica ambos operandos antes de calcular: (${a}+${b+u})×${c-v}.`,error:"Se conservó el segundo sumando original."};
 case 1:return {text:`En (${a}+${b})×${c}, disminuye el primer sumando en ${u} y aumenta el factor en ${v}.`,correct:(a-u+b)*(c+v),wrong:(a-u+b)*c,reason:`Primero cambia el sumando y el factor: (${a-u}+${b})×${c+v}.`,error:"Se mantuvo el factor original."};
 case 2:return {text:`En (${a}−${b})×${c}, aumenta el sustraendo en ${u} y aumenta el factor en ${v}.`,correct:(a-b-u)*(c+v),wrong:(a-b+u)*(c+v),reason:`El sustraendo aumenta, por eso la diferencia disminuye: (${a}−${b+u})×${c+v}.`,error:"Se aumentó la diferencia en lugar del sustraendo."};
 case 3:return {text:`En ${a}×${b}+${c}, disminuye el segundo factor en ${u} y aumenta el sumando final en ${v}.`,correct:a*(b-u)+c+v,wrong:a*b-u+c+v,reason:`El cambio afecta al factor completo: ${a}×${b-u}+${c+v}.`,error:"Se restó el cambio al producto, no al segundo factor."};
 case 4:return {text:`En ${a}×${b}−${c}, aumenta el primer factor en ${u} y disminuye el sustraendo en ${v}.`,correct:(a+u)*b-(c-v),wrong:(a+u)*b-c-v,reason:`El sustraendo disminuido se resta completo: ${a+u}×${b}−${c-v}.`,error:"Se restó también el cambio del sustraendo."};
 case 5:return {text:`Hay ${b} cajas de ${a} fichas. Se retiran ${c} fichas de cada caja y se agregan ${u} fichas sueltas al total.`,correct:b*(a-c)+u,wrong:b*a-c+u,reason:`El retiro ocurre en cada caja: ${b}×(${a}−${c})+${u}.`,error:"Se descontó el retiro una sola vez."};
 case 6:{const final=b*a-c;return {text:`Tras retirar ${c} fichas del total de ${b} bolsas iguales, quedan ${final} fichas. Se busca la cantidad inicial por bolsa.`,correct:a,wrong:final+c,reason:`Deshaz el retiro y después divide: (${final}+${c})÷${b}.`,error:"Se recuperó el total inicial pero no se dividió entre las bolsas."};}
 case 7:{const total=b*a+c;return {text:`De ${total} fichas se guardan ${c} y se reparte el resto por igual entre ${b} personas. Se busca la cantidad por persona.`,correct:a,wrong:a+c,reason:`Resta antes de repartir: (${total}−${c})÷${b}.`,error:"Se volvió a agregar a cada persona la cantidad reservada."};}
 case 8:return {text:`Un pedido tiene ${a} paquetes de ${b} fichas. Otro tiene ${a-u} paquetes de ${b+v} fichas. Se busca el total del primero menos el del segundo.`,correct:a*b-(a-u)*(b+v),wrong:(a-u)*(b+v)-a*b,reason:`Calcula los dos totales y conserva el orden de la comparación: ${a}×${b}−${a-u}×${b+v}.`,error:"Se invirtió el orden de la comparación."};
 default:throw Error("R41 family");
 }
}
export function repairOperationR41Candidate(item:MathModel):MathModel{
 const slot=R41_IDS.indexOf(item.id);if(slot<0)return item;
 if(item.modeOperation!=="contrastar-expresiones-independientes-r37-candidate"||item.level!=="intermedio"||item.mode!=="clasificar"||item.subtopic!=="Operaciones")throw Error("R41 predecessor "+item.id);
 const claims=triples[slot].map((kind,j)=>{
  const d=task(slot,j,kind),truth=item.assertions[j].truth;
  if(d.correct===d.wrong)throw Error("R41 indistinguishable error "+item.id);
  return {text:d.text+" El resultado es "+(truth?d.correct:d.wrong)+".",truth,
   reason:d.reason+" El resultado correcto es "+d.correct+"."+(truth?" La afirmación coincide.":" "+d.error+" La afirmación no coincide.")};
 });
 return {...item,assertions:claims.map(({text,truth})=>({text,truth})),assertionExplanations:Object.fromEntries(claims.map(q=>[q.text,q.reason]))};
}
