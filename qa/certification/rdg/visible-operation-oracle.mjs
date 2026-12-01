// Independent oracle: derive a result only from the visible mathematical
// expression or contextual statement. No generator inputs or stored key.
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a||1n};
const q=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(!d)throw Error("zero divisor");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const neg=a=>q(-a[0],a[1]);
const sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]);
const div=(a,b)=>q(a[0]*b[1],a[1]*b[0]);
const fmt=a=>a[1]===1n?String(a[0]):a.join("/");
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const root=n=>{if(n<0n)throw Error("negative radicand");let lo=0n,hi=n+1n;while(hi-lo>1n){const m=(lo+hi)/2n;if(m*m<=n)lo=m;else hi=m}if(lo*lo!==n)throw Error("nonrational square root");return lo};
export function evaluateVisibleExpression(src,unknown){
 const s=src.replace(/[−–—]/g,"-").replace(/[·⋅*]/g,"×").replace(/\//g,"÷").replace(/\[/g,"(").replace(/\]/g,")").replace(/\s+/g,"");
 const t=s.match(/\d+|[()+\-×÷√□]/g)??[];
 if(!t.length||t.join("")!==s)throw Error("unsupported expression: "+src);
 let p=0;
 const atom=()=>{const c=t[p++];if(c==="("){const v=expr();if(t[p++]!==")")throw Error("missing closing group");return v}
  if(c==="□"){if(unknown===undefined)throw Error("missing unknown");return unknown}
  if(c&&/^\d+$/.test(c))return q(c);throw Error("invalid operand")};
 const unary=()=>{if(t[p]==="-"){p++;return neg(unary())}if(t[p]==="+"){p++;return unary()}if(t[p]==="√"){p++;const v=atom();return q(root(v[0]),root(v[1]))}return atom()};
 const term=()=>{let a=unary();while(t[p]==="×"||t[p]==="÷"){const op=t[p++],b=unary();a=op==="×"?mul(a,b):div(a,b)}return a};
 const expr=()=>{let a=term();while(t[p]==="+"||t[p]==="-"){const op=t[p++],b=term();a=op==="+"?add(a,b):sub(a,b)}return a};
 const v=expr();if(p!==t.length)throw Error("trailing tokens");return v;
}
const normalized=s=>s.replace(/[−–—]/g,"-");
const numbers=m=>m.slice(1).map(BigInt);
const answer=(value,method,step=null,aux=null)=>({value:fmt(value),method,step:step===null?null:fmt(step),aux:aux===null?null:fmt(aux)});
export function solveVisiblePrompt(prompt){
 const p=normalized(prompt);
 let m;
 if((m=/^La expresión original es \((\d+)\+(\d+)\)×(\d+)\. Si el segundo sumando aumenta 2 y el factor exterior disminuye 1, ¿cuánto vale la expresión modificada\?$/.exec(p))){const [a,b,c]=numbers(m);return answer(q((a+b+2n)*(c-1n)),"modificar operandos",q(a+b+2n))}
 if((m=/^Una bodega tiene (\d+) cajas con (\d+) piezas cada una\. Retira (\d+) cajas completas y agrega (\d+) piezas a cada caja restante\. ¿Cuántas piezas quedan en total\?$/.exec(p))){const [a,b,c,d]=numbers(m);return answer(q((a-c)*(b+d)),"retirar cajas y modificar contenido",q(a-c))}
 if((m=/^Un ascensor parte del nivel -(\d+), sube (\d+) niveles y baja (\d+)\. ¿En qué nivel termina\?$/.exec(p))){const [a,b,c]=numbers(m);return answer(q(-a+b-c),"desplazamiento orientado",q(-a+b))}
 if((m=/^Entran (\d+) paquetes de (\d+) unidades y salen (\d+) paquetes de (\d+) unidades\. ¿Cuál es el aumento neto de unidades\?$/.exec(p))){const [a,b,c,d]=numbers(m);return answer(q(a*b-c*d),"diferencia de flujos",q(a*b))}
 if((m=/^Hay (\d+) cajas con (\d+) piezas cada una\. Se retiran (\d+) grupos de (\d+) piezas y se reparte el resto entre (\d+) personas por igual\. ¿Cuántas piezas recibe cada persona\?$/.exec(p))){const [a,b,c,d,e]=numbers(m);return answer(q(a*b-c*d,e),"reparto de saldo",q(a*b-c*d))}
 if((m=/^Una persona tiene L (\d+)\. Compra (\d+) artículos a L (\d+) cada uno y otro artículo por L (\d+)\. ¿Cuánto dinero le queda, en lempiras\?$/.exec(p))){const [a,b,c,d]=numbers(m);return answer(q(a-b*c-d),"saldo después de compras",q(b*c))}
 if((m=/^Un depósito termina con (\d+) unidades tras recibir (\d+) cajas de (\d+) unidades y retirar (\d+) unidades\. ¿Cuántas unidades tenía antes de esos movimientos\?$/.exec(p))){const [a,b,c,d]=numbers(m);return answer(q(a-b*c+d),"invertir movimientos",q(b*c))}
 if((m=/^Una expresión vale \((\d+) \+ (\d+)\) × (\d+)\. Se aumenta el primer sumando en (\d+) y se reduce el factor en (\d+)\. ¿Cuál es la diferencia \(valor nuevo menos valor original\)\?$/.exec(p))){const [a,b,c,d,e]=numbers(m);return answer(q((a+b+d)*(c-e)-(a+b)*c),"comparación orientada",q(a+b))}
 if((m=/^Se vaciaron (\d+) cajas con igual cantidad de piezas\. Después de retirar (\d+) piezas del total, quedan (\d+)\. ¿Cuántas piezas tenía cada caja\?$/.exec(p))){const [a,b,c]=numbers(m);return answer(q(b+c,a),"invertir retiro y repartir",q(b+c))}
 if((m=/^Para comprar (\d+) cuadernos, la tienda A cobra L (\d+) por cuaderno más L (\d+) por el pedido; la B cobra L (\d+) por cuaderno más L (\d+) por el pedido\. ¿Cuál es el costo de B menos el costo de A, en lempiras\?$/.exec(p))){const [a,b,c,d,e]=numbers(m);return answer(q(a*d+e-a*b-c),"comparar dos costos completos")}
 // Solve linear equalities at 0, 1, 2, then verify substitution in both members.
 if((m=/^Completa(?: la igualdad)? (.+?)\. (?:¿Qué número sustituye □\?|¿Qué entero sustituye □\?|El mismo entero sustituye ambos cuadros\. ¿Cuál es\?)$/.exec(p))){
  const sides=m[1].split("=");if(sides.length!==2||!m[1].includes("□"))throw Error("invalid equation");
  if(sides.some(x=>/÷.*□/.test(x)))throw Error("unknown in possible divisor");
  const diff=x=>sub(evaluateVisibleExpression(sides[0],x),evaluateVisibleExpression(sides[1],x));
  const zero=diff(q(0)),one=diff(q(1)),two=diff(q(2)),coef=sub(one,zero);
  if(!eq(sub(two,one),coef)||coef[0]===0n)throw Error("nonlinear or singular equality");
  const v=div(neg(zero),coef);if(diff(v)[0]!==0n)throw Error("substitution failed");return answer(v,"aislar incógnita y sustituir");
 }
 if((m=/^(?:Calcula|Simplifica|Resuelve) ([\d\s()+\-×÷√/[\]]+)\.(?: ¿Cuál es el resultado\?| ¿Cuál es el valor\?| ¿Qué valor se obtiene\?| Expresa una fracción simplificada\.)?$/.exec(p)))return answer(evaluateVisibleExpression(m[1]),"evaluación exacta de la expresión");
 if((m=/^Sin calcular por separado los dos productos, usa la propiedad distributiva para simplificar (.+)\. ¿Cuál es su valor\?$/.exec(p)))return answer(evaluateVisibleExpression(m[1]),"evaluación independiente de los productos");
 throw Error("stimulus outside supported visible grammar");
}
export const canonicalValue=s=>fmt(evaluateVisibleExpression(String(s)));
