import type {MathModel} from './math-m1';

// Keep the original bar readings except where another ID already uses the triple.
const replacements=[[],[132,133,134],[31,91,108,117,118,145,170,177,178,179,180,181,182,183,184,208]];
export function adaptTables(item:MathModel,k:number,i:number):MathModel{
 if(item.visual?.kind!=='bar-chart'||item.visual.stage!==k+1)throw Error(item.id);
 const n=replacements[k].indexOf(i);
 const visual=n<0?item.visual:{...item.visual,monday:10+k,tuesday:22,wednesday:4+n};
 const {monday:a,tuesday:b,wednesday:c}=visual;
 const first=k===2?(a-2)+(b+3):a+b,second=k===2?c+4:c,answer=k===0?first+second:first-second;
 const prompt=['Lee las tres barras de préstamos. ¿Cuántos libros se prestaron en total?',
 'En la gráfica de préstamos, ¿cuál es el saldo con signo de lunes y martes juntos menos miércoles?',
 'Corrige la gráfica de préstamos con dos libros menos el lunes, tres más el martes y cuatro más el miércoles. ¿Cuál es el saldo corregido de lunes y martes juntos menos miércoles?'][k];
 const label=k===2?'El subtotal corregido de lunes y martes':'El subtotal de lunes y martes';
 const other=k===2?'El miércoles corregido':'El valor del miércoles';
 const final=k===0?'El total de libros':'El saldo con signo';
 const formula=first+(k===0?' + ':' − ')+second+' = '+answer;
 const reason='Las barras de lunes a miércoles indican '+a+', '+b+' y '+c+' libros. '+
 (k===2?'Tras corregir, quedan '+(a-2)+', '+(b+3)+' y '+second+'. ':'')+
 label+' es '+first+'. '+final+' se obtiene con '+formula+'.';
 const choose=(v:number,seed:number)=>{
  const choices=[v,v-1-seed%3,v+2+seed%4,v+(seed%2?-5:6)].map(String);
  const pos=(i+Math.floor(i/5)+seed)%4;
  return choices.slice(pos).concat(choices.slice(0,pos));
 };
 const options=choose(answer,k),correct=options.indexOf(String(answer)),choices=choose(first,3+k);
 const assertions=[first,second,answer].map((v,j)=>{
  const truth=!!((1+(i*5+Math.floor(i/7))%6)&(1<<j));
  return {text:[label,other,final][j]+' es '+(truth?v:v+1+i%3)+'.',truth};
 });
 const explain=(v:string)=>v===String(answer)?reason:'La opción '+v+' supone un subtotal de '+(k?Number(v)+second:Number(v)-second)+'. '+reason;
 return {...item,visual,visualRequirement:'essential',prompt,options,answerIndex:correct,expected:String(answer),explanation:reason,formula,assertions,
  steps:[{label:'Calcula el valor. '+label,choices,answerIndex:choices.indexOf(String(first))},{label:final,choices:options,answerIndex:correct}],
  optionExplanations:Object.fromEntries(options.map(v=>[v,explain(v)])),
  stepOptionExplanations:Object.fromEntries(choices.map(x=>[x,label+' es '+first+'. Compara con '+x+'. '+reason])),
  assertionExplanations:Object.fromEntries(assertions.map((x,j)=>[x.text,[label,other,final][j]+' es '+[first,second,answer][j]+'. '+reason])),
  feedbackConcept:k?'El orden de la comparación determina el signo del saldo.':'Cada barra representa una categoría. Suma las cantidades una sola vez.',
  family:'TG-0'+(k+1),operation:['total por categorías','saldo con signo','saldo corregido'][k],reviewStatus:'editorial-draft',
  oracle:{kind:item.subtopic,inputs:[a,b,c],answer:{n:answer,d:1},intermediate:{n:first,d:1}}};
}
