import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {ADEQUACY_REVIEW as route} from '../../../src/lib/rdg/adequacy-candidate.ts';
// Rasgos revisados en los mensajes del inventario, independientes de las claves.
const polite=/^(Le agradecería|Solicito|Deseo|Adjunto|Comunico|Agradecería|Confirmo|Lamento|Quisiera|Propongo|Remito|Notifico|Agradezco|Presento|Reporto|Informo|Pongo en conocimiento|Aclaro|Expongo|Le invito)\b/u;
const informal=/^(Ahí|Algo|Apúntenme|Aquí|Caiga|Cambiemos|Cámbienme|Denme|Devuélvanme|Dime|Déjenme|El servicio|Elegimos|Esto|Gracias|Hay algo|Hoy|Juntémonos|La cuenta|La muestra|Les mando|Me mudé|Mándenme|Necesito|No entiendo|No fui|Oigan|Oye|Piensen|Pásame|Pásenme|Quiero|Revísenme|Se me|Sí voy|Uy|¿Dónde|¿Me dejan|¿Por dónde|¿Tienen|Ábranme)/u;
export function meaning(s){
 const t=s.replace(/^Caso [ABC]: /,'');
 assert.notEqual(polite.test(t),informal.test(t),t);
 return polite.test(t)?'Registro formal':'Registro coloquial';
}
const purposes=`horario|horario
constancia|constancia
consulta médica|consulta
beca|documentos
calificación|evaluación
ausencia|ausencia
hoja de vida|hoja de vida
bibliografía|bibliográfica
plazo|prórroga
queja|servicio
comprobante|comprobante
participación|participación
respuesta tardía|demora
autorización|autorización
empleo|vacante
museo|visitas guiadas
reunión|reunión
reporte|reporte
archivo|archivo
factura|factura
domicilio|dirección
aclaración|aclaración
colaboración|colaboración
propuesta|propuesta
certificado|certificado
vial|tránsito
falla|falla
decisión|reconsideración
deterioro|deterioro
reprogramación|reprogramación`.split('\n').map(x=>x.split('|'));
const references=`Luis entregó|Ana
investigadora|un mapa
Pedro llamó|su hermana
maestra colocó|el libro
directora presentó|Mario
carpintero|la mesa
científica tomó|el cuaderno
Ana guardó|sus documentos
comisión examinó|varias propuestas
niños observaron|una estrella
periodista|Elena
museo recibió|un cuadro
fotógrafa|el director
director anunció|una medida
alumnas llevaron|un cuaderno`.split('\n').map(x=>x.split('|'));
function target(s){
 const ref=references.filter(([k])=>s.includes(k));if(ref.length){assert.equal(ref.length,1);return {ref:ref[0][1]}}
 const p=purposes.filter(([k])=>s.includes(k));assert.equal(p.length,1,s);return {cue:p[0][1]};
}
const split=s=>s.split(/; (?=(?:Caso|en|En) [ABC]: )/).map(v=>v.replace(/^(Caso|en|En) [ABC]: /,''));
export function inspectAR(){
 const seen=new Set(),records=[];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
 const key=['Estimada decana','¿Podría indicarme la tarifa?','Los recibos','¿Te apuntas?','Informo que el lunes no habrá servicio en el laboratorio.','Julia corrigió las pruebas.'][i];
 assert.equal(q.answer,key);assert.equal(new Set(q.options).size,4);assert(q.options.includes(key));
 assert.deepEqual(q.objectiveIds,['AR-0'+(i%3+1)]);
 for(const o of q.options.filter(x=>x!==key))assert(q.errors[o].length>12);
 if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
 });
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
 const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Adecuación y referente',level,mode});
 assert.equal(rows.length,[30,50,70][k]);
 for(const item of rows){
 let answer,order,sentence=item.prompt;
 if(item.items){
 answer=item.items.map(x=>meaning(x.text));assert.deepEqual(answer,item.items.map(x=>x.label));
 assert.equal(new Set(answer).size,2);sentence+=' '+item.items.map(x=>x.text).join(' ');
 }else if(item.options){
 sentence=item.passage;const cases=sentence.split('\n').map(target);
 const valid=item.options.filter(o=>{const parts=split(o);return cases.length===parts.length&&cases.every(({ref,cue},i)=>ref?parts[i]===ref:polite.test(parts[i])&&parts[i].includes(cue))});
 assert.equal(valid.length,1,item.id);answer=valid[0];assert.equal(answer,item.options[item.answer]);
 }else{
 const tiles=item.tiles,find=prefix=>tiles.find(t=>t.text.startsWith(prefix));
 sentence+=' '+tiles.map(t=>t.text).join(' ');
 const cases=[...item.prompt.matchAll(/«([^»]+)»/g)].map(m=>target(m[1]));
 if(cases.length===1){
 const {ref,cue}=cases[0];
 if(ref)order=[find('En «'),find('el pronombre'),find('«'+ref+'».')];
 else{
 const possible=[];
 for(const a of tiles)for(const b of tiles)for(const c of tiles){
 if(new Set([a,b,c]).size!==3)continue;
 if(polite.test(a.text+' ')&&!/[.?!]$/.test(b.text)&&/\.$/.test(c.text)&&!informal.test(c.text)&&[a,b,c].some(x=>x.text.includes(cue)))possible.push([a,b,c]);
 }
 assert.equal(possible.length,1,item.id);order=possible[0];
 }
 }else{
 assert([2,3].includes(cases.length));
 order=(cases.length===2?['El caso A','En cambio','La conclusión']:['Sustentar','Contrastar','Delimitar']).map(find);
 cases.forEach(({ref,cue},i)=>assert(order[i].text.includes(cue??ref.split(' ').at(-1)),item.id+' '+order[i].text));
 }
 answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);assert.deepEqual(item.solutions,[order]);
 }
 assert(!seen.has(sentence),item.id);seen.add(sentence);
 records.push({item,mode,level,answer,order,sentence,objectives:item.items?['AR-01']:[...(/Situación:|comunicación con registro formal/.test(sentence)?['AR-02']:[]),...(/antecedente|referencia anafórica/.test((item.question??'')+sentence)?['AR-03']:[])],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
 }
 }
 assert.equal(seen.size,450);return records;
}
