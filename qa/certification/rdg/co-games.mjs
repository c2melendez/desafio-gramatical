import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writingPool} from '../../../src/lib/writing.ts';
import {CORRECTION_REVIEW as route} from '../../../src/lib/rdg/correction-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-03-Correccion-R1.json')).route_specs[0];
const clues=[
 [/caja de pinturas/,/^está$/],
 [/tres pupitres/,/^En el salón había tres/],
 [/Ana lo escribió sola/,/^Diana presentó a Ana el ensayo de Ana/],
 [/varias señales/,/^Las señales del cruce necesitan/],
 [/dos demoras/,/^Había dos demoras y las técnicas las habían/],
 [/firma pertenece únicamente/,/^Nora envió a Eva el boceto de Nora/]
];
export function reviewCO(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert.match(q.prompt,signal);assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'CO-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule.test(o)),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}
export function solveCO(text){
 if(Array.isArray(text)){
  const one=re=>{const hit=text.filter(s=>re.test(s));assert.equal(hit.length,1);return hit[0]};
  const start=one(/^(En (el|la) |El borrador|[^ ]+ enseñó)/u);
  const mid=one(/^(Su núcleo|Ese uso|Esa petición|En esa frase)/);
  const end=one(/^(Por es[ae] |Con esa prueba)/);
  if(start.includes('se revisa el sujeto')){
   const single=start.includes('La carpeta');assert.equal(mid.includes('en singular'),single);
   assert.equal(end.includes(' está en revisión'),single);
  }else if(start.startsWith('El borrador')){
   const aux=start.includes('una petición');assert.equal(mid.includes('participio'),aux);
   assert.equal(end.includes(' habían solicitado'),aux);
  }else{
   const [,author]=mid.match(/identifica a (.+) como única/);
   assert(end.endsWith(' de '+author+'».'));assert(start.split(' ').includes(author));
   assert(end.includes(start.split(' su ')[0]));
  }
  return [start,mid,end];
 }
 const phrase=text.replace(/«[^«»]+»(?= en revisión| \d+ consultas| solicitado|\.$)/,'___');
 if(text.includes(' mostró a ')){
  const [,a,b,role]=text.match(/^([^ ]+) mostró a ([^ ]+).*Solo quien la (mostró|recibió)/);
  return 'de '+(role==='mostró'?a:b);
 }
 if(phrase.includes(' en revisión.'))return phrase.includes(', las copias del')?'están':'está';
 if(text.includes('las revisoras')&&text.includes('solicitado'))return 'habían';
 assert(/consultas pendientes sobre/.test(text),text);return 'había';
}
export function inspectCO(){
 reviewCO();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=writingPool(level,'Corrección',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const source=item.flawed??item.gap??item.steps,expected=solveCO(Array.isArray(source)?source.slice().reverse():source);
   const decision=answer=>assert.deepEqual(answer,expected,item.id+' '+JSON.stringify(source));
   decision(item.correctConnector??item.connector??item.steps);
   if(item.options){
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(expected));
    for(const o of item.options.filter(v=>v!==expected))assert.throws(()=>decision(o));
    if(item.flawed)assert.equal(item.flawed.replace(/«[^»]+»/,expected),item.correctSentence);
   }else assert.throws(()=>decision(item.steps.slice().reverse()));
   const key=JSON.stringify(item.steps?.slice().sort()??source.replace(/«[^»]+»/,'___'));
   assert(!seen.has(key),item.id);seen.add(key);
   const objectives=[{principiante:'CO-01',intermedio:'CO-02',avanzado:'CO-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.ok(objectives.every(o=>cell.objective_ids.includes(o)),item.id);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
