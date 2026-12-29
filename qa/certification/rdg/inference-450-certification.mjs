// Certificación técnica y de inventario de los 450 Juegos de Inferencias.
// Este instrumento no acredita PASS semántico, C09, revisión docente ni evidencia empírica.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {readingPool,readingPoolR243} from '../../../src/lib/reading.ts';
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
 const task=mode==='quiz'?[item.question,...(item.sourceContrast??item).options.map(normalize).sort()]:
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
const witnesses=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Inferencias-contrast.json'));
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
 for(const level of LEVELS)for(const q of readingPoolR243(level,'Inferencias','quiz')){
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

import {buildBatches} from './production-batches.mjs';
const claims=`La biblioteca amplía|Más estudiantes|La biblioteca ya;Las macetas|La luz|El grupo con más;Reciclaje registró|Reciclaje recibió|La feria recibió;La caja|Algunos alumnos|Los ocho;El centro cultural|Podría organizarse|Habrá funciones;El pan integral|La panadería|La mayoría;Se fotografiaron|La inspección|Todas las;Doce familias|Una visita|Las doce;La nubosidad|Una nueva jornada|Todos los;Los vecinos|La señalización|La municipalidad;El promedio|El centro A|Los clubes;Norte pasó|Los dispositivos|En los tres;Dos testimonios|Contrastar|El museo;El distrito|Parte del incremento|La ampliación;Química|Algunas personas|La feria;Una parcela|El mayor total|La técnica;La encuesta recibió|Las entrevistas en|Los resultados;Las fotografías|La perspectiva|La calle;Se abrió|El aumento|El carril;El comedor|La reducción|Cada comida;Las entrevistas discrepan|Los documentos|Se demostró;Las reseñas|Una lectura|Solo una;Los nuevos|Una parte|Cada alerta;Los colegios|Un indicador|Los partidos;La ruta tenía|El trayecto|La ruta con;El grupo con tutorías|La diferencia de cambios|Las tutorías;El número|Parte del aumento|Cada aviso;Se examinaron|La combinación|El resumen;Los participantes|Las diferencias de partida|La tutoría;Los hospitales|Una definición|La tasa mayor;La encuesta utilizó|El perfil|El número de resp;Las regiones|El ajuste|Las tasas;Se encontraron|Las diferencias me|Todos los estudios;Se utilizaron|La calibración|La diferencia de m;Setenta|El abandono|Los ausentes;La carta|Las actas|El anonimato;Hubo diferencias|Las barreras|La mejora media;Las tarifas|Parte del ahorro|Toda reducción;Las encuestas|La redacción|La diferencia prue;Los pronósticos|Cambios en los|Los cultivos;Algunos grupos|El promedio|Todas las personas;Las muestras|Las mediciones|Las cinco;El informe|La falta|Todos los efectos;Se analizaron|El contraste|La fuente;Se observaron|Las obras pudieron|Las obras explica`.split(';').map(x=>x.split('|'));
const conclusions='sin asegurar|puede explicar|impide cerrar|pudo favorecer|pudo favorecer|pudieron despertar|posible nido|pudo reducir|posible preferencia|pudieron atraer|no aísla|compatible con|cotejar|pudieron influir|pudo llevar|puede explicar|podrían diferir|pueden diferir|por separado|varias medidas|pudieron facilitar|podrían resolver|pueden influir|pudieron incentivar|pueden afectar|limita la interpretación|pudieron variar|debe ponderarse|sin un aumento|limita la generalización|podría modificar|impiden aislar|requieren equivalencia|impiden comparar|pueden afectar|puede explicar|puede limitar|sin mayor eficiencia|puede sesgar|puede explicar|no representan|dependen de|puede ocultar|permitiría|puede alterar'.split('|');
export function reviewInferences(){
 const items=[],tasks=[];
 for(const level of LEVELS)for(const mode of MODES){
  const raw=readingPoolR243(level,'Inferencias',mode),base=raw.filter(q=>!q.sourceIds);
  const index=r=>({principiante:0,intermedio:10,avanzado:25})[level]+base.indexOf(r);
  for(const [i,item] of readingPool(level,'Inferencias',mode).entries()){
   const {id,passage}=item,prior=hash(raw[i]),h=hash(item);
   assert.equal(id,raw[i].id);assert.notEqual(prior,h);
   const texts=passage.split(/(?:LECTURA [AB] — |FUENTE [ABC]\n)/).map(t=>t.trim()).filter(Boolean);
   const refs=texts.map(t=>base.find(r=>r.passage.trim()===t));
   assert.deepEqual(refs.map(r=>r?.id),item.sourceIds??[id],id);
   let expected;
   if(mode==='quiz'){
    const options=(item.sourceContrast??item).options;
    expected=inferVisible(passage,options.slice().reverse());
    assert.equal(options[item.answer],expected,id);
   }else if(mode==='clasificar'){
    expected=item.claims.map(({text})=>{
     const matches=refs.flatMap(r=>claims[index(r)].flatMap((s,j)=>r.claims.some(c=>c.text.startsWith(s)&&text.endsWith(c.text))?[j]:[]));
     assert.equal(matches.length,1,id+' '+text);
     return ['explicit','inference','unsupported'][matches[0]];
    });
    assert.deepEqual(item.claims.map(c=>c.tag),expected,id);
   }else{
    const tiles=[item.order.distractor,...item.order.parts].reverse();
    const last=tiles.filter(t=>t.includes(conclusions[index(refs.at(-1))]));
    assert.equal(last.length,1,id);
    expected=[refs[0].order.parts[0],(refs[1]??refs[0]).order.parts[1],last[0]];
    assert.deepEqual(item.order.parts,expected,id);
    assert.equal(new Set(tiles).size,4);
   }
   const objectives=mode==='clasificar'?['IN-01','IN-03']:['IN-02','IN-03'];
   items.push({item,mode,content_sha256:h,expected,objectives,prior});
   tasks.push({id,scope:'ESPANOL-01',hash:h,family:mode+'-'+level,stage:'COMPLETE_CRITERIA',criteria:['A','C','D','E','F','G','H']});
  }
 }
 const plan=buildBatches(tasks,450);
 assert.equal(plan.unique_ids,450);assert.equal(plan.batches.length,9);
 return {items,plan,new_pass:0};
}
