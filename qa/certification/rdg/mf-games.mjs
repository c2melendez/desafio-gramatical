import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {MORPHOSYNTAX_REVIEW as route} from '../../../src/lib/rdg/morphosyntax-candidate.ts';
export function reviewMF(){
 const proofs=[['campanas','Suenan'],['estuche','Dos lápices'],['socios','Las encargadas'],['gato','Ágil'],['vitrina','Está'],['cronista','Complemento directo']];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
  assert(q.prompt.includes(proofs[i][0]));assert.deepEqual(q.options.filter(o=>o===proofs[i][1]),[q.answer]);
  assert.equal(q.id,'MF-'+(i<3?'A':'T')+(i%3+1));assert.deepEqual(q.objectiveIds,['MF-0'+(i%3+1)]);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
  for(const o of q.options.filter(o=>o!==q.answer))assert(q.errors[o].length>15);
 });
}
// Contraste editorial independiente. Se resuelve la relación antes de observar la clave.
// Se contrasta el estímulo y una única lectura, sin consultar la posición publicada.
const meanings='niñas:estudian|lápiz:están|respuestas:revisan|abuela:escribió|respuesta:correcta|bibliotecas:ofrecen|perro:encontró|mesa:grande|grupo:prepara|casas:antiguas|colección:permanece|envió:los datos que|lista:está|certificados:los certificados|redactó:contiene|grupo:presentó|profesor:su procedimiento|Marta:tiene|serie:está|alumnas:las tareas|ganó:recibió|participantes:lista|científicas:las muestras|solución:los ingenieros|cajas:tiene|delegados:los delegados|apoyo:Complemento directo|comités:las propuestas|universidad:Los resultados|orientadora:Complemento directo|docente:los materiales|jurado:Complemento directo|plazo:Complemento directo|paquetes:varios paquetes|tendencia:Complemento directo|agosto:Complemento directo|preliminares:los resultados|secretaria:Complemento directo|investigadora:al comité|asistieron:Ni la directora|adecuada:Atributo|clase:Tiempo|clara:la exposición|breve:Complemento directo|concurso:los resultados'.split('|');
const adjectives=new Set('alegres abierta frondoso sanas atento imponente tranquilos hermoso interesante cansado'.split(' '));
const nouns=new Set('pájaros ventana árbol flores alumno montaña vecinos cuadro idea corredor'.split(' '));
const postposed=new Set('los arquitectos|los técnicos|las estudiantes|los secretarios|los vecinos|los alumnos|las autoridades|los testigos|los organizadores|los herederos'.split('|'));
const verbs=new Set('cantan quedó parece crecieron respondió luce estaban resultó llegó'.split(' '));
export function classify(word,k){
 if(k===0){
  const hits=[nouns,adjectives,verbs].map(group=>group.has(word));
  assert.equal(hits.filter(Boolean).length,1,word);
  return ['Sustantivo','Adjetivo','Verbo'][hits.indexOf(true)];
 }
 if(/^a(l)? /i.test(word))return 'Complemento indirecto';
 if(/^[A-Z]/.test(word)||postposed.has(word))return 'Sujeto';
 return word.includes(' ')||word==='ayuda'?'Complemento directo':'Núcleo verbal';
}
export function inspectMF(){
 reviewMF();const items=[],seen=new Set(),parents=new Map();
 let qi=0;
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Morfosintaxis',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let answer,order;
   const sentence=item.passage??item.prompt,base=(item.sourceIds??[]).map(id=>parents.get(id));
   for(const p of base)assert(sentence.includes(p.sentence),item.id);
   if(mode==='quiz'){
    if(!base.length){
     const [word,key]=meanings[qi++].split(':');assert(sentence.includes(word),item.id);
     const valid=item.options.filter(o=>o===key||o.startsWith(key+' '));assert.equal(valid.length,1,item.id);answer=valid[0];
    }else{
     const keys=base.map(p=>p.answer);
     const valid=item.options.filter(x=>JSON.stringify(x.split(/; (?:en |Caso )[BC]: /).map(v=>v.replace(/^(?:En|Caso) A: /,'')))===JSON.stringify(keys));
     assert.equal(valid.length,1,item.id);answer=valid[0];
    }
    assert.equal(item.options.filter(o=>answer===o).length,1);assert.equal(item.options[item.answer],answer);
   }else if(mode==='clasificar'){
    answer=item.items.map(x=>{
     const word=x.text.replace(/^Caso [ABC]: /,'');
     assert(sentence.includes(word),item.id);
     const key=classify(word,k);assert.equal(x.label,key,item.id+' '+word);return key;
    });
   }else{
    if(!base.length){
     const subject=sentence.match(/«([^»]+)»/)[1],plural=/^(Las|Los) /.test(subject);
     assert(/^(?:El|La|Los|Las|Una) /.test(subject),subject);
     const first=item.tiles.filter(t=>t.text===subject),last=item.tiles.filter(t=>t.text.endsWith('.'));
     const verb=item.tiles.filter(t=>!/[ .]/.test(t.text)&&t.text.endsWith('n')===plural);
     assert.deepEqual([first.length,verb.length,last.length],[1,1,1],item.id);order=[first[0],verb[0],last[0]];
    }else{
     order=base.map(p=>item.tiles.find(t=>t.text.includes(p.item.explanation)));
     if(base.length===2)order.push(item.tiles.find(t=>t.text.startsWith('La conclusión')));
    }
    assert.equal(new Set(order).size,3);answer=order.map(t=>t.text).join(' ');order=order.map(t=>t.id);
    assert.deepEqual(item.solutions,[order]);
   }
   assert(!seen.has(sentence),item.id);seen.add(sentence);
   const rec={item,mode,level,answer,order,sentence,objectives:['MF-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')};
   parents.set(item.id,rec);items.push(rec);
  }
 }
 assert.equal(parents.size,450);return items;
}
