/** Independent exact arithmetic for visible R36/R37 assertions.
 * Inputs are visible strings, never the generator seed or expected answer. */
export type Fraction={n:number;d:number};
function fraction(n:number,d=1):Fraction{
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error("Invalid exact fraction");
 let a=Math.abs(n),b=Math.abs(d);
 while(b){const t=a%b;a=b;b=t;}
 const g=a||1;return {n:(d<0?-n:n)/g,d:Math.abs(d)/g};
}
export function parseR38Value(s:string):Fraction{
 const m=/^(-?\d+)(?:\/(\d+))?$/.exec(s);
 if(!m)throw Error("Invalid visible value");
 return fraction(Number(m[1]),Number(m[2]??1));
}
export const equalR38=(a:Fraction,b:Fraction)=>a.n===b.n&&a.d===b.d;
export function evaluateR38Expression(source:string):Fraction{
 const tokens=source.match(/\d+|[()+−×÷]/g)??[];
 if(!tokens.length||tokens.join("")!==source)throw Error("Invalid expression");
 let i=0;
 function atom():Fraction{
  const token=tokens[i++];
  if(token==="("){const result=sum();if(tokens[i++]!==")")throw Error("Missing closing group");return result;}
  if(!token||!/^\d+$/.test(token))throw Error("Invalid operand");
  return fraction(Number(token));
 }
 function product():Fraction{
  let a=atom();
  while(tokens[i]==="×"||tokens[i]==="÷"){
   const op=tokens[i++],b=atom();
   a=op==="×"?fraction(a.n*b.n,a.d*b.d):fraction(a.n*b.d,a.d*b.n);
  }
  return a;
 }
 function sum():Fraction{
  let a=product();
  while(tokens[i]==="+"||tokens[i]==="−"){
   const op=tokens[i++],b=product();
   a=fraction(a.n*b.d+(op==="+"?1:-1)*b.n*a.d,a.d*b.d);
  }
  return a;
 }
 const result=sum();if(i!==tokens.length)throw Error("Unexpected trailing tokens");
 return result;
}
export function resolveR38Assertion(text:string){
 const m=/^La expresión (.+) vale (-?\d+(?:\/\d+)?)\.$/.exec(text);
 if(!m)throw Error("Invalid assertion");
 const calculated=evaluateR38Expression(m[1]),asserted=parseR38Value(m[2]);
 return {expression:m[1],calculated,asserted,truth:equalR38(calculated,asserted)};
}
export function resolveR36Reference(prompt:string):Fraction{
 const m=/^Clasifica las tres afirmaciones sobre distributividad, signos y agrupación\. Para el cálculo de referencia: (.+)\.$/.exec(prompt);
 if(!m)throw Error("Invalid R36 reference stimulus");
 return evaluateR38Expression(m[1]);
}
