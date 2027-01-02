import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {HYPERNYMY_REVIEW as route} from '../../../src/lib/rdg/hypernymy-candidate.ts';
// Léxico de contraste por miembro, sin leer el índice de respuesta del juego.
const classes=`fruta|pera|manzana
hortaliza|espinaca|zanahoria
ave|gaviota|gorrión
mamífero|murciélago|ballena
reptil|cocodrilo|iguana
anfibio|salamandra|rana
pez|trucha|salmón
insecto|hormiga|mariposa
árbol|pino|roble
flor|tulipán|rosa
cereal|maíz|arroz
legumbre|garbanzo|lenteja
herramienta|destornillador|martillo
instrumento musical|violín|piano
electrodoméstico|refrigeradora|lavadora
mueble|sofá|silla
vehículo terrestre|autobús|bicicleta
embarcación|velero|canoa
prenda de vestir|abrigo|camisa
calzado|bota|sandalia
bebida|infusión|jugo
producto lácteo|queso|yogur
utensilio de cocina|espátula|cuchara
recipiente|botella|vaso
material de construcción|cemento|ladrillo
metal|cobre|hierro
mineral|calcita|cuarzo
fenómeno meteorológico|granizo|lluvia
accidente geográfico|meseta|valle
cuerpo celeste|asteroide|planeta
deporte|natación|baloncesto
disciplina artística|escultura|pintura
género literario|poesía lírica|novela
figura retórica|hipérbole|metáfora
emoción|tristeza|alegría
valor ético|solidaridad|honestidad
documento|certificado|contrato
texto informativo|reportaje|noticia
instrumento de medición|barómetro|termómetro
unidad de longitud|kilómetro|metro
figura geométrica|cuadrado|triángulo
operación aritmética|división|suma
unidad de tiempo|minuto|segundo
idioma|francés|español
profesión|enfermera|docente`.split('\n').map(x=>x.split('|'));
const words=s=>[...s.matchAll(/«([^»]+)»/g)].map(m=>m[1]);
export function meaning(text){
 const w=text.includes('«')?words(text):[text];
 assert(w.length);
 const matches=classes.filter(([,a,b])=>w.every(x=>x===a||x===b));assert.equal(matches.length,1,text);return matches[0][0];
}
export function inspectHY(){
 const seen=new Set(),records=[];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
 const key=['Flor','Instrumento de viento','Cetáceo','Fruta','Embarcación','Ave rapaz'][i];
 assert.equal(q.answer,key);
  assert.equal(new Set(q.options).size,4);assert(q.options.includes(key));
  assert.deepEqual(q.objectiveIds,['HY-0'+(i%3+1)]);
  for(const o of q.options.filter(x=>x!==key))assert(q.errors[o].length>12);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
 });
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Hiperonimia',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let answer,order,sentence=item.prompt;
   if(item.items){
    // Equal legends must admit the same category even when controls are shuffled.
    const labels=new Map();
    for(const x of item.items){if(labels.has(x.text))assert.equal(labels.get(x.text),x.label);labels.set(x.text,x.label)}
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
    sentence+=' '+tiles.map(t=>t.text).join(' ');
    if(find('son ejemplos de')){
     const pair=tiles.find(t=>words(t.text).length===2);
     order=[pair,find('son ejemplos de'),find('«'+meaning(pair.text)+'».')];
    }else{
     order=(find('El caso A')?['El caso A','En cambio','La conclusión']:['Sustentar','Contrastar','Delimitar']).map(find);
     for(const tile of order){
      if(tile.text.startsWith('La conclusión'))continue;
      const [label,a,b]=words(tile.text);
      assert.equal(meaning(a),label);assert.equal(meaning(b),label);
     }
    }
    answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);assert.deepEqual(item.solutions,[order]);
   }
   assert(!seen.has(sentence),item.id);seen.add(sentence);
   records.push({item,mode,level,answer,order,sentence,objectives:['HY-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(seen.size,450);return records;
}
