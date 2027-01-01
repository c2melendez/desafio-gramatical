import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readingPool} from '../../../src/lib/reading.ts';
import {TEXT_ANALYSIS_REVIEW as route} from '../../../src/lib/rdg/textanalysis-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-01-TextAnalysis.json')).route_specs[0];
const clues=[["vista", "Proteger la salud visual"], ["puente", "Construir el puente"], ["feria", "Hubo más visitas, sin aislar la causa"], ["rampas", "Mejorar el acceso al centro"], ["mercado", "Conservar el mercado"], ["préstamos", "Hubo una caída de causa incierta"]];
export function reviewAX(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert(q.prompt.includes(signal));assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'AX-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule===o),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}

export function solveAX(text,options){
 if(text.startsWith('FUENTE A')){
  const parts=text.split(/FUENTE [ABC]\n/).slice(1).map(x=>x.trim());
  assert.equal(parts.length,3);
  if(options.every(o=>o.startsWith('Fuente A: '))){
   const key=parts.map((part,i)=>{
    const column=options.map(o=>o.split(/(?:^|; )Fuente [ABC]: /)[i+1]);
    const values=[...new Set(column)];
    assert.equal(values.length,2);
    const answer=solveAX(part,values);
    assert.equal(column.filter(v=>v===answer).length,2);
    return 'Fuente '+'ABC'[i]+': '+answer;
   }).join('; ');
   assert.equal(options.filter(v=>v===key).length,1);
   return key;
  }
  assert(parts[2].includes('no se hizo una evaluación'));
  return solveAX(parts.slice(0,2).join('\n'),options);
 }

 const [a,b]=text.split('\n');
 let solution;
 if(a.includes('prioridad: ')){
  assert(b.includes('informe'));
  solution=a.split('prioridad: ')[1].slice(0,-1);
 }else if(a.includes('estudió dos opciones')){
  solution='Recomienda '+b.match(/[Rr]ecomendó ([^.,]+)[.,]/)[1];
 }else{
  assert(a.includes('crónica')&&b.includes('sin examinar otros factores'));
  const [x,y]=[...b.matchAll(/inscribieron (\d+)/g)].map(m=>Number(m[1]));
  assert(x>0&&y>0&&x!==y);
  solution='Las inscripciones '+(x>y?'disminuyeron':'aumentaron')+', pero la causa sigue abierta';
 }
 assert.deepEqual(options.filter(o=>o===solution),[solution]);
 return solution;
}
export function inspectAX(){
 reviewAX();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=readingPool(level,'Análisis de textos',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const {passage,options,claims,order}=item;
   assert(!seen.has(passage));seen.add(passage);
   const expected=solveAX(passage,options);
   assert.equal(options[item.answer],expected);assert.equal(new Set(options).size,4);
   if(mode==='quiz'&&item.id.startsWith('m3-')){
    for(const part of expected.split(/(?:^|; )Fuente [ABC]: /).slice(1))assert(item.explanation.includes(part));
    assert.equal(solveAX(passage,options.slice().reverse()),expected);
    assert.throws(()=>solveAX(passage,options.filter(x=>x!==expected)));
   }else{
   assert(item.explanation.includes(expected));
   const multi=passage.startsWith('FUENTE A');
   const [a,b]=multi?passage.split(/FUENTE [ABC]\n/).slice(1).map(s=>s.trim()):passage.split('\n');
   assert.equal(claims.length,3);
   assert.deepEqual(claims.map(c=>c.tag),claims.map(c=>c.text===a?'explicit':c.text.endsWith(expected+'.')?'inference':'unsupported'));
   assert.equal(new Set(claims.map(c=>c.tag)).size,3);
   assert(claims.every(c=>c.explanation.length>15));
   assert.deepEqual(order.parts,[a,'A ese contexto se añade este detalle: '+b,(multi?'Con la cautela señalada en C, deduzco lo siguiente: ':'De ese detalle y el contexto deduzco lo siguiente: ')+expected+'.']);
   assert.equal(solveAX(passage,options.slice().reverse()),expected);
   assert.throws(()=>solveAX(passage,options.filter(x=>x!==expected)));
   }
   const objectives=[{principiante:'AX-01',intermedio:'AX-02',avanzado:'AX-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.deepEqual(objectives,cell.objective_ids);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
