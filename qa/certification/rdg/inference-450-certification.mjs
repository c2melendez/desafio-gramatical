// Certificación técnica y de inventario de los 450 Juegos de Inferencias.
// Este instrumento no acredita PASS semántico, C09, revisión docente ni evidencia empírica.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {readingPool} from '../../../src/lib/reading.ts';
import {LEVELS} from '../../../src/lib/grammar.ts';

const MODES=['clasificar','quiz','construir'];
const TARGET={principiante:30,intermedio:50,avanzado:70};
const LEVEL_LABEL={principiante:'básico',intermedio:'intermedio',avanzado:'avanzado'};
const root=process.cwd();
const evidence='qa/certification/rdg/evidence/ESPANOL-01-Inferencias-Juegos-450-certification.json';

const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

const kinds={quiz:'quiz',clasificar:'detective',construir:'reconstruct'};
const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
function visible(item,mode){
 const task=mode==='quiz'?[item.question,...item.options.map(normalize).sort()]:
  mode==='clasificar'?item.claims.map(c=>normalize(c.text)).sort():item.order.parts.map(normalize).sort();
 return hash([mode,normalize(item.passage),...task]);
}

export function verifyItem(item,level,mode){
 assert.equal(item.level,level);
 assert.equal(item.subtopic,'Inferencias');
 assert.equal(typeof item.id,'string');
 assert.ok(item.id.length>0);
 assert.equal(typeof item.passage,'string');
 assert.ok(item.passage.trim().length>0);
 assert.ok(MODES.includes(mode));
 const kind=kinds[mode];
 if(kind==='quiz'){
  assert.ok(Array.isArray(item.options)&&item.options.every(x=>normalize(x)));
  assert.equal(item.options.length,4);
  assert.equal(new Set(item.options.map(normalize)).size,4);
  assert.ok(Number.isInteger(item.answer));
  assert.equal(new Set(item.options).size,4);
  assert.ok(item.answer>=0&&item.answer<4);
  assert.equal(typeof item.question,'string');
  assert.equal(typeof item.explanation,'string');
 }
 if(kind==='detective'){
  assert.equal(item.claims.length,3);
  assert.equal(new Set(item.claims.map(c=>normalize(c.text))).size,3);
  assert.ok(item.claims.every(c=>normalize(c.text)&&normalize(c.explanation)));
  assert.deepEqual([...new Set(item.claims.map(x=>x.tag))].sort(),['explicit','inference','unsupported']);
  for(const claim of item.claims){
   assert.equal(typeof claim.text,'string');
   assert.equal(typeof claim.explanation,'string');
  }
 }
 if(kind==='reconstruct'){
  assert.equal(item.order.parts.length,3);
  assert.equal(new Set(item.order.parts.map(normalize)).size,3);
  assert.ok(item.order.parts.every(part=>normalize(part)));
  for(const part of item.order.parts)assert.equal(typeof part,'string');
  assert.equal(typeof item.order.hint,'string');
  assert.equal(typeof item.order.explanation,'string');
 }
 assert.notEqual(kind,'unknown');
 return kind;
}

export function certifyInference450(){
 const records=[],seen=new Set(),passages=new Set();
 for(const level of LEVELS){
  for(const mode of MODES){
   const items=readingPool(level,'Inferencias',mode);
   assert.equal(items.length,TARGET[level],`Posiciones ${level}/${mode}`);
   items.forEach((item,position)=>{
    const kind=verifyItem(item,level,mode);
    const stimulus=visible(item,mode);
    assert.ok(!seen.has(stimulus),'Tarea visible duplicada '+item.id);
    seen.add(stimulus);passages.add(normalize(item.passage));
    records.push({
     id:item.id,
     level,
     level_es:LEVEL_LABEL[level],
     mode,
     position,
     kind,
     content_sha256:hash(item),
     visible_sha256:stimulus,
     identity_status:'DISTINCT_VISIBLE_TASK_REVIEW_MATERIAL',
     structural_status:'PASS_STRUCTURAL',
     semantic_status:'REVIEW_NO_PASS',
     b_status:'REVIEW',
     objective_ids:[],
     c09_status:'OPEN'
    });
   });
  }
 }
 assert.equal(records.length,450);
 const ids=new Set(records.map(r=>r.id));
 assert.equal(ids.size,450,'ID duplicado');
 const contentHashes=new Map();
 for(const r of records){
  const group=contentHashes.get(r.content_sha256)||[];
  group.push(r.id);
  contentHashes.set(r.content_sha256,group);
 }
 const duplicateHashGroups=[...contentHashes.values()].filter(g=>g.length>1).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.equal(duplicateHashGroups.length,0,'Huella material duplicada');

 const levels=Object.fromEntries(LEVELS.map(level=>[level,records.filter(r=>r.level===level).length]));
 assert.deepEqual(levels,{principiante:90,intermedio:150,avanzado:210});
 const modes=Object.fromEntries(MODES.map(mode=>[mode,records.filter(r=>r.mode===mode).length]));
 assert.deepEqual(modes,{clasificar:150,quiz:150,construir:150});

 const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',cwd:root}).trim();
 const index=records.map(({id,content_sha256})=>[id,content_sha256]);
 return {
  schema_version:'1.0',
  authority:'LOCAL_STRUCTURAL_CERTIFICATION_NO_PRODUCT_PASS',
  repository:'c2melendez/desafio-gramatical',
  checkout,
  scope:{area:'espanol',topic:'Comprensión lectora',subtopic:'Inferencias'},
  target:{basic:90,intermediate:150,advanced:210,total:450},
  summary:{
   positions:records.length,visible_tasks:seen.size,distinct_passages:passages.size,
   unique_ids:ids.size,
   duplicate_ids:records.length-ids.size,
   duplicate_hash_groups:duplicateHashGroups.length,
   pass_structural:records.length,
   pass_semantic:0,
   review_no_pass:records.length,
   c09:'OPEN'
  },
  levels,
  modes,
  duplicate_hash_groups:duplicateHashGroups,
  index_encoding:'[id,content_sha256] in level/mode/position order; level/mode counts are in summary',
  records,index
 };
}

export function negativeTests(){
 for(const mode of ['clasificar','construir']){
  const q=readingPool('principiante','Inferencias',mode).find(q=>q.options);
  assert.equal(verifyItem(q,q.level,mode),kinds[mode]);
  const broken=mode==='clasificar'?{...q,claims:[]}:{...q,order:{...q.order,parts:[]}};
  assert.throws(()=>verifyItem(broken,q.level,mode));
  assert.equal(visible(q,mode),visible({...q,id:'alias',options:q.options.slice().reverse()},mode));
 }
 const mutation={id:'negative-duplicate',level:'principiante',subtopic:'Inferencias',passage:'Texto',options:['a','b','c','d'],answer:0,question:'Pregunta',explanation:'Explicación'};
 assert.throws(()=>verifyItem({...mutation,options:['a','a','c','d']},'principiante','quiz'));
 const badDetective={id:'negative-tags',level:'principiante',subtopic:'Inferencias',passage:'Texto',claims:[
  {text:'Dato',tag:'explicit',explanation:'x'},
  {text:'Dato',tag:'explicit',explanation:'x'},
  {text:'Dato',tag:'unsupported',explanation:'x'}
 ]};
 assert.throws(()=>verifyItem(badDetective,'principiante','clasificar'));
 const badReconstruct={id:'negative-order',level:'principiante',subtopic:'Inferencias',passage:'Texto',order:{parts:['1','2'],hint:'x',explanation:'x'}};
 assert.throws(()=>verifyItem(badReconstruct,'principiante','construir'));
 return {duplicate_option:'REJECTED',duplicate_tag:'REJECTED',short_order:'REJECTED'};
}

if(process.argv[1]?.endsWith('inference-450-certification.mjs')){
 const report=certifyInference450();
 report.negative_tests=negativeTests();
 writeFileSync(evidence,JSON.stringify(report,null,2)+'\n');
 console.log('INFERENCES_450_CERTIFICATION '+JSON.stringify(report.summary));
}

import {inferenceContrast} from '../../../src/lib/inference-contrast.ts';
const witnesses=JSON.parse(readFileSync(new URL('./evidence/ESPANOL-01-Inferencias-contrast.json',import.meta.url)));
export function inferVisible(passage,options){
 const sources=passage.split(/(?:LECTURA [AB] — |FUENTE [ABC]\n)/).map(t=>t.trim()).filter(Boolean);
 const matches=sources.map(t=>{
  const h=createHash('sha256').update(t).digest('hex');
  const w=witnesses.find(x=>x.passage_sha256===h);
  assert.ok(w&&t.startsWith(w.cue)&&w.reason,'Fuente sin revisar '+t.slice(0,45));
  return w.conclusion;
 });
 assert.ok(matches.length);
 const found=options.filter(o=>matches.every(t=>normalize(o).includes(normalize(t))));
 assert.equal(found.length,1,'Inferencia ausente o ambigua');
 return found[0];
}
export function contrastReview(){
 const rows=[];
 for(const level of LEVELS)for(const q of readingPool(level,'Inferencias','quiz')){
  const item=inferenceContrast(q);
  const answer=inferVisible(item.passage,item.options.slice().reverse());
  assert.equal(item.options[item.answer],answer,item.id);
  for(const size of [s=>s.length,s=>s.trim().split(/\s+/).length]){
   const sorted=item.options.map(size).sort((a,b)=>a-b);
   assert.ok(sorted.slice(1,3).includes(size(answer)),item.id);
  }
  assert.throws(()=>inferVisible(item.passage,item.options.filter(x=>x!==answer)));
  assert.throws(()=>inferVisible(item.passage,[...item.options,answer]));
  rows.push({id:q.id,old:hash(q),candidate:hash(item),status:'REVIEW'});
 }
 return rows;
}
