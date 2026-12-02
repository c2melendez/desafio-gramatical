// Review of exact visible assertions and causal feedback. No automatic PASS.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluateVisibleB} from './operations-b-executor.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const need=(v,m)=>{if(!v)throw Error(m)};
export const R167_SOURCE='qa/certification/rdg/evidence/MAT-ARIT-01-R167-classification-CE.json';
export function operationsR167Receipts(index,models,context,prior,read=p=>readFileSync(p)){
 const bytes=read(R167_SOURCE),e=JSON.parse(bytes);
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R167 context');
 need(e.authority==='INDIVIDUAL_CLASSIFICATION_CE_NO_PASS'&&e.scope===context.scope&&e.repository===context.repository&&e.criteria_revision===context.criteria_revision&&e.source.head==='bfc6a61a1f35a3955c67375d7cf759cda2e0c590'&&e.source.run===46818162242&&e.source.job===143244908899&&e.source.conclusion==='success'&&e.records.length===28&&new Set(e.records.map(r=>r.id)).size===28&&e.records.filter(r=>r.review.C).length===20&&e.new_pass===0,'R167 source mismatch');
 const byId=new Map(e.records.map(r=>[r.id,r])),ds=new Map(prior.records.map(r=>[r.id,r])),out=[];
 for(const x of index.entries){
  const r=byId.get(x.id),q=models.get(x.id),d=ds.get(x.id);
  if(!r||!q||!d||x.queue!=='REVISION_SEMANTICA'||x.live_content_sha256!==x.content_sha256||x.content_sha256!==r.hash||sha(JSON.stringify(q))!==r.hash)continue;
  if(d.criteria.B.oracle_status!=='VERIFIED'||d.criteria.G.status!=='ASSESSED_SUFFICIENT'||d.criteria.H.status!=='ASSESSED_SUFFICIENT')continue;
  need(q.mode==='clasificar'&&q.prompt===r.prompt&&JSON.stringify(q.assertions)===JSON.stringify(r.assertions)&&q.assertions.length===3&&q.assertions.every(a=>r.feedback[a.text]===q.assertionExplanations[a.text]&&typeof r.feedback[a.text]==='string'&&r.feedback[a.text].length>10),'R167 reviewed visible content differs '+r.id);
  const b=evaluateVisibleB(q);need(b.status==='VERIFIED'&&b.decisions.length===3,'R167 oracle changed '+r.id);
  for(const k of ['C','E']){
   if(!['MISSING','PARTIAL'].includes(d.criteria[k].status)||!r.review[k])continue;
   const reason=k==='C'?r.review.C+' Afirmaciones verificadas por separado: '+q.assertions.map(a=>a.text).join(' | '):r.review.E+' Feedback individual: '+q.assertions.map(a=>a.text+' → '+r.feedback[a.text]).join(' | ');
   out.push({receipt_id:x.id+':r167:'+k,id:x.id,content_sha256:r.hash,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion:k,kind:'INDIVIDUAL_CRITERION',score:3,reason,source_ref:R167_SOURCE,source_sha256:sha(bytes)});
  }
 }
 return out;
}
