import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {SYNONYMS_REVIEW as route} from '../../../src/lib/rdg/synonyms-candidate.ts';
export function reviewSY(){
 const proofs=[['amplia','Espaciosa'],['café','Fuerte'],['sugiere','Apunta a una mejora'],['maleta','Pesada'],['clara','Confusa'],['descarta','Admite esa posibilidad']];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
  assert(q.prompt.includes(proofs[i][0]));assert.deepEqual(q.options.filter(o=>o===proofs[i][1]),[q.answer]);
  assert.equal(q.id,'SY-'+(i<3?'A':'T')+(i%3+1));assert.deepEqual(q.objectiveIds,['SY-0'+(i%3+1)]);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
  for(const o of q.options.filter(o=>o!==q.answer))assert(q.errors[o].length>15);
 });
}
// Contraste editorial independiente. Se resuelve la relación antes de observar la clave.
const contrasts={"ancho": "amplio", "llena": "vacía", "rápido": "velozmente", "abierta": "cerrada", "alegre": "contento", "larga": "corta", "fácil": "sencillo", "oscura": "iluminada", "comenzó": "empezó", "pesado": "liviano", "intensa": "fuerte", "aprobó": "rechazó", "estrecho": "angosto", "fértil": "estéril", "conservar": "ahorrar", "ascendente": "descendente", "precisas": "exactas", "verificó": "confirmó", "amplió": "redujo", "resistente": "frágil", "resumió": "abrevió", "superficial": "profundo", "temporal": "permanente", "viable": "realizable", "silencio": "ruido", "ambigua": "unívoca", "pospuso": "aplazó", "matizó": "precisó", "provisional": "definitiva", "fundamentada": "justificada", "incierto": "seguro", "austero": "sobrio", "concisa": "prolija", "corroboró": "confirmó", "explícita": "implícita", "mitigó": "atenuó", "imparcial": "sesgado", "plausible": "verosímil", "obligatoria": "voluntaria", "refutó": "rebatió", "pertinente": "irrelevante", "factible": "realizable", "arbitraria": "razonada", "incertidumbre": "duda", "sólido": "endeble"};
const close=new Set('ancho rápido alegre fácil comenzó intensa estrecho conservar precisas verificó resumió viable pospuso matizó fundamentada austero corroboró mitigó plausible refutó factible incertidumbre'.split(' '));
const opposed=new Set('llena abierta larga oscura pesado aprobó fértil ascendente amplió resistente superficial temporal silencio ambigua provisional incierto concisa explícita imparcial obligatoria pertinente arbitraria sólido'.split(' '));
const meanings='estrecho:angosto|inició:terminó|húmedo:seco|breve:corta|vacío:ocupado|limpiar:ensuciar|ligero:liviano|clara:confusa|llena:vacía|contento:alegre|provisional:temporal|mitigar:atenuar|descartada:desechada|preservar:conservar|insuficientes:suficientes|disminución:reducción|aplazar:adelantar|colaboraron:trabajaron conjuntamente|peligrosa:segura|posponer:aplazar|precisas:exactas|conciso:breve|facilita:dificulta|aplazar:posponer|tenue:intensa|viable:Que no puede llevarse a cabo|cautelosa:precipitada en sus conclusiones|matiza:introduce precisiones y límites|concluyente:que no permite decidir|plausible:verosímil|atribuye:lo relaciona con posibles causas|arbitraria:basada en criterios justificados|cuestionó:puso en duda|prematuro:Que ocurre antes del momento adecuado|refuta:la contradice con argumentos|ambigua:inequívoca|concisa:prolija y extensa|plausible:Parece razonable, sin estar demostrada.|literal:figurada|austero:sobrio en el gasto|ambiguo:unívoco|temporal:permanente|endeble:débil|constructiva:Propone mejoras fundamentadas.|matiza:Introduce una precisión que limita su alcance.'.split('|');
const rewrites='limpio:aseado|contento:alegre|abierta:disponible|difícil:complicado|rapidez:pronto|tranquilo:sereno|resistente:fuerte|angosto:estrecho|intenso:fuerte|liviano:poco peso|razonable:sensata|breve:conciso|aplazó:pospuesta|confirmada:corroboró|poco claros:ambiguos|disminuir:reducir|pequeña:reducida|sin oposición:sin objeciones|oportuna:momento adecuado|posible:factible|esenciales:fundamentales|erróneo:incorrecto|alternativo:otra ruta|comprensible:clara|desacuerdo:disconformidad|contradijo:contradijeron|temporal:provisional|no favoreció:imparcial|exageró:sobredimensionó|aminorar:mitigar|relevantes:pertinentes|creíble:verosímil|inesperada:imprevista|débil:respaldo suficiente|precisó:delimitó|provisionalmente:temporal|equívocas:ambiguas|solo con apoyo:solo lograría|desproporcionada:excesiva|difícil de justificar:poco sustentado|conciliar:armonizar|consistencia:coherencia|literal:al pie de la letra|no fue categórico:no fue rotundo|insuficiente:insuficiente'.split('|');
export function inspectSY(){
 reviewSY();const items=[],seen=new Set(),parents=new Map();
 let qi=0,bi=0;
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Sinónimos y antónimos',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let answer,order;
   const sentence=item.passage??item.prompt,base=(item.sourceIds??[]).map(id=>parents.get(id));
   for(const p of base)assert(sentence.includes(p.sentence),item.id);
   if(mode==='quiz'){
    if(!base.length){
     const [word,key]=meanings[qi++].split(':');assert(item.question.includes(word),item.id);answer=key;
    }else{
     const keys=base.map(p=>p.answer);
     const valid=item.options.filter(x=>JSON.stringify(x.split(/; (?:en |Caso )[BC]: /).map(v=>v.replace(/^(?:En|Caso) A: /,'')))===JSON.stringify(keys));
     assert.equal(valid.length,1,item.id);answer=valid[0];
    }
    assert.equal(item.options.filter(o=>answer===o).length,1);assert.equal(item.options[item.answer],answer);
   }else if(mode==='clasificar'){
    answer=item.items.map(x=>{
     const [w,z]=x.text.replace(/^Caso [ABC]: /,'').split(' / ');
     assert(sentence.toLowerCase().includes(w)&&contrasts[w]===z,item.id);
     assert.notEqual(close.has(w),opposed.has(w),w);
     const key=close.has(w)?'Sinónimos':'Antónimos';assert.equal(x.label,key);return key;
    });
   }else{
    if(!base.length){
     const [w,z]=rewrites[bi++].split(':');assert(sentence.includes(w),item.id);
     const possible=[];
     for(const a of item.tiles)for(const b of item.tiles)for(const c of item.tiles){
      const text=[a,b,c].map(t=>t.text).join(' ');
      if(new Set([a,b,c]).size===3&&/^[A-ZÁÉÍÓÚ]/.test(a.text)&&!/[A-Z.]/.test(b.text)&&c.text.endsWith('.')&&text.includes(z)&&!text.includes('..')&&!/[A-Z]/.test(c.text)&&![a,b,c].some(t=>t.id==='d'))possible.push([a,b,c]);
     }
     assert.equal(possible.length,1,item.id);order=possible[0];
    }else{
     order=base.map(p=>item.tiles.find(t=>t.text.includes(p.answer)));
     if(base.length===2)order.push(item.tiles.find(t=>t.text.startsWith('La conclusión')));
    }
    assert.equal(new Set(order).size,3);answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);
    assert.deepEqual(item.solutions,[order]);
   }
   assert(!seen.has(sentence),item.id);seen.add(sentence);
   const rec={item,mode,level,answer,order,sentence,objectives:['SY-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')};
   parents.set(item.id,rec);items.push(rec);
  }
 }
 assert.equal(parents.size,450);return items;
}
