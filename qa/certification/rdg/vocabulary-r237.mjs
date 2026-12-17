// Ajustes editoriales de las composiciones. No se sustituyen los ítems base.
import {project} from './vocabulary-r236.mjs';
import {vocabularyQuizHash as hash} from './vocabulary-quiz-ce.ts';
import {readingSeedPool as readingPool} from '../../../src/lib/reading.ts';
import {m2ReadingPool} from '../../../src/lib/m2-reading.ts';
import {m3ReadingPool} from '../../../src/lib/m3-reading.ts';

// Ancla del estímulo, significado contextual, confusión plausible y contraste.
const pairs={
  "reading-principiante-1-3--quiz": [
    "Durante cuatro semanas",
    "Un período de cuatro semanas consecutivas de observación.",
    "El intervalo entre dos riegos sucesivos de estas macetas.",
    "Durante esas semanas se registraron altura y agua. El texto no fija una pausa entre riegos."
  ],
  "reading-principiante-2-3--quiz": [
    "registro de física",
    "Las anotaciones que reúnen los conteos de visitas por puesto.",
    "Las listas de los puestos inscritos para exponer en la feria.",
    "Ya se nombran los tres puestos. Falta la cifra de física para sumar visitas. Una persona puede visitar varios puestos."
  ],
  "vocab-quiz-0": [
    "se sentó",
    "asiento para varias personas",
    "entidad que guarda el dinero",
    "El grupo se sentó para comer. Esa acción requiere un asiento."
  ],
  "reading-principiante-0-3--quiz": [
    "de dos a cinco tardes",
    "La biblioteca abrirá cinco tardes semanales en lugar de dos.",
    "La biblioteca añadirá cinco tardes a las dos que ya ofrecía.",
    "Cinco es el total nuevo. Al pasar de dos a cinco se agregan tres tardes."
  ],
  "vocab-quiz-1": [
    "trasplantó",
    "ser vivo vegetal que crece y necesita recursos",
    "nivel de un edificio destinado a departamentos",
    "El jardinero la trasplanta a una maceta. Esa acción se aplica al vegetal."
  ],
  "reading-intermedio-5-3--quiz": [
    "fechas diferentes",
    "Una diferencia entre las fechas que dan dos testimonios.",
    "Una falta de documentos sobre la fecha de la festividad.",
    "Hay documentos y relatos. Son las fechas de los dos testimonios las que difieren."
  ],
  "vocab-quiz-8": [
    "evitara repetir",
    "que expresa lo necesario con pocas palabras",
    "que excluye los datos centrales del mensaje",
    "La directora pide evitar repeticiones. Eso permite abreviar sin perder lo esencial."
  ],
  "vocab-quiz-17": [
    "pendientes de revisión",
    "que no es definitivo y puede modificarse",
    "que se descartó tras la primera revisión",
    "La revisión sigue pendiente. El resultado puede cambiar y aún no se ha rechazado."
  ],
  "reading-intermedio-3-3--quiz": [
    "instrumentos distintos",
    "Las herramientas utilizadas para medir el rendimiento lector.",
    "Las reglas para asignar a los estudiantes entre ambos clubes.",
    "Los puntos proceden de mediciones. El reparto sin sorteo es otra limitación del estudio."
  ],
  "vocab-quiz-18": [
    "documentos y registros",
    "que examina todos los aspectos pertinentes con detalle",
    "que examina solo una muestra representativa de pruebas",
    "La revisión abarca los documentos y registros disponibles. Una muestra dejaría parte fuera."
  ],
  "reading-intermedio-4-3--quiz": [
    "hábitos de consumo",
    "La promoción de hábitos de uso responsable del agua.",
    "El cálculo del ahorro de agua después de la campaña.",
    "La campaña se refiere a los hábitos. Las cifras por sector pertenecen al registro de consumo."
  ],
  "vocab-quiz-7": [
    "respuestas distintas",
    "que admite más de una interpretación",
    "que pide varias respuestas correctas",
    "Las lecturas distintas surgen de la redacción de la consigna. No se pidió enumerar respuestas."
  ],
  "vocab-quiz-9": [
    "mediante sus acciones",
    "que se da a entender sin expresarse directamente",
    "que se indica en las palabras del mismo narrador",
    "El lector deduce el temor de lo que hace el personaje. El relato no necesita nombrarlo."
  ],
  "vocab-quiz-16": [
    "no como metáfora",
    "que reproduce el sentido exacto de las palabras sin metáforas",
    "que interpreta las palabras por su valor simbólico o figurado",
    "El docente excluye expresamente la metáfora y pide atender al sentido directo."
  ],
  "vocab-quiz-10": [
    "ambas versiones",
    "comparar elementos para reconocer semejanzas y diferencias",
    "combinar relatos para ofrecer una versión única del suceso",
    "Antes de publicar se cotejan dos versiones. Fundirlas ocultaría los puntos de desacuerdo."
  ],
  "vocab-quiz-34": [
    "leyenda anterior",
    "que establece relaciones entre textos mediante alusiones o referencias",
    "que establece relaciones entre episodios dentro de una misma narración",
    "La leyenda es un texto anterior a la novela. El diálogo vincula dos obras."
  ],
  "reading-avanzado-6-3--quiz": [
    "medias iniciales distintas",
    "Factores ajenos a las tutorías que pueden explicar la diferencia.",
    "Cambios de puntaje registrados en ambos grupos tras las tutorías.",
    "Los grupos ya diferían al inicio. La brecha final de siete puntos incluye esa diferencia previa de cuatro."
  ],
  "vocab-quiz-35": [
    "sin modificar su idea",
    "reformulación con palabras distintas que conserva el sentido original",
    "transcripción que mantiene las mismas palabras de la versión original",
    "El editor aclara la idea al reformularla. Una transcripción repetiría la redacción."
  ],
  "reading-avanzado-7-3--quiz": [
    "inundaciones reales",
    "La frecuencia de las inundaciones que efectivamente ocurrieron.",
    "La frecuencia de los avisos emitidos por el sistema de alertas.",
    "La ampliación del sistema puede elevar el número de avisos sin que aumenten las inundaciones."
  ],
  "vocab-quiz-19": [
    "de un río",
    "presencia de varios significados relacionados en una palabra",
    "empleo de distintas palabras para designar un mismo concepto",
    "Brazo nombra una parte del cuerpo y una ramificación del río. Cambia el sentido de una misma voz."
  ],
  "vocab-quiz-20": [
    "esperanza",
    "asociación subjetiva o cultural añadida al significado básico",
    "significado literal de una palabra recogido en el diccionario",
    "Amanecer evoca esperanza en la campaña. Su significado básico alude al comienzo del día."
  ],
  "reading-avanzado-8-3--quiz": [
    "anónimo sin fecha",
    "El origen verificable: quién produjo la fuente y cuándo.",
    "La coincidencia de la fuente con otros datos históricos.",
    "El resumen carece de autor y fecha. Corroborar su contenido con otros registros es una operación distinta."
  ],
  "vocab-quiz-21": [
    "objeto físico",
    "significado directo y básico de una expresión",
    "significado simbólico vinculado a una palabra",
    "La referencia física de la llave permite separarla de sus usos simbólicos."
  ],
  "vocab-quiz-33": [
    "batalla antigua",
    "propio de una época distinta y situado fuera de su tiempo",
    "propio de un lugar diferente y situado fuera de su región",
    "La reconstrucción de una batalla antigua exige comprobar la época del detalle. Un error de ubicación sería espacial."
  ],
  "vocab-quiz-22": [
    "entusiasmo y desconfianza",
    "que manifiesta sentimientos o valoraciones opuestas a la vez",
    "que cambia una valoración por otra tras conocer nuevos datos",
    "El entusiasmo y la desconfianza coexisten en la reacción. No se describe una sucesión de opiniones."
  ],
  "vocab-quiz-32": [
    "no admitía dudas",
    "que expresa una afirmación de modo categórico y sin reservas",
    "que sostiene una conclusión con pruebas firmes y suficientes",
    "La respuesta no admitía dudas pese a la falta de datos. El tono firme no garantiza que haya pruebas."
  ],
  "vocab-quiz-23": [
    "explicaba los síntomas",
    "que está presente como fundamento aunque no sea visible",
    "que se manifiesta como un síntoma evidente del problema",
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
 // Las claves de las fuentes deben sobrevivir literalmente a la composición.
 need(options[item.answer]===meaning,item.id);
 options[(item.answer+1)%4]=other;
 return {...item,options,explanation:'«'+meaning+'» encaja en este pasaje. '+reason};
}

// Reconstruir la única combinación desde los pasajes y sus anclas, sin usar la clave.
export function verify(item){return verifyPairs(item,pairs);}
function verifyPairs(item,contrasts){
 const {sourceIds:ids,options,id}=item;
 const triple=id.startsWith('m3-');
 need(ids.length===(triple?3:2)&&new Set(ids).size===ids.length,id);
 need(options.length===4&&new Set(options).size===4&&new Set(options.map(s=>s.length)).size===1,id);
 const parts=options.map(s=>s.split('; '));
 need(parts.every(row=>row.length===ids.length),id);
 const expected=ids.map((key,i)=>{
  const [anchor,meaning,wrong,reason]=contrasts[key];
  const prefix=(triple?'Fuente ':i?'lectura ':'Lectura ')+'ABC'[i]+': ';
  const label=(triple?'FUENTE ':'LECTURA ')+'ABC'[i]+(triple?'\n':' — ');
  const passage=item.passage.split(label)[1]?.split('\n\n')[0];
  need(passage?.includes(anchor)&&item.explanation.includes(reason),id);
  for(const text of [meaning,wrong])need(parts.filter(row=>row[i]===prefix+text).length===2,id);
  return prefix+meaning;
 }).join('; ');
 need(options.indexOf(expected)>=0&&options.indexOf(expected)===item.answer,id);
 // Si todas las filas siguen siendo distintas al retirar una columna,
 // las demás fuentes bastan para identificar la respuesta.
 const omittable=ids.filter((key,i)=>new Set(parts.map(row=>
  JSON.stringify(row.filter((_,j)=>i!==j)))).size===options.length);
 return {...measure(item),omittable};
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
   need(candidate.options[candidate.answer]===old.options[old.answer],id);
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

// Private successor only. Preserve R237 as the immutable pre-order witness.
export async function reviewVocabularyOrder(r236){
 const {projectReadingOrder}=await import('./reading-composition-review.mjs');
 return projectCompositions(r236).map(({candidate:before,candidate_sha256:prior})=>{
  const candidate=projectReadingOrder(before);
  const observed=verify(candidate);
  return {id:candidate.id,prior,candidate_sha256:hash(candidate),observed,
   semantic_status:'REVIEW',active:false,candidate};
 });
}

// Contrastes privados. La versión de orden y sus huellas permanecen intactas.
const revisedDistractors={
  "reading-principiante-1-3--quiz": "El período entre riegos consecutivos de aquellas macetas.",
  "reading-principiante-2-3--quiz": "Las listas de grupos registrados para participar en la feria.",
  "vocab-quiz-0": "entidad que custodia ahorros",
  "reading-principiante-0-3--quiz": "La biblioteca añadirá cinco tardes más a las dos anteriores.",
  "vocab-quiz-1": "piso de un edificio que alberga tres viviendas",
  "reading-intermedio-5-3--quiz": "Una ausencia de documentos sobre la fecha del encuentro.",
  "reading-intermedio-3-3--quiz": "Los criterios para distribuir estudiantes entre ambos clubes.",
  "reading-intermedio-4-3--quiz": "El cálculo del ahorro hídrico tras la nueva campaña.",
  "vocab-quiz-7": "que pide elegir dos opciones válidas",
  "vocab-quiz-9": "que aparece expresamente en las frases del autor",
  "vocab-quiz-10": "combinar testimonios para reconstruir una versión conjunta",
  "vocab-quiz-34": "que relaciona los acontecimientos pertenecientes a una misma narración",
  "vocab-quiz-35": "transcripción que reproduce fielmente las palabras del texto original",
  "reading-avanzado-7-3--quiz": "La periodicidad de notificaciones registradas por el municipio.",
  "vocab-quiz-19": "empleo de palabras distintas para designar idéntico concepto",
  "vocab-quiz-20": "significado literal de un término documentado en diccionarios",
  "vocab-quiz-21": "significado simbólico que rodea a una palabra",
  "vocab-quiz-22": "que sustituye una valoración por otra al conocer información",
  "vocab-quiz-32": "que respalda una idea con datos firmes y pruebas suficientes"
};
const revisedPairs=Object.fromEntries(Object.entries(pairs).map(([id,[anchor,meaning,wrong,reason]])=>
 [id,[anchor,meaning,revisedDistractors[id]??wrong,reason]]));
const words=s=>s.trim().split(/\s+/u).length;
export function verifyVocabularyWords(item){
 const observed=verifyPairs(item,revisedPairs);
 need(new Set(item.options.map(words)).size===1,item.id);
 return observed;
}
export async function reviewVocabularyWords(r236){
 const ordered=await reviewVocabularyOrder(r236);
 return ordered.map(({candidate:before,candidate_sha256:prior})=>{
  const options=before.options.map(text=>text.split('; ').map((part,i)=>{
   const key=before.sourceIds[i],old=pairs[key][2];
   return part.endsWith(': '+old)?part.slice(0,-old.length)+revisedPairs[key][2]:part;
  }).join('; '));
  const candidate={...before,options};
  const observed=verifyVocabularyWords(candidate);
  need(options[before.answer]===before.options[before.answer],candidate.id);
  return {id:candidate.id,prior,candidate_sha256:hash(candidate),observed,
   semantic_status:'REVIEW',active:false,candidate};
 });
}

// Private successor only. Retain the literal figure used in the reading bank.
const orchardSource='reading-principiante-1-3--quiz';
const priorClause='La docente escribió que esta actividad «sembraron curiosidad» entre los estudiantes.';
const revisedClause='La docente escribió que los experimentos «sembraron curiosidad» entre los estudiantes.';
export function reviewOrchardAgreement(row){
 const {candidate:q,id,candidate_sha256:prior}=row;
 need(q.id===id&&hash(q)===prior&&row.active===false&&row.semantic_status==='REVIEW',id);
 const index=q.sourceIds.indexOf(orchardSource);
 const label=id.startsWith('m3-')?'FUENTE '+'ABC'[index]+'\n':'LECTURA '+'ABC'[index]+' — ';
 need(index>=0&&q.passage.split(priorClause).length===2&&!q.passage.includes(revisedClause),id);
 need(q.passage.split(label)[1]?.split('\n\n')[0].includes(priorClause),id);
 const candidate={...q,passage:q.passage.replace(priorClause,revisedClause)};
 return {id,prior,candidate_sha256:hash(candidate),observed:verifyVocabularyWords(candidate),
  semantic_status:'REVIEW',active:false,candidate};
}
