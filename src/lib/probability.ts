import type {MathModel} from './math-m1';
export function adaptProbability(item:MathModel,k:number,i:number):MathModel{
 const a=3+(i*7)%16,b=a+2+Math.floor(i/16),c=2+(i*5)%7;
 const n=a+b+(k===1?c:0);
 const fav=k===0?a:k===1?b+c:a*b,possible=k===2?n*(n-1):n;
 const prompt=k===0?'Hay '+a+' fichas con luna y '+b+' con sol. Al sacar una al azar, ¿qué probabilidad hay de obtener luna?':
 k===1?'Una ruleta tiene sectores iguales, '+a+' verdes, '+b+' blancos y '+c+' negros. En un giro aleatorio, ¿cuál es la probabilidad de que no salga verde?':
 'En una urna hay '+a+' bolas lisas y '+b+' rayadas. Se extraen dos al azar sin reemplazo. ¿Qué probabilidad hay de sacar primero una lisa y luego una rayada?';
 const format=(x:number,y:number)=>{let u=x,v=y;while(v)[u,v]=[v,u%v];return (x/u)+'/'+(y/u)};
 const answer=format(fav,possible);
 const reason=k===0?'Cuenta las '+a+' lunas entre las '+n+' fichas igualmente probables.':
 k===1?'Suma los sectores sin verde. Hay '+b+' + '+c+' = '+fav+' de un total de '+n+'.':
 'Cada una de las '+a+' lisas puede ir seguida de cualquiera de las '+b+' rayadas. Hay '+fav+' pares favorables entre '+n+' × '+(n-1)+' = '+possible+' pares ordenados.';
 const explanation=reason+' La razón es '+fav+'/'+possible+', que en forma irreducible se escribe '+answer+'.';
 const alternatives=k===0?[[b,n,'Elegiste sol en vez de luna.'],[a,b,'Dividiste entre las fichas de sol, sin contar todas las fichas.'],[1,2,'Las dos figuras no están en igual cantidad.']]:
 k===1?[[a,n,'Contaste el evento verde.'],[b,n,'Faltan los sectores negros.'],[c,n,'Faltan los sectores blancos.']]:
 [[fav,n*n,'La segunda extracción tiene un objeto menos.'],[2*fav,possible,'Incluiste también el orden inverso.'],[a,n,'Falta exigir que la segunda sea rayada.']];
 const distractors=new Map([[answer,explanation]]);
 for(const [u,v,why] of alternatives){
  const option=format(Number(u),Number(v));
  if(!distractors.has(option))distractors.set(option,String(why)+' '+explanation);
 }
 for(let j=1;distractors.size<4;j++){
  const option=format(fav-j,possible);
  if(!distractors.has(option))distractors.set(option,'El recuento omite '+j+' casos favorables. '+explanation);
 }
 const options=[...distractors.keys()];
 const shift=(i+Math.floor(i/4)+k)%4;
 options.push(...options.splice(0,shift));
 const correct=options.indexOf(answer);

 const counts=[fav,fav+1,fav-1,possible].map(String);
 counts.push(...counts.splice(0,(k+Math.floor(i/3))%4));
 const f=i%2===0,p=Math.floor(i/2)%2===0,h=Math.floor(i/4)%2===0;
 const assertions=[
  {text:'Hay '+(fav+Number(!f))+' casos favorables.',truth:f},
  {text:'El espacio muestral tiene '+(possible-Number(!p))+' resultados equiprobables.',truth:p},
  {text:'La probabilidad es '+options[(correct+Number(!h))%4]+'.',truth:h}];
 const formula=fav+' / '+possible+' = '+answer;
 return {...item,prompt,options,answerIndex:correct,expected:answer,explanation,formula,assertions,
  steps:[{label:'Cuenta los casos favorables'+(k===2?' como pares ordenados':''),choices:counts,answerIndex:counts.indexOf(String(fav))},{label:'Elige la probabilidad',choices:options,answerIndex:correct}],
  optionExplanations:Object.fromEntries(distractors),
  stepOptionExplanations:Object.fromEntries(counts.map(x=>[x,x+' es '+(Number(x)===fav?'el recuento correcto. ':Number(x)===possible?'el total de casos posibles. ':Number(x)>fav?'un caso de más. ':'un caso de menos. ')+reason])),
  assertionExplanations:Object.fromEntries(assertions.map((x,j)=>[x.text,['Favorables: '+fav,'Posibles: '+possible,formula][j]+'. '+reason])),
  feedbackConcept:'Identifica los resultados equiprobables y cuenta los que cumplen el evento.',
  family:'PB-0'+(k+1),operation:['simple','complemento','pares ordenados'][k],reviewStatus:'editorial-draft',
  oracle:{kind:item.subtopic,inputs:prompt.match(/\d+/g)!.map(Number),answer:{n:fav,d:possible},intermediate:{n:fav,d:1}}};
}
