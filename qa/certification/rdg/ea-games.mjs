import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writingPool} from '../../../src/lib/writing.ts';
import {ELISION_REVIEW as route} from '../../../src/lib/rdg/elision-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-03-Elision.json')).route_specs[0];
const clues=[
 [/gratuita/,/^Sin costo$/],
 [/linterna obligatoria/,/^Lleva una linterna$/],
 [/doce participantes/,/^Siete de doce eligieron pintura$/],
 [/principiantes/,/^Para quienes empiezan$/],
 [/veinte minutos/,/^durante veinte minutos$/],
 [/quince bicicletas/,/^Nueve de las quince revisadas necesitaban frenos nuevos$/]
];
export function reviewEA(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert.match(q.prompt,signal);assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'EA-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule.test(o)),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}

export function solveEA(text){
 if(Array.isArray(text)){
  const order=[/^(El aviso|La ficha|En el )/,/^(El borrador|El anuncio|El titular)/,/^(Se elimina|Para completar|Se sustituye)/];
  return order.map(rule=>{const matches=text.filter(t=>rule.test(t));assert.equal(matches.length,1);return matches[0]});
 }
 if(text.startsWith('El aviso')){
  const clue=text.match(/\[([^\]]+)\]/)[1];
  const parts=text.split('Borrador adicional: ')[1].split('. ¿')[0].split(' | ');
  const dupes=parts.filter(t=>t===clue);assert.equal(dupes.length,1);return dupes[0];
 }
 if(text.startsWith('Ficha del')){
  const [ref,message]=text.split('. Aviso: ');
  const known=message.split('. ¿')[0].split(' | ');
  const missing=ref.slice(ref.indexOf(': ')+2).split(' | ').filter(v=>!known.includes(v));
  assert.equal(missing.length,1);return missing[0];
 }
 const [,total,count,fact]=text.match(/se consultó a (\d+) asistentes y (\d+) ([^.]+)\./);
 assert(+total>+count&&+count>0);
 return count+' de los '+total+' consultados '+fact;
}
export function inspectEA(){
 reviewEA();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=writingPool(level,'Elisión y adición',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const source=item.flawed??item.gap??item.steps,expected=solveEA(Array.isArray(source)?source.slice().reverse():source);
   const decision=answer=>assert.deepEqual(answer,expected,item.id+' '+JSON.stringify(source));
   decision(item.correctConnector??item.connector??item.steps);
   if(item.options){
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(expected));
    for(const o of item.options.filter(v=>v!==expected))assert.throws(()=>decision(o));
    if(item.flawed)assert.equal(item.flawed.replace(/«[^»]+»/,expected),item.correctSentence);
   }else for(const [a,b,c] of [[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])assert.throws(()=>decision([item.steps[a],item.steps[b],item.steps[c]]));
   const key=JSON.stringify(item.steps?.slice().sort()??source.replace(/«[^»]+»/,'___'));
   assert(!seen.has(key),item.id);seen.add(key);
   const objectives=[{principiante:'EA-01',intermedio:'EA-02',avanzado:'EA-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.ok(objectives.every(o=>cell.objective_ids.includes(o)),item.id);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
