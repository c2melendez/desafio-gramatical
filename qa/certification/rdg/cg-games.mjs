import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pool} from '../../../scripts/inventory-items.mjs';
import {CAT_LABEL,checkBuild} from '../../../src/lib/grammar.ts';
import {CATEGORIES_REVIEW as route} from '../../../src/lib/rdg/categories-candidate.ts';
export function reviewCG(){
 const proofs=[['practica','Verbo'],['veloz','Adjetivo'],['segunda','Pronombre'],['talleres','Sustantivo'],['lentamente','Adverbio'],['primer','Preposición']];
 [...route.lessons,...route.transfer].forEach((q,i)=>{
  assert(q.prompt.includes(proofs[i][0]));assert.deepEqual(q.options.filter(o=>o===proofs[i][1]),[q.answer]);
  assert.equal(q.id,'CG-'+(i<3?'A':'T')+(i%3+1));assert.deepEqual(q.objectiveIds,['CG-0'+(i%3+1)]);
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.hint&&q.bridge.length);
  for(const o of q.options.filter(o=>o!==q.answer))assert(q.errors[o].length>15);
 });
}
const groups={
 determinante:'La Una cada',pronombre:'Él Ella Usted',
 verbo:'lee canta viaja dibuja trabaja estudia investiga escribe corre descansa baila sonríe camina ensaya escucha revisa consulta analiza conserva examina comparte presenta comprueba guarda',
 adverbio:'hoy mañana aquí allí temprano tarde mucho poco ahora siempre cuidadosamente atentamente detenidamente minuciosamente personalmente',
 adjetivo:'joven paciente amable curiosa prudente alegre atenta creativa entusiasta responsable',
 sustantivo:'artista médica jueza editora alumna vecina autora poeta diseñadora arquitecta profesora directora abogada fotógrafa científica informe documento presupuesto contrato registro resumen formulario expediente plan artículo proyecto archivo texto mensaje catálogo',
 preposicion:'desde',conjuncion:'pero'
};
export function solveCG(word){
 const valid=Object.keys(groups).filter(k=>groups[k].split(' ').includes(word));assert.equal(valid.length,1,word);return valid[0]
}
export function inspectCG(){
 reviewCG();const items=[],seen=new Set();
 for(const [k,level] of ['principiante','intermedio','avanzado'].entries())for(const mode of ['clasificar','quiz','construir']){
  const rows=pool({area:'espanol',topic:'Gramática y semántica',subtopic:'Categorías gramaticales',level,mode});
  assert.equal(rows.length,[30,50,70][k]);
  for(const item of rows){
   let sentence,answer;
   if(item.tokens){
    sentence=item.tokens.map(t=>t.t).join(' ');answer=item.tokens.map(t=>solveCG(t.t));
    item.tokens.forEach((t,i)=>{assert.equal(t.c,answer[i]);assert(t.exp.startsWith(CAT_LABEL[t.c]+'. '))});
   }else if(item.q){
    const [,text,word]=item.q.match(/^En «(.+)», ¿qué categoría tiene «(.+)»\?$/);sentence=text;
    assert(text.split(' ').includes(word));answer=CAT_LABEL[solveCG(word)];
    assert.equal(new Set(item.options).size,4);assert.equal(item.options[item.answer],answer);assert(item.exp.startsWith(answer+'. '));
   }else{
    const chosen=item.pattern.map(c=>{const matches=item.tiles.filter(t=>solveCG(t.w)===c);assert.equal(matches.length,1);return matches[0]});
    for(const t of item.tiles)assert.equal(t.c,solveCG(t.w));
    sentence=chosen.map(x=>x.w).join(' ');answer=sentence;
    assert.deepEqual(item.solutions,[sentence]);assert(checkBuild(item,chosen).ok);
    for(let i=0;i<chosen.length;i++)for(const t of item.tiles.filter(x=>x!==chosen[i]))assert(!checkBuild(item,chosen.map((x,j)=>i===j?t:x)).ok)
   }
   assert(!seen.has(sentence),sentence);seen.add(sentence);
   items.push({item,mode,level,answer,sentence,objectives:['CG-0'+(k+1)],content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(r=>r.item.id)).size,450);return items;
}
