// IP · Segunda selección. Los contrastes se aplican al modelo individual
// después de componer, sin modificar las 105 combinaciones de R243.
import type {Level,Mode} from './grammar';
import type {ReadingChallenge,ReadingItem} from './reading';
import {readingSeedPool} from './reading';
import {mainIdeaClassificationR188} from './main-idea-r188-causal';
import {mainIdeaReconstructionR214} from './main-idea-r214-reconstruction';
import {m2ReadingPool} from './m2-reading';
import {m3ReadingPool} from './m3-reading';

type Review=[string,string,string,string,string,string,string,string,string];
const seeds:Review[]=[
 ['dos a cinco tardes','La ampliación del horario para facilitar las visitas',
  'La transferencia del préstamo al voluntariado del barrio','El préstamo sigue a cargo de la bibliotecaria.',
  'La compra de mesas para ampliar el horario','La petición de mesas sigue sin resolverse.',
  'La organización del trabajo de los voluntarios','Ordenar libros es un apoyo secundario al cambio anunciado.',
  'El aviso confirma tres tardes adicionales para recibir a estudiantes. La solicitud de mesas pertenece a otra nota y aún no está aprobada.'],
 ['más sol','Reconocer que no se aisló el efecto del riego',
  'Suponer que la tierra igualó las condiciones del ensayo','La tierra común no elimina la diferencia de exposición solar.',
  'Atribuir al riego el crecimiento observado','Como varió la luz, el efecto del agua no se aisló.',
  'Precisar con qué frecuencia se anotó la altura','La duración del estudio no indica la frecuencia de las mediciones.',
  'Los grupos recibieron cantidades distintas de luz. Para interpretar el efecto del riego hay que repetir la comparación con igual exposición solar.'],
 ['registro de física','Interpretar registros parciales de una feria',
  'Sumar visitantes únicos de dos secciones',
  'Sumar visitas a dos puestos omite física y puede contar a una persona dos veces.',
  'Comparar preferencias científicas de los asistentes',
  'La opinión de un alumno no mide el interés de todos los visitantes.',
  'Contrastar las visitas de dos puestos',
  'La comparación es cierta, pero omite por qué no se conoce el total.',
  'Hay 60 visitas a reciclaje y 45 a biología. Falta el registro de física y las visitas no identifican personas distintas.'],
 ['clubes voluntarios','Interpretar mejoras observadas con cautela metodológica',
  'Demostrar superioridad mediante incrementos entre centros',
  'Los instrumentos distintos impiden comparar directamente el tamaño de las mejoras.',
  'Atribuir los avances a los clubes',
  'La participación voluntaria deja abiertas otras explicaciones para el cambio.',
  'Describir diferencias iniciales entre ambos centros',
  'Los valores de partida no resumen el avance ni la advertencia metodológica.',
  'Los promedios subieron 12 y 6 puntos. Los instrumentos difieren y la participación fue voluntaria, por lo que la mejora no prueba una causa exclusiva.'],
 ['dispositivos ahorradores','Analizar reducciones y límites de atribución',
  'Confirmar ahorros atribuibles a los dispositivos',
  'El clima y las campañas cambiaron durante el mismo periodo.',
  'Atribuir reducciones uniformes a campañas municipales',
  'Las reducciones son del 15 %, 10 % y 5 %. No se aisló el efecto de la campaña.',
  'Destacar el ahorro absoluto del Norte',
  'La caída de 15 unidades en Norte es un detalle que no resuelve la atribución.',
  'Los consumos disminuyeron 15, 8 y 6 unidades. Coincidieron dispositivos, campañas y cambios de clima. Los registros no permiten aislar el aporte de cada factor.'],
 ['Dos relatos orales','Evaluar procedencia y contraste de fuentes',
  'Priorizar la narración con más detalles',
  'La cantidad de detalles no permite comprobar cuál fecha corresponde al suceso.',
  'Resolver discrepancias históricas mediante fotografías disponibles',
  'El texto menciona fotografías sin afirmar que resuelvan la discrepancia.',
  'Descartar testimonios por sus fechas distintas',
  'La curadora conserva su valor y propone contrastarlas con registros cercanos.',
  'Las fechas de los relatos no coinciden. Comparar registros próximos al acontecimiento permite comprobar las fechas y distinguir lo documentado de lo interpretado.'],
 ['240 estudiantes','Evaluar cambios y confusión entre grupos',
  'Medir efectos usando la brecha final',
  'Los grupos ya diferían en cuatro puntos y no se asignaron al azar.',
  'Descartar beneficios porque ambos grupos mejoraron',
  'Que ambos grupos mejoren no descarta un efecto adicional de las tutorías.',
  'Aislar efectos comparando los avances observados',
  'Comparar cambios corrige la diferencia inicial, pero no la selección voluntaria ni las condiciones domésticas.',
  'Las medias pasaron de 75 a 81 y de 71 a 74. La brecha inicial de cuatro puntos pasó a siete. Estudiar los cambios reduce la confusión inicial, pero no elimina la selección voluntaria.'],
 ['municipio costero','Distinguir cambios de incidencia y de medición',
  'Atribuir el aumento a la expansión urbana',
  'El texto menciona las viviendas junto con lluvias y una mayor cobertura del sistema.',
  'Descartar nuevos episodios por mejorar la detección',
  'Una detección mejor y un incremento real pueden coexistir.',
  'Explicar el aumento por las lluvias intensas',
  'La lluvia es una hipótesis y los avisos no equivalen a sucesos confirmados.',
  'El sistema cambió a la vez que las lluvias y la ocupación del suelo. Hay que comparar series con criterios comunes antes de atribuir la subida a una causa.'],
 ['un decreto redactado','Evaluar validez contextual de fuentes diferentes',
  'Privilegiar documentos oficiales por cercanía temporal',
  'La proximidad temporal no elimina los posibles intereses del autor.',
  'Corregir sesgos institucionales mediante testimonios posteriores',
  'La memoria puede reelaborarse y necesita contraste externo.',
  'Preferir resúmenes anónimos por su neutralidad',
  'La falta de autor y fecha impide evaluar su procedencia.',
  'El decreto es cercano al suceso, la entrevista recoge recuerdos tardíos y el resumen carece de procedencia verificable. Se necesitan registros externos para valorar cada afirmación.']
];
function seed(q:ReadingItem){
 const match=seeds.filter(([cue])=>q.passage.includes(cue));
 if(match.length!==1)throw Error('R244 fuente ambigua '+q.id);
 return match[0];
}
const correctText=(text:string)=>text.replace('misma exposición a luz','misma exposición a la luz').replace('esta actividad «sembraron curiosidad»','esta actividad «sembró curiosidad»');
export function quizSeed(q:ReadingChallenge):ReadingChallenge{
 const [,right,a,ra,b,rb,c,rc,why]=seed(q);
 if(q.options[q.answer]!==right)throw Error("R244 síntesis de origen alterada "+q.id);
 const options:[string,string,string,string]=[a,b,c,right];
 [options[3],options[q.answer]]=[options[q.answer],options[3]];
 return {...q,passage:correctText(q.passage),options,explanation:'Idea central: '+why+' Alternativas descartadas: «'+a+'»: '+ra+' «'+b+'»: '+rb+' «'+c+'»: '+rc};
}
const repaired=new Map(mainIdeaReconstructionR214().map(x=>[x.id,x]));
export function remainingIdeas(level:Level,mode:Mode):ReadingItem[]{
 if(mode==='clasificar')return mainIdeaClassificationR188(level).map(refineClaims).map(q=>({...q,passage:correctText(q.passage)}));
 const old=readingSeedPool(level,'Idea principal',mode);
 if(mode==='quiz')return old.filter(q=>q.id.endsWith('--quiz')).map(q=>quizSeed(q as ReadingChallenge));
 const bases=old.filter(x=>!/^m[23]-/.test(x.id)).map(q=>{
  const review=repaired.get(q.id);
  if(review)return review;
  if(!('order' in q))throw Error(q.id);
  return {...q,passage:correctText(q.passage),order:{...q.order,explanation:seed(q)[8]}};
 });
 const pairs=m2ReadingPool(level,'Idea principal',mode,bases);
 const triples=m3ReadingPool(level,'Idea principal',mode,[...bases,...pairs]);
 const byId=new Map(bases.map(b=>[b.id,b]));
 return [...bases,...pairs,...triples].map(q=>{
  const ids=(q as {sourceIds?:string[]}).sourceIds??[q.id];
  const sources=ids.map(id=>byId.get(id)!);
  const last=sources.at(-1)!;
  const distractor=falseConclusion(last);
  const parts:[string,string,string]=[sources[0].order.parts[0],(sources[1]??last).order.parts[1],last.order.parts[2]];
  const hint=ids.length===1?'Conserva el dato inicial, la relación y la conclusión respaldada. Descarta la otra conclusión.':
    ids.length===2?'Elige el dato de A, la relación de B y una conclusión respaldada por B. Sobra una ficha.':
    'Elige el dato de A, la relación de B y una conclusión respaldada por C. Sobra una ficha.';
  return {...q,order:{parts,hint,distractor,explanation:q.order.explanation+' La última ficha debe respetar lo que el texto permite afirmar.'}};
 });
}

// Otra conclusión plausible en el mismo caso. La tarea obliga a leer antes
// de ordenar incluso si los verbos sugieren la función de cada ficha.
const alternatives=[
 'Concluir que la limpieza eliminó los charcos del patio.',
 'Concluir que los ensayos comenzaron antes de revisar el material.',
 'Resumir el aumento ya comprobado de mariposas en el jardín.',
 'Concluir que la exposición reúne imágenes sin verificar su fecha.',
 'Resumir la venta de prendas para financiar una campaña.',
 'Concluir que las señales dañadas ya fueron sustituidas.',
 'Sintetizar que los puntos determinaron al equipo campeón.',
 'Concluir que los turnos dieron prioridad al centro con mejor conexión.',
 'Concluir que el mirador explica por sí solo el cambio.',
 'Sintetizar que los cronistas coinciden en la cifra de asistentes.',
 'Concluir que los tres centros representan a toda la región.',
 'Concluir que la diferencia de capturas mide directamente la abundancia.',
 'Concluir que la venta total de boletos equivale a la ganancia.',
 'Concluir que las tutorías causaron la mejora registrada.',
 'Concluir que el sendero se construyó entre ambas ediciones.',
 'Concluir que los asistentes representan los horarios de todas las familias.',
 'Concluir que la muestra refleja todos los árboles de la ciudad.',
 'Sintetizar que la coincidencia de lugar permite fijar la fecha.',
 'Concluir que la temperatura explica por sí sola la germinación.',
 'Concluir que las dos tasas permiten ordenar a las universidades.',
 'Concluir que los semáforos explican la mejora del transporte.',
 'Formular una explicación definitiva basada en la coincidencia cronológica.',
 'Concluir que basta convertir las notas a una misma escala.',
 'Concluir que el mayor total implica más recuperación por habitante.',
 'Concluir que el frío basta para explicar los cambios en consultas.',
 'Concluir que los cuestionarios son equivalentes por evaluar lectura.',
 'Concluir que el promedio final representa al grupo inicial.',
 'Concluir que excluir los extremos aumenta necesariamente la precisión.',
 'Concluir que la mejora media se reprodujo en todas las zonas.',
 'Concluir que la tasa bruta demuestra mayor riesgo a cada edad.',
 'Concluir que el escenario más favorable describe la cosecha obtenida.',
 'Concluir que las razones entrevistadas se aplican a toda familia migrante.',
 'Concluir que las nuevas lecturas miden un cambio ambiental comprobado.',
 'Concluir que el número de estudios basta para descartar discrepancias.',
 'Concluir que la caída en los costos demuestra eficiencia energética.',
 'Formular una conclusión uniforme de mejora para todos los grados.'
];
function falseConclusion(q:ReadingItem){
 if(q.id.startsWith('reading-main-reconstruct-'))return alternatives[Number(q.id.split('-').at(-1))];
 const wrong=[
  'Concluir que las mesas solicitadas ya se compraron.',
  'Atribuir toda la diferencia de crecimiento al riego.',
  'Calcular la asistencia total sumando los dos registros.',
  'Atribuir el avance de cada centro únicamente a su club.',
  'Explicar la reducción únicamente por los dispositivos.',
  'Descartar los relatos por no coincidir en la fecha.',
  'Atribuir al programa la diferencia final entre los dos grupos.',
  'Interpretar los avisos como un conteo de inundaciones confirmadas.',
  'Preferir el documento más antiguo sin contrastar su contenido.'
 ];
 return wrong[seeds.indexOf(seed(q))];
}

// Evitar que una palabra modal revele la categoría. Estas inferencias exigen
// conectar información separada y conservan la justificación revisada R188.
const implicit=[
 'La lista de próximas visitas sigue abierta a cambios.',
 'El estado de la estructura importa para elegir la intervención.',
 'Quedan veinte cuadernos para otra entrega.',
 'Los turnos permiten evitar que los cursos coincidan en la cancha.',
 'El mural ofrece distintas perspectivas generacionales del barrio.',
 'La ampliación del menú depende de la respuesta del alumnado.',
 'Quien desconocía la separación de materiales contó con orientación.',
 'El horario ampliado es otra explicación del aumento de consultas.',
 'La entrevista presencial abre una vía de participación para usuarios desconectados.',
 'Un municipio grande tiene ventaja al comparar únicamente cantidades totales.',
 'El nuevo ensayo reduce una diferencia entre las condiciones de cultivo.',
 'La revisión buscaba prevenir un error en el anuncio.',
 'Menos jornadas de actividad ofrecen otra explicación del menor gasto.',
 'Quien use una edición anterior corre el riesgo de ir a un sitio equivocado.',
 'Los documentos ofrecen una vía para ordenar las versiones contradictorias.',
 'La ruta de veinte minutos pierde su ventaja si la espera adicional supera diez minutos.',
 'Las notas finales mezclan la situación de partida con los cambios posteriores.',
 'El arrastre de sedimentos por la lluvia es una hipótesis para investigar.',
 'Una parcela extensa permite reunir más kilos con el mismo rendimiento por metro.',
 'La composición del grupo al cierre depende de quiénes dejaron de participar.',
 'La modificación del calendario compite con las becas como explicación del aumento.',
 'Obtener un promedio conjunto de escalas distintas arriesga mezclar conceptos.',
 'Una parte de las alertas nuevas admite una explicación instrumental.',
 'El orden de las regiones por tasa bruta no garantiza el orden tras el ajuste.',
 'La comparación solicitada mide la sensibilidad del promedio a las exclusiones.',
 'Una tarifa menor permite gastar menos dinero con igual consumo.',
 'La distancia temporal aporta perspectivas distintas que requieren corroboración.',
 'Una media favorable es compatible con diferencias entre centros.',
 'Una suma simple confundiría el acceso de los hogares con el uso individual.',
 'Un estudiante que solo lee por obligación cuenta de forma distinta en las encuestas.',
 'Elegir otro escenario altera las condiciones de la predicción.',
 'La falta de autoría dificulta situar el resumen en su contexto.',
 'La media es insuficiente para describir la experiencia de cada participante.',
 'Los conteos y los testimonios responden a preguntas complementarias.',
 'Un descenso proporcionalmente mayor de la matrícula elevaría el costo por alumno.',
 'La facilidad para reportar y la lluvia son explicaciones compatibles del aumento.'
];
function refineClaims(q:ReadingItem):ReadingItem{
 if(!('claims' in q))throw Error(q.id);
 const ids=(q as {sourceIds?:string[]}).sourceIds??[q.id];
 const claims=q.claims.map(c=>{
  if(c.tag!=='inference')return c;
  const prefix=c.text.match(/^(?:Según la lectura [AB]|Se afirma sobre A|Fuente [ABC]): /)?.[0]??'';
  const id=ids[prefix?'ABC'.indexOf(prefix.slice(-3,-2)):0];
  if(!id)throw Error('Fuente de inferencia '+q.id);
  if(!id.startsWith('reading-main-detective-'))return c;
  const meaning=implicit[Number(id.split('-').at(-1))];
  if(!meaning)throw Error(id);
  const reasons:Record<string,string>={
   '2':'De los sesenta cuadernos se repartieron cuarenta. Los veinte restantes se deducen de la resta y están reservados para quienes lleguen después.',
   '4':'Los relatos de mayores y jóvenes reúnen perspectivas de generaciones distintas, sin abarcar toda la historia local.',
   '15':'La diferencia entre treinta y veinte es de diez minutos. Si la espera adicional supera esa diferencia, se pierde la ventaja del viaje corto.',
   '17':'La asociación temporal con la lluvia permite investigar el arrastre de sedimentos. No demuestra su origen.',
   '34':'Si la matrícula cae en mayor proporción que el gasto, el cociente gasto por estudiante sube aunque el total baje.'
  };
  return {...c,text:prefix+meaning,explanation:reasons[id.split('-').at(-1)!]??c.explanation};
 });
 if(q.id.startsWith('m3-')&&'explanation' in q)return {...q,claims,explanation:claims.map(c=>c.text+' → '+c.explanation).join(' ')};
 return {...q,claims};
}
