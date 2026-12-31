import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {inspectEA,solveEA} from './ea-games.mjs';
import {ELISION_REVIEW} from '../../../src/lib/rdg/elision-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-03-Elision-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));
export async function prepareEA(report,checkout){
 const items=inspectEA();
 // Recalcular el dato editado en las secuencias, además de ordenar sus pasos.
 for(const {item:q} of items)if(q.steps){
  const [first,draft,revision]=q.steps;
  const quoted=s=>s.match(/«([^»]+)»/)[1];
  let answer;
  if(q.level==='principiante'){
   answer=quoted(first);
   assert.equal(quoted(draft),answer);
   const unique=draft.split('junto con ')[1].slice(0,-1);
   assert.notEqual(quoted(unique),answer);
   assert(q.explanation.includes(unique));
  }else if(q.level==='intermedio'){
   const facts=first.split(' indica ')[1].slice(0,-1).split(', ');
   const present=draft.split(' incluye ')[1].slice(0,-1).split(' y ');
   assert.equal(new Set(facts).size,4);assert.equal(new Set(present).size,3);
   const missing=facts.filter(f=>!present.includes(f));
   assert.equal(missing.length,1);answer=missing[0];
  }else{
   answer=solveEA(first);
   assert(draft.includes('«todos»'));
  }
  assert.equal(quoted(revision),answer);
  assert(q.explanation.includes(answer)&&!q.explanation.includes('otras opciones'));
 }
 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,900);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='Elisión y adición');
 assert.equal(f?.rdg_status,'RDG_READY','Elisión y adición requiere contrato RDG_READY vigente');
 const front={...f,ledger_paths:(f.ledger_paths??[]).filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6,14,16]);
 const records=items.map(({item:q,mode,content_sha256,objectives})=>{
  const {id,level,explanation}=q;
  const stimulus=q.flawed??q.gap??q.steps;
  const prompt=q.steps?q.hint+' '+q.steps.join(' '):stimulus;
  const expected=solveEA(q.steps?q.steps.slice().reverse():stimulus);
  const response=q.steps?expected.join(' → '):expected;
  const name=q.steps?'fuente, borrador y edición justificada':expected;
  assert.equal(hash(JSON.stringify(q)),content_sha256);
  assert.ok(explanation.length>40&&prompt.length>25,id);
  const cell=plan.games.find(c=>c.level===level&&c.mode===mode);
  const links=objectives.map(o=>{
   assert.ok(cell.objective_ids.includes(o),id);
   return plan.objectives.find(x=>x.id===o).operation;
  });
  const attempts=q.steps?[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]:[0,1,2,3];
  const paths=attempts.map(choice=>({choice,outcomes:[q.steps?choice.every((x,j)=>q.steps[x]===expected[j]):q.options[choice]===expected]}));
  assert.equal(paths.filter(r=>r.outcomes[0]).length,1,id);
  const observed=report.records.filter(x=>x.id===id);
  assert.deepEqual(observed.map(x=>x.profile).sort(),['desktop','mobile']);
  for(const r of observed){
   assert.equal(r.content_sha256,content_sha256);
   assert.equal(r.mode,mode);
   assert(r.engine==='chromium'&&r.version&&r.viewport.width===(r.profile==='desktop'?1365:390));
   assert.deepEqual(r.paths,paths,id);
  }
  const challenge=q.steps?q.steps.join(' / '):q.options.join(' / ');
  const operation={quiz:'Elegir la edición solicitada',clasificar:'Corregir la propuesta sin alterar el dato',construir:'Ordenar fuente, problema y corrección'}[mode];
  const PC=links.join(' ')+'. '+operation+' · '+name+'.';
  const demand={principiante:'Suprimir solo el dato repetido',intermedio:'Reponer el dato omitido según la ficha',avanzado:'Limitar la afirmación a la muestra y recuperar ambas cifras'}[level];
  const score=(reason,score=3)=>({reason,score});
  const rubric={
   A:score('Guía PRE-U UNAH 2026, pp. físicas 6, 14 y 16 · '+objectives.join(', ')+'. '+PC),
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
 const prepared=await assembleVocabulary(front,{path:root+'ea-games.mjs',records},ELISION_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeEA(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 const f=json(root+'continuity-v244.json').fronts.find(f=>f.scope.subtopic==='Elisión y adición');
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
 for(const r of receipt.records)assert(r.scope==='elision'&&r.guided===3&&r.transfer===3&&r.resume&&!r.answerPersistence);
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareEA(JSON.parse(bytes),p.checkout);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'Elisión y adición'))};
}
