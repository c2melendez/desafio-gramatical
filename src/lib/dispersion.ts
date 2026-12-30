import type {MathModel} from './math-m1';
export function adaptDispersion(item:MathModel,k:number,i:number):MathModel{
 const center=21+Math.floor(i/16)*3+i%3;
 let prompt,reason,first,second,answer,label,other,final;
 if(k===0){
  const lo=4+i%13,hi=lo+7+Math.floor(i/13),a=lo+2+i%5,b=hi-1-i%3;
  const data=i%2?[a,hi,b,lo]:[hi,b,lo,a];
  prompt='En una estación se registraron estas temperaturas en grados: '+data.join(', ')+'. ¿Cuál es el rango en grados?';
  first=hi;second=lo;answer=hi-lo;label='El máximo';other='El mínimo';final='El rango';
  reason='Los extremos son '+lo+' y '+hi+'. El rango mide la distancia entre ellos: '+hi+' − '+lo+' = '+answer+' grados.';
 }else if(k===1){
  const x=2+i%14,y=x+1+Math.floor(i/14);
  const [a,b]=i%3?[x,y]:[y,x];
  prompt='Dos grupos registraron tiempos en minutos. A ('+[center,center+a,center-a].join(', ')+') y B ('+[center-b,center,center+b].join(', ')+'). ¿Cuál es la diferencia absoluta entre sus rangos en minutos?';
  first=2*a;second=2*b;answer=Math.abs(first-second);label='El rango de A';other='El rango de B';final='La diferencia entre rangos';
  reason='En A, '+(center+a)+' − '+(center-a)+' = '+first+'. En B, '+(center+b)+' − '+(center-b)+' = '+second+'. Los promedios coinciden, pero los rangos difieren en '+Math.max(first,second)+' − '+Math.min(first,second)+' = '+answer+' minutos.';
 }else{
  const offsets=[[-3,-1,0,1,3],[-7,-2,3,3,3],[-11,0,1,3,7],[-15,1,2,3,9],[-16,-7,5,7,11],[-1,-1,-1,-1,4],[-6,-3,1,3,5],[-9,-5,3,4,7],[-15,-1,3,6,7],[-16,-3,1,3,15],[-4,1,1,1,1],[-7,-1,1,2,5],[-9,-3,-1,5,8],[-14,-4,6,6,6],[-15,-9,7,8,9],[-8,2,2,2,2]][i%16];
  const data=[2,4,1,0,3].map(j=>center+offsets[j]);
  prompt='Las masas en kg de todos los paquetes de un envío son '+data.join(', ')+'. ¿Cuál es la desviación estándar poblacional en kg?';
  const squares=data.map(x=>(x-center)**2),sum=squares.reduce((u,v)=>u+v);
  first=sum/data.length;second=center;answer=Math.sqrt(first);label='La varianza poblacional en kg²';other='La media en kg';final='La desviación estándar en kg';
  reason='La media es '+(5*center)+' ÷ 5 = '+center+' kg. Las diferencias al cuadrado suman '+squares.join(' + ')+' = '+sum+'. La varianza de la población es '+sum+' ÷ 5 = '+first+' kg². Al extraer la raíz se obtienen '+answer+' kg.';
 }
 const choose=(n:number,offset:number)=>{
  const values=[n,n-1,n+1,n+(i%2?2:3)].map(String),pos=offset%4;
  return values.slice(pos).concat(values.slice(0,pos));
 };
 const options=choose(answer,i+Math.floor(i/4)+k),correct=options.indexOf(String(answer));
 const explanation=reason;
 const explain=(v:string)=>k===2?'Si la desviación fuera '+v+' kg, la varianza sería '+(Number(v)**2)+' kg². '+reason:
 k===1?'Sumar '+v+' al rango menor da '+(Math.min(first,second)+Number(v))+'. El rango mayor es '+Math.max(first,second)+'. '+reason:
 'Al sumar '+v+' al mínimo se obtiene '+(second+Number(v))+'. El máximo es '+first+'. '+reason;

 const choices=choose(first,k+Math.floor(i/3));
 const assertions=[first,second,answer].map((value,j)=>{
  const truth=Math.floor(i/(2**j))%2===0;
  return {text:[label,other,final][j]+' es '+(truth?value:value+1)+'.',truth};
 });
 const formula=k===2?'√'+first+' = '+answer:'|'+first+' − '+second+'| = '+answer;
 return {...item,prompt,options,answerIndex:correct,expected:String(answer),explanation,formula,assertions,
  steps:[{label:'Determina el valor. '+label,choices,answerIndex:choices.indexOf(String(first))},{label:final,choices:options,answerIndex:correct}],
  optionExplanations:Object.fromEntries(options.map(v=>[v,explain(v)])),
  stepOptionExplanations:Object.fromEntries(choices.map(x=>[x,label+' es '+first+'. Compara con '+x+'. '+reason])),
  assertionExplanations:Object.fromEntries(assertions.map((x,j)=>[x.text,[label,other,final][j]+' es '+[first,second,answer][j]+'. '+reason])),
  feedbackConcept:k===2?'La raíz de la varianza recupera las unidades de los datos.':'El rango mide la distancia entre los extremos.',
  family:'DD-0'+(k+1),operation:['rango','comparación','desviación poblacional'][k],reviewStatus:'editorial-draft',
  oracle:{kind:item.subtopic,inputs:prompt.match(/\d+/g)!.map(Number),answer:{n:answer,d:1},intermediate:{n:first,d:1}}};
}
