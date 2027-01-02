import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {HOMONYMY_REVIEW as route} from '../../../src/lib/rdg/homonymy-candidate.ts';
// Indicios léxicos revisados por sentido. No se consulta la clave de la actividad.
const clues=[
 [
  "se sentó en un banco",
  "asiento"
 ],
 [
  "depositó dinero",
  "institución financiera"
 ],
 [
  "Elevaron",
  "herramienta para levantar cargas"
 ],
 [
  "se durmió",
  "animal felino"
 ],
 [
  "El perro movió",
  "apéndice posterior de un animal"
 ],
 [
  "para entrar",
  "fila de espera"
 ],
 [
  "quinta planta",
  "piso de una construcción"
 ],
 [
  "creció",
  "vegetal"
 ],
 [
  "velero",
  "pieza de tela para navegar"
 ],
 [
  "iluminó",
  "objeto de cera que alumbra"
 ],
 [
  "cursor",
  "dispositivo de entrada"
 ],
 [
  "migas",
  "pequeño roedor"
 ],
 [
  "después de ganar",
  "trofeo deportivo"
 ],
 [
  "Brindaron",
  "vaso con pie para beber"
 ],
 [
  "montañistas",
  "cumbre de una montaña"
 ],
 [
  "águila",
  "parte córnea de un ave"
 ],
 [
  "de papel",
  "lámina para escribir"
 ],
 [
  "seca cayó",
  "parte de una planta"
 ],
 [
  "tubería",
  "mecanismo para regular un flujo"
 ],
 [
  "Abrió la puerta",
  "pieza para abrir cerraduras"
 ],
 [
  "proporcionaba sombra",
  "parte superior ramificada de un árbol"
 ],
 [
  "reina",
  "adorno de la cabeza"
 ],
 [
  "del río",
  "ramificación de una corriente"
 ],
 [
  "al caer",
  "extremidad del cuerpo"
 ],
 [
  "comisión",
  "posición de dirección"
 ],
 [
  "casco",
  "parte superior del cuerpo"
 ],
 [
  "aclaraba",
  "nota situada en la parte inferior"
 ],
 [
  "caminata",
  "extremidad para caminar"
 ],
 [
  "pintura",
  "capa aplicada de pintura"
 ],
 [
  "para responder",
  "parte del cuerpo con dedos"
 ],
 [
  "túnel",
  "entrada o abertura"
 ],
 [
  "paciente",
  "cavidad donde están los dientes"
 ],
 [
  "aguja",
  "orificio de una aguja"
 ],
 [
  "polvo",
  "órgano de la visión"
 ],
 [
  "cuadrada",
  "valor de una operación matemática"
 ],
 [
  "absorbió",
  "parte subterránea de una planta"
 ],
 [
  "fonética",
  "subdivisión de un conocimiento"
 ],
 [
  "tormenta",
  "parte de un árbol"
 ],
 [
  "red de computadores",
  "sistema de dispositivos conectados"
 ],
 [
  "pescadores",
  "malla de pesca"
 ],
 [
  "USB",
  "entrada de conexión informática"
 ],
 [
  "barco",
  "lugar donde atracan barcos"
 ],
 [
  "documento",
  "almacenamiento remoto de archivos"
 ],
 [
  "ocultó el sol",
  "masa visible de vapor atmosférico"
 ],
 [
  "diálogo",
  "grupo encargado de deliberar"
 ],
 [
  "platos",
  "mueble de superficie plana"
 ],
 [
  "otra noticia",
  "señal de programación televisiva"
 ],
 [
  "riego",
  "conducto para transportar agua"
 ],
 [
  "gira alrededor",
  "planeta en que vivimos"
 ],
 [
  "semillas",
  "suelo donde crecen plantas"
 ],
 [
  "periodista",
  "origen de una información"
 ],
 [
  "plaza",
  "surtidor de agua"
 ],
 [
  "metálica",
  "pieza alargada de metal"
 ],
 [
  "café",
  "mostrador de atención"
 ],
 [
  "nieve",
  "estrato de material superpuesto"
 ],
 [
  "frío",
  "prenda que se usa sobre los hombros"
 ],
 [
  "clínico",
  "conjunto de signos de una enfermedad"
 ],
 [
  "colgado",
  "obra pictórica"
 ],
 [
  "investigación",
  "ámbito de estudio"
 ],
 [
  "cosecha",
  "terreno de cultivo"
 ],
 [
  "del metro",
  "ruta de transporte"
 ],
 [
  "recta",
  "trazo continuo"
 ],
 [
  "casete",
  "soporte magnético de grabación"
 ],
 [
  "regalo",
  "tira decorativa de tela"
 ],
 [
  "medicina",
  "programa de estudios superiores"
 ],
 [
  "cien metros",
  "competencia de velocidad"
 ],
 [
  "ingeniería",
  "certificación académica"
 ],
 [
  "cuento",
  "nombre de una obra"
 ],
 [
  "restaurante",
  "menú de alimentos y bebidas"
 ],
 [
  "hermana",
  "mensaje escrito para otra persona"
 ],
 [
  "sumar",
  "operación de cálculo"
 ],
 [
  "Pagó",
  "importe que debe pagarse"
 ],
 [
  "arquitectos",
  "empresa profesional"
 ],
 [
  "contrato",
  "trazo personal de identificación"
 ],
 [
  "expediente",
  "tribunal de justicia"
 ],
 [
  "cabello",
  "acción de recortar"
 ],
 [
  "partido",
  "unidad de puntuación deportiva"
 ],
 [
  "oración",
  "signo de puntuación"
 ],
 [
  "seguridad",
  "dispositivo que evidencia apertura"
 ],
 [
  "postal",
  "estampilla de franqueo"
 ],
 [
  "estudio",
  "centro de atención"
 ],
 [
  "foco de la habitación",
  "bombilla de luz"
 ],
 [
  "Acamparon",
  "cadena de montañas"
 ],
 [
  "carpintera",
  "herramienta de corte"
 ],
 [
  "circunferencia",
  "distancia del centro al borde"
 ],
 [
  "noticias",
  "medio de comunicación sonora"
 ],
 [
  "concierto",
  "conjunto de tambores y platillos"
 ],
 [
  "teléfono",
  "dispositivo para almacenar energía"
 ],
 [
  "elástica",
  "tira flexible"
 ],
 [
  "festival",
  "grupo musical"
 ]
];
export function meaning(text){
 const hits=clues.filter(([cue])=>text.includes(cue));
 assert.equal(hits.length,1,text);
 return hits[0][1];
}
export function inspectHP(){
 const seen=new Set(),records=[];
 const anchors=[['tuerca','Herramienta'],['rosal','Parte vegetal y página'],['aplaudió','La acción de aplaudir'],['bujía','Máquina'],['cámara','Lente y meta'],['editor','El espacio en la página']];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
  const [cue,key]=anchors[i];assert(q.prompt.includes(cue));assert.equal(key,q.answer);
  assert.equal(new Set(q.options).size,4);assert(q.options.includes(key));
  assert.deepEqual(q.objectiveIds,['HP-0'+(i%3+1)]);
  for(const o of q.options.filter(x=>x!==key))assert(q.errors[o].length>12);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
 });
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Homonimia y polisemia',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let answer,order,sentence=item.prompt;
   if(item.items){
    answer=item.items.map(x=>meaning(x.text));
    assert.deepEqual(answer,item.items.map(x=>x.label));
    for(const a of answer)assert.equal(item.labels.filter(x=>x===a).length,1);
    sentence+=' '+item.items.map(x=>x.text).join(' ');
   }else if(item.options){
    sentence=item.passage;
    const readings=sentence.split('\n').map(meaning);
    const valid=item.options.filter(o=>JSON.stringify(o.split('; ').map(x=>x.replace(/^(Caso|En|en) [ABC]: /,'')))===JSON.stringify(readings));
    assert.equal(valid.length,1,item.id);answer=valid[0];assert.equal(answer,item.options[item.answer]);
   }else{
    const tiles=item.tiles,find=prefix=>tiles.find(t=>t.text.startsWith(prefix));
    if(find('En «')){
     const sense=meaning(find('En «').text);
     order=[find('En «'),find('la palabra'),find('«'+sense+'»')];
    }else{
     order=(find('El caso A')?['El caso A','En cambio','La conclusión']:['Sustentar','Contrastar','Delimitar']).map(find);
     for(const tile of order){
      const match=tile.text.match(/segundo contexto «([^»]+)» usa «[^»]+» como «([^»]+)»/);
      if(!match)assert(tile.text.startsWith('La conclusión'));else assert.equal(meaning(match[1]),match[2]);
     }
    }
    answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);assert.deepEqual(item.solutions,[order]);
   }
   assert(!seen.has(sentence),item.id);seen.add(sentence);
   records.push({item,mode,level,answer,order,sentence,objectives:['HP-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(seen.size,450);return records;
}
