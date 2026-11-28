import type {MathModel} from "./math-m1";
import {r21Mask} from "./math-operations-classification-r21-candidate";

/** R37: replace linked truth judgments, not the live bank.
 * Keep the reference calculation until catalog/parity reconciliation.
 * The two R34 tuple signals remain REVIEW; no semantic promotions here. */
export const R37_IDS: readonly string[] = [
 ...[1,2,4,7].map(i=>"math-m1-aritmetica-operaciones-clasificar-principiante-"+i),
 ...[0,1,5,6,7,8,9,12,14].map(i=>"math-m1-aritmetica-operaciones-clasificar-intermedio-"+i),
 ...[18,19].map(i=>"math-m2-aritmetica-operaciones-clasificar-intermedio-"+i)
];
type Judgment={expression:string;correct:number;wrong:number;rule:string;error:string;family:string};

function basic(slot:number,j:number):Judgment{
 const a=4+slot*3+j,b=2+(slot+j)%5,c=3+(slot*2+j)%4;
 switch((slot+j)%3){
 case 0:return {expression:`(${a}+${b})×${c}`,correct:(a+b)*c,wrong:a+b*c,
 rule:`Resuelve primero el paréntesis: ${a}+${b}=${a+b}; después multiplica por ${c}.`,
 error:"Se multiplicó antes de resolver el paréntesis.",family:"agrupacion"};
 case 1:return {expression:`${a}+${b}×${c}`,correct:a+b*c,wrong:(a+b)*c,
 rule:`El producto tiene prioridad: ${b}×${c}=${b*c}; después suma ${a}.`,
 error:"Se sumó antes de multiplicar sin paréntesis.",family:"precedencia"};
 default:return {expression:`${a}×${c}−${b}`,correct:a*c-b,wrong:a*(c-b),
 rule:`Primero multiplica ${a}×${c}=${a*c}; resta ${b} al producto.`,
 error:"Se agrupó la resta sin que hubiera paréntesis.",family:"producto-resta"};
 }
}
function intermediate(slot:number,j:number):Judgment{
 const a=13+slot*3+j,b=4+(slot+j)%8,c=4+(slot*2+j)%6,u=2+(slot+j)%3,v=1+(slot+j)%2;
 switch((slot+j)%3){
 case 0:return {expression:`(${a}+(${b}+${u}))×(${c}−${v})`,correct:(a+b+u)*(c-v),wrong:(a+b)*(c-v),
 rule:`Aplica ambos cambios: ${b}+${u}=${b+u} y ${c}−${v}=${c-v}; multiplica la suma modificada por el factor modificado.`,
 error:"Se conservó el segundo sumando original.",family:"aumentar-sumando-reducir-factor"};
 case 1:return {expression:`((${a}−${u})+${b})×(${c}+${v})`,correct:(a-u+b)*(c+v),wrong:(a-u+b)*c,
 rule:`Disminuye el primer sumando a ${a-u} y aumenta el factor a ${c+v}; suma y multiplica con los datos nuevos.`,
 error:"Se dejó sin modificar el factor exterior.",family:"reducir-sumando-aumentar-factor"};
 default:return {expression:`((${a}+${u})−(${b}−${v}))×${c}`,correct:(a+u-b+v)*c,wrong:(a+u-b-v)*c,
 rule:`Aumenta ${a} a ${a+u} y reduce ${b} a ${b-v}; resta el segundo valor modificado completo y multiplica por ${c}.`,
 error:"Se redujo el resultado de la resta en lugar de reducir el sustraendo.",family:"cambiar-minuendo-sustraendo"};
 }
}

export function repairOperationR37Candidate(item:MathModel):MathModel{
 const slot=R37_IDS.indexOf(item.id);
 if(slot<0)return item;
 if(item.subtopic!=="Operaciones"||item.mode!=="clasificar"||item.modeOperation!=="evaluar-tres-decisiones-operaciones-r21"||item.level!==(slot<4?"principiante":"intermedio"))throw Error("R37 predecessor "+item.id);
 const mask=r21Mask(item.id);
 if(!mask||mask.length!==3)throw Error("R37 mask "+item.id);
 const designs=[0,1,2].map(j=>slot<4?basic(slot,j):intermediate(slot,j));
 const claims=designs.map((d,j)=>{
  if(d.correct===d.wrong)throw Error("R37 indistinguishable error "+item.id);
  const value=mask[j]?d.correct:d.wrong;
  return {text:`La expresión ${d.expression} vale ${value}.`,truth:mask[j],reason:d.rule+` El resultado correcto es ${d.correct}.`+(mask[j]?" La afirmación coincide.":" "+d.error+" La afirmación no coincide.")};
 });
 const shift=item.seed%3,ordered=[...claims.slice(shift),...claims.slice(0,shift)];
 return {...item,assertions:ordered.map(({text,truth})=>({text,truth})),
 assertionExplanations:Object.fromEntries(ordered.map(q=>[q.text,q.reason])),
 modeOperation:"contrastar-expresiones-independientes-r37-candidate"};
}
