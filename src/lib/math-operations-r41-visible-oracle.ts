// Independent oracle for visible R41 conditions; never consumes seed, key,
// family code or feedback. Rejects unknown wording and invalid division.
export function solveR41(text:string){
 const match=/^(.+) El resultado es (-?\d+)\.$/.exec(text);
 if(!match)throw Error("R41 claim syntax");
 const [_,prompt,claimed]=match;
 const rules:[
 RegExp,(n:number[])=>number,string
 ][]=[
 [/^En \((\d+)\+(\d+)\)×(\d+), aumenta el segundo sumando en (\d+) y disminuye el factor en (\d+)\.$/,([a,b,c,u,v])=>(a+b+u)*(c-v),"sumando-factor"],
 [/^En \((\d+)\+(\d+)\)×(\d+), disminuye el primer sumando en (\d+) y aumenta el factor en (\d+)\.$/,([a,b,c,u,v])=>(a-u+b)*(c+v),"primer-factor"],
 [/^En \((\d+)−(\d+)\)×(\d+), aumenta el sustraendo en (\d+) y aumenta el factor en (\d+)\.$/,([a,b,c,u,v])=>(a-b-u)*(c+v),"sustraendo-factor"],
 [/^En (\d+)×(\d+)\+(\d+), disminuye el segundo factor en (\d+) y aumenta el sumando final en (\d+)\.$/,([a,b,c,u,v])=>a*(b-u)+c+v,"producto-suma"],
 [/^En (\d+)×(\d+)−(\d+), aumenta el primer factor en (\d+) y disminuye el sustraendo en (\d+)\.$/,([a,b,c,u,v])=>(a+u)*b-c+v,"producto-resta"],
 [/^Hay (\d+) cajas de (\d+) fichas\. Se retiran (\d+) fichas de cada caja y se agregan (\d+) fichas sueltas al total\.$/,([b,a,c,u])=>b*a-b*c+u,"retiro-por-grupo"],
 [/^Tras retirar (\d+) fichas del total de (\d+) bolsas iguales, quedan (\d+) fichas\. Se busca la cantidad inicial por bolsa\.$/,([c,b,f])=>(f+c)/b,"inversa-reparto"],
 [/^De (\d+) fichas se guardan (\d+) y se reparte el resto por igual entre (\d+) personas\. Se busca la cantidad por persona\.$/,([t,c,b])=>(t-c)/b,"resto-reparto"],
 [/^Un pedido tiene (\d+) paquetes de (\d+) fichas\. Otro tiene (\d+) paquetes de (\d+) fichas\. Se busca el total del primero menos el del segundo\.$/,([a,b,c,d])=>a*b-c*d,"comparacion-orientada"]
 ];
 for(const [re,resolve,shape] of rules){
  const m=re.exec(prompt);if(!m)continue;
  const value=resolve(m.slice(1).map(Number));
  if(!Number.isSafeInteger(value))throw Error("R41 non-integral or invalid result");
  return {prompt,shape,value,asserted:Number(claimed),truth:value===Number(claimed)};
 }
 throw Error("R41 unknown visible condition");
}
