import type {MathModel} from './math-m1';
export function adaptPower(item:MathModel,k:number,i:number){
 const b=2+i%5,a=2+Math.floor(i/5)%2,c=1+Math.floor(i/10)%2,d=1+Math.floor(i/20)%2;
 const extra=1+Math.floor(i/[10,20,40][k]);
 const e=[a,a+c,a*d+ a-c][k],n=b**e,total=n+extra;
 const prompt=[
  'Calcula la potencia de base '+b+' y exponente '+a+'.',
  'Multiplica dos potencias de base '+b+' con exponentes '+a+' y '+c+'.',
  'Eleva la potencia de base '+b+' y exponente '+a+' a la potencia '+(d+1)+'. Divide el resultado entre la potencia de base '+b+' y exponente '+c+'.'
 ][k]+' Al final suma '+extra+'. ¿Qué valor obtienes?';
 const law=['El exponente cuenta factores iguales a la base.','Al multiplicar potencias de la misma base suma los exponentes. '+a+' + '+c+' = '+e+'.','Multiplica los exponentes de la potencia compuesta y resta el del divisor. '+a+' × '+(d+1)+' − '+c+' = '+e+'.'][k];
 const formula=Array(e).fill(b).join(' × ')+' = '+n;
 const explanation=law+' '+formula+'. La suma va al final. '+n+' + '+extra+' = '+total+'.';
 const choose=(value:number,j:number)=>{
  const opts=[value,value+1,value+2+j%3,value-1].map(String),p=(j+Math.floor(j/5))%4;
  return {choices:opts.slice(p).concat(opts.slice(0,p)),answerIndex:(4-p)%4};
 };
 const A=choose(n,i+1),B=choose(total,i+k);
 const labels=['El exponente resultante antes de sumar','El valor de la potencia simplificada','El resultado final'];
 const assertions=[e,n,total].map((v,j)=>{
  const truth=!!((1+(i*5+Math.floor(i/7))%6)&(1<<j));
  return {truth,text:labels[j]+' es '+(truth?v:v+1+i%3)+'.'};
 });
 const optionExplanations=Object.fromEntries(B.choices.map(x=>[x,'Al restar '+extra+' a '+x+' queda '+(Number(x)-extra)+'. Debe quedar '+n+'. '+law]));
 const stepOptionExplanations=Object.fromEntries(A.choices.map(x=>[x,'Compara '+x+' con el producto de '+e+' factores. '+formula+'.']));
 const assertionExplanations=Object.fromEntries(assertions.map((s,j)=>[s.text,[law+' Se usan '+e+' factores.',formula+'.',explanation][j]]));
 return {...item,prompt,formula,expected:String(total),explanation,feedbackConcept:law,assertions,optionExplanations,stepOptionExplanations,assertionExplanations,
 options:B.choices,answerIndex:B.answerIndex,steps:[{label:'Calcula la potencia simplificada antes de sumar',...A},{label:'Incluye el sumando final',...B}],
 family:'PT-0'+(k+1),operation:['factores','producto','composición y cociente'][k],reviewStatus:'editorial-draft',
 oracle:{kind:item.subtopic,inputs:prompt.match(/\d+/g)!.map(Number),answer:{n:total,d:1},intermediate:{n,d:1}}};
}
