import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {inspectAX,solveAX} from './ax-games.mjs';
import {TEXT_ANALYSIS_REVIEW} from '../../../src/lib/rdg/textanalysis-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-01-TextAnalysis-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));
export async function prepareAX(report,checkout){
 const items=inspectAX();
 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,900);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='Análisis de textos');
 assert.equal(f?.rdg_status,'RDG_READY','Análisis de textos requiere contrato RDG_READY vigente');
 const front={...f,ledger_paths:(f.ledger_paths??[]).filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6]);
 const records=items.map(({item:q,mode,content_sha256,objectives})=>{
  const {id,level,passage:prompt}=q;
  const quiz=mode==='quiz',tags=mode==='clasificar';
  const name=solveAX(prompt,q.options);
  const expected=quiz?name:tags?q.claims.map(c=>c.tag):q.order.parts;
  const response=quiz?expected:expected.join(' → ');
  const explanation=quiz?q.explanation:tags?q.claims.map(c=>c.explanation).join(' '):q.order.explanation;
  assert.equal(hash(JSON.stringify(q)),content_sha256);
  assert.ok(explanation.length>20&&prompt.length>25,id);
  const cell=plan.games.find(c=>c.level===level&&c.mode===mode);
  const links=objectives.map(o=>{
   assert.ok(cell.objective_ids.includes(o),id);
   return plan.objectives.find(x=>x.id===o).operation;
  });
  const attempts=quiz?[0,1,2,3]:tags?[null,[0,1],[0,2],[1,1],[1,2],[2,1],[2,2]]:[[0,1,2],[1,0,2],[0,2,1],[2,1,0]];
  const paths=attempts.map(choice=>({choice,outcomes:tags?expected.map((_,i)=>choice?.[0]!==i):[quiz?q.options[choice]===expected:choice.every((x,j)=>q.order.parts[x]===expected[j])]}));
  assert.equal(paths.filter(r=>r.outcomes.every(Boolean)).length,1,id);
  const observed=report.records.filter(x=>x.id===id);
  assert.deepEqual(observed.map(x=>x.profile).sort(),['desktop','mobile']);
  for(const r of observed){
   assert.equal(r.content_sha256,content_sha256);
   assert.equal(r.mode,mode);
   assert(r.engine==='chromium'&&r.version&&r.viewport.width===(r.profile==='desktop'?1365:390));
   assert.deepEqual(r.paths,paths,id);
  }
  const challenge=(quiz?q.options:tags?q.claims.map(c=>c.text):expected).join(' / ');
  const operation={quiz:'Identificar la conclusión respaldada',clasificar:'Separar dato, inferencia y conjetura',construir:'Relacionar A con B y formular una conclusión'}[mode];
  const PC=links.join(' ')+'. '+operation+' · '+name+'.';
  const demand={principiante:'Distinguir el propósito de los ejemplos',intermedio:'Reconocer la recomendación pese a la concesión',avanzado:'Separar variación observada de causa'}[level];
  const score=(reason,score=3)=>({reason,score});
  const rubric={
   A:score('Guía PRE-U UNAH 2026, p. física 6 · '+objectives.join(', ')+'. '+PC),
   B:score('Indicio del enunciado: '+prompt+' → '+name+' → '+response,4),
   C:score(challenge+'. Se conserva únicamente la solución completa '+response+'. '+explanation),
   D:score(operation+'. '+prompt),
   E:score(explanation),
   F:score(level+' · '+demand+'. '+operation+' · '+name),
   G:score('Variante controlada de '+objectives.join("+")+' · '+mode+'. '+prompt+' '+challenge),
   H:score('Chromium a 1365 y 390 px. '+(2*attempts.length)+' recorridos de '+id+' con verificación de elecciones y explicación.')
  };
  return {id,mode,sourceIds:q.sourceIds,content_hash:content_sha256,objective_ids:objectives,PC,rubric,oracle_status:'VERIFIED',decision:'APTO',family:objectives.join("+")+"-"+mode,prompt:prompt+' '+challenge,response,explanation};
 });
 const prepared=await assembleVocabulary(front,{path:root+'ax-games.mjs',records},TEXT_ANALYSIS_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeAX(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 const f=json(root+'continuity-v244.json').fronts.find(f=>f.scope.subtopic==='Análisis de textos');
 const contract=json(f.contract_path),gate=contract.gate_evidence;
 assert.equal(contract.status,'RDG_READY');
 assert.equal(gate.tested_sha,p.checkout);
 assert.equal(gate.pages_sha,p.checkout);
 assert.equal(gate.ci_run,p.production_ci);
 assert.equal(gate.browser_artifact_sha256,p.artifact_sha256);
 assert.equal(gate.pages_run,p.pages_run);
 assert.equal(gate.pages_deploy_job,p.pages_deploy);
 const receipt=json(contract.evidence_ref);
 assert.equal(receipt.native_pages.marker,p.checkout);
 assert.equal(receipt.native_pages.digest,p.pages_artifact_sha256);
 assert.equal(receipt.records.length,4);
 assert.equal(new Set(receipt.records.map(x=>x.engine+'-'+x.profile)).size,4);
 for(const r of receipt.records)assert(r.scope==='textanalysis'&&r.guided===3&&r.transfer===3&&r.resume&&!r.answerPersistence);
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareAX(JSON.parse(bytes),p.checkout);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'Análisis de textos'))};
}
