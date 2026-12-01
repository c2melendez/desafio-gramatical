// R46 independent verifier for the 46 R36/R37/R41 classification successors.
// It does not trust the writer: every arithmetic claim is recomputed with exact
// rational arithmetic, and every declared truth value is compared against that
// recomputation. Unverifiable or ambiguous claims are reported as REVIEW, never
// as PASS. Output is observation evidence, not a certification by itself.
import {createHash} from "node:crypto";
import {mathM3Pool,mathM3R38CandidatePool} from "../../../src/lib/math-m3.ts";
import {MATH_LEVELS,MATH_MODES} from "../../../src/lib/math-m1.ts";
import {repairOperationR41Candidate} from "../../../src/lib/math-operations-r41-candidate.ts";
import {readFileSync} from "node:fs";

const sha=(x)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=(s)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();

// ---------- exact rational arithmetic ----------
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;};
const q=(n,d=1n)=>{if(d===0n)throw new Error("division by zero");if(d<0n){n=-n;d=-d;}const g=gcd(n,d)||1n;return {n:n/g,d:d/g};};
const add=(a,b)=>q(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>q(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>q(a.n*b.n,a.d*b.d);
const div=(a,b)=>q(a.n*b.d,a.d*b.n);
const show=(a)=>a.d===1n?a.n.toString():`${a.n}/${a.d}`;

function tokenize(src){
 const s=src.replace(/[−–—]/g,"-").replace(/[·⋅]/g,"×").replace(/\//g,"÷").replace(/\s+/g,"");
 const out=[];let i=0;
 while(i<s.length){
  const c=s[i];
  if(/[0-9]/.test(c)){let j=i;while(j<s.length&&/[0-9]/.test(s[j]))j++;out.push(s.slice(i,j));i=j;continue;}
  if("+-×÷()".includes(c)){out.push(c);i++;continue;}
  throw new Error(`token inesperado "${c}" en "${src}"`);
 }
 return out;
}
function parse(src){
 const t=tokenize(src);let p=0;
 const peek=()=>t[p],next=()=>t[p++];
 const expr=()=>{let v=term();while(peek()==="+"||peek()==="-"){const op=next();const r=term();v=op==="+"?add(v,r):sub(v,r);}return v;};
 const term=()=>{let v=unary();while(peek()==="×"||peek()==="÷"){const op=next();const r=unary();v=op==="×"?mul(v,r):div(v,r);}return v;};
 const unary=()=>{if(peek()==="-"){next();return mul(q(-1n),unary());}return primary();};
 const primary=()=>{const c=peek();if(c==="("){next();const v=expr();if(next()!==")")throw new Error(`paréntesis sin cerrar en "${src}"`);return v;}if(c&&/^[0-9]+$/.test(c)){next();return q(BigInt(c));}throw new Error(`expresión inválida "${src}"`);};
 const v=expr();if(p!==t.length)throw new Error(`sobrante en "${src}"`);return v;
}

// ---------- claim families ----------
const NUM="(-?[0-9]+(?:/[0-9]+)?)";
const val=(s)=>parse(s);

function claim(text){
 let m;
 if((m=new RegExp(`^La expresión (.+) vale ${NUM}\\.$`).exec(text)))
  return {kind:"EXPRESION_DIRECTA",value:parse(m[1]),detail:{expresion:m[1],stated:m[2]}};
 if((m=new RegExp(`^En (.+?), (aumenta|disminuye) (el primer factor|el segundo factor|el primer sumando|el segundo sumando|el sustraendo|el sumando final|el factor) en (\\d+) y (aumenta|disminuye) (el primer factor|el segundo factor|el primer sumando|el segundo sumando|el sustraendo|el sumando final|el factor) en (\\d+)\\. El resultado es ${NUM}\\.$`).exec(text)))
  return transformClaim(m);
 if((m=new RegExp(`^Hay (\\d+) cajas de (\\d+) fichas\\. Se retiran (\\d+) fichas de cada caja y se agregan (\\d+) fichas sueltas al total\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"CAJAS_POR_CAJA",value:add(mul(q(BigInt(m[1])),q(BigInt(m[2])-BigInt(m[3]))),q(BigInt(m[4]))),detail:{cajas:m[1],porCaja:m[2],retiradasPorCaja:m[3],sueltas:m[4],stated:m[5]}};
 if((m=new RegExp(`^Tras retirar (\\d+) fichas del total de (\\d+) bolsas iguales, quedan (\\d+) fichas\\. Se busca la cantidad inicial por bolsa\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"BOLSAS_INICIAL",value:div(q(BigInt(m[3])+BigInt(m[1])),q(BigInt(m[2]))),detail:{retiradas:m[1],bolsas:m[2],quedan:m[3],stated:m[4]}};
 if((m=new RegExp(`^De (\\d+) fichas se guardan (\\d+) y se reparte el resto por igual entre (\\d+) personas\\. Se busca la cantidad por persona\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"REPARTO_POR_PERSONA",value:div(q(BigInt(m[1])-BigInt(m[2])),q(BigInt(m[3]))),detail:{total:m[1],guardadas:m[2],personas:m[3],stated:m[4]}};
 if((m=new RegExp(`^Un pedido tiene (\\d+) paquetes de (\\d+) fichas\\. Otro tiene (\\d+) paquetes de (\\d+) fichas\\. Se busca el total del primero menos el del segundo\\. El resultado es ${NUM}\\.$`).exec(text)))
  return {kind:"PEDIDOS_DIFERENCIA",value:sub(mul(q(BigInt(m[1])),q(BigInt(m[2]))),mul(q(BigInt(m[3])),q(BigInt(m[4])))),detail:{paquetesA:m[1],fichasA:m[2],paquetesB:m[3],fichasB:m[4],stated:m[5]}};
 throw new Error("familia no reconocida");
}

// "En (12+5)×4, aumenta el segundo sumando en 2 y disminuye el factor en 1. El resultado es 57."
function transformClaim(m){
 const [ ,expr,op1,target1,delta1,op2,target2,delta2,stated]=m;
 const s=expr.replace(/[−–—]/g,"-").replace(/[·⋅]/g,"×").replace(/\s+/g,"");
 const paren=/^\((-?\d+)([+-])(-?\d+)\)×(-?\d+)$/.exec(s);
 const flat=/^(-?\d+)×(-?\d+)([+-])(-?\d+)$/.exec(s);
 if(!paren&&!flat)throw new Error(`forma base no reconocida: ${expr}`);
 const operands=[];
 if(paren){
  operands.push({name:"primer sumando",value:BigInt(paren[1])});
  operands.push({name:"segundo sumando",value:BigInt(paren[3])});
  operands.push({name:"factor",value:BigInt(paren[4])});
 }else{
  operands.push({name:"primer factor",value:BigInt(flat[1])});
  operands.push({name:"segundo factor",value:BigInt(flat[2])});
  operands.push({name:flat[3]==="-"?"sustraendo":"sumando final",value:BigInt(flat[4])});
 }
 const aliases={ "el factor":"factor","el primer factor":"primer factor","el segundo factor":"segundo factor","el primer sumando":"primer sumando","el segundo sumando":"segundo sumando","el sustraendo":"sustraendo","el sumando final":"sumando final" };
 const apply=(target,op,delta)=>{
  const name=aliases[target];
  let idx=operands.findIndex(o=>o.name===name);
  if(idx<0&&name==="sustraendo"&&paren)idx=1;
  if(idx<0)throw new Error(`objetivo no encontrado: ${target} en ${expr}`);
  const d=BigInt(delta);
  operands[idx].value=op==="aumenta"?operands[idx].value+d:operands[idx].value-d;
 };
 apply(target1,op1,delta1);
 apply(target2,op2,delta2);
 const computed=paren
  ?mul(paren[2]==="+"?add(q(operands[0].value),q(operands[1].value)):sub(q(operands[0].value),q(operands[1].value)),q(operands[2].value))
  :(flat[3]==="+"?add(mul(q(operands[0].value),q(operands[1].value)),q(operands[2].value)):sub(mul(q(operands[0].value),q(operands[1].value)),q(operands[2].value)));
 return {kind:"TRANSFORMACION",value:computed,detail:{expresion:expr,stated,operandos:operands.map(o=>`${o.name}=${o.value}`).join("; ")}};
}

// ---------- main ----------
const screen=JSON.parse(readFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R46-candidate-scope.json","utf8"));
const expected=new Map(screen.ids.map((r)=>[r.id,r.hash]));

const active=MATH_LEVELS.flatMap((l)=>MATH_MODES.flatMap((m)=>mathM3Pool("Aritmética","Operaciones",l,m)));
const candidates=MATH_LEVELS.flatMap((l)=>mathM3R38CandidatePool("Aritmética","Operaciones",l,"clasificar").map(repairOperationR41Candidate)).filter((x)=>expected.has(x.id));
if(candidates.length!==screen.ids.length)throw new Error(`alcance R46 no coincide: ${candidates.length} vs ${screen.ids.length}`);

// Exact duplicate detection across the whole visible bank (assertions).
const bankTexts=new Map();
for(const it of active)for(const a of (it.assertions??[])){
 const k=norm(a.text);bankTexts.set(k,[...(bankTexts.get(k)??[]),it.id]);
}

const report=candidates.map((item)=>{
 const checks=[];
 const reasons=[];
 const hashOk=sha(item)===expected.get(item.id);
 checks.push({check:"HASH",ok:hashOk});
 if(!hashOk)reasons.push("HASH_MISMATCH");
 const optOk=Array.isArray(item.options)&&item.options[item.answerIndex]===item.expected&&new Set(item.options).size===item.options.length;
 checks.push({check:"OPCIONES",ok:optOk});
 if(!optOk)reasons.push("OPCIONES_INCOHERENTES");
 const formulaOk=typeof item.formula==="string"&&item.formula.replace(/\s+/g,"").endsWith("="+String(item.expected).replace(/\s+/g,""));
 checks.push({check:"FORMULA",ok:formulaOk});
 if(!formulaOk)reasons.push("FORMULA_INCOHERENTE");
 const assertions=(item.assertions??[]).map((a)=>{
  let c=null,error=null;
  try{c=claim(a.text);}catch(e){error=e.message;}
  if(!c)return {text:a.text,declared:a.truth,kind:"NO_VERIFICABLE",computed:null,error,ok:false};
  const statedStr=c.detail.stated;
  if(statedStr==null)return {text:a.text,declared:a.truth,kind:c.kind,computed:show(c.value),stated:null,error:"sin valor declarado",ok:false};
  const stated=val(statedStr);
  const truth=show(stated)===show(c.value);
  const sameTruth=truth===a.truth;
  const explanation=item.assertionExplanations?.[a.text]??"";
  const numbers=explanation.match(/-?\d+(?:\/\d+)?/g)??[];
  const explanationOk=explanation.length>0&&(numbers.includes(show(c.value))||numbers.includes(show(c.value).replace(/^-/,""))||(c.value.d!==1n&&numbers.includes(String(c.value.n))));
  return {text:a.text,declared:a.truth,kind:c.kind,computed:show(c.value),stated:show(stated),claim_true:truth,
   truth_matches:sameTruth,explanation_value_present:explanationOk,detail:c.detail,
   ok:sameTruth&&explanationOk};
 });
 const assertionsOk=assertions.every(a=>a.ok);
 checks.push({check:"AFIRMACIONES",ok:assertionsOk,detail:assertions});
 if(!assertionsOk)reasons.push("AFIRMACION_NO_VERIFICADA");
 const dup=assertions.filter(a=>{const ids=bankTexts.get(norm(a.text))??[];return ids.some(id=>id!==item.id);}).map(a=>a.text);
 checks.push({check:"DUPLICADO_VISIBLE",ok:dup.length===0,detail:dup});
 if(dup.length)reasons.push("DUPLICADO_VISIBLE");
 return {id:item.id,hash:sha(item),level:item.level,mode:item.mode,modeOperation:item.modeOperation,
  prompt:item.prompt,expected:item.expected,options:item.options,answerIndex:item.answerIndex,
  assertions,checks,reason_codes:[...new Set(reasons)],verdict:reasons.length?"REVIEW":"PASS_CANDIDATE"};
});

const out={schema:1,scope:"MAT-ARIT-01",round:"R46",authority:"OBSERVATION_ONLY_NO_PASS_NO_REUSE",
 generated_by:"qa/certification/rdg/verify-r46-successors.mjs",
 criteria_revision:"7.9",policy_version:"8.0",
 totals:{candidates:report.length,assertions:report.reduce((n,r)=>n+r.assertions.length,0),
  pass_candidate:report.filter(r=>r.verdict==="PASS_CANDIDATE").length,
  review:report.filter(r=>r.verdict==="REVIEW").length},
 records:report};
console.log(JSON.stringify(out,null,1));
