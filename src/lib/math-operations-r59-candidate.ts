import type {MathModel} from "./math-m1";
const resultClaim=/^El resultado (solicitado|correcto|de la situación o expresión) es /;
const pendingIds=new Set<string>();
for(const [module,level,n] of [[2,"principiante",6],[2,"intermedio",6],[2,"avanzado",6],[3,"principiante",9],[3,"intermedio",12],[3,"avanzado",12]] as const)for(let i=0;i<n;i++)pendingIds.add("math-m"+module+"-aritmetica-operaciones-clasificar-"+level+"-"+i);
const families=new Set(["resta-de-entero-negativo","cociente-con-agrupacion","division-producto-izquierda-derecha","enteros-desplazamiento-signos","precedencia-sin-parentesis","presupuesto-dos-compras","reconstruir-inventario-inicial","cambio-contextual-inventario","inventario-flujos-independientes","reparto-neto-exacto","raiz-producto-suma-resta","factor-comun-diferencia-compuesta","resta-anidada-distributiva","distributiva-signo-negativo","factor-comun-dos-grupos","diferencia-productos-no-identicos","raiz-producto-cociente-agrupado"]);
type Decision={prefix:string;value:number;wrong:number;reason:string};
function third(q:MathModel):Decision {
 const [a,b,c,d,e,f]=Array.from(q.prompt.matchAll(/\d+/g),m=>Number(m[0]));
 switch(q.operation){
 case "resta-de-entero-negativo":return {prefix:"Si la última resta se sustituye por una suma, el resultado es ",value:a+b+c,wrong:a-b+c,reason:"Restar un negativo equivale a sumar su opuesto; al sumar también el último término se obtiene "+(a+b+c)+"."};
 case "cociente-con-agrupacion":return {prefix:"Si se multiplican los dos términos del divisor en lugar de sumarlos, el nuevo divisor vale ",value:b*c,wrong:b+c,reason:"El nuevo divisor es el producto "+b+" × "+c+" = "+(b*c)+", no la suma."};
 case "division-producto-izquierda-derecha":return {prefix:"Antes de la resta final, el producto del cociente inicial por el tercer número vale ",value:a/b*c,wrong:a/b,reason:"Multiplica el cociente "+(a/b)+" por "+c+" antes de restar."};
 case "enteros-desplazamiento-signos":return {prefix:"La distancia total recorrida, sin importar el sentido, es de ",value:b+c,wrong:Math.abs(b-c),reason:"La distancia suma los dos desplazamientos en magnitud, sin considerar signos."};
 case "precedencia-sin-parentesis":return {prefix:"Si se introducen paréntesis alrededor de los dos primeros números, el resultado es ",value:(a+b)*c,wrong:a+b*c,reason:"La suma agrupada se realiza primero: ("+a+" + "+b+") × "+c+"."};
 case "presupuesto-dos-compras":return {prefix:"El gasto total de las dos compras, en lempiras, es ",value:b*c+d,wrong:b*c-d,reason:"Suma el precio de los "+b+" artículos y el precio del artículo adicional."};
 case "reconstruir-inventario-inicial":return {prefix:"El aumento neto del inventario durante los movimientos fue de ",value:b*c-d,wrong:b*c+d,reason:"A las unidades recibidas se restan las retiradas."};
 case "cambio-contextual-inventario":return {prefix:"La cantidad de piezas agregadas después del retiro de cajas es ",value:(a-c)*d,wrong:a*d,reason:"Solo quedan "+(a-c)+" cajas a las que se agregan "+d+" piezas."};
 case "inventario-flujos-independientes":return {prefix:"La cantidad total de unidades que salen es ",value:c*d,wrong:c+d,reason:"Cada uno de los "+c+" paquetes contiene "+d+" unidades."};
 case "reparto-neto-exacto":return {prefix:"La cantidad total de piezas retiradas antes del reparto es ",value:c*d,wrong:c+d,reason:"Se retiran "+c+" grupos, cada uno de "+d+" piezas."};
 case "raiz-producto-suma-resta":return {prefix:"El producto que debe calcularse antes de las sumas y restas es ",value:b*c,wrong:b+c,reason:"La multiplicación "+b+" × "+c+" precede a las sumas y restas."};
 case "factor-comun-diferencia-compuesta":return {prefix:"Si el segundo producto se cambia por una suma del mismo producto, el resultado es ",value:a*b+(c-d)*e,wrong:a*b-(c-d)*e,reason:"Suma el primer producto y el producto del paréntesis, sin cambiar sus factores."};
 case "resta-anidada-distributiva":return {prefix:"El valor de todo el corchete antes de aplicar la resta exterior es ",value:b-c*(d-e),wrong:b+c*(d-e),reason:"Dentro del corchete se resta el producto "+c+" × ("+d+" − "+e+")."};
 case "distributiva-signo-negativo":return {prefix:"El primer producto, antes de restar el segundo, vale ",value:a*(b-c),wrong:a*b-c,reason:"El factor exterior multiplica toda la diferencia."};
 case "factor-comun-dos-grupos":return {prefix:"Al factorizar por agrupación, la suma de los dos factores exteriores vale ",value:a+e,wrong:a-e,reason:"Los dos grupos comparten la diferencia interior; se suman los factores exteriores."};
 case "diferencia-productos-no-identicos":return {prefix:"El segundo producto, antes de restarlo del primero, vale ",value:d*(e+f),wrong:d*e+f,reason:"El segundo factor exterior multiplica la suma completa."};
 case "raiz-producto-cociente-agrupado":return {prefix:"El cociente del paréntesis final entre el divisor vale ",value:(d-e)/f,wrong:d-e/f,reason:"El paréntesis determina el numerador completo antes de dividir."};
 default:throw Error("R59 unsupported family "+q.operation);
 }
}
export function repairOperationR59Candidate(q:MathModel):MathModel{
 if(!pendingIds.has(q.id)||q.subtopic!=="Operaciones"||q.mode!=="clasificar"||!families.has(q.operation))return q;
 const repeated=q.assertions.map((a,i)=>resultClaim.test(a.text)?i:-1).filter(i=>i>=0);
 if(repeated.length!==2)throw Error("R59 unexpected predecessor "+q.id);
 const index=repeated[1],old=q.assertions[index],d=third(q);
 if(!Number.isFinite(d.value)||!Number.isFinite(d.wrong))throw Error("R59 nonfinite "+q.id);
 const claimed=old.truth?d.value:d.wrong===d.value?d.value+1:d.wrong;
 const text=d.prefix+claimed+".";
 const assertionExplanations={...q.assertionExplanations};
 delete assertionExplanations[old.text];
 assertionExplanations[text]=d.reason+" El valor correcto es "+d.value+".";
 return {...q,assertions:q.assertions.map((a,i)=>i===index?{text,truth:old.truth}:a),assertionExplanations};
}
