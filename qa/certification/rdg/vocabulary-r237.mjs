// Ajustes editoriales de las composiciones. No se sustituyen los ítems base.
import {project} from './vocabulary-r236.mjs';
import {vocabularyQuizHash as hash} from './vocabulary-quiz-ce.ts';
import {readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';

// Ancla del estímulo, significado contextual, confusión plausible y contraste.
const pairs={
  "reading-principiante-1-3--quiz": [
    "Durante cuatro semanas",
    "El tiempo que duró la observación de las plantas.",
    "El intervalo entre dos riegos de la misma maceta.",
    "Durante esas semanas se registraron altura y agua. El texto no fija una pausa entre riegos."
  ],
  "reading-principiante-2-3--quiz": [
    "registro de física",
    "Los conteos de visitas registrados en cada puesto.",
    "Los nombres de los espacios inscritos en la feria.",
    "Ya se nombran los tres puestos. Falta la cifra de física para sumar visitas. Una persona puede visitar varios puestos."
  ],
  "vocab-quiz-0": [
    "se sentó",
    "asiento largo para varias personas",
    "entidad donde se guarda el capital",
    "El grupo se sentó para comer. Esa acción requiere un asiento."
  ],
  "reading-principiante-0-3--quiz": [
    "de dos a cinco tardes",
    "El nuevo horario cubre cinco tardes por semana.",
    "El nuevo horario añade cinco tardes por semana.",
    "Cinco es el total nuevo. Al pasar de dos a cinco se agregan tres tardes."
  ],
  "vocab-quiz-1": [
    "trasplantó",
    "vegetal que se cultiva en tierra",
    "piso de un edificio de viviendas",
    "El jardinero la trasplanta a una maceta. Esa acción se aplica al vegetal."
  ],
  "reading-intermedio-5-3--quiz": [
    "fechas diferentes",
    "El desacuerdo sobre la fecha del acontecimiento.",
    "La carencia de testimonios sobre la celebración.",
    "Hay documentos y relatos. Son las fechas de los dos testimonios las que difieren."
  ],
  "vocab-quiz-8": [
    "evitara repetir",
    "que comunica lo esencial con pocas palabras",
    "que excluye los datos centrales del mensaje",
    "La directora pide evitar repeticiones. Eso permite abreviar sin perder lo esencial."
  ],
  "vocab-quiz-17": [
    "pendientes de revisión",
    "sujeto a cambios tras una revisión",
    "descartado después de una revisión",
    "La revisión sigue pendiente. El resultado puede cambiar y aún no se ha rechazado."
  ],
  "reading-intermedio-3-3--quiz": [
    "instrumentos distintos",
    "Las herramientas para medir el rendimiento lector.",
    "Los criterios para distribuir grupos entre clubes.",
    "Los puntos proceden de mediciones. El reparto sin sorteo es otra limitación del estudio."
  ],
  "vocab-quiz-18": [
    "documentos y registros",
    "que examina con detalle el conjunto de las pruebas",
    "que examina una muestra representativa de indicios",
    "La revisión abarca los documentos y registros disponibles. Una muestra dejaría parte fuera."
  ],
  "reading-intermedio-4-3--quiz": [
    "hábitos de consumo",
    "La promoción de hábitos de ahorro de agua.",
    "La medición del ahorro de agua por sector.",
    "La campaña se refiere a los hábitos. Las cifras por sector pertenecen al registro de consumo."
  ],
  "vocab-quiz-7": [
    "respuestas distintas",
    "que admite varias interpretaciones",
    "que pide varias respuestas válidas",
    "Las lecturas distintas surgen de la redacción de la consigna. No se pidió enumerar respuestas."
  ],
  "vocab-quiz-9": [
    "mediante sus acciones",
    "sugerido por las acciones del personaje",
    "declarado por las palabras del narrador",
    "El lector deduce el temor de lo que hace el personaje. El relato no necesita nombrarlo."
  ],
  "vocab-quiz-16": [
    "no como metáfora",
    "que conserva el sentido directo de las palabras",
    "que interpreta las palabras en sentido figurado",
    "El docente excluye expresamente la metáfora y pide atender al sentido directo."
  ],
  "vocab-quiz-10": [
    "ambas versiones",
    "comparar los relatos para detectar diferencias",
    "combinar los relatos para escribir una versión",
    "Antes de publicar se cotejan dos versiones. Fundirlas ocultaría los puntos de desacuerdo."
  ],
  "vocab-quiz-34": [
    "leyenda anterior",
    "que conecta una obra con otra mediante referencias",
    "que relaciona aspectos de una misma obra literaria",
    "La leyenda es un texto anterior a la novela. El diálogo vincula dos obras."
  ],
  "reading-avanzado-6-3--quiz": [
    "medias iniciales distintas",
    "Factores que pueden modificar la comparación de los grupos.",
    "Cambios de puntuación registrados al concluir las tutorías.",
    "Los grupos ya diferían al inicio. La brecha final de siete puntos incluye esa diferencia previa de cuatro."
  ],
  "vocab-quiz-35": [
    "sin modificar su idea",
    "reformulación que conserva el sentido con otras palabras",
    "transcripción que repite las palabras del texto original",
    "El editor aclara la idea al reformularla. Una transcripción repetiría la redacción."
  ],
  "reading-avanzado-7-3--quiz": [
    "inundaciones reales",
    "La frecuencia con que ocurrieron las inundaciones.",
    "La frecuencia con que se transmitieron los avisos.",
    "La ampliación del sistema puede elevar el número de avisos sin que aumenten las inundaciones."
  ],
  "vocab-quiz-19": [
    "de un río",
    "diversos sentidos relacionados de una misma palabra",
    "varias palabras distintas para un mismo significado",
    "Brazo nombra una parte del cuerpo y una ramificación del río. Cambia el sentido de una misma voz."
  ],
  "vocab-quiz-20": [
    "esperanza",
    "asociación simbólica que se añade al sentido básico",
    "significado directo de la palabra en el diccionario",
    "Amanecer evoca esperanza en la campaña. Su significado básico alude al comienzo del día."
  ],
  "reading-avanzado-8-3--quiz": [
    "anónimo sin fecha",
    "Los datos que permiten verificar quién creó el resumen y cuándo.",
    "Los datos que permiten verificar si las demás fuentes coinciden.",
    "El resumen carece de autor y fecha. Corroborar su contenido con otros registros es una operación distinta."
  ],
  "vocab-quiz-21": [
    "objeto físico",
    "sentido directo que identifica el objeto",
    "sentido simbólico que comunica el objeto",
    "La referencia física de la llave permite separarla de sus usos simbólicos."
  ],
  "vocab-quiz-33": [
    "batalla antigua",
    "situado en un período que no le corresponde",
    "situado en un espacio que no le corresponde",
    "La reconstrucción de una batalla antigua exige comprobar la época del detalle. Un error de ubicación sería espacial."
  ],
  "vocab-quiz-22": [
    "entusiasmo y desconfianza",
    "que presenta dos valoraciones opuestas a la vez",
    "que cambia de valoración al recibir otros datos",
    "El entusiasmo y la desconfianza coexisten en la reacción. No se describe una sucesión de opiniones."
  ],
  "vocab-quiz-32": [
    "no admitía dudas",
    "que afirma algo de manera categórica y sin reservas",
    "que sostiene una conclusión con pruebas suficientes",
    "La respuesta no admitía dudas pese a la falta de datos. El tono firme no garantiza que haya pruebas."
  ],
  "vocab-quiz-23": [
    "explicaba los síntomas",
    "que actúa como causa detrás de los síntomas",
    "que se manifiesta como síntoma del problema",
    "El análisis busca explicar las señales observadas. La causa opera detrás de esas señales."
  ]
};

const scope='Vocabulario en contexto';
const need=(ok,id)=>{if(!ok)throw Error('Contraste R237: '+id);};
const measure=({options,answer})=>{
 const lengths=options.map(x=>x.length);
 const unique=n=>lengths.filter(v=>v===n).length===1&&lengths.indexOf(n)===answer;
 return {longest:unique(Math.max(...lengths)),shortest:unique(Math.min(...lengths)),spread:Math.max(...lengths)-Math.min(...lengths)};
};

// La pareja solo se entrega al generador de la composición. Nunca al selector.
function adapt(item){
 if(!Object.hasOwn(pairs,item.id))return item;
 const [anchor,meaning,other,reason]=pairs[item.id];
 need(item.passage.includes(anchor)&&other!==meaning&&meaning.length===other.length,item.id);
 const options=item.options.slice();
 options[item.answer]=meaning;
 options[(item.answer+1)%4]=other;
 return {...item,options,explanation:'«'+meaning+'» encaja en este pasaje. '+reason};
}

// Reconstruir la única combinación desde los pasajes y sus anclas, sin usar la clave.
export function verify(item){
 const {sourceIds:ids,options,id}=item;
 const triple=id.startsWith('m3-');
 need(ids.length===(triple?3:2)&&new Set(ids).size===ids.length,id);
 need(options.length===4&&new Set(options).size===4&&new Set(options.map(s=>s.length)).size===1,id);
 const parts=options.map(s=>s.split('; '));
 need(parts.every(row=>row.length===ids.length),id);
 const expected=ids.map((key,i)=>{
  const [anchor,meaning,wrong,reason]=pairs[key];
  const prefix=(triple?'Fuente ':i?'lectura ':'Lectura ')+'ABC'[i]+': ';
  const label=(triple?'FUENTE ':'LECTURA ')+'ABC'[i]+(triple?'\n':' — ');
  const passage=item.passage.split(label)[1]?.split('\n\n')[0];
  need(passage?.includes(anchor)&&item.explanation.includes(reason),id);
  for(const text of [meaning,wrong])need(parts.filter(row=>row[i]===prefix+text).length===2,id);
  return prefix+meaning;
 }).join('; ');
 need(options.indexOf(expected)>=0&&options.indexOf(expected)===item.answer,id);
 return measure(item);
}

export function projectCompositions(r236){
 const target=new Map(r236.impact.filter(r=>r.mode==='quiz').map(r=>[r.id,r]));
 const roots=project(),out=[],used=new Set();
 need(target.size===36,'alcance');
 for(const level of ['principiante','intermedio','avanzado']){
  const live=readingPool(level,scope,'quiz');
  const base=live.filter(x=>!/^m[23]-/.test(x.id)).map(x=>roots.find(r=>r.id===x.id)?.candidate??x);
  const compose=items=>{
   const m2=m2ReadingPool(level,scope,'quiz',items);
   return [...m2,...m3ReadingPool(level,scope,'quiz',[...items,...m2])];
  };
  const prior=compose(base);
  // Descartar toda salida ajena a los 36 IDs de la revisión anterior.
  for(const candidate of compose(base.map(adapt)).filter(x=>target.has(x.id))){
   const {id,sourceIds}=candidate;
   const old=prior.find(x=>x.id===id),before=target.get(id);
   need(hash(old)===before.after&&hash(live.find(x=>x.id===id))===before.before,id);
   need(hash({...candidate,options:old.options,explanation:old.explanation})===before.after,id);
   sourceIds.forEach(key=>used.add(key));
   out.push({id,level,sourceIds,live_sha256:before.before,r236_sha256:before.after,
    candidate_sha256:hash(candidate),baseline:measure(old),observed:verify(candidate),
    semantic_status:'REVIEW',active:false,candidate});
  }
 }
 need(used.size===27&&out.length===36&&new Set(out.map(r=>r.id)).size===36,'inventario');
 return out;
}
