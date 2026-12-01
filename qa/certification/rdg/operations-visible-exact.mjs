// ---------- exact rational arithmetic ----------
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;};
const q=(n,d=1n)=>{if(d===0n)throw new Error("division by zero");if(d<0n){n=-n;d=-d;}const g=gcd(n,d)||1n;return {n:n/g,d:d/g};};
const add=(a,b)=>q(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>q(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>q(a.n*b.n,a.d*b.d);
const div=(a,b)=>q(a.n*b.d,a.d*b.n);
const show=(a)=>a.d===1n?a.n.toString():`${a.n}/${a.d}`;

function tokenize(src){
 const s=src.replace(/[−–—]/g,"-").replace(/[·⋅]/g,"×").replace(/\//g,"÷").replace(/\s+/g,"");
 const out=[];let i=0;
 while(i<s.length){
  const c=s[i];
  if(/[0-9]/.test(c)){let j=i;while(j<s.length&&/[0-9]/.test(s[j]))j++;out.push(s.slice(i,j));i=j;continue;}
  if("+-×÷()".includes(c)){out.push(c);i++;continue;}
  throw new Error(`token inesperado "${c}" en "${src}"`);
 }
 return out;
}
function parse(src){
 const t=tokenize(src);let p=0;
 const peek=()=>t[p],next=()=>t[p++];
 const expr=()=>{let v=term();while(peek()==="+"||peek()==="-"){const op=next();const r=term();v=op==="+"?add(v,r):sub(v,r);}return v;};
 const term=()=>{let v=unary();while(peek()==="×"||peek()==="÷"){const op=next();const r=unary();v=op==="×"?mul(v,r):div(v,r);}return v;};
 const unary=()=>{if(peek()==="-"){next();return mul(q(-1n),unary());}return primary();};
 const primary=()=>{const c=peek();if(c==="("){next();const v=expr();if(next()!==")")throw new Error(`paréntesis sin cerrar en "${src}"`);return v;}if(c&&/^[0-9]+$/.test(c)){next();return q(BigInt(c));}throw new Error(`expresión inválida "${src}"`);};
 const v=expr();if(p!==t.length)throw new Error(`sobrante en "${src}"`);return v;
}

// ---------- claim families ----------
const NUM="(-?[0-9]+(?:/[0-9]+)?)";
const val=(s)=>parse(s);

function claim(text){
 let m;
 if((m=new RegExp(`^La expresión (.+) vale ${NUM}\\.$`).exec(text)))
  return {kind:"EXPRESION_DIRECTA",value:parse(m[1]),detail:{expresion:m[1],stated:m[2]}};
 if((m=new RegExp(`^En (.+?), (aumenta|disminuye) (el primer factor|el segundo factor|el primer sumando|el segundo sumando|el sustraendo|el sumando final|el factor) en (\\d+) y (aumenta|disminuye) (el primer factor|el segundo factor|el primer sumando|el segundo sumando|el sustraendo|el sumando final|el factor) en (\\d+)\\. El resultado es ${NUM}\\.$`).exec(text)))
  return transformClaim(m);
 if((m=new RegExp(`^Hay (\\d+) cajas de (\\d+) fichas\\. Se retiran (\\d+) fichas de cada caja y se agregan (\\d+) fichas sueltas al total\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"CAJAS_POR_CAJA",value:add(mul(q(BigInt(m[1])),q(BigInt(m[2])-BigInt(m[3]))),q(BigInt(m[4]))),detail:{cajas:m[1],porCaja:m[2],retiradasPorCaja:m[3],sueltas:m[4],stated:m[5]}};
 if((m=new RegExp(`^Tras retirar (\\d+) fichas del total de (\\d+) bolsas iguales, quedan (\\d+) fichas\\. Se busca la cantidad inicial por bolsa\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"BOLSAS_INICIAL",value:div(q(BigInt(m[3])+BigInt(m[1])),q(BigInt(m[2]))),detail:{retiradas:m[1],bolsas:m[2],quedan:m[3],stated:m[4]}};
 if((m=new RegExp(`^De (\\d+) fichas se guardan (\\d+) y se reparte el resto por igual entre (\\d+) personas\\. Se busca la cantidad por persona\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"REPARTO_POR_PERSONA",value:div(q(BigInt(m[1])-BigInt(m[2])),q(BigInt(m[3]))),detail:{total:m[1],guardadas:m[2],personas:m[3],stated:m[4]}};
 if((m=new RegExp(`^Un pedido tiene (\\d+) paquetes de (\\d+) fichas\\. Otro tiene (\\d+) paquetes de (\\d+) fichas\\. Se busca el total del primero menos el del segundo\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"PEDIDOS_DIFERENCIA",value:sub(mul(q(BigInt(m[1])),q(BigInt(m[2]))),mul(q(BigInt(m[3])),q(BigInt(m[4])))),detail:{paquetesA:m[1],fichasA:m[2],paquetesB:m[3],fichasB:m[4],stated:m[5]}};
 throw new Error("familia no reconocida");
}

// "En (12+5)×4, aumenta el segundo sumando en 2 y disminuye el factor en 1. El resultado es 57."
function transformClaim(m){
 const [ ,expr,op1,target1,delta1,op2,target2,delta2,stated]=m;
 const s=expr.replace(/[−–—]/g,"-").replace(/[·⋅]/g,"×").replace(/\s+/g,"");
 const paren=/^\((-?\d+)([+-])(-?\d+)\)×(-?\d+)$/.exec(s);
 const flat=/^(-?\d+)×(-?\d+)([+-])(-?\d+)$/.exec(s);
 if(!paren&&!flat)throw new Error(`forma base no reconocida: ${expr}`);
 const operands=[];
 if(paren){
  operands.push({name:"primer sumando",value:BigInt(paren[1])});
  operands.push({name:"segundo sumando",value:BigInt(paren[3])});
  operands.push({name:"factor",value:BigInt(paren[4])});
 }else{
  operands.push({name:"primer factor",value:BigInt(flat[1])});
  operands.push({name:"segundo factor",value:BigInt(flat[2])});
  operands.push({name:flat[3]==="-"?"sustraendo":"sumando final",value:BigInt(flat[4])});
 }
 const aliases={ "el factor":"factor","el primer factor":"primer factor","el segundo factor":"segundo factor","el primer sumando":"primer sumando","el segundo sumando":"segundo sumando","el sustraendo":"sustraendo","el sumando final":"sumando final" };
 const apply=(target,op,delta)=>{
  const name=aliases[target];
  let idx=operands.findIndex(o=>o.name===name);
  if(idx<0&&name==="sustraendo"&&paren)idx=1;
  if(idx<0)throw new Error(`objetivo no encontrado: ${target} en ${expr}`);
  const d=BigInt(delta);
  operands[idx].value=op==="aumenta"?operands[idx].value+d:operands[idx].value-d;
 };
 apply(target1,op1,delta1);
 apply(target2,op2,delta2);
 const computed=paren
  ?mul(paren[2]==="+"?add(q(operands[0].value),q(operands[1].value)):sub(q(operands[0].value),q(operands[1].value)),q(operands[2].value))
  :(flat[3]==="+"?add(mul(q(operands[0].value),q(operands[1].value)),q(operands[2].value)):sub(mul(q(operands[0].value),q(operands[1].value)),q(operands[2].value)));
 return {kind:"TRANSFORMACION",value:computed,detail:{expresion:expr,stated,operandos:operands.map(o=>`${o.name}=${o.value}`).join("; ")}};
}


export {parse,claim,show,q,add,sub,mul,div};
