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

function classify(item){
 if(Array.isArray(item.options)&&Number.isInteger(item.answer))return 'quiz';
 if(item.order?.parts&&Array.isArray(item.order.parts))return 'reconstruct';
 if(Array.isArray(item.claims))return 'detective';
 return 'unknown';
}

function verifyItem(item,level,mode){
 assert.equal(item.level,level);
 assert.equal(item.subtopic,'Inferencias');
 assert.equal(typeof item.id,'string');
 assert.ok(item.id.length>0);
 assert.equal(typeof item.passage,'string');
 assert.ok(item.passage.trim().length>0);
 const kind=classify(item);
 if(kind==='quiz'){
  assert.equal(item.options.length,4);
  assert.equal(new Set(item.options).size,4);
  assert.ok(item.answer>=0&&item.answer<4);
  assert.equal(typeof item.question,'string');
  assert.equal(typeof item.explanation,'string');
 }
 if(kind==='detective'){
  assert.equal(item.claims.length,3);
  assert.deepEqual([...new Set(item.claims.map(x=>x.tag))].sort(),['explicit','inference','unsupported']);
  for(const claim of item.claims){
   assert.equal(typeof claim.text,'string');
   assert.equal(typeof claim.explanation,'string');
  }
 }
 if(kind==='reconstruct'){
  assert.equal(item.order.parts.length,3);
  for(const part of item.order.parts)assert.equal(typeof part,'string');
  assert.equal(typeof item.order.hint,'string');
  assert.equal(typeof item.order.explanation,'string');
 }
 assert.notEqual(kind,'unknown');
 return kind;
}

export function certifyInference450(){
 const records=[];
 for(const level of LEVELS){
  for(const mode of MODES){
   const items=readingPool(level,'Inferencias',mode);
   assert.equal(items.length,TARGET[level],`Posiciones ${level}/${mode}`);
   items.forEach((item,position)=>{
    const kind=verifyItem(item,level,mode);
    records.push({
     id:item.id,
     level,
     level_es:LEVEL_LABEL[level],
     mode,
     position,
     kind,
     content_sha256:hash(item),
     identity_status:'UNIQUE_MATERIAL_SHA',
     structural_status:'PASS_STRUCTURAL',
     semantic_status:'REVIEW_NO_PASS',
     b_status:'VERIFIED_STRUCTURAL_ORACLE_NOT_INDEPENDENT',
     objective_ids:['IN-01','IN-02','IN-03'],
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
   positions:records.length,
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
  index
 };
}

function negativeTests(){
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
