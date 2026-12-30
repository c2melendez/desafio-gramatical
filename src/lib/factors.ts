import type {MathModel} from './math-m1';
export function adaptFactor(item:MathModel,k:number,i:number){
 const x=2+i%10,y=x+1+x*(Math.floor(i/10)%2),g=2+Math.floor(i/20),a=x*g,b=y*g;
 const cycle=a*y,t=(1+i%4)*cycle+1+i%5;
 const prompt=[
  'Hay '+a+' mangos y '+b+' peras. Se reparten todas las frutas en el mayor número de bolsas con igual composición. ¿Cuántas bolsas se llenan?',
  'Dos campanas suenan juntas ahora y repiten cada '+a+' y '+b+' segundos. ¿Cuántos segundos pasarán hasta que vuelvan a sonar juntas?',
  'Dos señales coinciden en el instante cero y se repiten cada '+a+' y '+b+' segundos. Un observador llega en el segundo '+t+'. ¿En qué segundo desde el inicio ocurre la primera coincidencia posterior a su llegada?'
 ][k];
 const n=k===0?a/g:k===1?g:cycle,total=k===0?g:k===1?cycle:(Math.floor(t/cycle)+1)*cycle;
 const law=['El número de bolsas divide ambas cantidades. Para maximizarlo se usa el MCD.','La primera coincidencia positiva ocurre al cabo de un mínimo común múltiplo.','Las coincidencias ocurren en los múltiplos del periodo común. Elige el primero posterior a la llegada.'][k];
 const formula=a+' = '+g+' × '+x+' y '+b+' = '+g+' × '+y+'. Los factores '+x+' y '+y+' son coprimos. MCD = '+g+'.';
 const explanation=law+' '+formula+' '+(k===0?'Se colocan '+x+' mangos y '+y+' peras en cada una de las '+g+' bolsas.':'MCM = '+a+' × '+b+' ÷ '+g+' = '+cycle+'.'+(k===2?' El instante '+(total-cycle)+' ya pasó. Al sumar otro periodo se obtiene '+total+'.':''));
 const choose=(value:number,j:number)=>{
  const rank=Math.min(value-1,(j+Math.floor(j/7))%4);
  const opts=[value,...[1,2,3].map(d=>value+(d<=rank?-d:d))].map(String),p=(j*3+Math.floor(j/4))%4;
  return {choices:opts.slice(p).concat(opts.slice(0,p)),answerIndex:(4-p)%4};
 };
 const A=choose(n,i+1),B=choose(total,i+k);
 const labels=[['El total de frutas','Los mangos por bolsa','La cantidad máxima de bolsas'],['El producto de los intervalos','El MCD de los intervalos','La espera en segundos'],['El MCD de los intervalos','El periodo común mínimo','El instante solicitado']][k];
 const assertions=[k===0?a+b:k===1?a*b:g,n,total].map((v,j)=>{
  const truth=!!((1+(i*5+Math.floor(i/7))%6)&(1<<j));
  return {truth,text:labels[j]+' es '+(truth?v:v+1+i%3)+'.'};
 });
 const reason=(v:string)=>{const z=Number(v);
  if(!k)return a%z||b%z?'Con '+v+' bolsas sobra fruta.':'Se pueden preparar más de '+v+' bolsas.';
  if(k===2&&z<=t)return 'El segundo '+v+' ya pasó al llegar.';
  return z%a||z%b?'El instante '+v+' no coincide con ambos intervalos.':'Antes de '+v+' ya hay una coincidencia válida.';
 };
 const optionExplanations=Object.fromEntries(B.choices.map(v=>[v,+v===total?explanation:reason(v)+' '+law]));
 const stepOptionExplanations=Object.fromEntries(A.choices.map(v=>[v,'Comprueba '+v+' con el reparto en factores. '+formula+' '+labels[1]+' es '+n+'.']));
 const assertionExplanations=Object.fromEntries(assertions.map((s,j)=>[s.text,[labels[0]+' es '+(k===0?a+b:k===1?a*b:g)+'.',labels[1]+' es '+n+'. '+formula,explanation][j]]));
 return {...item,prompt,formula,expected:String(total),explanation,feedbackConcept:law,assertions,optionExplanations,stepOptionExplanations,assertionExplanations,
 options:B.choices,answerIndex:B.answerIndex,steps:[{label:labels[1],...A},{label:labels[2],...B}],
 family:'MC-0'+(k+1),operation:['reparto máximo','primera coincidencia','coincidencia posterior'][k],reviewStatus:'editorial-draft' as const,
 oracle:{kind:item.subtopic,inputs:prompt.match(/\d+/g)!.map(Number),answer:{n:total,d:1},intermediate:{n,d:1}}};
}
