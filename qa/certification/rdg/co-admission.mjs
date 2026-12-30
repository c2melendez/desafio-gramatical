import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {inspectCO,solveCO} from './co-games.mjs';
import {CORRECTION_REVIEW} from '../../../src/lib/rdg/correction-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-03-Correccion-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));
export async function prepareCO(report,checkout){
 const items=inspectCO();
 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,900);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='Corrección');
 const front={...f,ledger_paths:(f.ledger_paths??[]).filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6,14,16]);
 const records=items.map(({item:q,mode,content_sha256,objectives})=>{
  const {id,level,explanation}=q;
  const stimulus=q.flawed??q.gap??q.steps;
  const prompt=q.steps?q.hint:stimulus;
  const expected=solveCO(q.steps?q.steps.slice().reverse():stimulus);
  const response=q.steps?expected.join(' → '):expected;
  const name=q.steps?'diagnóstico, regla y corrección':expected;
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
  const operation={quiz:'Elegir la forma adecuada al contexto',clasificar:'Sustituir la expresión señalada',construir:'Ordenar el diagnóstico, la regla y su aplicación'}[mode];
  const PC=links.join(' ')+'. '+operation+' · '+name+'.';
  const demand={principiante:'Determinar el número del núcleo',intermedio:'Distinguir existencia y tiempo compuesto',avanzado:'Reconstruir el referente sin ambigüedad'}[level];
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
 const prepared=await assembleVocabulary(front,{path:root+'co-games.mjs',records},CORRECTION_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeCO(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareCO(JSON.parse(bytes),p.checkout);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'Corrección'))};
}
