import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {canonicalValue,solveVisiblePrompt} from './visible-operation-oracle.mjs';
const need=(x,m)=>{if(!x)throw Error(m)};
const sha=x=>createHash('sha256').update(x).digest('hex');
const blob=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
// Exact affine coefficients, not sampling. Reject nonlinear products, variable
// divisors and non-integral coefficient divisions. Valid for all integer □.
export function affine(src){
 const s=src.replace(/[−–—]/g,'-').replace(/\[/g,'(').replace(/\]/g,')').replace(/\s/g,''),t=s.match(/\d+|[□()+\-×÷]/g)??[];
 need(t.length&&t.join('')===s,'unsupported affine grammar');let i=0;
 const atom=()=>{const a=t[i++];if(a==='('){const v=sum();need(t[i++]===')','unclosed');return v;}if(a==='□')return [1n,0n];if(a==='-')return atom().map(x=>-x);need(/^\d+$/.test(a??''),'operand');return [0n,BigInt(a)];};
 const prod=()=>{let [a,b]=atom();while(['×','÷'].includes(t[i])){const op=t[i++],[c,d]=atom();if(op==='×'){need(a===0n||c===0n,'nonlinear');[a,b]=[a*d+b*c,b*d];}else{need(c===0n&&d!==0n&&a%d===0n&&b%d===0n,'unsupported divisor');[a,b]=[a/d,b/d];}}return [a,b];};
 const sum=()=>{let [a,b]=prod();while(['+','-'].includes(t[i])){const op=t[i++],[c,d]=prod(),sign=op==='+'?1n:-1n;[a,b]=[a+sign*c,b+sign*d];}return [a,b];};
 const v=sum();need(i===t.length,'trailing token');return v.map(String);
}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const p='qa/certification/rdg/evidence/MAT-ARIT-01-R138-R123-ABCDEF.json';
export function operationsR138Receipts(context,models,read=path=>readFileSync(path)){
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','scope');
 const bytes=read(p),e=JSON.parse(bytes);need(e.authority==='R138_INDIVIDUAL_REVIEW_NO_PASS'&&e.records.length===15&&new Set(e.records.map(x=>x.id)).size===15,'review cohort');
 for(const [file,d] of Object.entries(e.source_blobs))need(blob(read(file))===d,'prior evidence drift '+file);
 const b=JSON.parse(read('qa/certification/rdg/evidence/MAT-ARIT-01-R81-B-observed.json')),g=JSON.parse(read('qa/certification/rdg/evidence/MAT-ARIT-01-R134-R123-GH.json'));
 const receipts=[];
 for(const r of e.records){
  const q=models.get(r.id);if(!q||sha(JSON.stringify(q))!==r.hash)continue;
  const before=b.records.find(x=>x.id===r.id),gh=g.records.find(x=>x.id===r.id);
  need(before&&before.content_hash===r.predecessor_hash&&before.B.oracle_status==='VERIFIED'&&gh?.content_sha256===r.hash&&q.prompt===r.prompt&&q.mode==='clasificar','identity '+r.id);
  need(q.assertions.length===3&&r.claims.length===3&&q.assertions.every((a,i)=>a.text===r.claims[i].text&&a.truth===r.claims[i].truth&&q.assertionExplanations[a.text]===r.claims[i].feedback),'exact reviewed claims '+r.id);
  const computed=[];
  for(const c of r.claims){
   if(c.target==='identity'){
    const m=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(c.text);need(m,'identity grammar');
    const left=affine(m[1]),right=affine(m[2]);need(eq(left,affine(c.correct_expression))&&eq(left,right)===c.truth,'affine truth '+r.id);computed.push({claim:c.text,left,right,truth:c.truth});
   }else{
    const d=before.decisions.find(x=>x.claim===c.text);need(d&&d.truth===c.truth&&d.computed===c.computed,'unchanged subdecision '+r.id);
    if(c.target==='value')need(solveVisiblePrompt(q.prompt).value===d.computed,'result oracle '+r.id);
    if(c.target==='independent-expression'){const m=/^En otro cálculo, la expresión (.+) vale ([-−]?\d+)\.$/.exec(c.text);need(m&&canonicalValue(m[1])===d.computed&&(canonicalValue(m[1])===canonicalValue(m[2]))===c.truth,'transfer oracle');}
    computed.push({claim:c.text,value:d.computed,truth:c.truth,prior_verified_subdecision:true});
   }
  }
  for(const k of 'ABCDEF'){const reason=k==='B'?'Tres decisiones independientes: '+JSON.stringify(computed)+'; verificación algebraica exacta y subdecisiones R81 sin cambio.':r.review[k];need(typeof reason==='string'&&reason.length>20,'missing individual reason');
   receipts.push({receipt_id:r.id+':r138:'+k,id:r.id,content_sha256:r.hash,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion:k,kind:'INDIVIDUAL_CRITERION',reason,score:k==='B'?4:3,source_ref:p,source_sha256:sha(bytes),...(k==='B'?{oracle_status:'VERIFIED'}:{})});
  }
 }
 return receipts;
}
