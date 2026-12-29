// 7.11 · Ningún resultado de CI decide una admisión. Reconstrucción del
// expediente por ID desde estímulo, selección, testigos y decisión firmemente fijada.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {reviewVocabulary} from './vocabulary-r252-review.mjs';
import {confirmR244Browser} from './main-idea-r244.mjs';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-01-Vocabulario-R252-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));

export function confirmVocabulary(report,checkout,items,inference=false){
 const triple=x=>x.item.sourceContrast&&(!inference||x.item.id.startsWith('m3-'));
 const triples=items.filter(triple);
 const ordinary=items.filter(x=>!triple(x)).map(x=>inference&&x.item.sourceContrast?{...x,item:{...x.item,options:x.item.sourceContrast.options}}:x);
 assert.equal(triples.length,inference?50:29);
 assert.equal(report.records.length,items.length*2);
 const ids=new Set(ordinary.map(r=>r.item.id));
 const paths=confirmR244Browser({...report,records:report.records.filter(r=>ids.has(r.id))},checkout,ordinary);
 for(const {item:q,expected,content_sha256} of triples){
  const rows=report.records.filter(r=>r.id===q.id);
  assert.deepEqual(rows.map(r=>r.profile).sort(),['desktop','mobile']);
  const key=q.sourceContrast.options.indexOf(expected);
  assert.equal(key,q.answer);
  const wanted=q.sourceContrast.options.map((o,option)=>({option,correct:o===expected,incorrectSource:null}));
  for(const incorrectSource of 'ABC')wanted.push({option:key,correct:false,incorrectSource});
  for(const r of rows){
   assert.equal(r.engine,'chromium');
   assert.equal(r.viewport.width,r.profile==='desktop'?1365:390);
   assert.ok(r.version&&r.content_sha256===content_sha256,q.id);
   assert.deepEqual(r.paths,wanted,q.id);
  }
  paths.set(q.id,rows.reduce((n,r)=>n+r.paths.length,0));
 }
 assert.equal(paths.size,inference?450:414);
 return paths;
}

export async function prepareVC(report,checkout){
 const {items}=reviewVocabulary();
 const paths=confirmVocabulary(report,checkout,items);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.r252_selection_path);
 const front={...f,ledger_paths:f.ledger_paths.filter(p=>p!==ledger)};
 assert.equal(front.ledger_paths.length,2);
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6,13]);
 const evidence=new Map(json(front.r252_path).records.map(r=>[r.id,r]));
 const unique=new Set();
 const records=items.map(({item:q,mode,content_sha256,expected,objectives})=>{
  const id=q.id, prior=evidence.get(id);
  assert.equal(prior.candidate,content_sha256,id);
  if(prior.before===content_sha256)assert.ok(q.id.startsWith("m3-")&&mode!=="quiz",id);
  const cell=plan.games.find(c=>c.level===q.level&&c.mode===mode);
  const links=objectives.map(o=>{
   assert.ok(cell.objective_ids.includes(o),id+' '+o);
   return plan.objectives.find(x=>x.id===o).operation;
  });
  const statements=mode==='clasificar',quiz=mode==='quiz';
  const prompt=quiz?q.question:statements?q.claims.map(c=>c.text).join(' / '):q.order.hint;
  const response=quiz?expected:expected.join(' → ');
  const explanation=quiz?q.explanation:statements?q.claims.map(c=>c.explanation).join(' '):q.order.explanation;
  const choices=quiz?q.options:statements?q.claims.map(c=>c.text):[...q.order.parts,q.order.distractor];
  assert.equal(new Set(choices).size,statements?3:4,id);
  assert.ok(prompt.trim()&&response.trim()&&explanation.length>45&&q.passage.length>32,id);
  if(quiz){
   for(const size of [s=>s.length,s=>s.split(/\s+/).length]){
    const values=choices.map(size);
    assert.ok(values.filter(x=>x<=size(expected)).length>1&&values.filter(x=>x>=size(expected)).length>1,id);
   }
  }else if(statements){
   for(const c of q.claims)assert.ok(c.explanation.length>28&&c.text.trim(),id);
  }else assert.ok(!expected.includes(q.order.distractor)&&expected.every(t=>explanation.includes(t)),id);
  const sources=q.passage.split(/FUENTE [ABC]\n|CASO DE TRANSFERENCIA · /).map(x=>x.trim()).filter(Boolean);
  const identity=JSON.stringify([mode,...sources.slice().sort()]);
  assert.ok(!unique.has(identity),id);unique.add(identity);
  const operation=quiz?'Sustituir sin alterar el sentido':statements?'Separar dato de inferencia y lectura sin respaldo':'Reconstruir la relación entre pista y sentido';
  const PC=operation+'. '+links.join(' ')+' Transferencia sin ayuda en '+q.title+'.';
  const demand={principiante:'Localizar una pista concreta y elegir el uso cotidiano',intermedio:'Delimitar la acepción por contraste o condición',avanzado:'Distinguir el alcance y los matices de términos abstractos'}[q.level];
  const n=paths.get(id);
  assert.equal(n,statements||q.sourceContrast?14:8,id);
  const score=(reason,score=3)=>({reason,score});
  const rubric={
   A:score('Guía Pre-U UNAH 2026, pp. 6 y 13 · '+objectives.join(', ')+'. '+PC),
   B:score('Contraste independiente por indicios de «'+sources.join(' / ')+'» con una sola solución íntegra. '+response,4),
   C:score('Contraste de '+choices.length+' decisiones o fichas. '+choices.join(' · ')+'. Se conserva '+response+'. '+(q.sourceContrast?'Tres sentidos se fijan antes de elegir la combinación.':statements?'Se juzga cada afirmación en su propio contexto.':quiz?'No hay extremo único de caracteres ni de palabras en la clave.':'Se elimina '+q.order.distractor+'.')),
   D:score('La instrucción se resuelve con '+sources.length+' contexto(s). '+prompt),
   E:score('La devolución compara la elección con la evidencia local. '+explanation),
   F:score(q.level+' · '+demand+'. '+operation+' en '+q.title+'. '+links.join(' ')),
   G:score('Consolidación paramétrica de '+operation.toLowerCase()+'. '+q.title+'. Combinación contrastada sin permutar fuentes. '+sources.join(' / ')),
   H:score('Chromium a 1365 y 390 px. '+n+' recorridos de '+id+' con respuesta, corrección y explicación. Prueba técnica sin observación humana.')
  };
  return {id,mode,content_hash:content_sha256,objective_ids:objectives,sourceIds:q.sourceIds,PC,rubric,oracle_status:'VERIFIED',decision:'APTO',family:({2:'m2',3:'m3'})[q.sourceIds?.length]??'base',prompt,response,explanation};
 });
 const prepared=await assembleVocabulary(front,{path:front.r252_path,records});
 assert.equal(prepared.native_index.counts.reusable,36);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,414);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeVC(data){
 const {publication_evidence:p,identity,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 assert.equal(data.criteria_revision,'7.11');
 assert.equal(data.scope,'ESPANOL-01');
 assert.equal(data.c09,'OPEN');
 assert.equal(identity.play,p.checkout);
 assert.match(identity.paa,/^[a-f0-9]{40}$/);
 assert.equal(identity.collisions,0);
 assert.ok(identity.question_bank>0&&identity.game_bank>0);
 assert.equal(identity.observations.length,450);
 assert.equal(new Set(identity.observations.map(x=>x.stimulus_sha256)).size,450);
 assert.equal(data.queue_checkout,p.checkout);
 assert.equal(h.checkout,p.checkout);
 assert.equal(h.artifact,p.artifact);
 assert.equal(h.run,p.production_ci);
 assert.equal(h.job,p.browser_job);
 assert.equal(h.artifact_digest,'sha256:'+p.artifact_sha256);
 assert.equal(h.artifact_name,'m4-real-browser-privacy-accessibility');
 for(const key of ['queue_sha256','pages_artifact_sha256'])assert.match(p[key],/^[a-f0-9]{64}$/);
 for(const key of ['queue_artifact','pages_artifact'])assert.ok(Number.isSafeInteger(p[key])&&p[key]>0);
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareVC(JSON.parse(bytes),p.checkout);
 const witnesses=new Map(identity.observations.map(r=>[r.id,r]));
 assert.equal(witnesses.size,450);
 for(const e of prepared.native_index.entries){
  assert.equal(witnesses.get(e.id)?.content_sha256,e.live_content_sha256);
  assert.match(witnesses.get(e.id).stimulus_sha256,/^[a-f0-9]{64}$/);
 }
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,414);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 const result=materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows));
 return {...data,...result};
}
