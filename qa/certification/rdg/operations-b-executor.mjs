// Execute the independent visible-stimulus oracle on current, selected IDs.
// A verified B receipt is a single criterion, never PASS_SEMANTIC.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {canonicalValue,evaluateVisibleExpression,solveVisiblePrompt} from './visible-operation-oracle.mjs';
import {solveR41} from '../../../src/lib/math-operations-r41-visible-oracle.ts';
const hash=x=>createHash('sha256').update(x).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const rationalRootConstruction=/^Calcula√\((\d+\/\d+)\)\+(?:\d+\/\d+|2×\(\d+\/\d+\))-\d+\/\d+\.$/;
const numeric=s=>typeof s==='string'||typeof s==='number'?canonicalValue(String(s)):null;
const checkedOptions=(choices,key,expected)=>{
 need(Array.isArray(choices)&&choices.length===4&&Number.isInteger(key)&&key>=0&&key<4,'invalid visible options/key');
 const values=choices.map(numeric);
 need(values.every(v=>v!==null)&&new Set(values).size===4,'equivalent or unsupported visible options');
 need(values[key]===expected,'key differs from independent result');
 return values;
};
// R153: independent exact intermediate reconstruction for the 13 visible
// construction families previously limited to a final-result subcheck.
// No generator operation, oracle.inputs, expected, seed, or key enters the solver.
export function solveConstructionStep(prompt,label){
 const p=prompt.replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim();
 const compact=p.replace(/\s+/g,'');
 let m;
 const v=(x)=>canonicalValue(x);
 const pair=(value,required)=>{need(label===required,'unsupported step label');return value};
 if((m=/^Resuelve\((\d+)\+(\d+)\)×(\d+)\.¿Cuáleselresultado\?$/.exec(compact)))return pair(v(m[1]+'+'+m[2]),'Calcula la suma que queda dentro del paréntesis');
 if((m=/^La expresión original es \((\d+)\+(\d+)\)×(\d+)\. Si el segundo sumando aumenta 2 y el factor exterior disminuye 1, ¿cuánto vale la expresión modificada\?$/.exec(p)))return pair(v(m[1]+'+'+m[2]+'+2'),'Calcula la suma que queda dentro del paréntesis');
 if((m=/^Calcula(\d+)÷(\d+)×(\d+)-(\d+)\.¿Cuáleselresultado\?$/.exec(compact)))return pair(v(m[1]+'÷'+m[2]),'Resuelve primero la división');
 if((m=/^Una bodega tiene (\d+) cajas con (\d+) piezas cada una\. Retira (\d+) cajas completas y agrega (\d+) piezas a cada caja restante\. ¿Cuántas piezas quedan en total\?$/.exec(p)))return pair(v(m[1]+'-'+m[3]),'Calcula cuántas cajas quedan');
 if((m=/^Simplifica(\d+)×\((\d+)-(\d+)\)-\1×\2\.¿Quévalorseobtiene\?$/.exec(compact)))return pair(v(m[3]),'Identifica el sumando cuyo producto permanece con signo negativo');
 if((m=/^Un ascensor parte del nivel -(\d+), sube (\d+) niveles y baja (\d+)\. ¿En qué nivel termina\?$/.exec(p)))return pair(v('-'+m[1]+'+'+m[2]),'Determina el nivel después de subir');
 if((m=/^Calcula(\d+)\+(\d+)×(\d+)\.¿Cuáleselresultado\?$/.exec(compact)))return pair(v(m[2]+'×'+m[3]),'Calcula el producto antes de sumar');
 if((m=/^Entran (\d+) paquetes de (\d+) unidades y salen (\d+) paquetes de (\d+) unidades\. ¿Cuál es el aumento neto de unidades\?$/.exec(p)))return pair(v(m[1]+'×'+m[2]),'Calcula las unidades que entran');
 if((m=/^Hay (\d+) cajas con (\d+) piezas cada una\. Se retiran (\d+) grupos de (\d+) piezas y se reparte el resto entre (\d+) personas por igual\. ¿Cuántas piezas recibe cada persona\?$/.exec(p)))return pair(v(m[1]+'×'+m[2]+'-'+m[3]+'×'+m[4]),'Calcula el total de piezas después de retirar los grupos');
 if((m=/^Simplifica(\d+)×(\d+)-\1×(\d+)\+(\d+)×\2-\4×\3\.¿Cuáleselvalor\?$/.exec(compact)))return pair(v(m[2]+'-'+m[3]),'Identifica la diferencia común de los dos grupos');
 if((m=/^Calcula(\d+)×\((\d+)-(\d+)\)-(\d+)×\(\2\+\3\)\.¿Cuáleselvalor\?$/.exec(compact)))return pair(v(m[1]+'×('+m[2]+'-'+m[3]+')'),'Calcula el primer producto completo');
 if((m=/^Calcula√(\d+)\+(\d+)×(\d+)-(\d+)\.¿Cuáleselresultado\?$/.exec(compact)))return pair(v('√'+m[1]),'Determina la raíz cuadrada principal');
 if((m=/^Calcula(\d+)-√(\d+)×(\d+)\+\((\d+)-(\d+)\)÷(\d+)\.¿Cuáleselresultado\?$/.exec(compact)))return pair(v('√'+m[2]+'×'+m[3]),'Calcula el producto de la raíz principal por el factor');
 throw Error('unsupported construction stimulus');
}

// R154: ten explicitly bounded visible classification designs. Reconstruct
// all three decisions (including the exact affine equality), never read
// generator inputs, stored expected value or steps to derive the answers.
export function classificationTargets(prompt){
 if(typeof prompt!=='string')return null; // standalone assertion-only models use the existing exact oracle
 const p=prompt.replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim(),c=p.replace(/\s+/g,'');
 let m;const v=canonicalValue;
 const out=(value,step,label,aux,auxLabel)=>({value:v(value),step:v(step),label,aux:v(aux),auxLabel});
 if((m=/^Calcula-(\d+)×(\d+)\+(\d+)\.¿Cuáleselresultado\?$/.exec(c)))return out('-'+m[1]+'×'+m[2]+'+'+m[3],'-'+m[1]+'×'+m[2],'Calcula el producto con signo',m[1]+'×'+m[2],'El producto de los valores absolutos de los factores es');
 if((m=/^Calcula\((\d+)-\1\)÷(\d+)\+(\d+)\.¿Cuáleselresultado\?$/.exec(c)))return out('('+m[1]+'-'+m[1]+')÷'+m[2]+'+'+m[3],m[1]+'-'+m[1],'Calcula el numerador agrupado','0÷'+m[2],'El cociente antes de sumar el último término vale');
 if((m=/^Una expresión vale \((\d+) \+ (\d+)\) × (\d+)\. Se aumenta el primer sumando en (\d+) y se reduce el factor en (\d+)\. ¿Cuál es la diferencia \(valor nuevo menos valor original\)\?$/.exec(p)))return out('('+m[1]+'+'+m[2]+'+'+m[4]+')×('+m[3]+'-'+m[5]+')-('+m[1]+'+'+m[2]+')×'+m[3],m[1]+'+'+m[2],'Calcula la suma de los operandos originales',m[3]+'-'+m[5],'El factor después del cambio es');
 if((m=/^Se vaciaron (\d+) cajas con igual cantidad de piezas\. Después de retirar (\d+) piezas del total, quedan (\d+)\. ¿Cuántas piezas tenía cada caja\?$/.exec(p)))return out('('+m[2]+'+'+m[3]+')÷'+m[1],m[2]+'+'+m[3],'Reconstruye el total anterior al retiro',m[2],'Para deshacer el retiro se debe agregar al total la cantidad');
 if((m=/^Simplifica(\d+)×\((\d+)-(\d+)\)-\2×\(\1-(\d+)\)\.¿Cuáleselvalor\?$/.exec(c)))return out(m[1]+'×('+m[2]+'-'+m[3]+')-'+m[2]+'×('+m[1]+'-'+m[4]+')',m[2]+'×'+m[4],'Calcula el producto del segundo factor exterior por el último sustraendo',m[1]+'×'+m[2],'El producto común que se cancela tiene valor');
 if((m=/^Calcula\(√(\d+)-(\d+)\)×\((\d+)\+√(\d+)\)-(\d+)\.¿Cuáleselresultado\?$/.exec(c)))return out('(√'+m[1]+'-'+m[2]+')×('+m[3]+'+√'+m[4]+')-'+m[5],'√'+m[1]+'-'+m[2],'Resuelve el primer paréntesis con su raíz principal',m[3]+'+√'+m[4],'El segundo paréntesis vale');
 if((m=/^Completalaigualdad(\d+)×\((\d+)-(\d+)\)\+□=\1×\(\2\+(\d+)\)\.¿Quénúmerosustituye□\?$/.exec(c)))return out(m[1]+'×('+m[2]+'+'+m[4]+')-'+m[1]+'×('+m[2]+'-'+m[3]+')',m[1]+'×('+m[2]+'-'+m[3]+')','Calcula el producto conocido del lado izquierdo',m[1]+'×('+m[2]+'+'+m[4]+')','El valor completo del lado derecho es');
 if((m=/^Completalaigualdad(\d+)×\((\d+)\+(\d+)\)-\1×\2=(\d+)×□\.¿Quénúmerosustituye□\?$/.exec(c)))return out('('+m[1]+'×('+m[2]+'+'+m[3]+')-'+m[1]+'×'+m[2]+')÷'+m[4],m[1]+'×('+m[2]+'+'+m[3]+')-'+m[1]+'×'+m[2],'Simplifica el lado izquierdo',m[1]+'×'+m[2],'El producto que aparece con signos opuestos y se cancela vale');
 if((m=/^Calcula√\((\d+\/\d+)\)-\((\d+\/\d+)-(\d+\/\d+)\)\.Expresaunafracciónsimplificada\.$/.exec(c)))return out('√('+m[1]+')-('+m[2]+'-'+m[3]+')',m[2]+'-'+m[3],'Resuelve la diferencia dentro del paréntesis','√('+m[1]+')','La raíz cuadrada principal del radical es');
 if((m=/^Calcula2×\(√\((\d+\/\d+)\)-(\d+\/\d+)\)\+(\d+\/\d+)\.Expresaunafracciónsimplificada\.$/.exec(c)))return out('2×(√('+m[1]+')-'+m[2]+')+'+m[3],'√('+m[1]+')-'+m[2],'Resuelve el paréntesis antes de multiplicar','√('+m[1]+')','La raíz cuadrada principal del radical es');
 return null;
}
// Current construction receipts also require an independent intermediate
// for the remaining visible templates. Keep the older solver available for
// historical reconstructions. No generated labels or keys supply a value.
function solveCurrentConstructionStep(prompt,label){
 const target=classificationTargets(prompt);
 if(target?.label===label)return target.step;
 const text=prompt.replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim();
 const compact=text.replace(/\s+/g,'');
 const rules=[
  ['Calcula el factor dentro del paréntesis',/^Simplifica(\d+)×(\d+)-\(\1-(\d+)\)×\2\.¿Cuáleselvalor\?$/,([a,,b])=>a+'-'+b],
  ['Calcula la resta del entero negativo',/^Calcula(-?\d+)-\((-\d+)\)-\d+\.¿Cuáleselresultado\?$/,([a,b])=>a+'-('+b+')'],
  ['Suma los términos del divisor',/^Calcula\d+÷\((\d+)\+(\d+)\)\.¿Cuáleselresultado\?$/,([a,b])=>a+'+'+b],
  ['Calcula el numerador agrupado',/^Calcula\((\d+)-(\d+)\)÷\d+\+\(\d+-\d+\)\.¿Cuáleselresultado\?$/,([a,b])=>a+'-'+b],
  ['Calcula el costo de los artículos de igual precio',/^Una persona tiene L \d+\. Compra (\d+) artículos a L (\d+) cada uno y otro artículo por L \d+\. ¿Cuánto dinero le queda, en lempiras\?$/,([a,b])=>a+'×'+b],
  ['Calcula las unidades recibidas',/^Un depósito termina con \d+ unidades tras recibir (\d+) cajas de (\d+) unidades y retirar \d+ unidades\. ¿Cuántas unidades tenía antes de esos movimientos\?$/,([a,b])=>a+'×'+b],
  ['Calcula el costo completo en la tienda A',/^Para comprar (\d+) cuadernos, la tienda A cobra L (\d+) por cuaderno más L (\d+) por el pedido; la B cobra L \d+ por cuaderno más L \d+ por el pedido\. ¿Cuál es el costo de B menos el costo de A, en lempiras\?$/,([a,b,c])=>a+'×'+b+'+'+c],
  ['Resuelve la diferencia dentro del paréntesis',/^Calcula\(√\((\d+\/\d+)\)-(\d+\/\d+)\)÷\d+\.Expresaunafracciónsimplificada\.$/,([a,b])=>'√('+a+')-'+b],
  ['Determina el valor exacto de la raíz principal',rationalRootConstruction,([a])=>'√('+a+')'],
  ['Determina la diferencia entre los factores exteriores tras extraer el grupo común',/^Calcula\[\((\d+-\d+)\)×(\d+)-\(\1\)×(\d+)\]÷\d+\+\d+\.¿Cuáleselresultado\?$/,([,a,b])=>a+'-'+b],
  ['Resuelve el segundo paréntesis antes de multiplicar',/^Calcula(\d+)×\((\d+)-(\d+)\)-\(\1-\d+\)×\(\2-\3-(\d+)\)\.¿Cuáleselresultado\?$/,([,a,b,c])=>a+'-'+b+'-'+c],
  ['Evalúa el corchete completo antes de la resta exterior',/^Calcula\d+-\[(\d+)-√(\d+)×\((\d+)-(\d+)\)\]\+\d+×\d+\.¿Cuáleselresultado\?$/,([a,b,c,d])=>a+'-√'+b+'×('+c+'-'+d+')']
 ];
 for(const [expected,pattern,expression] of rules){
  if(label!==expected)continue;
  const match=pattern.exec(compact)??pattern.exec(text);
  if(match)return canonicalValue(expression(match.slice(1)));
 }
 return solveConstructionStep(prompt,label);
}

function classifyVisible(q){
 const t=classificationTargets(q.prompt);if(!t)return null;
 const targets=new Set(),decisions=q.assertions.map(a=>{
  const m=/^(.*) ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);need(m,'unsupported classification assertion');
  const target=m[1]==='El resultado solicitado es'?'value':m[1]==='El valor correcto del paso «'+t.label+'» es'?'step':m[1]===t.auxLabel?'aux':null;
  need(target&&!targets.has(target),'unknown or repeated classification decision');targets.add(target);
  const declared=canonicalValue(m[2]),value=t[target],truth=declared===value;need(truth===a.truth,'assertion key differs from independent result');
  return {stimulus:a.text,target,value,declared,truth};
 });
 need(targets.size===3,'incomplete classification decisions');
 return {status:'VERIFIED',method:'three exact visible decisions; bounded algebra and rational arithmetic',decisions};
}
// R168: mixed classification (two contextual claims and one independent
// expression). Separate grammar from R154 historical 28-case cohort.
function classifyNestedVisible(q){
 const p=typeof q.prompt==='string'?q.prompt.replace(/[−–—]/g,'-').replace(/\s+/g,''):'';
 const m=/^Calcula(\d+)-\[(\d+)-(\d+)×\((\d+)-(\d+)\)\]\.¿Cuáleselresultado\?$/.exec(p);
 if(!m)return null;
 const values={value:canonicalValue(m[1]+'-('+m[2]+'-'+m[3]+'×('+m[4]+'-'+m[5]+'))'),step:canonicalValue(m[4]+'-'+m[5])};
 const seen=new Set(),decisions=q.assertions.map(a=>{
  const t=/^(.*) ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);need(t&&typeof a.truth==='boolean','invalid nested assertion');
  let target,value;
  if(t[1]==='El resultado solicitado es'){target='value';value=values.value;}
  else if(t[1]==='El valor correcto del paso «Resuelve el paréntesis interior» es'){target='step';value=values.step;}
  else {
   const expr=/^En otro cálculo, la expresión (.+) vale$/.exec(t[1]);need(expr,'unsupported nested assertion');
   target='independent-expression';
   const normalized=expr[1].replace(/[−–—]/g,'-').replace(/\s+/g,'');
   need(/^\d+-\[\d+-\d+×\(\d+-\d+\)\]$/.test(normalized)&&normalized!==p.slice(7,p.indexOf('.')),'independent expression not distinct');
   value=canonicalValue(normalized);
  }
  need(!seen.has(target),'repeated nested target');seen.add(target);
  const declared=canonicalValue(t[2]),truth=declared===value;need(truth===a.truth,'nested assertion key differs from independent result');
  return {stimulus:a.text,target,value,declared,truth};
 });
 need(seen.size===3,'incomplete nested classification');
 return {status:'VERIFIED',method:'exact visible nested subtraction and independent expression',decisions};
}

// R173: one contextual value plus two distinct arithmetic decisions.
// Restrict equation prompts to the exact affine forms supported here.
function classifyIndependentPair(q){
 const patterns=q.assertions.map(a=>/^En otro cálculo, la expresión (.+) vale ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text));
 if(patterns.filter(Boolean).length!==2)return null;
 const primary=q.assertions.findIndex((a,i)=>!patterns[i]&&/^El resultado solicitado es [-−]?\d+(?:\/\d+)?\.$/.test(a.text));
 if(primary<0)return null;
 const norm=x=>x.replace(/[−–—]/g,'-').replace(/\s+/g,'').replace(/\[/g,'(').replace(/\]/g,')');
 const prompt=norm(q.prompt);
 if(prompt.includes('□'))need(/^Completalaigualdad\d+×\(\d+-\d+\)\+□=\d+×\(\d+\+\d+\)\.¿Quénúmerosustituye□\?$/.test(prompt)||/^Completalaigualdad\d+×\(\d+\+\d+\)-\d+×\d+=\d+×□\.¿Quénúmerosustituye□\?$/.test(prompt),'unsupported affine primary');
 const seen=new Set();
 const decisions=q.assertions.map((a,i)=>{
  const m=patterns[i];let value,declared,target;
  if(m){const k=norm(m[1]);need(!seen.has(k)&&!prompt.includes(k),'dependent or repeated visible expression');seen.add(k);value=canonicalValue(m[1]);declared=canonicalValue(m[2]);target='independent-expression';}
  else{need(i===primary,'unexpected primary');value=solveVisiblePrompt(q.prompt).value;declared=canonicalValue(a.text.slice('El resultado solicitado es '.length,-1));target='value';}
  const truth=value===declared;need(typeof a.truth==='boolean'&&truth===a.truth,'assertion key differs from independent result');
  return {stimulus:a.text,target,value,declared,truth};
 });
 return {status:'VERIFIED',method:'primary value and two distinct independently solved expressions',decisions};
}

function evaluateVisibleBaselineB(q,{currentConstruction=false}={}){
 try{
  if(q.mode==='quiz'){
   // The existing equation oracle uses a bounded linearity check; do not
   // generalize that check to arbitrary equations or certify them here.
   need(typeof q.prompt==='string'&&!q.prompt.includes('□'),'equation needs explicit domain proof');
   const o=solveVisiblePrompt(q.prompt);
   const choices=checkedOptions(q.options,q.answerIndex,o.value);
   return {status:'VERIFIED',method:o.method,decisions:[{stimulus:q.prompt,value:o.value,choices,selected:q.answerIndex}]};
  }
  if(q.mode==='clasificar'){
   need(Array.isArray(q.assertions)&&q.assertions.length===3&&new Set(q.assertions.map(a=>a.text)).size===3,'invalid visible classification');
   const separate=classifyIndependentPair(q);if(separate)return separate;
   const complete=classifyVisible(q);if(complete)return complete;
   if(q.assertions.some(a=>typeof a.text==='string'&&a.text.startsWith('En otro cálculo, la expresión '))){const mixed=classifyNestedVisible(q);if(mixed)return mixed;}
   const decisions=q.assertions.map(a=>{
    need(typeof a.text==='string'&&typeof a.truth==='boolean','invalid visible assertion');
    const m=/^(?:La expresión |En otro cálculo, la expresión )(.+) vale ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);
    let value,declared;
    if(m){value=canonicalValue(m[1]);declared=canonicalValue(m[2]);}
    else {const o=solveR41(a.text);value=String(o.value);declared=String(o.asserted);}
    const truth=value===declared;
    need(truth===a.truth,'assertion key differs from independent result');
    return {stimulus:a.text,value,declared,truth};
   });
   return {status:'VERIFIED',method:'exact arithmetic from each independent visible assertion',decisions};
  }
  // A complete construction requires a supported independent oracle for
  // every step label; a matching final result is not a complete B.
  if(q.mode==='construir'){
   need(typeof q.prompt==='string'&&!q.prompt.includes('□'),'equation needs explicit domain proof');
   const o=solveVisiblePrompt(q.prompt);
   const partial={status:'PARTIAL',method:o.method,decisions:[{stimulus:q.prompt,value:o.value}],reason:'step-specific oracle required'};
   if(!Array.isArray(q.steps)||q.steps.length!==2)return partial;
   const constructionStep=currentConstruction?solveCurrentConstructionStep:solveConstructionStep;
   let intermediate;try{intermediate=constructionStep(q.prompt,q.steps[0].label)}catch{return partial;}
   const rationalRootFinal=currentConstruction&&rationalRootConstruction.test(q.prompt.replace(/[−–—]/g,'-').replace(/\s+/g,''))&&
    q.steps[1].label==='Combina las operaciones respetando precedencia y denominadores';
   need(q.steps[1].label==='Resultado final'||rationalRootFinal,'unsupported final step label');
   const decisions=[intermediate,o.value].map((value,i)=>({stimulus:q.prompt,label:q.steps[i].label,value,choices:checkedOptions(q.steps[i].choices,q.steps[i].answerIndex,value),selected:q.steps[i].answerIndex}));
   return {status:'VERIFIED',method:'exact independent intermediate and final construction decisions',decisions};
  }
  return {status:'REVIEW',reason:'unsupported modality'};
 }catch(e){return {status:'REVIEW',reason:e instanceof Error?e.message:'oracle unavailable'};}
}
const compactVisible=text=>text.replace(/[−–—]/g,'-').replace(/\s+/g,'');
// Historical reconstruction fingerprints visible-operation-oracle.mjs.
// Prove the new scope here, reusing its exact rational arithmetic operations
// without changing that archived module or relying on sampled substitution.
const exact=(a,op,b)=>canonicalValue('('+a+')'+op+'('+b+')');
function visibleAffine(source){
 const text=compactVisible(source).replace(/\//g,'÷').replace(/\[/g,'(').replace(/\]/g,')');
 const tokens=text.match(/\d+|[()+\-×÷√□]/g)??[];
 need(tokens.length&&tokens.join('')===text,'unsupported affine expression');
 const add=(a,op,b)=>a.map((n,i)=>exact(n,op,b[i]));
 let pos=0;
 function atom(){
  const token=tokens[pos++];
  if(token==='('){const form=sum();need(tokens[pos++]===')','missing closing group');return form;}
  if(token==='□')return ['0','1'];
  need(token&&/^\d+$/.test(token),'invalid affine operand');
  return [canonicalValue(token),'0'];
 }
 function unary(){
  const operator=tokens[pos];
  if(operator==='-'||operator==='+'){pos++;const form=unary();return operator==='-'?add(['0','0'],'-',form):form;}
  if(operator==='√'){
   pos++;const [constant,coefficient]=atom();need(coefficient==='0','variable under root');
   return [canonicalValue('√('+constant+')'),'0'];
  }
  return atom();
 }
 function term(){
  let [constant,coef]=unary();
  while(tokens[pos]==='×'||tokens[pos]==='÷'){
   const op=tokens[pos++],[next,nextCoef]=unary();
   if(op==='÷'){
    need(nextCoef==='0','variable denominator');
    coef=exact(coef,'÷',next);
   }else{
    need(coef==='0'||nextCoef==='0','nonlinear product');
    coef=exact(exact(constant,'×',nextCoef),'+',exact(coef,'×',next));
   }
   constant=exact(constant,op,next);
  }
  return [constant,coef];
 }
 function sum(){
  let form=term();
  while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++];form=add(form,op,term());}
  return form;
 }
 const form=sum();need(pos===tokens.length,'trailing affine tokens');return form;
}
export function equivalentVisibleAffine(left,right){
 const a=visibleAffine(left),b=visibleAffine(right);
 return a.every((part,i)=>part===b[i]);
}
export function solveVisibleAffineEquation(prompt){
 const m=/^Completa(?: la igualdad)? (.+?)\. (¿Qué número sustituye □\?|¿Qué entero sustituye □\?|El mismo entero sustituye ambos cuadros\. ¿Cuál es\?)$/.exec(prompt);
 need(m,'unsupported equation statement');
 const sides=m[1].split('='),boxes=(m[1].match(/□/g)??[]).length;
 need(sides.length===2&&boxes===(m[2].startsWith('El mismo entero')?2:1),'ambiguous equation statement');
 const [left,right]=sides.map(visibleAffine);
 const coefficient=exact(left[1],'-',right[1]);
 need(coefficient!=='0','equation has no unique solution');
 const value=exact(exact(right[0],'-',left[0]),'÷',coefficient);
 need(m[2].startsWith('¿Qué número')||!value.includes('/'),'solution outside integer domain');
 const unknown=evaluateVisibleExpression(value);
 const evaluated=sides.map(side=>evaluateVisibleExpression(side,unknown));
 need(evaluated[0].every((n,i)=>n===evaluated[1][i]),'substitution failed');
 return {value,method:'exact affine proof and substitution',left_constant:left[0],coefficient};
}

function equationStep(prompt,label,proof){
 const text=compactVisible(prompt);
 const rules=[
  ['Al llevar los términos con □ al lado izquierdo, ¿qué coeficiente los multiplica?',/^Completa\(□-\d+\)×\(\d+-\d+\)=\d+×\(□\+\d+\)\+\d+\./,()=>proof.coefficient],
  ['Determina el valor necesario del producto dentro del corchete',/^Completa(\d+)-\[(\d+)-\d+×\(□-\d+\)\]=(\d+)\./,([a,b,c])=>c+'-'+a+'+'+b],
  ['Determina la diferencia de los productos completos; los paréntesis no son iguales',/^Completa(\d+×\(\d+-\d+\)-\d+×\(\d+\+\d+\))=\d+×□\./,([left])=>left],
  ['Evalúa el primer paréntesis y su raíz principal',/^Completa\((√\d+-\d+)\)×\(□-√\d+\)\+\d+=\d+\./,([first])=>first],
  ['Determina el término constante después de distribuir y cancelar',/^Completa\d+×\(\d+-\d+\)-\d+×\d+\+\d+×□=\d+\./,()=>proof.left_constant],
  ['Calcula el cociente que se resta del producto.',/^Completa\d+×\(□\+\d+\)-\((\d+÷\d+)\)=\d+\./,([quotient])=>quotient],
  ['Calcula el cociente que no contiene el cuadro.',/^Completa\d+×□\+(\d+÷\(\d+-\d+\))=\d+\./,([quotient])=>quotient],
  ['Determina el coeficiente que queda al extraer el factor desconocido',/^Completa\d+×□-\(\d+-\d+\)×□=\d+\./,()=>proof.coefficient],
  ['Determina el valor completo del segundo paréntesis',/^Completa\((√\d+-\d+)\)×\(□\+√\d+\)-(\d+)=(\d+)\./,([factor,a,b])=>'('+a+'+'+b+')÷('+factor+')'],
  ['Calcula el producto conocido del lado izquierdo',/^Completalaigualdad(\d+×\(\d+-\d+\))\+□=\d+×\(\d+\+\d+\)\./,([product])=>product],
  ['Simplifica el lado izquierdo',/^Completalaigualdad(\d+×\(\d+\+\d+\)-\d+×\d+)=\d+×□\./,([left])=>left],
  ['Determina el valor que debe tener el producto dentro del corchete',/^Completa(\d+)-\[(\d+)-□×\(\d+-\d+\)\]=(\d+)\./,([a,b,c])=>c+'-'+a+'+'+b],
  ['¿Qué valor debe tener todo el corchete?',/^Completa(\d+)×\[\d+-\(□\+\d+\)\]=(\d+)\./,([a,b])=>b+'÷'+a]
 ];
 for(const [expected,pattern,expression] of rules){
  if(label!==expected)continue;
  const match=pattern.exec(text);
  if(match)return canonicalValue(expression(match.slice(1)));
 }
 throw Error('unsupported equation step');
}
function recheckEquation(q){
 const proof=solveVisibleAffineEquation(q.prompt);
 if(q.mode==='quiz'){
  return {status:'VERIFIED',method:proof.method,decisions:[{stimulus:q.prompt,value:proof.value,
   choices:checkedOptions(q.options,q.answerIndex,proof.value),selected:q.answerIndex}]};
 }
 need(q.steps?.length===2&&q.steps[1].label==='Resultado final','unsupported equation steps');
 const values=[equationStep(q.prompt,q.steps[0].label,proof),proof.value];
 return {status:'VERIFIED',method:proof.method,decisions:q.steps.map((step,i)=>({
  stimulus:q.prompt,label:step.label,value:values[i],
  choices:checkedOptions(step.choices,step.answerIndex,values[i]),selected:step.answerIndex
 }))};
}

function contextualClassificationTargets(prompt){
 const p=compactVisible(prompt);
 let m;
 if((m=rationalRootConstruction.exec(p))){
  const [,radical]=m;
  const central=/\+(.*?)-\d+\/\d+\.$/.exec(p)[1];
  return {root:'√('+radical+')',central};
 }
 if((m=/^Laexpresiónoriginales\((\d+)\+(\d+)\)×(\d+)\.Sielsegundosumandoaumenta2yelfactorexteriordisminuye1,¿cuántovalelaexpresiónmodificada\?$/.exec(p))){
  const [,a,b,c]=m;
  return {modifiedSum:a+'+'+b+'+2',modifiedFactor:c+'-1',original:'('+a+'+'+b+')×'+c};
 }
 if((m=/^Resuelve\((\d+)\+(\d+)\)×(\d+)\.¿Cuáleselresultado\?$/.exec(p))){
  const [,a,b,c]=m;
  return {sum:a+'+'+b,distributed:a+'×'+c};
 }
 if((m=/^Paracomprar\d+cuadernos,latiendaAcobraL\d+porcuadernomásL(\d+)porelpedido;laBcobraL\d+porcuadernomásL(\d+)porelpedido\.¿CuáleselcostodeBmenoselcostodeA,enlempiras\?$/.exec(p)))return {fees:m[2]+'-'+m[1]};
 if((m=/^Calcula\(√\((\d+\/\d+)\)-\d+\/\d+\)÷\d+\.Expresaunafracciónsimplificada\.$/.exec(p)))return {root:'√('+m[1]+')'};
 return {};
}
const visibleClaimTargets=new Map([
 ['El resultado solicitado es','result'],['El resultado correcto es','result'],
 ['El resultado de la situación o expresión es','result'],['El resultado de la expresión completa es','result'],
 ['El valor de la expresión solicitada es','result'],['La raíz principal del radical es','root'],
 ['La raíz cuadrada principal es','root'],['Después de los cambios, la suma dentro del paréntesis es','modifiedSum'],
 ['El factor después del cambio es','modifiedFactor'],['Antes de modificar los datos, el valor de la expresión original es','original'],
 ['La suma dentro del paréntesis es','sum'],['Al distribuir, el producto del primer sumando por el factor es','distributed'],
 ['La diferencia de los cargos fijos (B menos A) es','fees']
]);
function recheckClassification(q){
 need(Array.isArray(q.assertions)&&q.assertions.length===3&&new Set(q.assertions.map(a=>a.text)).size===3,'invalid visible classification');
 const seen=new Set(),values=contextualClassificationTargets(q.prompt),decisions=q.assertions.map(a=>{
  const affine=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(a.text);
  let target,value,declared;
  if(affine){
   target='independent-affine';value=equivalentVisibleAffine(affine[1],affine[2]);declared=true;
  }else{
   const claim=/^(.*) ([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);
   need(claim,'unsupported classification assertion');
   const [,label,stated]=claim;
   declared=canonicalValue(stated);
   const step=/^El valor correcto del paso «(.+)» es$/.exec(label);
   const units=/^El término central, expresado en unidades de 1\/(\d+), tiene numerador$/.exec(label);
   const other=/^En otro cálculo, la expresión (.+) vale$/.exec(label);
   if(step){target='step';value=solveCurrentConstructionStep(q.prompt,step[1]);}
   else if(units){target='central';need(values.central&&BigInt(units[1])>0n,'invalid central-term units');value=canonicalValue('('+values.central+')×'+units[1]);}
   else if(other){
    target='independent-expression';
    need(!compactVisible(q.prompt).includes(compactVisible(other[1])),'dependent visible expression');
    value=canonicalValue(other[1]);
   }else{
    target=visibleClaimTargets.get(label);
    need(target==='result'||target&&Object.hasOwn(values,target),'unsupported classification target');
    value=target==='result'?solveVisiblePrompt(q.prompt).value:canonicalValue(values[target]);
   }
  }
  need(!seen.has(target),'repeated classification decision');seen.add(target);
  const truth=value===declared;
  need(typeof a.truth==='boolean'&&truth===a.truth,'assertion key differs from independent result');
  return {stimulus:a.text,target,value,declared,truth};
 });
 return {status:'VERIFIED',method:'independent contextual, arithmetic and affine classification',decisions};
}
export function evaluateVisibleB(q,options={}){
 const baseline=evaluateVisibleBaselineB(q,options);
 if(!options.currentResidual||baseline.status!=='REVIEW')return baseline;
 try{
  if(q.mode==='clasificar')return recheckClassification(q);
  if((q.mode==='quiz'||q.mode==='construir')&&typeof q.prompt==='string'&&q.prompt.includes('□'))return recheckEquation(q);
  return baseline;
 }catch(e){return {status:'REVIEW',reason:e instanceof Error?e.message:'oracle unavailable'};}
}
export function executeOperationsB(index,items,existing,context){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&['7.9','7.10','7.11'].includes(context.criteria_revision),'invalid native scope');
 need(items instanceof Map&&Array.isArray(index.entries)&&Array.isArray(existing.records),'invalid inputs');
 const dossiers=new Map(existing.records.map(r=>[r.id,r]));
 need(dossiers.size===index.entries.length,'dossier cohort mismatch');
 const source_ref='qa/certification/rdg/operations-b-executor.mjs';
 const source_sha256=hash(readFileSync(new URL(import.meta.url)));
 const oracle_sources=Object.fromEntries(['./visible-operation-oracle.mjs','../../../src/lib/math-operations-r41-visible-oracle.ts'].map(p=>[p,hash(readFileSync(new URL(p,import.meta.url)))]));
 const seen=new Set(),records=[],receipts=[],skipped={preserved:0,stale:0,adjudicated_B:0};
 for(const e of index.entries){
  need(!seen.has(e.id)&&dossiers.has(e.id),'duplicate or missing dossier');seen.add(e.id);
  const d=dossiers.get(e.id);
  need(d.content_sha256===e.content_sha256,'dossier content mismatch');
  if(e.queue==='EVIDENCIA_VIGENTE'){skipped.preserved++;continue;}
  if(e.queue!=='REVISION_SEMANTICA'||e.live_content_sha256!==e.content_sha256){skipped.stale++;continue;}
  if(['ASSESSED_SUFFICIENT','ASSESSED_INSUFFICIENT','CONFLICT'].includes(d.criteria.B.status)){skipped.adjudicated_B++;continue;}
  const q=items.get(e.id);
  need(q&&hash(JSON.stringify(q))===e.content_sha256,'live model hash mismatch '+e.id);
  const observation=evaluateVisibleB(q);
  records.push({id:e.id,content_sha256:e.content_sha256,family:q.operation??null,mode:q.mode,...observation});
  if(observation.status==='VERIFIED'){
   receipts.push({receipt_id:e.id+':live-visible-B:'+source_sha256,id:e.id,content_sha256:e.content_sha256,
    repository:context.repository,scope:context.scope,criteria_revision:context.criteria_revision,dependencies:context.dependencies,
    criterion:'B',kind:'INDIVIDUAL_CRITERION',score:3,oracle_status:'VERIFIED',source_ref,source_sha256,
    reason:observation.method+': '+JSON.stringify(observation.decisions)+'; oracle sources '+JSON.stringify(oracle_sources)});
  }
 }
 return {authority:'B_EXECUTION_ONLY_NO_SEMANTIC_PROMOTION',source_ref,source_sha256,oracle_sources,records,receipts,skipped,
  counts:{attempted:records.length,verified:receipts.length,partial:records.filter(r=>r.status==='PARTIAL').length,review:records.filter(r=>r.status==='REVIEW').length},new_pass:0};
}
