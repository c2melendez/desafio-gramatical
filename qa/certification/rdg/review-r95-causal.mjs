// R95: reconstruct every selected distractor from the visible stimulus only.
// Do not import generator formulas, oracle inputs, expected keys or rubric scores.
import {evaluateVisibleExpression,canonicalValue} from './visible-operation-oracle.mjs';
const need=(v,m)=>{if(!v)throw Error(m)};
const n=s=>Number(s);
const fmt=(a,b=1)=>{need(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b!==0,'invalid rational');return canonicalValue(a+'/'+b)};
const normalize=s=>s.replace(/[−–]/g,'-').replace(/\s+/g,'');
const row=(f,m)=>({final:Object.fromEntries(f.map(([reason,a,b=1])=>[reason,fmt(a,b)])),mid:Object.fromEntries(m.map(([reason,a,b=1])=>[reason,fmt(a,b)]))});
export function reconstructCausalAlternatives(prompt){
 const p=normalize(prompt).replace(/^Completa|^Calcula/,'').split('.')[0];let m;
 if((m=/^(\d+)-\[(\d+)-(\d+)×\(□-(\d+)\)\]=(\d+)$/.exec(p))){
  const [a,b,c,d,t]=m.slice(1).map(n),v=t-a+b,x=v/c;
  return row([['Se omitió sumar el sustraendo interior.',x],['Se restó el sustraendo otra vez.',x-d],['Se omitió dividir por el factor.',v+d],['Se invirtió el signo del producto.',-x+d]],[['Se restó el término del corchete en vez de sumarlo.',t-a-b],['Se omitió el término del corchete.',t-a],['Se invirtió el signo del producto.',a-b-t]]);
 }
 if((m=/^(\d+)×\((\d+)-(\d+)\)-\((\d+)-(\d+)\)×\((\d+)-(\d+)-1\)$/.exec(p))){
  const [a,b,c,A,d,B,C]=m.slice(1).map(n);need(a===A&&b===B&&c===C,'group mismatch');const g=b-c,h=g-1,v=a*g-(a-d)*h;
  return row([['Se trató el segundo grupo como igual al primero.',d*g],['Se omitió la reducción del segundo factor.',a*g-a*h],['Se sumaron los productos.',a*g+(a-d)*h],['Se invirtió la diferencia.',-v]],[['Se omitió el último sustraendo.',g],['Se sumó la unidad.',g+1],['Se sumó en vez de restar dentro del grupo.',b+c-1]]);
 }
 if((m=/^\(√(\d+)-(\d+)\)×\(□-√(\d+)\)\+(\d+)=(\d+)$/.exec(p))){
  const [R,c,D,a,t]=m.slice(1).map(n),r=Math.sqrt(R),d=Math.sqrt(D),v=t-a,x=v/(r-c);
  return row([['Se omitió recuperar la raíz restada.',x],['Se restó la raíz otra vez.',x-d],['Se omitió dividir por el primer grupo.',v+d],['Se invirtió el signo al despejar.',-x+d]],[['Se sumó el sustraendo.',r+c],['Se omitió la resta.',r],['Se usó la raíz negativa.',-r-c]]);
 }
 if((m=/^(\d+)-\[(\d+)-√(\d+)×\((\d+)-(\d+)\)\]\+(\d+)×(\d+)$/.exec(p))){
  const [a,b,R,h,k,z,x]=m.slice(1).map(n),c=Math.sqrt(R),v=c*(h-k),g=b-v;
  return row([['Se perdió el signo del producto al abrir el corchete.',a-b-v+z*x],['Se sumó el corchete.',a+g+z*x],['Se omitió multiplicar el último término.',a-g+x],['Se restó el producto final.',a-g-z*x]],[['Se sumó el producto interior.',b+v],['Se omitió el producto.',b],['Se invirtió el signo de todo el corchete.',-g],['Se sumó solo la raíz sin multiplicar por el grupo.',b+c]]);
 }
 if((m=/^\[\((\d+)-(\d+)\)×(\d+)-\((\d+)-(\d+)\)×(\d+)\]÷(\d+)\+(\d+)$/.exec(p))){
  const [a,b,C,A,B,D,k,d]=m.slice(1).map(n);need(a===A&&b===B,'factor mismatch');const g=a-b,v=g*(C-D);
  return row([['Se omitió la división.',v+d],['Se sumaron los factores exteriores.',g*(C+D)+d*k,k],['Se restó el sumando final.',v-d*k,k],['Se invirtió la diferencia de productos.',-v+d*k,k]],[['Se sumaron los factores.',C+D],['Se omitió restar el segundo factor.',C],['Se invirtió la diferencia.',D-C]]);
 }
 if((m=/^(\d+)×\((\d+)\+(\d+)\)-(\d+)×(\d+)=(\d+)×□$/.exec(p))){
  const [a,b,c,A,B,d]=m.slice(1).map(n);need(a===A&&b===B,'cancellation mismatch');const s=a*c;
  return row([['Se omitió dividir por el factor del miembro derecho.',s],['Se omitió cancelar el producto repetido.',a*(b+c),d],['Se invirtió el signo del producto restante.',-s,d]],[['Se omitió restar el producto repetido.',a*(b+c)],['Se conservó el producto que se cancela.',a*b],['Se cambió el signo del término restante.',-s]]);
 }
 if((m=/^(\d+)×\((\d+)-(\d+)\)-(\d+)×\((\d+)\+(\d+)\)=(\d+)×□$/.exec(p))){
  const [e,b,c,f,B,C,d]=m.slice(1).map(n);need(b===B&&c===C,'group mismatch');const a=e*(b-c),z=f*(b+c),s=a-z;
  return row([['Se omitió dividir por el factor del miembro derecho.',s],['Se trató el segundo paréntesis como si fuera igual al primero.',(e-f)*(b-c),d],['Se sumaron los productos en vez de restarlos.',a+z,d],['Se invirtió la diferencia.',-s,d]],[['Se sumaron los productos.',a+z],['Se omitió el segundo producto.',a],['Se extrajo un factor común que no existe.',(e-f)*(b-c)],['Se invirtió la resta.',-s]]);
 }
 if((m=/^(\d+)×\((\d+)-(\d+)\)-(\d+)×(\d+)\+(\d+)×□=(-?\d+)$/.exec(p))){
  const [a,b,c,A,B,d,t]=m.slice(1).map(n);need(a===A&&b===B,'cancellation mismatch');const s=-a*c;
  return row([['Se omitió deshacer el término constante negativo.',t,d],['Se restó la magnitud del término negativo en vez de sumarla.',t+s,d],['Se recuperó el producto pero faltó dividir por el factor.',t-s]],[['Se perdió el signo negativo del producto restante.',-s],['Se conservó el primer producto sin restar el segundo.',a*(b-c)],['Se conservó un producto que debía cancelarse.',-a*b]]);
 }
 throw Error('unsupported visible candidate '+prompt);
}
export function adjudicateCausalAlternatives(q){
 const reconstructed=reconstructCausalAlternatives(q.prompt),rows=[];
 for(const [kind,options,key,reasons] of [['final',q.options,q.answerIndex,q.optionExplanations],['mid',q.steps[0].choices,q.steps[0].answerIndex,q.stepOptionExplanations]]){
  need(options.length===4&&new Set(options.map(canonicalValue)).size===4,'nonunique options '+q.id);
  for(let i=0;i<4;i++)if(i!==key){
   const option=canonicalValue(options[i]),reason=reasons?.[options[i]],computed=reconstructed[kind][reason];
   rows.push({kind,option,reason,computed:computed??null,match:computed===option});
  }
 }
 return {id:q.id,rows,valid:rows.every(r=>r.match),semantic_status:'REVIEW'};
}
