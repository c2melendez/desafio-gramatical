import type {MathModel} from "./math-m1";
import {R63_IDS} from "./math-operations-r63-candidate";
// Repairs of the 24 R90 A/F-insufficient R63 candidates. All prompts use one
// occurrence of the unknown, a bridge already taught by A8/A16. No activation.
type Pair=[number,string];
type Design={expression:string;family:string;value:number;step:number;label:string;solution:string;wrong:Pair[];mid:Pair[]};
const target=new Set(["r63-igualdad-dos-productos","r63-incognita-ambos-miembros","r63-diferencia-productos-cociente"]);
export const R93_IDS=R63_IDS.filter((_,i)=>[0,2,5].includes(i%8));
function design(slot:number):Design{
 const i=Math.floor(slot/8),k=3+i,d=3+i%4,c=4+i,b=c+7+i,a=d*k;
 switch(slot%8){
 case 0:{
  const step=a*c,x=k*c;
  return {expression:`${a}×(${b}+${c})−${a}×${b} = ${d}×□`,family:"r93-cancelacion-y-factor-faltante",value:x,step,label:"Determina el valor del miembro izquierdo después de cancelar los productos iguales",solution:`Distribuye ${a}×${b}+${a}×${c}−${a}×${b}. Los términos opuestos iguales se cancelan; queda ${a}×${c}=${step}. Divide ambos miembros entre ${d}: □=${x}. Comprueba ${d}×${x}=${step}.`,wrong:[[step,"Se omitió dividir por el factor del miembro derecho."],[k*(b+c),"Se omitió cancelar el producto repetido."],[-x,"Se invirtió el signo del producto restante."]],mid:[[a*(b+c),"Se omitió restar el producto repetido."],[a*b,"Se conservó el producto que se cancela."],[-step,"Se cambió el signo del término restante."]]};
 }
 case 2:{
  const e=d*(k+8),f=d*(k-1),step=e*(b-c)-f*(b+c),x=step/d;
  return {expression:`${e}×(${b}−${c})−${f}×(${b}+${c}) = ${d}×□`,family:"r93-grupos-distintos-y-factor-faltante",value:x,step,label:"Determina la diferencia de los productos completos; los paréntesis no son iguales",solution:`Los grupos son ${b-c} y ${b+c}; no se pueden tratar como factor común. Los productos valen ${e*(b-c)} y ${f*(b+c)}. Su diferencia es ${step}. Divide por ${d}: □=${x}.`,wrong:[[step,"Se omitió dividir por el factor del miembro derecho."],[(e-f)*(b-c)/d,"Se trató el segundo paréntesis como si fuera igual al primero."],[(e*(b-c)+f*(b+c))/d,"Se sumaron los productos en vez de restarlos."],[-x,"Se invirtió la diferencia."]],mid:[[e*(b-c)+f*(b+c),"Se sumaron los productos."],[e*(b-c),"Se omitió el segundo producto."],[(e-f)*(b-c),"Se extrajo un factor común que no existe."],[-step,"Se invirtió la resta."]]};
 }
 case 5:{
  const step=-a*c,x=80+5*i,t=d*x+step;
  return {expression:`${a}×(${b}−${c})−${a}×${b}+${d}×□ = ${t}`,family:"r93-cancelacion-y-equilibrio",value:x,step,label:"Determina el término constante después de distribuir y cancelar",solution:`Distribuye los productos: ${a}×${b}−${a}×${c}−${a}×${b}. Solo se cancelan los productos idénticos de signos opuestos. Queda ${step}+${d}×□=${t}. Suma ${-step} a ambos miembros y divide entre ${d}: □=${x}. Comprueba la igualdad original.`,wrong:[[t/d,"Se omitió deshacer el término constante negativo."],[(t+step)/d,"Se restó la magnitud del término negativo en vez de sumarla."],[d*x,"Se recuperó el producto pero faltó dividir por el factor."]],mid:[[-step,"Se perdió el signo negativo del producto restante."],[a*(b-c),"Se conservó el primer producto sin restar el segundo."],[-a*b,"Se conservó un producto que debía cancelarse."]]};
 }
 default:throw Error("R93 unsupported slot");
 }
}
function choices(key:number,wrong:Pair[],seed:number){
 const values=new Map(wrong.filter(([v])=>Number.isSafeInteger(v)&&v!==key));const chosen=[...values].slice(0,3);
 if(!Number.isSafeInteger(key)||chosen.length!==3)throw Error("R93 insufficient causal options");
 const list=[String(key),...chosen.map(([v])=>String(v))],shift=seed%4,ordered=[...list.slice(shift),...list.slice(0,shift)];
 return {choices:ordered,answerIndex:ordered.indexOf(String(key)),reasons:Object.fromEntries(chosen.map(([v,s])=>[String(v),s]))};
}
export function repairOperationR93Candidate(q:MathModel):MathModel{
 if(!R93_IDS.includes(q.id))return q;
 if(q.level!=="avanzado"||q.subtopic!=="Operaciones"||q.mode==="clasificar"||!target.has(q.operation??""))throw Error("R93 predecessor "+q.id);
 const d=design(R63_IDS.indexOf(q.id)),final=choices(d.value,d.wrong,q.seed),mid=choices(d.step,d.mid,q.seed+1);
 const wrong=final.choices.find(v=>v!==String(d.value))!,midWrong=mid.choices.find(v=>v!==String(d.step))!;
 const assertions=[{text:"El valor solicitado es "+d.value+".",truth:true},{text:"El valor solicitado es "+wrong+".",truth:false},{text:"El valor del primer paso es "+midWrong+".",truth:false}];
 return {...q,prompt:"Completa "+d.expression+". ¿Qué entero sustituye □?",expected:String(d.value),explanation:d.solution,formula:d.expression+"; □="+d.value,oracle:{kind:"Operaciones-R93-candidate",inputs:[R63_IDS.indexOf(q.id)],answer:{n:d.value,d:1},intermediate:{n:d.step,d:1}},options:final.choices,answerIndex:final.answerIndex,optionExplanations:final.reasons,stepOptionExplanations:mid.reasons,steps:[{label:d.label,choices:mid.choices,answerIndex:mid.answerIndex},{label:"Resultado final",choices:final.choices,answerIndex:final.answerIndex}],assertions,assertionExplanations:{[assertions[0].text]:d.solution,[assertions[1].text]:final.reasons[wrong]+" "+d.solution,[assertions[2].text]:mid.reasons[midWrong]+" "+d.solution},operation:d.family,family:d.family,modeOperation:"resolver-transferencia-avanzada-r93",requiredEvidence:["distribuir-y-conservar-signos","distinguir-grupos-iguales-y-distintos","aislar-un-factor-faltante","comprobar-igualdad-original"]};
}
