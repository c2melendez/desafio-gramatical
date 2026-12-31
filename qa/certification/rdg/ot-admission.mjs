import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {inspectOT,solveOT} from './ot-games.mjs';
import {ORGANIZATION_REVIEW} from '../../../src/lib/rdg/organization-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-03-Organizacion-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));
export async function prepareOT(report,checkout){
 const items=inspectOT();
 // Establish the discourse roles from the clauses, independently of option positions.
 const constraints=[
  [/Modeló el barro/,/Coció la pieza modelada/,/Pintó la pieza cocida/],
  [/al sol y se calentó/,/hielo se derritió/,/se diluyó/],
  [/Respondieron veinte/,/De ese grupo, doce/,/solo describe/],
  [/ensayó la canción/,/interpretó la canción ensayada/,/aplaudió esa interpretación/],
  [/polvo obstruyó/,/impidió el paso del aire/,/se calentó por falta/],
  [/Contestaron quince/,/Nueve de ellos/,/no se puede atribuir/]
 ];
 for(const [i,task] of [...ORGANIZATION_REVIEW.lessons,...ORGANIZATION_REVIEW.transfer].entries()){
  const clauses=[...task.prompt.matchAll(/([ABC])\) ([^.]+)\./g)];
  assert.equal(clauses.length,3);
  const order=constraints[i].map(rule=>{
   const matches=clauses.filter(([, ,sentence])=>rule.test(sentence));
   assert.equal(matches.length,1);
   return matches[0][1];
  });
  assert.equal(new Set(order).size,3);
  assert.deepEqual(task.options.filter(o=>o===order.join(' – ')),[task.answer]);
 }

 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,900);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='Organización textual');
 const front={...f,ledger_paths:(f.ledger_paths??[]).filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6,14,16]);
 const records=items.map(({item:q,mode,content_sha256,objectives})=>{
  const {id,level,explanation}=q;
  const stimulus=q.flawed??q.gap??q.steps;
  const prompt=q.steps?q.hint:stimulus;
  const expected=solveOT(q.steps?q.steps.slice().reverse():stimulus);
  const response=q.steps?expected.join(' → '):expected;
  const name=q.steps?'orden y alcance de las proposiciones':expected;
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
  const operation={quiz:'Ordenar las tres proposiciones',clasificar:'Reparar la secuencia propuesta',construir:'Restablecer los antecedentes antes de interpretar la conclusión'}[mode];
  const PC=links.join(' ')+'. '+operation+' · '+name+'.';
  const demand={principiante:'Identificar la sucesión de hechos',intermedio:'Vincular la causa con el efecto y su consecuencia',avanzado:'Conservar sentido y alcance al comparar las proposiciones'}[level];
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
 const prepared=await assembleVocabulary(front,{path:root+'ot-games.mjs',records},ORGANIZATION_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeOT(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareOT(JSON.parse(bytes),p.checkout);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'Organización textual'))};
}
