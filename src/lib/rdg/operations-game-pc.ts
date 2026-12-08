// ADM v1.11: independent reconstruction of the visible R37/R41 assertions.
// No provider parameters or truth keys are inputs to the arithmetic.
// Null means unreviewed, not a failure or an inferred equivalence.
type Support={objective:string;nodes:string[];procedure:string;value:number;claimed:number};
function matched(text:string,re:RegExp,objective:string,nodes:string[],procedure:string,solve:(n:number[])=>number):Support|null{
 const m=re.exec(text);if(!m)return null;
 const n=m.slice(1).map(x=>Number(x.replace("−","-"))),claimed=n.pop()!;
 const value=solve(n);
 if(!Number.isSafeInteger(value)||!Number.isSafeInteger(claimed))throw Error("noninteger decision");
 return {objective,nodes,procedure,value,claimed};
}
export function reconstructOperationsGameBasicIntermediate(text:string):Support|null{
 const s=text.replace(/−/g,"-");
 const op1="OP-01",op2="OP-02";
 const cases:[RegExp,string,string[],string,(n:number[])=>number][]=[
 [/^La expresión \((\d+)\+(\d+)\)×(\d+) vale (-?\d+)\.$/,op1,["A2"],"Resolver agrupación antes del producto.",([a,b,c])=>(a+b)*c],
 [/^La expresión (\d+)\+(\d+)×(\d+) vale (-?\d+)\.$/,op1,["A2"],"Producto antes de suma.",([a,b,c])=>a+b*c],
 [/^La expresión (\d+)×(\d+)-(\d+) vale (-?\d+)\.$/,op1,["A12"],"Producto antes de resta.",([a,b,c])=>a*b-c],
 [/^En \((\d+)\+(\d+)\)×(\d+), aumenta el segundo sumando en (\d+) y disminuye el factor en (\d+)\. El resultado es (-?\d+)\.$/,op2,["A4","A17"],"Modificar sumando y factor antes de evaluar.",([a,b,c,u,v])=>(a+b+u)*(c-v)],
 [/^En \((\d+)\+(\d+)\)×(\d+), disminuye el primer sumando en (\d+) y aumenta el factor en (\d+)\. El resultado es (-?\d+)\.$/,op2,["A4","A17"],"Modificar primer sumando y factor.",([a,b,c,u,v])=>(a-u+b)*(c+v)],
 [/^En \((\d+)-(\d+)\)×(\d+), aumenta el sustraendo en (\d+) y aumenta el factor en (\d+)\. El resultado es (-?\d+)\.$/,op2,["A4","OP-02-UNI-operands"],"Aumentar sustraendo reduce la diferencia; modificar factor.",([a,b,c,u,v])=>(a-(b+u))*(c+v)],
 [/^En (\d+)×(\d+)\+(\d+), disminuye el segundo factor en (\d+) y aumenta el sumando final en (\d+)\. El resultado es (-?\d+)\.$/,op2,["A4","OP-02-UNI-operands"],"Cambiar factor y sumando, no producto completo.",([a,b,c,u,v])=>a*(b-u)+(c+v)],
 [/^En (\d+)×(\d+)-(\d+), aumenta el primer factor en (\d+) y disminuye el sustraendo en (\d+)\. El resultado es (-?\d+)\.$/,op2,["A4","OP-02-UNI-operands"],"Restar el sustraendo modificado completo.",([a,b,c,u,v])=>(a+u)*b-(c-v)],
 [/^Hay (\d+) cajas de (\d+) fichas\. Se retiran (\d+) fichas de cada caja y se agregan (\d+) fichas sueltas al total\. El resultado es (-?\d+)\.$/,op2,["A19","OP-02-UNI-operands"],"Aplicar retiro por caja y entrada única al total.",([b,a,c,u])=>b*(a-c)+u],
 [/^Tras retirar (\d+) fichas del total de (\d+) bolsas iguales, quedan (\d+) fichas\. Se busca la cantidad inicial por bolsa\. El resultado es (-?\d+)\.$/,op2,["A7"],"Invertir retiro total antes de repartir.",([c,b,final])=>(final+c)/b],
 [/^De (\d+) fichas se guardan (\d+) y se reparte el resto por igual entre (\d+) personas\. Se busca la cantidad por persona\. El resultado es (-?\d+)\.$/,op2,["A19"],"Descontar antes de repartir.",([total,c,b])=>(total-c)/b],
 [/^Un pedido tiene (\d+) paquetes de (\d+) fichas\. Otro tiene (\d+) paquetes de (\d+) fichas\. Se busca el total del primero menos el del segundo\. El resultado es (-?\d+)\.$/,op2,["A10","A17"],"Comparar productos en el orden pedido.",([a,b,c,d])=>a*b-c*d]
 ];
 for(const [re,objective,nodes,procedure,solve] of cases){const x=matched(s,re,objective,nodes,procedure,solve);if(x)return x;}
 return null;
}

// Reuse the taught procedures for equivalent calculations across games.
// Read visible data only; do not use oracle.inputs, expected, family or seed.
// For construction the first step must also match the exact visible question.
type Calculation={objective:string;node:string;procedure:string;value:number;intermediate:number;stepLabel:string};
type CalculationRule=[RegExp,string,string,string,string,(n:number[])=>[number,number]];
const calculationRules:CalculationRule[]=[
 [/^Resuelve \((\d+)\+(\d+)\)×(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A2","Agrupar antes de multiplicar.","Calcula la suma que queda dentro del paréntesis",([a,b,c])=>[(a+b)*c,a+b]],
 [/^La expresión original es \((\d+)\+(\d+)\)×(\d+)\. Si el segundo sumando aumenta 2 y el factor exterior disminuye 1, ¿cuánto vale la expresión modificada\?$/,"OP-02","A4","Modificar los operandos antes de calcular.","Calcula la suma que queda dentro del paréntesis",([a,b,c])=>[(a+b+2)*(c-1),a+b+2]],
 [/^Calcula (\d+)\s*-\s*\(-(\d+)\)\s*-\s*(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A11","Restar un negativo como suma de su opuesto.","Calcula la resta del entero negativo",([a,b,c])=>[a+b-c,a+b]],
 [/^Calcula (\d+)\s*÷\s*\((\d+)\s*\+\s*(\d+)\)\. ¿Cuál es el resultado\?$/,"OP-01","A3","Evaluar el divisor completo y no nulo.","Suma los términos del divisor",([a,b,c])=>[a/(b+c),b+c]],
 [/^Calcula -(\d+)\s*×\s*(\d+)\s*\+\s*(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A12","Producto de signos distintos antes de sumar.","Calcula el producto con signo",([a,b,c])=>[-a*b+c,-a*b]],
 [/^Calcula \((\d+)\s*-\s*(\d+)\)\s*÷\s*(\d+)\s*\+\s*(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A3","Resolver numerador y distinguir cero dividido por no cero de divisor cero.","Calcula el numerador agrupado",([a,b,c,d])=>[(a-b)/c+d,a-b]],
 [/^Calcula \((\d+)\s*-\s*(\d+)\)\s*÷\s*(\d+)\s*\+\s*\((\d+)\s*-\s*(\d+)\)\. ¿Cuál es el resultado\?$/,"OP-01","A3","Evaluar ambas agrupaciones y el cociente no nulo en el divisor.","Calcula el numerador agrupado",([a,b,c,d,e])=>[(a-b)/c+d-e,a-b]],
 [/^Calcula (\d+)÷(\d+)×(\d+)-(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A3","Dividir y multiplicar de izquierda a derecha antes de restar.","Resuelve primero la división",([a,b,c,d])=>[a/b*c-d,a/b]],
 [/^Calcula (\d+)\+(\d+)×(\d+)\. ¿Cuál es el resultado\?$/,"OP-01","A2","Multiplicar antes de sumar.","Calcula el producto antes de sumar",([a,b,c])=>[a+b*c,b*c]],
 [/^Un ascensor parte del nivel -(\d+), sube (\d+) niveles y baja (\d+)\. ¿En qué nivel termina\?$/,"OP-01","A1","Interpretar posición inicial con signo y cambios orientados.","Determina el nivel después de subir",([a,b,c])=>[-a+b-c,-a+b]],
 [/^Una persona tiene L (\d+)\. Compra (\d+) artículos a L (\d+) cada uno y otro artículo por L (\d+)\. ¿Cuánto dinero le queda, en lempiras\?$/,"OP-02","A10","Multiplicar precio unitario y descontar dos gastos.","Calcula el costo de los artículos de igual precio",([a,b,c,d])=>[a-b*c-d,b*c]],
 [/^Un depósito termina con (\d+) unidades tras recibir (\d+) cajas de (\d+) unidades y retirar (\d+) unidades\. ¿Cuántas unidades tenía antes de esos movimientos\?$/,"OP-02","A18","Invertir los flujos para recuperar el total inicial.","Calcula las unidades recibidas",([a,b,c,d])=>[a-b*c+d,b*c]],
 [/^Una expresión vale \((\d+) \+ (\d+)\) × (\d+)\. Se aumenta el primer sumando en (\d+) y se reduce el factor en (\d+)\. ¿Cuál es la diferencia \(valor nuevo menos valor original\)\?$/,"OP-02","A17","Comparar expresión modificada menos original.","Calcula la suma de los operandos originales",([a,b,c,d,e])=>[(a+b+d)*(c-e)-(a+b)*c,a+b]],
 [/^Se vaciaron (\d+) cajas con igual cantidad de piezas\. Después de retirar (\d+) piezas del total, quedan (\d+)\. ¿Cuántas piezas tenía cada caja\?$/,"OP-02","A7","Deshacer retiro antes de repartir.","Reconstruye el total anterior al retiro",([a,b,c])=>[(c+b)/a,c+b]],
 [/^Una bodega tiene (\d+) cajas con (\d+) piezas cada una\. Retira (\d+) cajas completas y agrega (\d+) piezas a cada caja restante\. ¿Cuántas piezas quedan en total\?$/,"OP-02","A19","Cambiar cantidad de grupos y contenido de cada grupo.","Calcula cuántas cajas quedan",([a,b,c,d])=>[(a-c)*(b+d),a-c]],
 [/^Entran (\d+) paquetes de (\d+) unidades y salen (\d+) paquetes de (\d+) unidades\. ¿Cuál es el aumento neto de unidades\?$/,"OP-02","A18","Calcular ambos flujos en unidades y restarlos.","Calcula las unidades que entran",([a,b,c,d])=>[a*b-c*d,a*b]],
 [/^Hay (\d+) cajas con (\d+) piezas cada una\. Se retiran (\d+) grupos de (\d+) piezas y se reparte el resto entre (\d+) personas por igual\. ¿Cuántas piezas recibe cada persona\?$/,"OP-02","A19","Calcular disponibilidad antes de repartir.","Calcula el total de piezas después de retirar los grupos",([a,b,c,d,e])=>[(a*b-c*d)/e,a*b-c*d]],
 [/^Para comprar (\d+) cuadernos, la tienda A cobra L (\d+) por cuaderno más L (\d+) por el pedido; la B cobra L (\d+) por cuaderno más L (\d+) por el pedido\. ¿Cuál es el costo de B menos el costo de A, en lempiras\?$/,"OP-02","A10","Comparar costos completos incluyendo un cargo fijo por pedido.","Calcula el costo completo en la tienda A",([n,p,f,v,h])=>[n*v+h-(n*p+f),n*p+f]]
];
export function reconstructOperationsGameCalculation(prompt:string):Calculation|null{
 const s=prompt.replace(/−/g,"-");
 for(const [re,objective,node,procedure,stepLabel,solve] of calculationRules){
  const m=re.exec(s);if(!m)continue;
  const [value,intermediate]=solve(m.slice(1).map(Number));
  if(!Number.isSafeInteger(value)||!Number.isSafeInteger(intermediate))throw Error("noninteger calculation "+prompt);
  return {objective,node,procedure,value,intermediate,stepLabel};
 }
 return null;
}

// Exact rational reconstruction for the remaining root/fraction families.
// Fractions are reduced by integer arithmetic, never by floating approximation.
type Fraction=[number,number];
function reduced(n:number,d=1):Fraction{
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error("invalid rational");
 if(d<0){n=-n;d=-d;}
 let a=Math.abs(n),b=d;while(b){const t=a%b;a=b;b=t;}
 return [n/a,d/a];
}
const rationalText=([n,d]:Fraction)=>d===1?String(n):n+"/"+d;
const sumFraction=(a:Fraction,b:Fraction)=>reduced(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const negFraction=([n,d]:Fraction):Fraction=>[-n,d];
const multiplyFraction=(a:Fraction,b:Fraction)=>reduced(a[0]*b[0],a[1]*b[1]);
function exactRoot(n:number,d=1):Fraction{
 if(n<0||d<=0)throw Error("invalid radical");
 const a=Math.sqrt(n),b=Math.sqrt(d);
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))throw Error("nonexact radical");
 return reduced(a,b);
}
function parseRational(text:string):Fraction{
 const m=/^(-?\d+)(?:\/(\d+))?$/.exec(text.replace(/−/g,"-"));
 if(!m)throw Error("invalid visible fraction");
 return reduced(Number(m[1]),m[2]===undefined?1:Number(m[2]));
}
type RationalCalculation={objective:"OP-04";nodes:string[];procedure:string;value:string;intermediate:string;stepLabel:string;finalLabel:string;root:string;central?:Fraction;kind:string};
export function reconstructOperationsGameRational(prompt:string):RationalCalculation|null{
 const p=prompt.replace(/−/g,"-");
 const out=(kind:string,nodes:string[],procedure:string,value:Fraction,intermediate:Fraction,stepLabel:string,root:Fraction,central?:Fraction,finalLabel="Resultado final"):RationalCalculation=>({objective:"OP-04",nodes,procedure,value:rationalText(value),intermediate:rationalText(intermediate),stepLabel,finalLabel,root:rationalText(root),central,kind});
 let m=/^Calcula √(\d+) \+ (\d+) × (\d+) - (\d+)\. ¿Cuál es el resultado\?$/.exec(p);
 if(m){const [a,b,c,d]=m.slice(1).map(Number),root=exactRoot(a);return out("MIXED_INTEGER",["A6","A20"],"Raíz principal y producto antes de sumas y restas.",sumFraction(root,reduced(b*c-d)),root,"Determina la raíz cuadrada principal",root);}
 m=/^Calcula (\d+) - √(\d+) × (\d+) \+ \((\d+) - (\d+)\) ÷ (\d+)\. ¿Cuál es el resultado\?$/.exec(p);
 if(m){const [a,b,c,d,e,f]=m.slice(1).map(Number),root=exactRoot(b),product=multiplyFraction(root,reduced(c));return out("MIXED_INTEGER",["A6","A20"],"Resolver raíz, producto y cociente agrupado antes de combinar signos.",sumFraction(sumFraction(reduced(a),negFraction(product)),reduced(d-e,f)),product,"Calcula el producto de la raíz principal por el factor",root);}
 m=/^Calcula √\((\d+)\/(\d+)\) \+ (?:(\d+) × \()?(\d+)\/(\d+)(?:\))? - (\d+)\/(\d+)\.$/.exec(p);
 if(m){
  // Match the exact parenthesized factor form or the unparenthesized sum form.
  const multiplied=/^Calcula √\(\d+\/\d+\) \+ \d+ × \(\d+\/\d+\) - \d+\/\d+\.$/.test(p);
  const simple=/^Calcula √\(\d+\/\d+\) \+ \d+\/\d+ - \d+\/\d+\.$/.test(p);
  if(!multiplied&&!simple)return null;
  const a=Number(m[1]),b=Number(m[2]),k=m[3]===undefined?1:Number(m[3]),n=Number(m[4]),d=Number(m[5]),s=Number(m[6]),t=Number(m[7]);
  const root=exactRoot(a,b),central=multiplyFraction(reduced(k),reduced(n,d));
  return out("RATIONAL_SUM",["A6","A20"],"Raíz principal, producto si existe y denominador común.",sumFraction(sumFraction(root,central),negFraction(reduced(s,t))),root,"Determina el valor exacto de la raíz principal",root,central,"Combina las operaciones respetando precedencia y denominadores");
 }
 m=/^Calcula \(√\((\d+)\/(\d+)\) - (\d+)\/(\d+)\) ÷ (\d+)\. Expresa una fracción simplificada\.$/.exec(p);
 if(m){const [a,b,c,d,e]=m.slice(1).map(Number),root=exactRoot(a,b),difference=sumFraction(root,negFraction(reduced(c,d)));return out("RATIONAL_QUOTIENT",["A6","A9"],"Obtener raíz, unificar denominadores y dividir el grupo por entero no nulo.",multiplyFraction(difference,reduced(1,e)),difference,"Resuelve la diferencia dentro del paréntesis",root);}
 m=/^Calcula √\((\d+)\/(\d+)\) - \((\d+)\/(\d+) - (\d+)\/(\d+)\)\. Expresa una fracción simplificada\.$/.exec(p);
 if(m){const [a,b,c,d,e,f]=m.slice(1).map(Number),root=exactRoot(a,b),difference=sumFraction(reduced(c,d),negFraction(reduced(e,f)));return out("RATIONAL_GROUP",["A6","A20"],"Restar el valor completo de la agrupación racional.",sumFraction(root,negFraction(difference)),difference,"Resuelve la diferencia dentro del paréntesis",root);}
 m=/^Calcula 2 × \(√\((\d+)\/(\d+)\) - (\d+)\/(\d+)\) \+ (\d+)\/(\d+)\. Expresa una fracción simplificada\.$/.exec(p);
 if(m){const [a,b,c,d,e,f]=m.slice(1).map(Number),root=exactRoot(a,b),difference=sumFraction(root,negFraction(reduced(c,d)));return out("RATIONAL_GROUP",["A6","A20"],"Calcular diferencia agrupada, multiplicar y sumar fracción.",sumFraction(multiplyFraction(reduced(2),difference),reduced(e,f)),difference,"Resuelve el paréntesis antes de multiplicar",root);}
 return null;
}
export function reconstructOperationsGameRationalAssertion(prompt:string,claim:string):{objective:"OP-04";nodes:string[];procedure:string;truth:boolean}|null{
 const x=reconstructOperationsGameRational(prompt);if(!x||!["RATIONAL_SUM","RATIONAL_QUOTIENT"].includes(x.kind))return null;
 let expected:string,claimed:string;
 const root=/^La raíz (?:cuadrada )?principal (?:del radical )?es (-?\d+(?:\/\d+)?)\.$/.exec(claim.replace(/−/g,"-"));
 const final=/^El resultado (?:de la expresión completa|solicitado) es (-?\d+(?:\/\d+)?)\.$/.exec(claim.replace(/−/g,"-"));
 const center=/^El término central, expresado en unidades de 1\/(\d+), tiene numerador (-?\d+)\.$/.exec(claim.replace(/−/g,"-"));
 const step=/^El valor correcto del paso «(.+)» es (-?\d+(?:\/\d+)?)\.$/.exec(claim.replace(/−/g,"-"));
 if(root){expected=x.root;claimed=root[1];}
 else if(final){expected=x.value;claimed=final[1];}
 else if(center&&x.central){const n=multiplyFraction(x.central,reduced(Number(center[1])));if(n[1]!==1)throw Error("invalid central unit");expected=rationalText(n);claimed=center[2];}
 else if(step&&step[1]===x.stepLabel){expected=x.intermediate;claimed=step[2];}
 else return null;
 return {objective:x.objective,nodes:x.nodes,procedure:x.procedure,truth:rationalText(parseRational(expected))===rationalText(parseRational(claimed))};
}
