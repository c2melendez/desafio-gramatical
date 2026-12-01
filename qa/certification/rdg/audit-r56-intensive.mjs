import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {parse,claim,show,q,add,sub,mul,div} from './operations-visible-exact.mjs';
import {mathM3R50ActivationPool} from '../../../src/lib/math-m3.ts';
import {MATH_LEVELS,MATH_MODES} from '../../../src/lib/math-m1.ts';
import {OPERATIONS_ROUTE} from '../../../src/lib/rdg/operations.ts';
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const norm=s=>String(s).normalize('NFKC').replace(/[−–—]/g,'-').replace(/\[/g,'(').replace(/\]/g,')');
const eq=(x,y)=>show(x)===show(y);
const integerRoot=n=>{if(n<0n)throw Error('negative radicand');let lo=0n,hi=n+1n;while(hi-lo>1n){const m=(lo+hi)/2n;if(m*m<=n)lo=m;else hi=m;}if(lo*lo!==n)throw Error('irrational root outside supported scope');return lo;};
const roots=s=>norm(s).replace(/√(\(\s*-?\d+\s*\/\s*\d+\s*\)|\d+)/g,(_,v)=>{const x=parse(v);return '('+show(q(integerRoot(x.n),integerRoot(x.d)))+')';});
const arithmetic=s=>parse(roots(s));
const val=s=>arithmetic(String(s).trim());
function fromPrompt(raw){
 const s=norm(raw);let m;
 if((m=/^(?:Calcula|Resuelve|Simplifica) ([^.?]+)\./.exec(s))){
  const v=arithmetic(m[1]);return {value:v,kind:'EXPRESION_VISIBLE',expression:m[1]};
 }
 if((m=/^Sin calcular por separado los dos productos, usa la propiedad distributiva para simplificar ([^.]+)\./.exec(s)))return {value:arithmetic(m[1]),kind:'DISTRIBUTIVA_VISIBLE',expression:m[1]};
 if((m=/^La expresión original es \((\d+)\+(\d+)\)×(\d+)\. Si el segundo sumando aumenta 2 y el factor exterior disminuye 1,/.exec(s))){
  const [a,b,c]=m.slice(1).map(BigInt);return {value:q((a+b+2n)*(c-1n)),kind:'CAMBIOS_OPERANDOS',intermediate:q(a+b+2n)};
 }
 if((m=/^Una expresión vale \((\d+) \+ (\d+)\) × (\d+)\. Se aumenta el primer sumando en (\d+) y se reduce el factor en (\d+)\./.exec(s))){
  const [a,b,c,d,e]=m.slice(1).map(BigInt);return {value:q((a+b+d)*(c-e)-(a+b)*c),kind:'DIFERENCIA_ORIENTADA',intermediate:q(a+b)};
 }
 if((m=/^Una bodega tiene (\d+) cajas con (\d+) piezas cada una\. Retira (\d+) cajas completas y agrega (\d+) piezas a cada caja restante\./.exec(s))){
  const [a,b,c,d]=m.slice(1).map(BigInt);return {value:q((a-c)*(b+d)),kind:'CAJAS_RESTANTES',intermediate:q(a-c)};
 }
 if((m=/^Un ascensor parte del nivel -(\d+), sube (\d+) niveles y baja (\d+)\./.exec(s))){
  const [a,b,c]=m.slice(1).map(BigInt);return {value:q(-a+b-c),kind:'ASCENSOR',intermediate:q(-a+b)};
 }
 if((m=/^Entran (\d+) paquetes de (\d+) unidades y salen (\d+) paquetes de (\d+) unidades\./.exec(s))){
  const [a,b,c,d]=m.slice(1).map(BigInt);return {value:q(a*b-c*d),kind:'ENTRADAS_SALIDAS',intermediate:q(a*b)};
 }
 if((m=/^Hay (\d+) cajas con (\d+) piezas cada una\. Se retiran (\d+) grupos de (\d+) piezas y se reparte el resto entre (\d+) personas por igual\./.exec(s))){
  const [a,b,c,d,e]=m.slice(1).map(BigInt);return {value:q(a*b-c*d,e),kind:'REPARTO',intermediate:q(a*b-c*d)};
 }
 if((m=/^Una persona tiene L (\d+)\. Compra (\d+) artículos a L (\d+) cada uno y otro artículo por L (\d+)\./.exec(s))){
  const [a,b,c,d]=m.slice(1).map(BigInt);return {value:q(a-b*c-d),kind:'PRESUPUESTO',intermediate:q(b*c)};
 }
 if((m=/^Un depósito termina con (\d+) unidades tras recibir (\d+) cajas de (\d+) unidades y retirar (\d+) unidades\./.exec(s))){
  const [a,b,c,d]=m.slice(1).map(BigInt);return {value:q(a-b*c+d),kind:'RECONSTRUCCION',intermediate:q(b*c)};
 }
 if((m=/^Se vaciaron (\d+) cajas con igual cantidad de piezas\. Después de retirar (\d+) piezas del total, quedan (\d+)\./.exec(s))){
  const [a,b,c]=m.slice(1).map(BigInt);return {value:q((b+c),a),kind:'RECONSTRUCCION_POR_CAJA',intermediate:q(b+c)};
 }
 if((m=/^Para comprar (\d+) cuadernos, la tienda A cobra L (\d+) por cuaderno más L (\d+) por el pedido; la B cobra L (\d+) por cuaderno más L (\d+) por el pedido\./.exec(s))){
  const [n,a,b,c,d]=m.slice(1).map(BigInt);return {value:q(n*c+d-(n*a+b)),kind:'COMPARACION_COSTOS',intermediate:q(n*a+b),aux:q(d-b)};
 }
 if((m=/^Completa (?:la igualdad )?([^.]+) = ([^.]+)\./.exec(s))){
  const [_,left,right]=m;
  if(!left.includes('□')&&!right.includes('□'))throw Error('no unknown');
  // Explicit supported linear grammar: no unknown in divisor or a product of two unknowns.
  if(/[÷/]\s*□/.test(left+right))throw Error('unknown denominator');
  const f=n=>sub(arithmetic(left.replaceAll('□','('+n+')')),arithmetic(right.replaceAll('□','('+n+')')));
  const zero=f(0),coefficient=sub(f(1),zero);
  if(!coefficient.n||!eq(sub(f(2),f(1)),coefficient)||!eq(sub(f(3),f(2)),coefficient))throw Error('not supported linear equality');
  const answer=div(q(-zero.n,zero.d),coefficient);
  const substitution=show(answer);
  if(!eq(arithmetic(left.replaceAll('□','('+substitution+')')),arithmetic(right.replaceAll('□','('+substitution+')'))))throw Error('substitution failed');
  return {value:answer,kind:'IGUALDAD_LINEAL_VISIBLE'};
 }
 throw Error('prompt family unsupported');
}
function intermediate(p,label){
 if(p.intermediate)return p.intermediate;
 const e=p.expression;if(!e)throw Error('intermediate unsupported');
 let m;
 if(/Suma los términos del divisor/.test(label)&&(m=/÷\s*\(([^()]+)\)/.exec(e)))return arithmetic(m[1]);
 if(/numerador agrupado/.test(label)&&(m=/^\(([^()]+)\)\s*÷/.exec(e)))return arithmetic(m[1]);
 if(/Resuelve primero la división/.test(label)&&(m=/^(-?\d+\s*÷\s*\d+)/.exec(e)))return arithmetic(m[1]);
 if(/producto antes de sumar|producto con signo/.test(label)&&(m=/(-?\d+\s*×\s*\d+)/.exec(e)))return arithmetic(m[1]);
 if(/suma que queda dentro del paréntesis/.test(label)&&(m=/\((\d+\+\d+)\)/.exec(e)))return arithmetic(m[1]);
 if(/raíz cuadrada principal/.test(label)&&(m=/√(\([^()]+\)|\d+)/.exec(e)))return arithmetic(m[0]);
 throw Error('step family unsupported');
}
function claimValue(a,p){
 try{const c=claim(a.text);return {computed:c.value,stated:val(c.detail.stated),kind:c.kind};}catch{}
 const s=norm(a.text);let m;
 if((m=/^El valor correcto del paso «(.+)» es (-?\d+(?:\/\d+)?)\.$/.exec(s)))return {computed:intermediate(p,m[1]),stated:val(m[2]),kind:'PASO_VISIBLE'};
 if((m=/^(?:El resultado solicitado es|El valor solicitado es|El resultado correcto es|El resultado es|La expresión solicitada vale|El resultado de la situación o expresión es|La solución obtenida es) (-?\d+(?:\/\d+)?)\.$/.exec(s)))return {computed:p.value,stated:val(m[1]),kind:'RESULTADO_VISIBLE'};
 if((m=/^La diferencia de los cargos fijos \(B menos A\) es (-?\d+)\.$/.exec(s))&&p.aux)return {computed:p.aux,stated:val(m[1]),kind:'CARGO_FIJO'};
 if((m=/^La raíz cuadrada principal es (-?\d+(?:\/\d+)?)\.$/.exec(s))&&p.expression){const root=/√(\([^()]+\)|\d+)/.exec(p.expression);if(root)return {computed:arithmetic(root[0]),stated:val(m[1]),kind:'RAIZ_VISIBLE'};}
 throw Error('claim family unsupported');
}
const explicitValue=(feedback,value)=>{
 const s=norm(feedback),tokens=s.match(/(?:^|[^\d/])(-?\d+(?:\/\d+)?)(?=$|[^\d/])/g)??[];
 // Sign and denominator must both match; neither unsigned magnitude nor numerator alone is accepted.
 return tokens.some(t=>{const m=/(-?\d+(?:\/\d+)?)$/.exec(t);return m&&m[1]===show(value);});
};
const front=load('qa/certification/rdg/continuity-v80.json').fronts.find(x=>x.block_id==='MAT-ARIT-01');
const frozen=new Map(front.selection_paths.flatMap(p=>load(p).items).map(x=>[x.id,x.content_sha256]));
const historical=new Map(front.ledger_paths.flatMap(p=>load(p).records).filter(x=>x.semantic_status==='PASS_SEMANTIC').map(x=>[x.id,x.content_hash]));
const candidates=new Set(load('qa/certification/rdg/evidence/MAT-ARIT-01-R46-candidate-scope.json').ids.map(x=>x.id));
const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R50ActivationPool('Aritmética','Operaciones',l,m)));
if(bank.length!==450||new Set(bank.map(x=>x.id)).size!==450||frozen.size!==450||historical.size!==147||candidates.size!==46)throw Error('scope mismatch');
const visible=x=>x.mode==='clasificar'?x.assertions.map(a=>a.text):[x.prompt];
const signature=s=>norm(s).toLowerCase().replace(/\s+/g,'').replace(/(?:vale|elresultadoes)-?\d+(?:\/\d+)?\.$/,'');
const sigs=new Map();
for(const x of bank)for(const t of visible(x)){const k=signature(t);sigs.set(k,[...(sigs.get(k)??[]),x.id]);}
for(const x of [...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer]){const k=signature(x.prompt);sigs.set(k,[...(sigs.get(k)??[]),'REPASO:'+x.id]);}
const records=[];
for(const item of bank){
 const id=item.id,content_hash=hash(item);
 if(frozen.get(id)!==content_hash)throw Error('manifest mismatch '+id);
 if(historical.has(id)){if(historical.get(id)!==content_hash)throw Error('historical PASS changed '+id);continue;}
 const issues=[],checks=[];let p=null;
 const check=(name,fn)=>{try{const result=fn();checks.push({name,...result});if(result.status!=='VERIFIED')issues.push(name+':'+result.status);}catch(e){checks.push({name,status:'REVIEW',reason:e.message});issues.push(name+':REVIEW');}};
 try{p=fromPrompt(item.prompt);}catch{}
 if(item.mode!=='clasificar'){
  check('B_RESULTADO',()=>{
   if(!p)throw Error('unsupported prompt');
   const values=item.options.map(val),matching=values.map(x=>eq(x,p.value));
   return {status:matching.filter(Boolean).length===1&&matching[item.answerIndex]?'VERIFIED':'FAIL',computed:show(p.value),kind:p.kind,matching};
  });
  if(item.mode==='construir')for(const [i,step] of item.steps.entries())check('B_PASO_'+i,()=>{
   if(!p)throw Error('unsupported prompt');
   const expected=i===item.steps.length-1?p.value:intermediate(p,step.label),matching=step.choices.map(x=>eq(val(x),expected));
   return {status:matching.filter(Boolean).length===1&&matching[step.answerIndex]?'VERIFIED':'FAIL',computed:show(expected),label:step.label};
  });
 }else for(const [i,a] of item.assertions.entries())check('B_AFIRMACION_'+i,()=>{
  const c=claimValue(a,p??{});if(!c.computed)throw Error('no independent context result');
  const truth=eq(c.computed,c.stated);
  const feedback=item.assertionExplanations?.[a.text]??'';
  const signedEvidence=explicitValue(feedback,c.computed);
  return {status:truth===a.truth?'VERIFIED':'FAIL',computed:show(c.computed),stated:show(c.stated),declared:a.truth,kind:c.kind,feedback_signed_value:signedEvidence};
 });
 const duplicateRefs=[...new Set(visible(item).flatMap(t=>(sigs.get(signature(t))??[]).filter(x=>x!==id)))];
 const missingFeedback=item.mode==='clasificar'?item.assertions.filter(a=>!item.assertionExplanations?.[a.text]).map(a=>a.text):item.options.filter((v,i)=>i!==item.answerIndex&&!item.optionExplanations?.[v]);
 records.push({id,content_hash,level:item.level,mode:item.mode,cohort:candidates.has(id)?'46_SUCCESSORS':'257_REMAINDER',family:item.family,stimulus:visible(item),checks,issues,duplicateRefs,missingFeedback,semantic_status:checks.some(c=>c.status==='FAIL')?'FAIL':'REVIEW',reason_codes:[...issues,...(duplicateRefs.length?['G_EXACT_REVIEW']:[]),...(missingFeedback.length?['E_MISSING_FEEDBACK']:[]),'A_C_D_E_F_G_H_INDIVIDUAL_ADJUDICATION_REQUIRED']});
}
if(records.length!==303||records.filter(x=>x.cohort==='46_SUCCESSORS').length!==46)throw Error('pending scope mismatch');
const summary={historical_preserved:historical.size,examined:records.length,successors:46,remainder:257,arithmetic_all_verified:records.filter(r=>r.checks.length&&r.checks.every(x=>x.status==='VERIFIED')).length,arithmetic_fail:records.filter(r=>r.semantic_status==='FAIL').length,exact_review:records.filter(r=>r.duplicateRefs.length).length,missing_feedback:records.filter(r=>r.missingFeedback.length).length,new_pass:0};
console.log(JSON.stringify({authority:'INDIVIDUAL_ORACLE_SCREEN_NO_AUTOMATIC_PASS',summary,records},null,2));
