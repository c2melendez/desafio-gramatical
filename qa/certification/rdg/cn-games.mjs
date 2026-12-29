import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writingPool} from '../../../src/lib/writing.ts';
import {CONNECTORS_REVIEW as route} from '../../../src/lib/rdg/connectors-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-03-Conectores-R1.json')).route_specs[0];
const clues=[
 [/desprendió porque cedió/,/^Cedió el soporte\. Por eso/],
 [/aumentar las consultas.*se mantuvo/,/^Sin embargo$/],
 [/ruta norte.*sur no hay/,/^En la ruta norte.*pero no hay datos/],
 [/bloqueada al hincharse/,/^El marco se hinchó\. Por eso/],
 [/redujera.*más peticiones/,/^La guía se instaló.*Sin embargo/],
 [/sector alto.*sector bajo/,/^En el sector alto.*no permiten extender/]
];
export function reviewCN(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 const bridge=route.lessons[2].bridge.map(b=>b.text).join(' ');
 assert.match(bridge,/Por ejemplo,.*caso de la categoría/);
 assert.match(bridge,/Además,.*otro servicio/);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert.match(q.prompt,signal);assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'CN-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule.test(o)),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}
export function solveCN(text){
 if(Array.isArray(text)){
  const one=re=>{const hit=text.filter(s=>re.test(s));assert.equal(hit.length,1);return hit[0]};
  const ordered=[one(/^(En (el|la) |El informe sobre)/),one(/^(En concreto|Pese a esa previsión|En ese periodo)/),one(/^(A raíz|Por tanto|Sin embargo)/)];
  if(ordered[1].startsWith('Pese a esa previsión')){
   const [a,b]=ordered[1].match(/\d+/g).map(Number);
   assert(ordered[2].includes('de '+(a-b)+' obliga'));
  }
  return ordered;
 }
 assert(!/CASO [ABC]|resuelto correctamente/i.test(text));
 const [first,last]=text.split(/; (?:___|«[^»]+»), /);assert(first&&last,text);
 if(/^(uno de ellos|entre ellas|una de ellas)/.test(last)||last.includes('alcanzó la meta'))return 'por ejemplo';
 if(last.startsWith('también'))return 'además';
 if(first.includes('se esperaba que')){
  const [a,b]=last.match(/\d+/g).map(Number);
  return first.endsWith('subiera')===(b>a)?'por eso':'sin embargo';
 }
 if(first.includes('exigía al menos')){
  const [min,actual]=first.match(/\d+/g).map(Number);
  assert.equal(last.startsWith('se cumplió'),actual>=min);
  return 'por eso';
 }
 if(last.startsWith('el resumen atribuye')||first.includes('anticipaba que')||first.startsWith('Se había pronosticado'))return 'sin embargo';
 if(last.startsWith('no se puede')||last.startsWith('no es posible')||first.includes('como causa'))return 'por eso';
 if(/^(se aplazó el corte|se trasladó el recreo|se restringió la navegación|se cerró la taquilla|se retrasó la salida|se alteraron los itinerarios|se suspendió la observación|se corrigió el diseño|mejoró la iluminación|se amplió el área|disminuyó el volumen|se abrió|se suspendió la cocción|se escaparon varias ovejas|se habilitó otra sala|se detuvo la impresión|se prepararon más raciones|se detuvo el partido|se añadieron mesas|se organizó un turno|se pospuso la primera hornada|se canceló la caminata|se limitó|se despejó el camino|se canceló el recorrido|se retiró el rompecabezas|se suspendieron los entrenamientos|disminuyó el precio|se interrumpió|se suspendió la transmisión|se desvió|se reprogramaron|se protegieron|se cerró el paso|se redujo el caudal|se habilitó la consulta|se apagaron|se aplazó el ensayo|se modificó el programa|se marchitaron|se instalaron|se dividió el grupo|se suspendió la venta|se adaptó una sala|se detuvo la máquina|se abrieron dos grupos|se detuvo la rueda|se retrasó el concierto|mejoró la calidad)/.test(last))return 'por eso';
 assert(/(quedaron plazas|continu|mantuvo|siguió|siguieron|permaneció|se resolvió|fue posible|el grupo siguió|se mantuvieron|se celebró|se interpretó|no se abrió|nadie|ninguna|se habilitó el anexo|puntualmente|igual|en el espacio original|se conservaron|se publicó|a tiempo|sin |habitual|resistieron|bastaron|persistieron|no se |pudieron|no cambió|a la hora|solo |tras el drenaje)/.test(last),last);
 return 'sin embargo';
}
export function inspectCN(){
 reviewCN();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=writingPool(level,'Conectores',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const source=item.flawed??item.gap??item.steps,expected=solveCN(Array.isArray(source)?source.slice().reverse():source);
   const decision=answer=>assert.deepEqual(answer,expected,item.id+' '+JSON.stringify(source));
   decision(item.correctConnector??item.connector??item.steps);
   if(item.options){
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(expected));
    for(const o of item.options.filter(v=>v!==expected))assert.throws(()=>decision(o));
    if(item.flawed)assert.equal(item.flawed.replace(/«[^»]+»/,expected),item.correctSentence);
   }else assert.throws(()=>decision(item.steps.slice().reverse()));
   const key=JSON.stringify(item.steps?.slice().sort()??source.replace(/«[^»]+»/,'___'));
   assert(!seen.has(key),item.id);seen.add(key);
   const objectives=expected==='por eso'?['CN-01']:expected==='sin embargo'?['CN-02']:['CN-03'];
   if(item.steps&&item.steps[1].startsWith('En concreto'))objectives.unshift('CN-01');
   if(item.steps&&item.steps[1].startsWith('Pese'))objectives.unshift('CN-02');
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.ok(objectives.every(o=>cell.objective_ids.includes(o)),item.id);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
