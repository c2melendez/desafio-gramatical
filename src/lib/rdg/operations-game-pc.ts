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

// Advanced calculations: only explicit visible expression families. Each
// rule reconstructs the requested intermediate decision as well as the key.
// No item IDs, generator seeds, oracle inputs or keys are arguments.
type AdvancedCalculation={objective:string;nodes:string[];procedure:string;value:string;intermediate:string;stepLabel:string;finalLabel:string};
type AdvancedRule=[RegExp,string,string[],string,string,(n:number[])=>[number,number]];
const advancedRules:AdvancedRule[]=[
 [/^(\d+)×□-\((\d+)-(\d+)\)×□=(-?\d+)$/,"OP-03",["A14","A23-R5"],"Extraer el factor desconocido y dividir por el coeficiente restante.", "Determina el coeficiente que queda al extraer el factor desconocido",([a,b,c,t])=>[t/(a-b+c),a-b+c]],
 [/^(\d+)-\[(\d+)-□×\((\d+)-(\d+)\)\]=(-?\d+)$/,"OP-03",["A21-R5","A16"],"Invertir la resta exterior y dividir por la diferencia del grupo.", "Determina el valor que debe tener el producto dentro del corchete",([a,b,d,e,t])=>[(t-a+b)/(d-e),t-a+b]],
 [/^\(√(\d+)-(\d+)\)×\(□\+√(\d+)\)-(\d+)=(-?\d+)$/,"OP-04",["A20","A24-R5"],"Recuperar la agrupación completa y restar la raíz principal conocida.", "Determina el valor completo del segundo paréntesis",([a,b,d,e,t])=>[(t+e)/(exactRoot(a)[0]-b)-exactRoot(d)[0],(t+e)/(exactRoot(a)[0]-b)]],

 [/^(\d+)×\(□\+(\d+)\)-(\d+)×\(□-(\d+)\)=(-?\d+)$/,"OP-03",["A23-R5"],"Distribuir y reunir términos semejantes.", "Determina el coeficiente de □ al distribuir ambos productos",([a,b,c,d,t])=>[(t-a*b-c*d)/(a-c),a-c]],
 [/^(\d+)-\[(\d+)-(\d+)×\(□-(\d+)\)\]=(-?\d+)$/,"OP-03",["A21-R5","A16"],"Invertir la resta exterior y recuperar el producto.", "Determina el valor necesario del producto dentro del corchete",([a,b,c,d,t])=>[(t-a+b)/c+d,t-a+b]],
 [/^\((\d+)×\((\d+)-(\d+)\)-(\d+)×\((\d+)\+(\d+)\)\)÷(\d+)$/,"OP-03",["A15","A25-R5"],"Restar ambos productos completos y dividir todo el numerador.", "Calcula el numerador completo antes de dividir",([a,b,c,d,e,f,k])=>[(a*(b-c)-d*(e+f))/k,a*(b-c)-d*(e+f)]],
 [/^(\d+)×\((\d+)-(\d+)\)-\((\d+)-(\d+)\)×\((\d+)-(\d+)-1\)$/,"OP-03",["A14","A15"],"No extraer un factor común de grupos distintos.", "Resuelve el segundo paréntesis antes de multiplicar",([a,b,c,d,e,f,g])=>[a*(b-c)-(d-e)*(f-g-1),f-g-1]],
 [/^\(√(\d+)-(\d+)\)×\(□-√(\d+)\)\+(\d+)=(-?\d+)$/,"OP-04",["A20","A24-R5"],"Evaluar raíces principales y recuperar la incógnita mediante operaciones inversas.", "Evalúa el primer paréntesis y su raíz principal",([a,b,c,d,t])=>[(t-d)/(exactRoot(a)[0]-b)+exactRoot(c)[0],exactRoot(a)[0]-b]],
 [/^(\d+)×\((\d+)-□\)=(\d+)×\(□\+(\d+)\)\+(-?\d+)$/,"OP-03",["A23-R5"],"Distribuir ambos miembros y reunir los coeficientes.", "Determina el coeficiente positivo de □ al reunir las incógnitas",([a,b,c,d,t])=>[(a*b-c*d-t)/(a+c),a+c]],
 [/^(\d+)-\[(\d+)-√(\d+)×\((\d+)-(\d+)\)\]\+2×(\d+)$/,"OP-04",["A20"],"Resolver raíz y agrupaciones antes de restar el corchete completo.", "Evalúa el corchete completo antes de la resta exterior",([a,b,c,d,e,f])=>[a-b+exactRoot(c)[0]*(d-e)+2*f,b-exactRoot(c)[0]*(d-e)]],
 [/^\[\((\d+)-(\d+)\)×(\d+)-\((\d+)-(\d+)\)×(\d+)\]÷(\d+)\+(\d+)$/,"OP-03",["A14","A25-R5"],"Extraer el grupo común, restar factores y dividir el numerador.", "Determina la diferencia entre los factores exteriores tras extraer el grupo común",([a,b,c,d,e,f,k,g])=>{if(a!==d||b!==e)throw Error("different groups");return [((a-b)*c-(d-e)*f)/k+g,c-f];}],
 [/^(\d+)×\((\d+)\+(\d+)\)-(\d+)×(\d+)=(\d+)×□$/,"OP-03",["A5","A16"],"Cancelar productos opuestos y recuperar factor desconocido.", "Determina el valor del miembro izquierdo después de cancelar los productos iguales",([a,b,c,d,e,k])=>{if(a!==d||b!==e)throw Error("nonopposite products");return [(a*(b+c)-d*e)/k,a*(b+c)-d*e];}],
 [/^(\d+)×\((\d+)-(\d+)\)-(\d+)×\((\d+)\+(\d+)\)=(\d+)×□$/,"OP-03",["A15","A16"],"Calcular diferencia de productos distintos y despejar.", "Determina la diferencia de los productos completos; los paréntesis no son iguales",([a,b,c,d,e,f,k])=>[(a*(b-c)-d*(e+f))/k,a*(b-c)-d*(e+f)]],
 [/^(\d+)×\((\d+)-(\d+)\)-(\d+)×(\d+)\+(\d+)×□=(-?\d+)$/,"OP-03",["A5","A16"],"Simplificar los términos constantes antes de aislar el factor.", "Determina el término constante después de distribuir y cancelar",([a,b,c,d,e,k,t])=>[(t-(a*(b-c)-d*e))/k,a*(b-c)-d*e]],
 [/^(\d+)×\((\d+)-(\d+)\)\+□=(\d+)×\((\d+)\+(\d+)\)$/,"OP-03",["A8"],"Recuperar el sumando faltante restando el producto conocido.", "Calcula el producto conocido del lado izquierdo",([a,b,c,d,e,f])=>[d*(e+f)-a*(b-c),a*(b-c)]],
 [/^\(□\+(\d+)\)×(\d+)-(\d+)=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Recuperar el producto y luego el sumando desconocido.", "¿Qué valor debe tener el producto antes de restar 18?",([a,b,c,t])=>{if(c!==18)throw Error("step constant mismatch");return [(t+c)/b-a,t+c];}],
 [/^(\d+)×\(□-(\d+)\)\+(\d+)×(\d+)=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Aislar producto desconocido después de calcular el conocido.", "¿Qué valor tiene el producto que contiene el cuadro?",([a,b,c,d,t])=>[(t-c*d)/a+b,t-c*d]],
 [/^(\d+)×\((\d+)-□\)\+(\d+)=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Aislar el grupo y recuperar el sustraendo.", "¿Cuál es el valor del producto sin el sumando 8?",([a,b,c,t])=>{if(c!==8)throw Error("step constant mismatch");return [b-(t-c)/a,t-c];}],
 [/^(\d+)×□\+(\d+)÷\((\d+)-(\d+)\)=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Resolver el cociente agrupado y despejar el factor.", "Calcula el cociente que no contiene el cuadro.",([a,b,c,d,t])=>[(t-b/(c-d))/a,b/(c-d)]],
 [/^(\d+)×\(□\+(\d+)\)-\((\d+)÷(\d+)\)=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Recuperar el cociente restado y deshacer el grupo.", "Calcula el cociente que se resta del producto.",([a,b,c,d,t])=>[(t+c/d)/a-b,c/d]],
 [/^(\d+)×\[(\d+)-\(□\+(\d+)\)\]=(-?\d+)$/,"OP-03",["A16","A22-R5"],"Invertir el factor y recuperar el sustraendo del corchete.", "¿Qué valor debe tener todo el corchete?",([a,b,c,t])=>[b-t/a-c,t/a]],
 [/^\(□\+(\d+)\)×(\d+)-\(□-(\d+)\)×(\d+)=(-?\d+)$/,"OP-03",["A23-R5"],"Distribuir ambos productos y reunir las incógnitas.", "Después de distribuir, ¿cuánto vale el término constante del lado izquierdo?",([a,b,c,d,t])=>[(t-b*a-d*c)/(b-d),b*a+d*c]],
 [/^(\d+)-(\d+)×\(□\+(\d+)\)=(\d+)×\(□-(\d+)\)\+(\d+)$/,"OP-03",["A23-R5"],"Distribuir ambos miembros y despejar el mismo entero.", "Después de distribuir, ¿cuánto vale el término constante del lado derecho?",([a,b,c,d,e,f])=>[(a-b*c+d*e-f)/(b+d),f-d*e]],
 [/^\(□-(\d+)\)×\((\d+)-(\d+)\)=(\d+)×\(□\+(\d+)\)\+(\d+)$/,"OP-03",["A23-R5"],"Resolver factor agrupado, reunir incógnitas y verificar igualdad.", "Al llevar los términos con □ al lado izquierdo, ¿qué coeficiente los multiplica?",([a,b,c,d,e,f])=>[(d*e+f+a*(b-c))/(b-c-d),b-c-d]],
 [/^\((\d+)\+(\d+)\)×(\d+)-(\d+)×(\d+)$/,"OP-03",["A5","A14"],"Distribuir y cancelar únicamente productos opuestos.", "Tras distribuir y cancelar el primer producto, ¿qué sumando queda multiplicado por el factor común?",([a,b,c,d,e])=>{if(a!==d||c!==e)throw Error("nonopposite products");return [(a+b)*c-d*e,b];}],
 [/^(\d+)×\((\d+)-(\d+)\)-(\d+)×(\d+)$/,"OP-03",["A5"],"Distribuir y conservar el producto restante con signo negativo.", "Identifica el sumando cuyo producto permanece con signo negativo",([a,b,c,d,e])=>{if(a!==d||b!==e)throw Error("nonopposite products");return [a*(b-c)-d*e,c];}],
 [/^(\d+)×(\d+)-(\d+)×(\d+)\+(\d+)×(\d+)-(\d+)×(\d+)$/,"OP-03",["A14"],"Agrupar pares de productos y extraer la diferencia común.", "Identifica la diferencia común de los dos grupos",([a,b,c,d,e,f,g,h])=>{if(a!==c||e!==g||b!==f||d!==h)throw Error("different groups");return [a*b-c*d+e*f-g*h,b-d];}],
 [/^(\d+)×\((\d+)-(\d+)\)-(\d+)×\((\d+)\+(\d+)\)$/,"OP-03",["A15"],"Evaluar grupos distintos y restar productos completos.", "Calcula el primer producto completo",([a,b,c,d,e,f])=>[a*(b-c)-d*(e+f),a*(b-c)]],
 [/^(\d+)×(\d+)-\((\d+)-(\d+)\)×(\d+)$/,"OP-03",["A14","A15"],"Extraer factor común e invertir el signo exterior.", "Calcula el factor dentro del paréntesis",([a,b,c,d,e])=>[a*b-(c-d)*e,c-d]],
 [/^(\d+)-\[(\d+)-(\d+)×\((\d+)-(\d+)\)\]$/,"OP-03",["A21-R5"],"Evaluar grupo interno y restar el corchete completo.", "Resuelve el paréntesis interior",([a,b,c,d,e])=>[a-b+c*(d-e),d-e]],
 [/^(\d+)×\((\d+)-(\d+)\)-(\d+)×\((\d+)-(\d+)\)$/,"OP-03",["A5","A15"],"Distribuir, invertir signos y comprobar productos opuestos.", "Calcula el producto del segundo factor exterior por el último sustraendo",([a,b,c,d,e,f])=>[a*(b-c)-d*(e-f),d*f]],
 [/^\(√(\d+)-(\d+)\)×\((\d+)\+√(\d+)\)-(\d+)$/,"OP-04",["A20"],"Evaluar ambas raíces principales y agrupaciones antes del producto.", "Resuelve el primer paréntesis con su raíz principal",([a,b,c,d,e])=>[(exactRoot(a)[0]-b)*(c+exactRoot(d)[0])-e,exactRoot(a)[0]-b]]
];
export function reconstructOperationsGameAdvanced(prompt:string,stepLabel:string):AdvancedCalculation|null{
 const rational=reconstructOperationsGameRational(prompt);
 if(rational&&rational.stepLabel===stepLabel)return rational;
 const m=/^(?:Calcula |Simplifica |Sin calcular por separado los dos productos, usa la propiedad distributiva para simplificar |Completa (?:la igualdad )?)(.+)\. (?:¿Cuál es el resultado\?|¿Cuál es su valor\?|¿Cuál es el valor\?|¿Qué valor se obtiene\?|¿Qué entero sustituye □\?|¿Qué número sustituye □\?|El mismo entero sustituye ambos cuadros\. ¿Cuál es\?)$/.exec(prompt);
 if(!m)return null;
 const s=m[1].replace(/−/g,"-").replace(/\s/g,"");
 for(const [re,objective,nodes,procedure,label,solve] of advancedRules){
  const match=re.exec(s);if(!match)continue;
  // The R14 and R93 forms have the same mathematics but different questions.
  const alias=label==="Determina el valor del miembro izquierdo después de cancelar los productos iguales"&&stepLabel==="Simplifica el lado izquierdo";
  if(label!==stepLabel&&!alias)continue;
  const [value,intermediate]=solve(match.slice(1).map(Number));
  if(!Number.isSafeInteger(value)||!Number.isSafeInteger(intermediate))throw Error("invalid advanced calculation "+prompt);
  return {objective,nodes,procedure,value:String(value),intermediate:String(intermediate),stepLabel,finalLabel:"Resultado final"};
 }
 return null;
}

// Self-contained numerical claims, e.g. R36/R61/R173. Evaluate with the
// exact fraction primitives above, strict token consumption and no eval.
// Do not interpret symbolic identities as numerical expressions.
function visibleArithmetic(source:string):Fraction{
 const s=source.replace(/−/g,"-").replace(/\s/g,"");
 const tokens=s.match(/\d+|[()+×÷/\-√\[\]]/g)??[];
 if(tokens.join("")!==s||tokens.length>160)throw Error("unsupported visible arithmetic");
 let i=0;
 const atom=():Fraction=>{
  const token=tokens[i++];
  if(token==="("||token==="["){const v=sum();if(tokens[i++]!==(token==="("?")":"]"))throw Error("unclosed visible group");return v;}
  if(token==="-")return negFraction(atom());
  if(token==="√"){const [n,d]=atom();return exactRoot(n,d);}
  if(!/^\d+$/.test(token??""))throw Error("expected visible number");
  return reduced(Number(token));
 };
 const product=():Fraction=>{
  let v=atom();
  while(["×","÷","/"].includes(tokens[i])){const op=tokens[i++],x=atom();v=multiplyFraction(v,op==="×"?x:reduced(x[1],x[0]));}
  return v;
 };
 const sum=():Fraction=>{
  let v=product();
  while(tokens[i]==="+"||tokens[i]==="-"){const op=tokens[i++],x=product();v=sumFraction(v,op==="+"?x:negFraction(x));}
  return v;
 };
 const v=sum();if(i!==tokens.length)throw Error("unconsumed visible arithmetic");return v;
}
type NumericClaim={objective:string;nodes:string[];procedure:string;truth:boolean};
export function reconstructOperationsGameNumericClaim(claim:string):NumericClaim|null{
 const m=/^(?:En otro cálculo, la expresión |La expresión )(.+) vale (-?\d+(?:\/\d+)?)\.$/.exec(claim.replace(/−/g,"-"));
 if(!m||!/^[\d\s()+×÷/\-√\[\]]+$/.test(m[1]))return null;
 const value=visibleArithmetic(m[1]),actual=parseRational(m[2]);
 const root=m[1].includes("√"),fraction=m[1].includes("/"),group=m[1].includes("(")||m[1].includes("[");
 const objective=root||fraction?"OP-04":"OP-01",nodes=root||fraction?["A6","A9","A20"]:group?["A2","A3","A13"]:["A11","A12","A3"];
 return {objective,nodes,procedure:root||fraction?"Calcular raíz principal, fracciones y operaciones respetando agrupación y precedencia.":"Evaluar agrupaciones, signos y jerarquía; producto y división de izquierda a derecha.",truth:value[0]===actual[0]&&value[1]===actual[1]};
}
