// Proyección privada R251. No modifica readingPool ni concede admisión.
// SAC sobre los siete Quiz base de R236: la clave era la alternativa de
// longitud única extrema en cinco de siete (cuatro más larga, una más corta),
// la misma señal que R237 retiró en M2/M3. Solo se reescriben distractores;
// la clave literal fijada desde el estímulo y su feedback se conservan.
import {readFileSync} from 'node:fs';
import {project,contrast} from './vocabulary-r236.mjs';
import {vocabularyQuizHash as hash} from './vocabulary-quiz-ce.ts';

const R236='qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json';
const need=(ok,m)=>{if(!ok)throw Error('R251: '+m);};

// [anterior, sucesor, motivo]. Cada sucesor conserva la confusión contextual.
export const edits={
 'reading-principiante-2-3--quiz':[[
  'Una valoración de las actividades escrita por un visitante.',
  'Una valoración personal de las actividades escrita por un visitante.',
  'Recupera «apreciación personal» del pasaje.']],
 'reading-intermedio-3-3--quiz':[[
  'Los reportes sobre cuántos estudiantes dejaron los clubes.',
  'Los reportes sobre cuántos estudiantes abandonaron los clubes.',
  'Recupera «tasas de abandono» del pasaje.']],
 'reading-intermedio-4-3--quiz':[[
  'La comunicación del descenso de consumo una vez medido.',
  'El anuncio de un descenso de consumo ya medido.',
  'Conserva la confusión entre campaña y anuncio de resultados.']],
 'reading-avanzado-6-3--quiz':[[
  'Cambios de puntaje medidos al terminar el periodo de tutorías.',
  'Cambios de puntaje medidos al terminar el periodo de tutorías voluntarias.',
  'Recupera «tutorías voluntarias» del pasaje.']],
 'reading-avanzado-7-3--quiz':[[
  'La proporción de viviendas ubicadas cerca de la desembocadura.',
  'La proporción de viviendas construidas cerca de la desembocadura.',
  'Conserva el factor urbano como confusión.'],[
  'La intensidad con que llovió durante los años de observación.',
  'La intensidad de la lluvia registrada cada año.',
  'Conserva la lluvia intensa como confusión.']],
};

const words=s=>s.trim().split(/\s+/u).length;
// Una métrica por unidad. Empates en el extremo no señalan la clave.
export function measure({options,answer}){
 const one=f=>{
  const v=options.map(f),u=n=>v.filter(x=>x===n).length===1&&v.indexOf(n)===answer;
  return {values:v,longest:u(Math.max(...v)),shortest:u(Math.min(...v))};
 };
 return {chars:one(s=>s.length),words:one(words)};
}
const cue=m=>m.chars.longest||m.chars.shortest||m.words.longest||m.words.shortest;

export function apply(item,list=edits[item.id]??[]){
 const c=structuredClone(item);
 for(const [before,after] of list){
  const i=c.options.indexOf(before);
  need(i>=0&&i!==c.answer&&!c.options.includes(after),'distractor ausente '+c.id);
  const marker=o=>'«'+o+'» Incorrecta. ';
  need(c.explanation.split(marker(before)).length===2,'feedback ausente '+c.id);
  c.options[i]=after;
  c.explanation=c.explanation.replace(marker(before),marker(after));
 }
 return c;
}

export function projectR251(baseline=JSON.parse(readFileSync(R236,'utf8'))){
 const pinned=new Map(baseline.records.filter(r=>r.contrast).map(r=>[r.id,r.candidate_sha256]));
 need(pinned.size===7,'base R236 incompleta');
 return project().filter(r=>r.contrast).map(({id,candidate})=>{
  need(hash(candidate)===pinned.get(id),'deriva R236 '+id);
  const before=measure(candidate),next=apply(candidate);
  const key=contrast(next);
  need(next.options[next.answer]===candidate.options[candidate.answer],'clave alterada '+id);
  need(!cue(measure(next)),'señal de longitud '+id);
  need(JSON.stringify({...next,options:null,explanation:null})===JSON.stringify({...candidate,options:null,explanation:null}),'campo ajeno '+id);
  return {id,r236_sha256:pinned.get(id),candidate_sha256:hash(next),term:key.term,
   changed:(edits[id]??[]).map(([before,after,reason])=>({before,after,reason})),
   baseline:before,observed:measure(next),semantic_status:'REVIEW',active:false,candidate:next};
 });
}

export function receipt(){
 const rows=projectR251();
 return {authority:'REVIEW_ONLY_NO_ADMISSION',scope:'Vocabulario en contexto',active:false,new_pass:0,
  baseline:R236,
  sac:{finding:'Elegir la alternativa de longitud única extrema acertaba 5 de 7 Quiz base (4 más larga, 1 más corta).',
   action:'Reescribir solo distractores con anclas del pasaje, sin relleno ni cambio de clave, hasta eliminar extremos únicos por caracteres y palabras.',
   before:rows.filter(r=>cue(r.baseline)).length,after:rows.filter(r=>cue(r.observed)).length},
  pending:'H visible por nueva huella, PC y rúbrica A–H individual antes de adjudicar. Activar arrastra las composiciones M2/M3 que leen la base.',
  records:rows.map(({candidate,...r})=>r)};
}
