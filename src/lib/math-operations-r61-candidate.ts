import type {MathModel} from "./math-m1";
type Design={expression:string;correct:number;wrong:number;rule:string;error:string};
const resultClaim=/^El resultado (solicitado|correcto|de la situación o expresión) es /;
const ids=new Set<string>();
for(const [module,level,n] of [[2,"principiante",6],[2,"intermedio",6],[2,"avanzado",6],[3,"principiante",9],[3,"intermedio",12],[3,"avanzado",12]] as const)
 for(let i=0;i<n;i++)ids.add("math-m"+module+"-aritmetica-operaciones-clasificar-"+level+"-"+i);
export const R61_IDS=[...ids];
/** A separate, self-contained transfer claim. The numbers and calculation
 * differ from the two preserved decisions; never choose a second assertion
 * about the same final result, or an arbitrary +/-1 error. */
function design(q:MathModel,shift:number):Design{
 const [a,b,c,d,e,f]=Array.from(q.prompt.matchAll(/\d+/g),m=>Number(m[0]));
 const u=a+17+shift+(q.operation==="resta-de-entero-negativo"?3*Number(q.id.split("-").at(-1)):0),v=3+shift,w=2+(b%7),k=2+(c%5);
 const make=(expression:string,correct:number,wrong:number,rule:string,error:string):Design=>({expression,correct,wrong,rule,error});
 switch(q.operation){
 case "resta-de-entero-negativo":return make(u+"−(−"+v+")−"+w,u+v-w,u-v-w,"Restar un negativo equivale a sumar su opuesto.","Se restó "+v+" como si fuera positivo.");
 case "cociente-con-agrupacion":return make((u*(v+w))+"÷("+v+"+"+w+")",u,u*(v+w)/v+w,"La suma dentro del divisor se calcula completa.","Se dividió solo por el primer sumando y luego se añadió el segundo.");
 case "division-producto-izquierda-derecha":return make((u*v)+"÷"+v+"×"+w+"−"+k,u*w-k,u*w,"División y producto se resuelven de izquierda a derecha; después la resta.","Se omitió la resta final.");
 case "enteros-desplazamiento-signos":return make("−"+u+"+"+v+"−"+w,-u+v-w,-u+v+w,"El signo de cada desplazamiento determina si se suma o resta.","Se interpretó la última resta como suma.");
 case "precedencia-sin-parentesis":return make(u+"+"+v+"×"+w,u+v*w,(u+v)*w,"Se resuelve la multiplicación antes de la suma.","Se agrupó la suma sin paréntesis.");
 case "presupuesto-dos-compras":return make(u+"−"+v+"×"+w+"−"+k,u-v*w-k,u-v*w+k,"Los dos gastos se restan del saldo inicial.","Se sumó el último gasto.");
 case "reconstruir-inventario-inicial":return make(u+"−("+v+"×"+w+"−"+k+")",u-v*w+k,u-v*w-k,"Al restar el grupo se invierte el signo de sus términos.","Se conservó el signo negativo del sustraendo interior.");
 case "cambio-contextual-inventario":return make("("+u+"−"+v+")×("+w+"+"+k+")",(u-v)*(w+k),u*(w+k),"Primero se calculan los grupos de cantidad y contenido.","Se omitió retirar "+v+" del primer grupo.");
 case "inventario-flujos-independientes":return make(u+"×"+v+"−"+w+"×"+k,u*v-w*k,u*v+w*k,"Se calculan los productos y se resta el segundo.","Se sumaron los dos productos.");
 case "reparto-neto-exacto":return make("("+u+"×"+v+"−"+w+"×"+v+")÷"+v,u-w,u-w*v,"El divisor se aplica al numerador completo, después de la resta.","Se dividió solo el primer producto.");
 case "raiz-producto-suma-resta":return make("√"+(v*v)+"+"+u+"×"+w+"−"+k,v+u*w-k,(v+u)*w-k,"Raíz y producto preceden a las sumas y restas.","Se sumó la raíz al primer factor antes de multiplicar.");
 case "factor-comun-diferencia-compuesta":return make(u+"×("+v+"+"+w+")−("+u+"−"+k+")×("+v+"+"+w+")",k*(v+w),(u+u-k)*(v+w),"Se extrae el grupo común; la diferencia de factores deja "+k+".","Se sumaron los factores en lugar de restarlos.");
 case "resta-anidada-distributiva":return make(u+"−["+v+"−"+w+"×("+k+"−"+(k+2)+")]",u-v-2*w,u-v+2*w,"El grupo interior vale −2; se resta el corchete completo.","Se perdió el signo del producto al abrir el corchete.");
 case "distributiva-signo-negativo":return make(u+"×("+v+"−"+(v+w)+")−"+k+"×("+v+"−"+(v+w)+")",-(u-k)*w,-(u+k)*w,"Extrae la diferencia negativa como factor común y resta los factores exteriores.","Se sumaron los factores exteriores.");
 case "factor-comun-dos-grupos":return make(u+"×"+v+"−"+u+"×"+w+"+"+k+"×"+v+"−"+k+"×"+w,(u+k)*(v-w),(u-k)*(v-w),"Los dos grupos comparten la diferencia; se suman los factores exteriores.","Se restaron los factores exteriores.");
 case "diferencia-productos-no-identicos":return make(u+"×("+v+"−"+w+")−"+k+"×("+v+"+"+w+")",u*(v-w)-k*(v+w),u*(v-w)+k*(v+w),"Evalúa cada grupo, multiplica y resta los productos completos.","Se sumó el segundo producto.");
 case "raiz-producto-cociente-agrupado":return make(u+"−√"+(v*v)+"×"+w+"+("+((k+3)*w)+"−"+(3*w)+")÷"+w,u-v*w+k,u+v*w+k,"Raíz principal y producto primero; el cociente se aplica al grupo completo.","Se sumó el producto en vez de restarlo.");
 default:throw Error("R61 family "+q.operation);
 }
}
export function repairOperationR61Candidate(q:MathModel):MathModel{
 if(!ids.has(q.id))return q;
 if(q.subtopic!=="Operaciones"||q.mode!=="clasificar")throw Error("R61 scope "+q.id);
 const indexes=q.assertions.map((a,i)=>resultClaim.test(a.text)?i:-1).filter(i=>i>=0);
 if(indexes.length!==2)throw Error("R61 unexpected predecessor "+q.id);
 const index=indexes[1],old=q.assertions[index];
 const used=new Set(q.assertions.filter((_,i)=>i!==index).map(a=>/([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text)?.[1]));
 let selected:Design|undefined;
 for(let shift=1;shift<=30;shift++){
  const x=design(q,shift),claim=old.truth?x.correct:x.wrong;
  if(Number.isSafeInteger(x.correct)&&Number.isSafeInteger(x.wrong)&&x.correct!==x.wrong&&!used.has(String(claim))&&String(x.correct)!==q.expected){selected=x;break;}
 }
 if(!selected)throw Error("R61 alternatives not distinct "+q.id);
 const d=selected,claim=old.truth?d.correct:d.wrong,text="En otro cálculo, la expresión "+d.expression+" vale "+claim+".";
 const assertionExplanations={...q.assertionExplanations};delete assertionExplanations[old.text];
 assertionExplanations[text]=d.rule+" "+d.expression+" = "+d.correct+". "+(old.truth?"La afirmación coincide.":d.error+" La afirmación no coincide.");
 return {...q,assertions:q.assertions.map((a,i)=>i===index?{text,truth:old.truth}:a),assertionExplanations};
}
