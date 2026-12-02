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

// R156: extend the existing causal oracle to the exact visible numeric
// construction/quiz designs of R155. No generator metadata as solver input.
export function reconstructR156Alternatives(prompt){
 const p=normalize(prompt),v=canonicalValue;
 let m;const nums=m=>m.slice(1).map(Number);
 if((m=/^Resuelve\((\d+)\+(\d+)\)×(\d+)\.¿Cuáleselresultado\?$/.exec(p))||(m=/^Laexpresiónoriginales\((\d+)\+(\d+)\)×(\d+)\.Sielsegundosumandoaumenta2yelfactorexteriordisminuye1,¿cuántovalelaexpresiónmodificada\?$/.exec(p))){
  const [a,b,c]=nums(m),changed=p.startsWith('Laexpresión'),u=a,w=b+(changed?2:0),k=c-(changed?1:0);
  return row([['Se multiplicó únicamente el primer sumando; la distributiva exige multiplicar ambos.',u*k+w],['Se sumó el factor en lugar de multiplicar por él.',u+w+k],['Se omitió el segundo sumando.',u*k],['Se omitió el primer sumando.',w*k],['Se sustituyó la suma del paréntesis por una resta.',(u-w)*k],['Se mantuvieron ambos operandos originales sin aplicar los cambios.',(a+b)*c]],[['Se restaron los sumandos en vez de sumarlos.',u-w],['Se multiplicaron los sumandos dentro del paréntesis.',u*w],['Se omitió el segundo sumando.',u],['Se omitió el primer sumando.',w]]);
 }
 if((m=/^Calcula(\d+)÷(\d+)×(\d+)-(\d+)\.¿Cuáleselresultado\?$/.exec(p))){
  const [a,b,c,d]=nums(m),s=a/b;return row([['Se omitió la resta final.',s*c],['Se omitió multiplicar por el factor siguiente.',s-d],['Se sumó el último término en vez de restarlo.',s*c+d]],[['Se multiplicó en vez de dividir.',a*b],['Se restó en vez de dividir.',a-b],['Se omitió la división.',a]]);
 }
 if((m=/^Unascensorpartedelnivel-(\d+),sube(\d+)nivelesybaja(\d+)\.¿Enquéniveltermina\?$/.exec(p))){
  const [a,b,c]=nums(m),s=-a+b;return row([['Se sumó el descenso en lugar de restarlo.',s+c],['Se perdió el signo del nivel inicial.',a+b-c],['Se omitió el descenso.',s]],[['Se restó la subida.',-a-b],['Se perdió el signo inicial.',a+b],['Se omitió la subida.',-a]]);
 }
 if((m=/^Calcula(\d+)\+(\d+)×(\d+)\.¿Cuáleselresultado\?$/.exec(p))){
  const [a,b,c]=nums(m);return row([['Se sumó antes de multiplicar.',(a+b)*c],['Se sustituyó el producto por una suma.',a+b+c],['Se omitió el primer sumando.',b*c]],[['Se sumaron los factores.',b+c],['Se omitió el segundo factor.',b],['Se omitió el primer factor.',c]]);
 }
 if((m=/^Unabodegatiene(\d+)cajascon(\d+)piezascadauna\.Retira(\d+)cajascompletasyagrega(\d+)piezasacadacajarestante\.¿Cuántaspiezasquedanentotal\?$/.exec(p))){
  const [a,b,c,d]=nums(m),s=a-c;return row([['Se agregaron piezas también a las cajas retiradas.',a*(b+d)],['Se omitió agregar piezas a cada caja restante.',s*b],['Se agregaron las piezas una sola vez, no a cada caja.',s*b+d]],[['Se sumaron las cajas retiradas.',a+c],['Se omitió retirar cajas.',a],['Se confundieron las cajas retiradas con las restantes.',c]]);
 }
 if((m=/^Entran(\d+)paquetesde(\d+)unidadesysalen(\d+)paquetesde(\d+)unidades\.¿Cuáleselaumentonetodeunidades\?$/.exec(p))){
  const [a,b,c,d]=nums(m),s=a*b;return row([['Se sumaron las salidas.',s+c*d],['Se supuso que todos los paquetes contienen las mismas unidades.',(a-c)*b],['Se restó el número de paquetes y no sus unidades.',s-c]],[['Se sumaron paquetes y unidades por paquete.',a+b],['Se confundió paquetes con unidades.',a],['Se contó solo un paquete.',b]]);
 }
 if((m=/^Hay(\d+)cajascon(\d+)piezascadauna\.Seretiran(\d+)gruposde(\d+)piezasyse(reparte)elrestoentre(\d+)personasporigual\.¿Cuántaspiezasrecibecadapersona\?$/.exec(p))){
  const [a,b,c,d]=m.slice(1,5).map(Number),k=Number(m[6]);return row([['Se sumaron los grupos retirados.',a*b+c*d,k],['Se omitieron los retiros.',a*b,k],['Se retiraron cajas completas en vez de grupos.',(a-c)*b,k]],[['Se omitió el retiro.',a*b],['Se sumaron las piezas retiradas.',a*b+c*d],['Se restó el número de grupos, no sus piezas.',a*b-c]]);
 }
 if((m=/^Simplifica(\d+)×\((\d+)-(\d+)\)-\1×\2\.¿Quévalorseobtiene\?$/.exec(p))){
  const [c,a,b]=nums(m);return row([['Se perdió el signo negativo del término restante.',b*c],['Se cancelaron términos que no tienen opuestos iguales.',0],['Se omitió la resta del producto repetido.',c*(a-b)]],[['Se conservó el sumando que se cancela.',a],['Se retuvo el paréntesis completo.',a-b],['Se cancelaron ambos términos.',0]]);
 }
 if((m=/^Simplifica(\d+)×(\d+)-\1×(\d+)\+(\d+)×\2-\4×\3\.¿Cuáleselvalor\?$/.exec(p))){
  const [a,b,c,d]=nums(m),s=b-c;return row([['Se restaron los factores de los grupos que se suman.',(a-d)*s],['Se cambió la diferencia común por una suma.',(a+d)*(b+c)],['Se omitió el segundo grupo.',a*s]],[['Se sumaron los términos de la diferencia.',b+c],['Se omitió el término sustraído.',b],['Se confundió el sustraendo con la diferencia.',c]]);
 }
 if((m=/^Calcula(\d+)×\((\d+)-(\d+)\)-(\d+)×\(\2\+\3\)\.¿Cuáleselvalor\?$/.exec(p))){
  const [a,b,c,d]=nums(m),s=a*(b-c);return row([['Se cambió la resta exterior por suma.',s+d*(b+c)],['Se trató el segundo paréntesis como si fuera el primero.',s-d*(b-c)],['Se omitió distribuir la resta y el factor sobre el segundo sumando.',s-d*b+c]],[['Se multiplicó únicamente el primer término.',a*b-c],['Se cambió la resta interior por suma.',a*(b+c)],['Se omitió el segundo término.',a*b]]);
 }
 if((m=/^Calcula√(\d+)\+(\d+)×(\d+)-(\d+)\.¿Cuáleselresultado\?$/.exec(p))){
  const [R,a,b,c]=nums(m),r=Math.sqrt(R);return row([['Se eligió la raíz negativa, pero la raíz principal es no negativa.',-r+a*b-c],['Se sumaron los factores en vez de multiplicarlos.',r+a+b-c],['Se sumó el término que debía restarse.',r+a*b+c]],[['La raíz principal no es negativa.',-r],['Se confundió el radicando con su raíz.',R],['El cuadrado de ese número no coincide con el radicando.',r+1]]);
 }
 if((m=/^Calcula(\d+)-√(\d+)×(\d+)\+\((\d+)-(\d+)\)÷(\d+)\.¿Cuáleselresultado\?$/.exec(p))){
  const [a,R,b,c,d,e]=nums(m),r=Math.sqrt(R),s=r*b,k=(c-d)/e;return row([['Se sumó el producto que debía restarse.',a+s+k],['Se efectuó la resta antes del producto sin que existiera agrupación.',(a-r)*b+k],['Se omitió dividir el contenido del paréntesis.',a-s+c-d]],[['Se incorporó la resta exterior al producto pedido.',-s],['Se sumaron los factores.',r+b],['Se omitió multiplicar la raíz por el factor.',r]]);
 }
 throw Error('unsupported R156 visible task '+prompt);
}
export function adjudicateR156Alternatives(q){
 const reconstruction=reconstructR156Alternatives(q.prompt),rows=[];
 const sets=q.mode==='quiz'?[['final',q.options,q.answerIndex,q.optionExplanations]]:q.mode==='construir'?[['mid',q.steps[0].choices,q.steps[0].answerIndex,q.stepOptionExplanations],['final',q.steps[1].choices,q.steps[1].answerIndex,q.optionExplanations]]:[];
 need(sets.length,'unsupported mode');
 for(const [kind,options,key,reasons] of sets){
  need(options.length===4&&new Set(options.map(canonicalValue)).size===4,'nonunique alternatives');
  for(let i=0;i<4;i++)if(i!==key){
   const option=canonicalValue(options[i]);
   const alternatives=Object.entries(reconstruction[kind]).filter(([,value])=>value===option);
   // Historical core step feedback is dispatched by numeric alternative;
   // require a unique independently reconstructed reason if no explicit one.
   const reason=reasons?.[options[i]]??(kind==='mid'&&!reasons&&alternatives.length===1?alternatives[0][0]:null);
   const computed=reconstruction[kind][reason];
   rows.push({kind,option,reason,computed:computed??null,match:computed===option});
  }
 }
 return {id:q.id,rows,valid:rows.every(r=>r.match),semantic_status:'REVIEW'};
}
