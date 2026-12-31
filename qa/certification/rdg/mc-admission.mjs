import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {factorsGames,inspectFactor} from './factors-games.mjs';
import {FACTORS_REVIEW} from '../../../src/lib/rdg/factors-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/MATEMATICAS-01-MCD-MCM-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));
export async function prepareMC(report,checkout){
 const items=factorsGames().map(item=>({item,mode:item.mode,objectives:[item.family],content_sha256:hash(JSON.stringify(item))}));
 const proofs=[[18,24],[6,9],[4,10,35],[20,30],[8,12],[6,8,48]];
 [...FACTORS_REVIEW.lessons,...FACTORS_REVIEW.transfer].forEach((q,i)=>{
  const values=q.prompt.match(/\d+/g).map(Number);assert.deepEqual(values,proofs[i]);
  const [x,y,z]=values;
  let result=i%3?(z??0)+1:Math.min(x,y);
  if(i%3){while(result%x||result%y)result++}else{while(x%result||y%result)result--}
  assert.deepEqual(q.options.filter(v=>Number(v)===result),[q.answer]);
  assert.equal(q.id,'MC-'+(i<3?'A':'T')+(i%3+1));
  assert.deepEqual(q.objectiveIds,['MC-0'+(i%3+1)]);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
  for(const o of q.options)if(o!==q.answer)assert(q.errors[o]?.length>10);
 });
 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,900);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='MCD y MCM');
 const front={...f,ledger_paths:f.ledger_paths.filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[7]);
 const records=items.map(({item:q,mode,content_sha256,objectives})=>{
  const {id,level,prompt,explanation,family}=q;
  const cell=plan.games.find(c=>c.level===level&&c.mode===mode);
  assert.deepEqual(cell.objective_ids,objectives);
  const PC=cell.operation;
  const [sum,n,mean]=inspectFactor(q);
  const response=mode==='quiz'?String(mean):mode==='clasificar'?q.assertions.map(x=>x.truth?'Verdadero':'Falso').join(' / '):sum+' → '+mean;
  const challenge=mode==='quiz'?q.options.join(' / '):mode==='clasificar'?q.assertions.map(x=>x.text).join(' '):q.steps.map(x=>x.choices.join(' / ')).join(' → ');
  if(mode==='quiz')for(let j=1;j<4;j++)assert.throws(()=>inspectFactor({...q,answerIndex:(q.answerIndex+j)%4}));
  if(mode==='clasificar')for(const [j] of q.assertions.entries())assert.throws(()=>inspectFactor({...q,assertions:q.assertions.map((x,i)=>i===j?{...x,truth:!x.truth}:x)}));
  if(mode==='construir')for(const [j] of q.steps.entries())for(let k=1;k<4;k++)assert.throws(()=>inspectFactor({...q,steps:q.steps.map((x,i)=>i===j?{...x,answerIndex:(x.answerIndex+k)%4}:x)}));
  const observed=report.records.filter(x=>x.id===id);
  assert.deepEqual(observed.map(x=>x.profile).sort(),['desktop','mobile']);
  for(const x of observed){
   assert.deepEqual([x.candidate_hash,x.engine,x.mode,x.level,x.paths,x.new_pass],[content_sha256,'chromium',mode,level,2,0],id);
  }
  const score=(reason,score=3)=>({reason,score});
  const rubric={
   A:score('PHUMA-UNAH-2026, página física 7, operaciones con números reales. Divisores y múltiplos. '+family+' · '+PC),
   B:score(prompt+' Por enumeración de divisores o múltiplos comunes, con resultado intermedio '+sum+' y solución '+mean+'. Respuesta de la modalidad · '+response,4),
   C:score(challenge+' Solución única comprobada con mutaciones · '+response+'. '+q.formula),
   D:score(prompt+' '+challenge),
   E:score(explanation+' '+q.formula),
   F:score(level+' · '+q.operation+' · '+PC+' '+q.formula),
   G:score('Práctica de consolidación con datos propios · '+family+' · '+mode+'. '+prompt),
   H:score('M4 · Chromium a 1365 y 390 px · acierto, error, explicación y avance de '+id)
  };
  return {id,mode,content_hash:content_sha256,objective_ids:objectives,PC,rubric,oracle_status:'VERIFIED',decision:'APTO',family,prompt:prompt+' '+challenge,response,explanation};
 });
 const prepared=await assembleVocabulary(front,{path:root+'factors-games.mjs',records},FACTORS_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeMC(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareMC(JSON.parse(bytes),p.checkout);
 assert.equal(decisions.length,450);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'MCD y MCM'))};
}
