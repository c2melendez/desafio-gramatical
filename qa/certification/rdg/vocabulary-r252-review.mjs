import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {vocabularyBatch} from './vocabulary-r252.mjs';
import {contrast} from './vocabulary-r236.mjs';
import {buildBatches} from './production-batches.mjs';
import {sourceQuestions} from '../../../src/lib/vocabulary-source-check.ts';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const read=name=>JSON.parse(readFileSync('qa/certification/rdg/'+name+'.json'));
// Lectura independiente por indicio, sin IDs, índices ni claves del generador.
// Tres anclas por acepción: escena, hecho y ejemplo de transferencia.
const anchors=`
dos tardes|mañanas|comedor|distribución
semillas|tres meses|incubación|intervalo completo
cada puesto|asistieron|torniquete|anotaciones
respaldo|madera|tablas|asiento
tallos|regó|vivero|organismo
cerradura|portero|abrir el salón|pieza
pasos|fecha|confuso|comprender
remos|ramas|flotantes|movimiento
nervaduras|árbol|riego|órgano
acera|suelo|absorber|subterránea
evaluar|prueba oral|escala|medir
grifo|desechos|desperdicio|conciencia
martes|cifras|junio|diferencia
ambas|lugar|referentes|distintas
línea|tres oraciones|título|suficiente
temblor|silencio|sugería|indicios
fechas|mapas|discrepaban|comparar
viajeros|lluvias|ejemplos|apoyo
regulares|contrarios|causalidad|limitar
huellas|mojado|huellas|deducir
retraso|pregunta|tesis|relacionado
regreso|concordaban|temporal|compatible
martillo|traducción|física|directo
dos mesas|permisos|pruebas|revisión
expediente|cada libro|sola fuente|completo
rendimiento|descanso|dieta|otra explicación
inundaciones|derrumbes|averías|frecuencia
carta|taller|emisora|origen
brazo|cabeza|pesca|diversidad
afecto|protección|distancia|emocional
estructura|estructura|invierno|referencia
recelo|marcharse|riesgos|opuestas
humedad|temor|supuesto|aparente
turnos|austeridad|conclusión|correspondencia
automóvil|clientes|favorables|distorsión
finca|ciudad|contextos|extender
intervenciones|asistencia|porcentajes|indicadores
urbanos|escuelas|participantes|delimitar
convenio|permisos|clima|dependiente
litio|contrarios|incompatibles|falsa
firmas|fechas|histórica|aclarar
alimentos|beneficiarían|juicio|terminante
digital|medieval|siglos|ajeno
leyenda|mito|verso|obras
propias|propias|fiel|reformulación
`.trim().split('\n').map(x=>x.split('|'));
const terms='horario periodo registros banco planta llave claro corriente hoja raíz instrumentos sensibilización discrepancia ambiguo conciso implícito contrastar respaldar matizar inferir pertinente coherente literal provisional exhaustivo confusores incidencia procedencia polisemia connotación denotación ambivalente subyacente disonancia sesgo extrapolar operacionalizar circunscribir contingente refutar dilucidar taxativo anacrónico intertextual paráfrasis'.split(' ');
function unique(list,test){const matches=list.filter(test);assert.equal(matches.length,1,JSON.stringify(matches));return matches[0]}
// Reutilizar las 36 acepciones del oráculo Vitest. La lectura se limita a
// los patrones literales y excluye el título, el ID y la posición de la ficha.
const lexicon=new Map(Array.from(readFileSync('src/test/rdg-vocabulary-m3-construction.test.tsx','utf8').matchAll(/^  ([a-záéíóúñ]+): \/(.+)\/,$/gmu),m=>[m[1],new RegExp(m[2])]));
assert.equal(lexicon.size,36);
export function interpret(q,mode){
 if(mode==='construir'&&q.passage.includes('Término: «')){
  const targets=[...q.passage.matchAll(/^Término: «([^»]+)»$/gm)].map(m=>m[1]);
  assert.equal(new Set(targets).size,3);
  return targets.map(t=>unique([...q.order.parts,q.order.distractor],v=>lexicon.get(t).test(v)));
 }
 if(mode==='clasificar'&&q.claims.every(c=>c.text.startsWith('Fuente '))){
  const sources=q.passage.split('\n\n');
  assert.equal(sources.length,3);
  return q.claims.map(({text})=>{
   const [,letter,statement,word,meaning]=/^Fuente ([ABC]): («([^»]+)» significa «([^»]+)»\.)$/.exec(text);
   const s=sources['ABC'.indexOf(letter)];
   assert.ok(s.startsWith('FUENTE '+letter+'\n'));
   return lexicon.get(word).test(meaning)?s.includes(statement)?'explicit':'inference':'unsupported';
  });
 }
 if(!q.passage.startsWith('FUENTE ')){assert.equal(mode,'quiz');return contrast(q).meaning}
 const cues=q.passage.split(/FUENTE [ABC]\n|CASO DE TRANSFERENCIA · /).slice(1).map(part=>{
  const [,word,detail]=/^«([^»]+)» · (.+)$/.exec(part.trim());
  const row=anchors[terms.indexOf(word)];
  assert.ok(row&&detail.includes(row[['quiz','clasificar','construir'].indexOf(mode)]),word+' '+detail);
  return {word,detail,token:row[3]};
 });
 assert.ok(cues.length>=1&&cues.length<=3);
 if(mode==='quiz'){
  assert.equal(new Set(q.options).size,4);
  if(cues.length===3)assert.equal(sourceQuestions(q.question,q.sourceContrast.options).length,3);
  return unique(q.options,o=>{
   const fields=o.replace(/^Fuente A: /,'').split(/; Fuente [BC]: | \/ /);
   return fields.length===cues.length&&fields.every((s,i)=>s.includes(cues[i].token));
  });
 }
 if(mode==='clasificar')return q.claims.map(({text})=>{
  if(cues.some(c=>c.detail===text))return 'explicit';
  const cue=unique(cues,c=>text.includes('«'+c.word+'»'));
  return text.includes(cue.token)?'inference':'unsupported';
 });
 const tiles=[...q.order.parts,q.order.distractor];
 assert.equal(new Set(tiles).size,4);
 const senses=cues.map(c=>unique(tiles,t=>!cues.some(x=>x.detail===t)&&t.includes(c.token)));
 if(cues.length<=2)senses.unshift(cues[0].detail);
 if(cues.length===1)senses.unshift('«'+cues[0].word+'»');
 return senses;
}
export function reviewVocabulary(){
 const ledgers=['m2','m3'].flatMap(m=>read('evidence/ESPANOL-01-Vocabulario-R242-'+m+'-pass').records);
 const pinned=new Map(ledgers.map(r=>[r.id,r.content_hash]));
 const bases=new Map(read('selections/ESPANOL-01-Vocabulario-en-contexto-R3-base-quiz-candidate').items.map(r=>[r.id,r.content_sha256]));
 const prior=read("evidence/ESPANOL-01-Vocabulario-R236").records;
 for(const r of prior.filter(x=>x.contrast)){if(bases.get(r.id)===r.predecessor_sha256)bases.set(r.id,r.candidate_sha256)}
 const rows=vocabularyBatch(),tasks=[],items=[];
 assert.equal(pinned.size,36);assert.equal(bases.size,7);
 assert.equal(rows.length,450);assert.equal(new Set(rows.map(r=>r.item.id)).size,450);
 assert.equal(new Set(rows.map(r=>r.item.passage)).size,450);
 for(const {item:q,old,mode,objectives} of rows){
  const id=q.id,h=hash(q);
  assert.equal(id,old.id);assert.equal(q.level,old.level);
  if(pinned.has(id)){assert.equal(h,pinned.get(id));assert.equal(hash(old),h);continue}
  if(bases.has(id))assert.equal(h,bases.get(id));
  const expected=interpret(q,mode);
  if(mode==='quiz')assert.equal(q.options[q.answer],expected,id);
  if(mode==='clasificar'){
   assert.equal(expected.length,3);assert.equal(new Set(q.claims.map(c=>c.text)).size,3);
   assert.deepEqual(q.claims.map(c=>c.tag),expected,id);
  }
  if(mode==='construir')assert.deepEqual(q.order.parts,expected,id);
  tasks.push({id,scope:'ESPANOL-01',hash:h,family:mode+'-'+q.level,stage:'COMPLETE_CRITERIA',criteria:['A','C','D','E','F','G','H']});
  items.push({item:q,mode,content_sha256:h,expected,objectives,prior:hash(old)});
 }
 const plan=buildBatches(tasks,450);
 assert.equal(plan.unique_ids,414);assert.equal(plan.batches.length,9);
 return {items,plan,new_pass:0};
}
