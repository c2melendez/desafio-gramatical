import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readingPool} from '../../../src/lib/reading.ts';
import {COMPARATIVE_REVIEW as route} from '../../../src/lib/rdg/comparative-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-01-Comparative.json')).route_specs[0];
const clues=[["toldos", "Dar sombra al alumnado"], ["cartel", "A elige la radio y B el cartel"], ["16 de 20", "A registra más apoyo en su grupo"], ["recién", "Facilitar la llegada a la escuela"], ["folletos", "A usará mensajes y B folletos"], ["7 de 15", "B recibió más solicitudes entre los asistentes"]];
export function reviewCM(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert(q.prompt.includes(signal));assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'CM-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule===o),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}

export function solveCM(text,options){
 if(text.startsWith('FUENTE A')){
  const parts=text.split(/FUENTE [ABC]\n/).slice(1).map(x=>x.trim());
  assert.equal(parts.length,3);
  if(options.every(o=>o.startsWith('Fuente A: '))){
   const key=parts.map((part,i)=>{
    const column=options.map(o=>o.split(/(?:^|; )Fuente [ABC]: /)[i+1]);
    const values=[...new Set(column)];
    assert.equal(values.length,2);
    const answer=solveCM(part,values);
    assert.equal(column.filter(v=>v===answer).length,2);
    return 'Fuente '+'ABC'[i]+': '+answer;
   }).join('; ');
   assert.equal(options.filter(v=>v===key).length,1);
   return key;
  }
  assert(parts[2].includes('no se han medido'));
  return solveCM('A. '+parts[0]+'\nB. '+parts[1],options);
 }
 const [a,b]=text.split('\n');
 assert(a.startsWith('A. ')&&b.startsWith('B. '));
 let solution;
 if(b.includes('asociación')){
  const goal=a.slice(8,a.indexOf(', el consejo'));
  assert(b.includes('quiere '+goal+' mediante'));
  solution=goal;
 }else if(b.includes('equipo técnico')){
  const selected=a.split(' y eligió ')[1].slice(0,-1);
  const preferred=b.split('Prefiere ')[1].split(' y rechaza')[0];
  assert(a.includes('descartó '+preferred+' y eligió')&&selected!==preferred);
  solution='A elige '+selected+' y B elige '+preferred;
 }else{
  const tally=line=>{
   const [,place,count,base]=line.match(/En ([^,]+), (\d+) de (\d+) participantes/);
   return {place,count:Number(count),base:Number(base)};
  };
  const [first,second]=[a,b].map(tally);
  assert(first.base===second.base&&first.count!==second.count&&first.place!==second.place);
  solution='Hubo más apoyos en el grupo de '+[first,second].sort((x,y)=>y.count-x.count)[0].place+', sin probar la eficacia de la medida';
 }
 assert.deepEqual(options.filter(o=>o===solution),[solution]);
 return solution;
}
export function inspectCM(){
 reviewCM();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=readingPool(level,'Lectura comparada',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const {passage,options,claims,order}=item;
   assert(!seen.has(passage));seen.add(passage);
   const expected=solveCM(passage,options);
   assert.equal(options[item.answer],expected);assert.equal(new Set(options).size,4);
   if(mode==='quiz'&&item.id.startsWith('m3-')){
    for(const part of expected.split(/(?:^|; )Fuente [ABC]: /).slice(1))assert(item.explanation.includes(part));
    assert.equal(solveCM(passage,options.slice().reverse()),expected);
    assert.throws(()=>solveCM(passage,options.filter(x=>x!==expected)));
   }else{
   assert(item.explanation.includes(expected));
   const multi=passage.startsWith('FUENTE A');
   const [a,b]=multi?passage.split(/FUENTE [ABC]\n/).slice(1).map(s=>s.trim()):passage.split('\n').map(line=>line.slice(3));
   assert.equal(claims.length,3);
   assert.deepEqual(claims.map(c=>c.tag),claims.map(c=>c.text===a?'explicit':c.text.endsWith(expected+'.')?'inference':'unsupported'));
   assert.equal(new Set(claims.map(c=>c.tag)).size,3);
   assert(claims.every(c=>c.explanation.length>15));
   assert.deepEqual(order.parts,['La lectura A aporta este dato: '+a,'Frente a ese dato, B afirma: '+b,(multi?'Sin atribuir resultados que C aún no mide, concluyo lo siguiente: ':'De ambas lecturas concluyo lo siguiente: ')+expected+'.']);
   assert.equal(solveCM(passage,options.slice().reverse()),expected);
   assert.throws(()=>solveCM(passage,options.filter(x=>x!==expected)));
   }
   const objectives=[{principiante:'CM-01',intermedio:'CM-02',avanzado:'CM-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.deepEqual(objectives,cell.objective_ids);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
