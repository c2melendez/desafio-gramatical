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
