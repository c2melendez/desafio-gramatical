// Proyección privada. No modifica readingPool ni concede admisión.
import {prepareVocabularyQuizRepairs,prepareAvanzado6SiblingAlignments,vocabularyQuizHash as hash} from './vocabulary-quiz-ce.ts';
import {readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';

const scope='Vocabulario en contexto';
const seed='reading-avanzado-6-3--';
const evidence=[
 ['registros','reunir los registros para calcular la asistencia total','Las anotaciones que reúnen los conteos de visitas por puesto.'],
 ['instrumentos','Los profesores aplicaron instrumentos distintos','Las herramientas utilizadas para medir el rendimiento lector.'],
 ['sensibilización','en los hábitos de consumo','La promoción de hábitos de uso responsable del agua.'],
 ['discrepancia','en fechas diferentes','Una diferencia entre las fechas que dan dos testimonios.'],
 ['confusores','medias iniciales distintas','Factores ajenos a las tutorías que pueden explicar la diferencia.'],
 ['incidencia','aumento equivalente de inundaciones reales','La frecuencia de las inundaciones que efectivamente ocurrieron.'],
 ['procedencia','resumen anónimo sin fecha','El origen verificable: quién produjo la fuente y cuándo.'],
];

// Sentido fijado desde cada estímulo antes de cotejar la respuesta del proveedor.
export function contrast(item){
 const row=evidence.find(([term])=>item.question.includes('«'+term+'»'));
 if(!row||!item.passage.includes(row[1])||!item.passage.includes(row[0]))throw Error('Evidencia ausente '+item.id);
 const matches=item.options.flatMap((s,i)=>s===row[2]?[i]:[]);
 if(item.options.length!==4||new Set(item.options).size!==4||matches.length!==1||matches[0]!==item.answer)throw Error('Respuesta no única o incorrecta '+item.id);
 for(const option of item.options){
  const marker='«'+option+'» '+(option===row[2]?'Correcta':'Incorrecta')+'. ';
  if(!item.explanation.includes(marker))throw Error('Feedback incorrecto '+item.id);
 }
 return {term:row[0],support:row[1],meaning:row[2]};
}

export function checkGap(item){
 const text=item.passage.split('LECTURA B — ')[0];
 const m=text.match(/promediaban (\d+) puntos al inicio y (\d+) al final\. Quienes no asistieron pasaron de (\d+) a (\d+)/u);
 if(!m||m[2]-m[4]!==7||m[1]-m[3]!==4||!text.includes('siete puntos de diferencia final')||
   !item.claims.some(c=>c.tag==='unsupported'&&c.text.includes('siete puntos de diferencia final'))||
   JSON.stringify(item).includes('ocho puntos de diferencia final'))throw Error('Brecha incoherente '+item.id);
}

export function project(){
 const rows=[...prepareVocabularyQuizRepairs(),...prepareAvanzado6SiblingAlignments()];
 return rows.map(({candidate:original,candidate_sha256:prior,predecessor_sha256})=>{
  const c=structuredClone(original);
  if(c.id.startsWith(seed)){
   c.passage=c.passage.replace('ocho puntos','siete puntos');
   c.claims=c.claims.map(x=>({...x,text:x.text.replace('ocho puntos','siete puntos')}));
   checkGap(c);
  }
  if(c.id.endsWith('--quiz')){
   c.explanation=c.explanation
    .replace('Los confusores son lo que impide interpretarlos.','Los posibles confusores dificultan atribuir esos cambios solo a las tutorías.')
    .replace('Las condiciones de estudio doméstico no se midieron, así que el texto no puede atribuirles efectos de las tutorías.','El equipo no midió todas las condiciones de estudio en casa. Las menciona como posibles factores previos, sin afirmar que las tutorías las cambiaran.')
    .replace('La curadora dice que una discrepancia no significa que los testimonios carezcan de valor. Esa idea es la de la columna de opinión.','La curadora pide contrastar los registros. Una diferencia de fechas por sí sola no demuestra que uno de los testimonios haya perdido credibilidad.')
    .replace('El resumen no tiene problemas de cercanía: le faltan autor y fecha.','Sin fecha no se puede determinar la cercanía del resumen al suceso. La procedencia abarca también quién lo redactó.')
    .replace('No es lo que le falta al resumen.','La comparación es un método de verificación. El pasaje identifica dos datos ausentes del resumen, su autor y su fecha.');
  }
  return {id:c.id,predecessor_sha256,previous_candidate_sha256:prior,candidate_sha256:hash(c),
   semantic_status:'REVIEW',active:false,contrast:c.id.endsWith('--quiz')?contrast(c):null,candidate:c};
 });
}

export function impact(rows){
 const changes=[];
 for(const level of ['principiante','intermedio','avanzado'])
 for(const mode of ['quiz','juegos','repaso','examen']){
  const live=readingPool(level,scope,mode);
  const before=new Map(live.map(x=>[x.id,x]));
  const base=live.filter(x=>!/^m[23]-/.test(x.id)).map(x=>rows.find(r=>r.id===x.id)?.candidate??x);
  const m2=m2ReadingPool(level,scope,mode,base);
  const m3=m3ReadingPool(level,scope,mode,[...base,...m2]);
  const all=[...base,...m2,...m3];
  if(all.length!==live.length||new Set(all.map(x=>x.id)).size!==before.size)throw Error('Inventario alterado');
  for(const x of [...m2,...m3]){
   const old=before.get(x.id);
   if(!old)throw Error('ID desconocido '+x.id);
   if(hash(old)===hash(x))continue;
   if(JSON.stringify(x).includes('ocho puntos de diferencia final'))throw Error('Arrastre '+x.id);
   changes.push({id:x.id,mode,before:hash(old),after:hash(x),fields:Object.keys(x).filter(k=>JSON.stringify(x[k])!==JSON.stringify(old[k]))});
  }
 }
 return changes;
}

export function receipt(){
 const rows=project();
 return {authority:'REVIEW_NO_PASS',scope,active:false,new_pass:0,
  records:rows.map(({candidate,...metadata})=>metadata),impact:impact(rows)};
}
