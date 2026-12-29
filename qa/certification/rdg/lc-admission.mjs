// 7.11 · Ningún resultado de CI decide una admisión. Reconstrucción del
// expediente por ID desde estímulo, selección, testigos y decisión firmemente fijada.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {reviewLC} from './lc-review.mjs';
import {readingPool} from '../../../src/lib/reading.ts';
import {confirmR244Browser} from './main-idea-r244.mjs';
import {CRITICAL_REVIEW} from '../../../src/lib/rdg/critical-candidate.ts';
import {assembleVocabulary} from './vocabulary-r242.mjs';
import {materializeNativeDecisions,admitVocabularyPages} from './incremental-index.mjs';
const root='qa/certification/rdg/';
export const ledger=root+'evidence/ESPANOL-01-Lectura-critica-450-pass.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(readFileSync(file));

export function criticalItems(){
 const pools=new Map();
 return reviewLC().rows.map(({id,level,mode,hash:content_sha256,B})=>{
  assert.equal(B,'MATCH',id);
  const key=level+mode;
  if(!pools.has(key))pools.set(key,readingPool(level,'Lectura crítica',mode));
  const item=pools.get(key).find(q=>q.id===id);
  // inspect() already resolved the unique response from independent witnesses.
  const expected=mode==='quiz'?item.options[item.answer]:mode==='clasificar'?item.claims.map(c=>c.tag):item.order.parts;
  const objectives=mode==='clasificar'?['LC-01','LC-02']:mode==='quiz'?['LC-02']:['LC-02','LC-03'];
  if(item.sourceIds&&mode!=='construir')objectives.push('LC-03');
  return {item,mode,expected,objectives,content_sha256};
 });
}
export async function prepareLC(report,checkout){
 const items=criticalItems();
 const paths=confirmR244Browser(report,checkout,items,true);
 const f=json(root+'continuity-v244.json').fronts.find(r=>r.scope.subtopic==='Lectura crítica');
 const front={...f,ledger_paths:f.ledger_paths.filter(p=>p!==ledger)};
 const plan=json(front.plan_path).route_specs[0];
 assert.deepEqual(plan.sources[0].pages,[6]);
 const unique=new Set();
 const records=items.map(({item:q,mode,content_sha256,expected,objectives})=>{
  const id=q.id;
  const cell=plan.games.find(c=>c.level===q.level&&c.mode===mode);
  const links=objectives.map(o=>{
   assert.ok(cell.objective_ids.includes(o),id+' '+o);
   return plan.objectives.find(x=>x.id===o).operation;
  });
  const statements=mode==='clasificar',quiz=mode==='quiz';
  const prompt=quiz?q.question:statements?q.claims.map(c=>c.text).join(' / '):q.order.hint;
  const response=quiz?expected:expected.join(' → ');
  const explanation=quiz?(q.sourceContrast??q).explanation:statements?q.claims.map(c=>c.explanation).join(' '):q.order.explanation;
  const choices=quiz?(q.sourceContrast??q).options:statements?q.claims.map(c=>c.text):[...q.order.parts];
  assert.equal(new Set(choices).size,quiz?4:3,id);
  assert.ok(prompt.trim()&&response.trim()&&explanation.length>45&&q.passage.length>32,id);
  if(quiz){
   assert.equal(choices[q.answer],expected,id);
   }else if(statements){
   for(const c of q.claims)assert.ok(c.explanation.length>=28&&c.text.trim(),id);
  }else assert.ok(expected.length===3&&expected.every(t=>t.trim()),id);
  const sources=q.passage.split(/LECTURA [AB] — |FUENTE [ABC]\n|CASO DE TRANSFERENCIA · /).map(x=>x.trim()).filter(Boolean);
  const identity=JSON.stringify([mode,...sources.slice().sort(),...choices.slice().sort()]);
  assert.ok(!unique.has(identity),id);unique.add(identity);
  const operation=quiz?'Evaluar la suficiencia de la evidencia':statements?'Separar dato de inferencia y lectura sin respaldo':'Reconstruir la relación entre evidencia, contraste y conclusión';
  const PC=operation+'. '+links.join(' ')+' Transferencia sin ayuda en '+q.title+'.';
  const demand={principiante:'Localizar una pista concreta y descartar un supuesto',intermedio:'Delimitar la conclusión por contraste o condición',avanzado:'Distinguir el alcance y los límites de las fuentes'}[q.level];
  const n=paths.get(id);
  assert.equal(n,statements||(q.sourceContrast&&id.startsWith("m3-"))?14:8,id);
  const score=(reason,score=3)=>({reason,score});
  const rubric={
   A:score('Guía Pre-U UNAH 2026, p. 6 · '+objectives.join(', ')+'. '+PC),
   B:score('Contraste independiente por indicios de «'+sources.join(' / ')+'» con una sola solución íntegra. '+response,4),
   C:score('Contraste de '+choices.length+' decisiones o fichas. '+choices.join(' · ')+'. Se conserva '+response+'. '+(q.sourceContrast?'Cada fuente delimita la combinación.':statements?'Se juzga cada afirmación en su propio contexto.':quiz?'Las otras opciones alteran o exceden los indicios.':'El orden distingue evidencia, contraste y conclusión.'+'.')),
   D:score('La instrucción se resuelve con '+sources.length+' contexto(s). '+prompt),
   E:score('La devolución compara la elección con la evidencia local. '+explanation),
   F:score(q.level+' · '+demand+'. '+operation+' en '+q.title+'. '+links.join(' ')),
   G:score('Consolidación paramétrica de '+operation.toLowerCase()+'. '+q.title+'. Combinación contrastada sin permutar fuentes. '+sources.join(' / ')),
   H:score('Chromium a 1365 y 390 px. '+n+' recorridos de '+id+' con respuesta, corrección y explicación. Prueba técnica sin observación humana.')
  };
  return {id,mode,content_hash:content_sha256,objective_ids:objectives,sourceIds:q.sourceIds,PC,rubric,oracle_status:'VERIFIED',decision:'APTO',family:({2:'m2',3:'m3'})[q.sourceIds?.length]??'base',prompt,response,explanation};
 });
 const prepared=await assembleVocabulary(front,{path:root+'lc-review.mjs',records},CRITICAL_REVIEW);
 assert.equal(prepared.native_index.counts.reusable,0);
 assert.equal(prepared.native_index.counts.revalidation,0);
 assert.equal(prepared.native_dossiers.counts.SUBMIT_NATIVE_ADJUDICATION,450);
 return {...prepared,rows:new Map(items.map(x=>[x.item.id,x]))};
}

export async function materializeLC(data){
 const {publication_evidence:p,h_evidence:h,summary,decisions}=data;
 assert.equal(p.provider,'github-pages');
 assert.equal(p.revision_docente,p.checkout);
 const bytes=gunzipSync(Buffer.from(h.report_gzip,'base64'));
 assert.equal(hash(bytes),h.report_sha256);
 const prepared=await prepareLC(JSON.parse(bytes),p.checkout);
 const choices=new Map(decisions.map(d=>[d.id,d]));
 assert.equal(choices.size,450);
 for(const r of prepared.records){
  const d=choices.get(r.id);
  assert.equal(d.mode,r.mode);assert.equal(d.level,r.level);
  assert.equal(d.rubric_sha256,hash(JSON.stringify(r.rubric)),r.id);
  assert.equal(d.stimulus_sha256,hash(r.stimulus),r.id);
 }
 return {...data,...materializeNativeDecisions(prepared,decisions,p,summary,(...args)=>admitVocabularyPages(...args,prepared.rows,'Lectura crítica'))};
}
