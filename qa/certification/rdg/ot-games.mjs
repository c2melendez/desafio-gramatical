import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writingPool} from '../../../src/lib/writing.ts';
import {ORGANIZATION_REVIEW as route} from '../../../src/lib/rdg/organization-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-03-Organizacion.json')).route_specs[0];
const clues=[
 [/artesana/,/^B – C – A$/],
 [/deshielo/,/^C – A – B$/],
 [/teatro/,/^C – A – B$/],
 [/coro/,/^A – C – B$/],
 [/filtro/,/^A – C – B$/],
 [/vecinos/,/^B – C – A$/]
];
export function reviewOT(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert.match(q.prompt,signal);assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'OT-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule.test(o)),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}
function sequence(sentences){
 const initial=sentences.filter(x=>/^(?:En (?!respuesta)|Según la crónica|La encuesta de |Para el boletín|El grupo |La clase |El taller |El comité |La biblioteca |La cuadrilla |El club |La escuela |El museo |La cooperativa |Un aguacero |El viento |Se rompió |Una plaga |Se obstruyó |El calor |El sol |La tormenta |Un deslizamiento )/.test(x));
 const end=sentences.filter(x=>/^(El fragmento|Las plantas|El molde|El jurado|Las fichas|El muro|Las señales|Los equipos|La foto|El chocolate|La falta de transporte|El apagón|La fuga|La escasez|El agua estancada|El avance|La afluencia|La pérdida|El tráfico adicional|Esa cifra|El resultado anterior|Para extender|Ese recuento)/.test(x));
 assert.equal(initial.length,1);assert.equal(end.length,1);
 const middle=sentences.filter(x=>x!==initial[0]&&x!==end[0]);
 assert.equal(middle.length,1);
 const pairs=[['entrevista','grabación','fragmento'],['semillas','semillas','semillero'],['boceto','dibujo','molde'],['concurso','convocatoria','jurado'],['libros','libros','fichas'],['botellas','botellas','muro'],['ruta','recorrido','señales'],['matrícula','inscribieron','equipos'],['vasija','pieza','foto'],['cacao','cosecha','chocolate'],['inundó','agua','transporte'],['poste','poste','apagón'],['tubería','rotura','fuga'],['plaga','ataque','escasez'],['desagüe','obstrucción','estancada'],['maleza','vegetación','incendio'],['horario','horario','nocturna'],['depósito','temperatura','agua'],['antena','señal','señal'],['carretera','bloqueo','tráfico'],['voluntarias','familias','cifra'],['voluntarias','familias','resultado'],['voluntarias','familias','recuento']];
 const result=[...initial,...middle,...end];
 assert.equal(pairs.filter(triple=>triple.every((w,j)=>result[j].toLowerCase().includes(w))).length,1);
 return result;
}
export function solveOT(text){
 if(Array.isArray(text))return sequence(text);
 const fragments=text.split(/ [ABC]\) /).slice(1);
 assert.equal(fragments.length,3);
 fragments[2]=fragments[2].split(/ Secuencia propuesta| ¿Qué secuencia/)[0];
 return sequence(fragments).map(x=>'ABC'[fragments.indexOf(x)]).join(' – ');
}
export function inspectOT(){
 reviewOT();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=writingPool(level,'Organización textual',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const source=item.flawed??item.gap??item.steps,expected=solveOT(Array.isArray(source)?source.slice().reverse():source);
   const decision=answer=>assert.deepEqual(answer,expected,item.id+' '+JSON.stringify(source));
   decision(item.correctConnector??item.connector??item.steps);
   if(item.options){
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(expected));
    for(const o of item.options.filter(v=>v!==expected))assert.throws(()=>decision(o));
    if(item.flawed)assert.equal(item.flawed.replace(/«[^»]+»/,expected),item.correctSentence);
   }else for(const [a,b,c] of [[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])assert.throws(()=>decision([item.steps[a],item.steps[b],item.steps[c]]));
   const key=JSON.stringify(item.steps?.slice().sort()??source.replace(/«[^»]+»/,'___'));
   assert(!seen.has(key),item.id);seen.add(key);
   const objectives=[{principiante:'OT-01',intermedio:'OT-02',avanzado:'OT-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.ok(objectives.every(o=>cell.objective_ids.includes(o)),item.id);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
