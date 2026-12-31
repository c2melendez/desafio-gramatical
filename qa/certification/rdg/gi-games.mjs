import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writingPool} from '../../../src/lib/writing.ts';
import {GENERALIZATION_REVIEW as route} from '../../../src/lib/rdg/generalization-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-03-Generalization.json')).route_specs[0];
const clues=[
 [/cuadernos/,/^Útiles escolares$/],
 [/ocho pidieron/,/^Ocho de las veinte/],
 [/martes aumentaron/,/^La sala abrió el lunes y/],
 [/sonetos/,/^Formas poéticas$/],
 [/Cinco de las nueve/,/^Cinco tiendas visitadas/],
 [/valle se mantuvo/,/^Menos lluvia en la costa y/]
];
export function reviewGI(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert.match(q.prompt,signal);assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'GI-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule.test(o)),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}

const classes={"frutas":["mangos","papayas","ciruelas","peras","uvas","manzanas"],"instrumentos musicales":["flautas","guitarras","tambores","violines","trompetas","arpas"],"aves":["gorriones","loros","palomas","águilas","tucanes","garzas"],"herramientas":["martillos","alicates","sierras","taladros","destornilladores","limas"],"muebles":["armarios","sillas","escritorios","mesas","estantes","sofás"],"medios de transporte":["bicicletas","trenes","autobuses","aviones","barcos","motocicletas"],"prendas de vestir":["camisas","pantalones","faldas","suéteres","abrigos","vestidos"],"flores":["rosas","lirios","claveles","margaritas","tulipanes","orquídeas"],"insectos":["abejas","escarabajos","hormigas","mariposas","avispas","grillos"],"mamíferos":["delfines","ballenas","caballos","murciélagos","monos","elefantes"],"cereales":["arroz","trigo","avena","maíz","cebada","centeno"],"figuras geométricas":["triángulos","cuadrados","círculos","rectángulos","rombos","pentágonos"],"deportes":["baloncesto","voleibol","natación","atletismo","ciclismo","fútbol"],"materiales de construcción":["cemento","ladrillos","yeso","grava","arena","tejas"],"géneros musicales":["jazz","salsa","merengue","rock","cumbia","reggae"]};
export function solveGI(text){
 if(Array.isArray(text)){
  const parts=[/^(La lista|En el taller|En el curso)/,/^(Busco|Distingo|Asocio)/,/^En síntesis:/].map(re=>{
   const matches=text.filter(t=>re.test(t));assert.equal(matches.length,1);return matches[0]});
  assert.equal(parts[2],'En síntesis: '+solveGI(parts[0])+'.');
  return parts;
 }
 if(text.startsWith('La lista')){
  const names=text.split('. ')[0].replace(/^La lista incluye /,'').replace(/\.$/,'').split(/, | y /);
  assert.equal(names.length,3);
  const matches=Object.keys(classes).filter(k=>names.every(t=>classes[k].includes(t)));
  assert.equal(matches.length,1);return matches[0];
 }
 if(text.startsWith('En el taller')){
  const [,n,r]=text.match(/respondieron (\d+) participantes y (\d+) pidieron más tiempo/);
  assert(+r<+n);return r+' de las '+n+' personas que respondieron pidieron más tiempo';
 }
 const [,a,u,b,v]=text.match(/mañana usó (\d+) (\S+) y el de tarde usó (\d+) ([^.]+)\./);
 return 'Por la mañana se usaron '+a+' '+u+' y por la tarde, '+b+' '+v;
}
export function inspectGI(){
 reviewGI();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=writingPool(level,'Generalización e integración',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const source=item.flawed??item.gap??item.steps,expected=solveGI(Array.isArray(source)?source.slice().reverse():source);
   const decision=answer=>assert.deepEqual(answer,expected,item.id+' '+JSON.stringify(source));
   decision(item.correctConnector??item.connector??item.steps);
   if(item.options){
    assert.equal(new Set(item.options).size,4);assert(item.options.includes(expected));
    for(const o of item.options.filter(v=>v!==expected))assert.throws(()=>decision(o));
    if(item.flawed)assert.equal(item.flawed.replace(/«[^»]+»/,expected),item.correctSentence);
   }else for(const [a,b,c] of [[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])assert.throws(()=>decision([item.steps[a],item.steps[b],item.steps[c]]));
   const key=JSON.stringify(item.steps?.slice().sort()??source.replace(/«[^»]+»/,'___'));
   assert(!seen.has(key),item.id);seen.add(key);
   const objectives=[{principiante:'GI-01',intermedio:'GI-02',avanzado:'GI-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.ok(objectives.every(o=>cell.objective_ids.includes(o)),item.id);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
