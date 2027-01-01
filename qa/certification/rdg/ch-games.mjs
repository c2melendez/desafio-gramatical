import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {COHESION_REVIEW as route} from '../../../src/lib/rdg/cohesion-candidate.ts';
export function reviewCH(){
 const proofs=[['senda','Por eso'],['contó','Los cuadernos'],['informes','Quedan dos pendientes'],['tormenta','Sin embargo'],['revistas','El mapa'],['turno','Predomina esa petición en la mañana']];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
  assert(q.prompt.includes(proofs[i][0]));assert.deepEqual(q.options.filter(o=>o===proofs[i][1]),[q.answer]);
  assert.equal(q.id,'CH-'+(i<3?'A':'T')+(i%3+1));assert.deepEqual(q.objectiveIds,['CH-0'+(i%3+1)]);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
  for(const o of q.options.filter(o=>o!==q.answer))assert(q.errors[o].length>15);
 });
}
// Contraste editorial independiente. Se resuelve la relación antes de observar la clave.
const relations={
 Causa:'debido a|por|como|puesto que|dado que|debido a que|ya que|a causa de|porque',
 Consecuencia:'por tanto|por ello|por consiguiente|por lo tanto|por eso|así que|en consecuencia',
 Adición:'asimismo|igualmente|además|también',
 Contraste:'sin embargo|no obstante|aunque|mientras que|pero|en cambio'
};
const meanings='tarea:la|oscureció:después|exposición:la|libro:después|planta:A la planta|tren:Después|llaves:las|sed:por eso|plantas:las|autobús:después|contaminó:Por ello|horario:A la amplia|inundado:Sin embargo|recipientes:La instalac|similares:por ello|guías:Agrega otra|incompletos:por ello|restauró:La pintura|faltaban:Sin embargo|pozo:A la constr|compararon:Las medicio|campaña:Además|poca luz:por eso|entrevistó:A la autora|lunes:En cambio|puente:la reparaci|sueño:En consecuencia|sembrada:El plan se|fuentes:Por ello co|semanas:Al aumento de la duración|regiones:Se necesita|enero:El proyecto fue aprobado|falla:Será necesa|papel:Se observó|en línea:El medio|calendario:Hubo apoyo|junio:Afirmar que|barrio:La muestra|seca:Al nivel|métodos:Luego compa|costo:Sin embargo|aceras:Mejorar las|lluvias:No puede at|instrumentos:Ordenar las|historia:Se ubicaron'.split('|');
const links='vehículos:municipio cerró|salón:grupo encendió|personal:ejemplares|familias:paquetes|pasajeros:llegada al|técnico:válvula|Comenzaron:brotes|excursionistas:grupo evitó|llamada:conversación se|visitantes rev:entrada|equipo repitió:informe incluyó|responsable:Se conservó|Se priorizaron:trabajos de|investigadora:informe evitó|ingenieros:comunidad|laboratorio rev:serie|oficina:plazo|equipo cotejó:sistema corrigió|personas:institución|Compararon:Explicaron|laboratorio fil:reporte|grupo buscó:cronología|comité calculó:recomendación|clase reconstru:interpretación|editora:información se|equipo identifi:conclusión evit|historiadora or:reconstrucción|informe describ:resultados se|coordinación:cronograma|equipo marcó:versión revisad|investigadora c:comparación uti|autora precisó:conclusiones|analistas:estimación|redacción:imagen se|equipo organizó:síntesis presen|comisión public:decisiones|comisión exigió:conclusión se|autora incorpor:conclusión se|investigadora c:secuencia final|equipo describi:interpretación evitó|mediciones mos:análisis corrig|editor contrast:relato final|investigadores:síntesis señaló|equipo reformul:análisis poster|autora examinó:interpretación'.split('|');
export function inspectCH(){
 reviewCH();const items=[],seen=new Set(),parents=new Map();
 let qi=0,bi=0;
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Cohesión y coherencia',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let answer,order;
   const sentence=item.passage??item.prompt,base=(item.sourceIds??[]).map(id=>parents.get(id));
   for(const p of base)assert(sentence.includes(p.sentence),item.id);
   if(mode==='quiz'){
    if(!base.length){
     const [word,key]=meanings[qi++].split(':');assert(sentence.includes(word),item.id);
     const valid=item.options.filter(o=>key.length<4?o===key:o.startsWith(key));assert.equal(valid.length,1,item.id);answer=valid[0];
    }else{
     const keys=base.map(p=>p.answer);
     const valid=item.options.filter(x=>JSON.stringify(x.split(/; (?:en |Caso )[BC]: /).map(v=>v.replace(/^(?:En|Caso) A: /,'')))===JSON.stringify(keys));
     assert.equal(valid.length,1,item.id);answer=valid[0];
    }
    assert.equal(item.options.filter(o=>answer===o).length,1);assert.equal(item.options[item.answer],answer);
   }else if(mode==='clasificar'){
    answer=item.items.map(x=>{
     const word=x.text.replace(/^Caso [ABC]: /,'').toLowerCase();
     assert(sentence.toLowerCase().includes(word),item.id);
     const keys=Object.keys(relations).filter(k=>relations[k].split('|').includes(word));
     assert.deepEqual(keys,[x.label],item.id);return keys[0];
    });
   }else{
    if(!base.length){
     const first=item.tiles.filter(t=>sentence.endsWith(t.text));assert.equal(first.length,1,item.id);
     order=[first[0],...links[bi++].split(':').map(clue=>{
      const match=item.tiles.filter(t=>t!==first[0]&&t.text.includes(clue));assert.equal(match.length,1,item.id+' '+clue);return match[0];
     })];
    }else{
     order=base.map(p=>item.tiles.find(t=>t.text.includes(p.item.explanation)));
     if(base.length===2)order.push(item.tiles.find(t=>t.text.startsWith('La conclusión')));
    }
    assert.equal(new Set(order).size,3);answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);
    assert.deepEqual(item.solutions,[order]);
   }
   assert(!seen.has(sentence),item.id);seen.add(sentence);
   const rec={item,mode,level,answer,order,sentence,objectives:['CH-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')};
   parents.set(item.id,rec);items.push(rec);
  }
 }
 assert.equal(parents.size,450);return items;
}
