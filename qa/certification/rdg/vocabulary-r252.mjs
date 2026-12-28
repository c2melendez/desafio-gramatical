// R252 · Proyección previa. Mantiene intactos el pool R242 y sus decisiones.
import {readingPool} from '../../../src/lib/reading.ts';
import {VOCABULARY_SEEDS} from '../../../src/lib/reading-vocabulary-block.ts';
import {projectR251} from './vocabulary-r251.mjs';

// Término, situación de transferencia, sentido y tres lecturas incompatibles.
// El número final identifica la operación del plan de Repaso R2.
const cards=`
horario|El horario pasó de dos tardes de atención a cinco por semana. El cierre diario sigue a las seis.|distribución de las horas de servicio|duración de cada préstamo|plazo para devolver cada libro|turno de una sola bibliotecaria|2
periodo|Las semillas se observaron durante un periodo de cuatro semanas. La revisión se hacía cada lunes.|intervalo completo de observación|pausa entre dos revisiones|momento de la primera medición|tiempo de preparación del suelo|4
registros|Cada puesto anotó cuántas personas lo visitaron. Faltan los registros del último puesto para sumar las visitas.|anotaciones de asistencia|comentarios sobre la feria|permisos de cada puesto|nombres de los expositores|3
banco|En la plaza instalaron un banco con respaldo. Marta se sentó allí a esperar el autobús.|asiento de uso compartido|entidad de ahorro local|conjunto de peces del lago|depósito de semillas|3
planta|La planta perdió hojas durante la sequía. Tras el riego brotaron dos tallos.|organismo de origen vegetal|piso superior de un edificio|fábrica de abono orgánico|plano de una vivienda|3
llave|La llave giró en la cerradura del archivo. La puerta se abrió y pudieron leer el acta.|pieza para abrir una puerta|clave de lectura del acta|herramienta para ajustar tubos|palanca para cortar el agua|3
claro|Antes nadie sabía cómo inscribirse. Con el aviso claro cada vecino entendió los pasos.|fácil de comprender|de color muy pálido|libre de obstáculos|lleno de luz natural|2
corriente|El río creció y la corriente arrastró los remos. La canoa acabó aguas abajo.|movimiento del agua|paso de electricidad|tendencia de opinión|ráfaga de aire frío|3
hoja|Una hoja amarilla se desprendió de la rama. Al recogerla vieron sus nervaduras.|órgano de un árbol|lámina de una puerta|página de una libreta|cuchilla de una navaja|3
raíz|Una raíz levantó la acera al crecer bajo el suelo. Seguía unida al tronco.|parte subterránea del árbol|motivo de una discusión|base de una palabra|resultado de un cálculo|3
instrumentos|Para evaluar la lectura usaron dos instrumentos. Una prueba medía rapidez y la otra medía comprensión.|recursos para medir un desempeño|aparatos de grabación de voces|recursos para enseñar a leer|materiales de consulta del curso|1
sensibilización|La campaña de sensibilización mostró cuánto se desperdicia con un grifo abierto. Buscaba cambiar los hábitos del barrio.|desarrollo de conciencia sobre un problema|medición de la presión del agua|cobro por el consumo de agua|reparación de la red del barrio|3
discrepancia|El acta fecha la reunión el lunes y el diario la sitúa el martes. Esa discrepancia obliga a buscar otra fuente.|diferencia entre dos versiones|acuerdo para corregir una fecha|ausencia de una fecha en el acta|prueba de una falsificación|2
ambiguo|El aviso decía que Ana llamó a Laura al salir. Resultó ambiguo porque ambas pudieron ser quienes salieron.|abierto a distintas lecturas|difícil por sus tecnicismos|contrario a los hechos narrados|impreciso por falta de nombres|3
conciso|El primer aviso repetía la hora tres veces. El segundo fue conciso y conservó todos los datos en una línea.|breve y suficiente|breve pero incompleto|detallado y redundante|preciso pero extenso|2
implícito|El cuento nunca menciona el miedo. El temblor de las manos deja ese temor implícito.|sugerido por indicios|declarado por el autor|negado por las acciones|anticipado por el título|2
contrastar|Para contrastar los relatos, la editora puso las dos fechas lado a lado y marcó sus diferencias.|comparar dos versiones|fundir ambas versiones|elegir la primera versión|descartar los dos relatos|1
respaldar|Para respaldar su petición de más buses, la comisión adjuntó conteos de viajeros que se quedaron en la parada.|dar apoyo con pruebas|archivar una copia digital|autorizar la nueva ruta|sustituir la propuesta inicial|3
matizar|El titular decía que todos mejoraron. Hubo que matizar la frase porque solo mejoraron los asistentes regulares.|limitar el alcance de una afirmación|retirar la afirmación completa|ampliar el alcance de una conclusión|confirmar el efecto en toda la población|4
inferir|Nadie vio entrar al perro. Las huellas mojadas permitieron inferir que había pasado por el patio.|deducir a partir de señales|narrar una observación directa|descartar una explicación posible|repetir un testimonio anterior|3
pertinente|Para explicar el retraso se consideró pertinente la hora de salida del bus. El color de los asientos quedó fuera del análisis.|relacionado con la pregunta|atractivo para los lectores|favorable al conductor|verificado por pasajeros|2
coherente|La versión inicial situaba el regreso antes de la salida. Tras corregir la fecha, el relato fue coherente.|compatible entre sus partes|fiel a las palabras del testigo|completo en todos los detalles|probado por fuentes externas|2
literal|La frase decía que el actor rompió el hielo. Era literal porque usó un martillo sobre el estanque congelado.|ajustado al sentido directo|empleado como símbolo social|usado como exageración cómica|referido al inicio del diálogo|3
provisional|El recuento es provisional. Faltan dos mesas y el orden podría cambiar al sumar sus votos.|sujeto a revisión posterior|confirmado por todas las mesas|rechazado por error de cálculo|limitado a votos impugnados|5
exhaustivo|El examen fue exhaustivo dentro del archivo municipal. Se revisó cada expediente allí guardado, sin consultar otros archivos.|completo dentro del fondo indicado|extendido a todos los archivos del país|limitado a una muestra de expedientes|centrado en los expedientes recientes|4
confusores|El estudio compara dos cursos que ya diferían en edad y rendimiento. Esos posibles confusores impiden atribuir la diferencia solo al método.|factores que ofrecen otra explicación|errores verificados de transcripción|efectos causados por el nuevo método|preguntas que los alumnos omitieron|5
incidencia|Los avisos aumentaron al instalar sensores. Para estimar la incidencia se contaron solo inundaciones nuevas y comprobadas durante el año.|frecuencia de sucesos nuevos|cantidad de alertas recibidas|gravedad de los daños acumulados|capacidad de los sensores instalados|4
procedencia|Antes de citar la carta se investigó su procedencia. Se comprobó quién la escribió, en qué lugar y en qué fecha.|origen documentado de la pieza|veracidad de cada afirmación|estado actual del manuscrito|efecto político de la publicación|1
polisemia|El diccionario reúne bajo una misma entrada el brazo humano y el brazo de un río. La clase estudió esa polisemia.|diversidad de sentidos de un término|equivalencia entre dos palabras|variación regional de la pronunciación|derivación de una palabra compuesta|1
connotación|El anuncio llama hogar al albergue. La autora eligió esa voz por su connotación de afecto y refugio.|asociación emocional evocada|descripción física del edificio|clasificación legal del albergue|explicación del origen del vocablo|3
denotación|El glosario describe el puente como estructura para salvar un obstáculo. Esa denotación se distingue del símbolo de unión del poema.|referencia directa del término|resonancia afectiva del poema|intención persuasiva del poeta|historia de la palabra empleada|2
ambivalente|La crítica fue ambivalente. La innovación le produjo entusiasmo y a la vez recelo por sus consecuencias.|presencia de valoraciones opuestas|ausencia de una valoración personal|rechazo de todas las consecuencias|cambio definitivo hacia la aprobación|1
subyacente|Las grietas eran visibles. El peritaje detectó humedad detrás del muro como causa subyacente del deterioro.|que opera bajo lo aparente|que aparece después del daño|que se percibe a primera vista|que carece de efecto material|2
disonancia|Se prometió ampliar el horario, pero se redujeron los turnos. La disonancia entre anuncio y práctica motivó la queja.|falta de correspondencia|perturbación del sonido|demora en difundir el anuncio|diferencia de tono entre voces|2
sesgo|La encuesta sobre transporte solo llegó a usuarios de automóvil. Ese sesgo deja fuera a quienes dependen del bus.|distorsión por la selección|variación por azar en el recuento|error al sumar las respuestas|falsificación deliberada de datos|3
extrapolar|Se probó la técnica en una finca. La agrónoma pidió más ensayos antes de extrapolar el resultado a toda la región.|extender una conclusión a otros casos|repetir el ensayo en la misma finca|calcular el promedio de las parcelas|descartar la observación inicial|4
operacionalizar|Para operacionalizar la participación, el equipo decidió contar las intervenciones por sesión y registrar su duración.|traducir un concepto en indicadores|establecer las causas de una conducta|mejorar la asistencia a las sesiones|confirmar la hipótesis del equipo|1
circunscribir|Solo se estudió a residentes urbanos. El informe pidió circunscribir las conclusiones a esa población.|delimitar el campo de aplicación|ampliar la muestra a otras zonas|describir el perímetro de la ciudad|ordenar los resultados por distrito|4
contingente|La ampliación del centro es contingente. Únicamente se hará si se renueva el convenio de financiación.|dependiente de una condición|garantizada por una partida vigente|cancelada por falta de recursos|prevista para una fecha inamovible|4
refutar|La tesis sostenía que todos los metales se hunden en agua. Un ejemplo de litio flotante bastó para refutar esa afirmación universal.|mostrar que una tesis es falsa|poner un caso a favor de la tesis|precisar el vocabulario de la tesis|confirmar la frecuencia del fenómeno|3
dilucidar|Las actas discrepaban sobre la autoría. Para dilucidar la cuestión se cotejaron firmas y borradores hasta identificar a la autora.|aclarar una cuestión dudosa|presentar una duda adicional|preservar el anonimato de la fuente|postergar una decisión editorial|3
taxativo|El reglamento es taxativo para esta sala. Prohíbe el ingreso con alimentos sin contemplar excepciones.|terminante en lo que dispone|abierto a acuerdos individuales|pendiente de una resolución futura|aplicable a cualquier edificio|4
anacrónico|Una película ambientada en el siglo XVI mostró un reloj digital. El crítico señaló ese detalle anacrónico.|ajeno a la época representada|impreciso en su ubicación espacial|incompatible con el género dramático|omitido en la versión restaurada|3
intertextual|La novela retoma el final de una leyenda y lo invierte. El comentario destaca esa relación intertextual.|vínculo entre obras distintas|contradicción interna de la trama|alternancia de voces narrativas|coincidencia en la fecha de edición|3
paráfrasis|La alumna conservó la idea del ensayo y la reformuló con palabras propias. Su paráfrasis ocupó tanto espacio como el original.|reformulación fiel del contenido|reproducción textual del fragmento|reducción a los puntos principales|valoración crítica del argumento|2
`.trim().split('\n').map(row=>row.split('|'));
const extra={
 horario:['El horario del museo reserva las mañanas para visitas escolares.','El horario del comedor fija la apertura a las once y el cierre a las dos.'],
 periodo:['El periodo de prueba comenzó en abril y duró tres meses.','Durante el periodo de incubación se registró la temperatura cada día.'],
 registros:['Los registros de entrada indican cuántos alumnos asistieron cada lunes.','Sumaron los registros del torniquete para contar los asistentes al teatro.'],
 instrumentos:['Los instrumentos de diagnóstico incluyeron una prueba oral y otra escrita.','Entre los instrumentos de evaluación figuraba una escala de fluidez.'],
 sensibilización:['La jornada de sensibilización invitó a los vecinos a reducir los desechos.','La sensibilización sobre el desperdicio buscaba cambiar las compras familiares.'],
 discrepancia:['Había una discrepancia entre las cifras de la portada y las del anexo.','La discrepancia surgió porque un testigo dijo mayo y otro junio.'],
 confusores:['Los turnos eran distintos y el descanso previo también. Ambos son posibles confusores al evaluar el efecto del desayuno sobre la atención.','La edad y la dieta pueden actuar como confusores si se atribuye toda mejora al deporte.'],
 incidencia:['Para medir la incidencia de derrumbes se contaron los nuevos casos de cada trimestre.','La incidencia de averías se calculó por cada mil horas de uso, sin contar dos veces el mismo fallo.'],
 procedencia:['La fecha y el taller de impresión permitieron establecer la procedencia del mapa.','La firma y el sello de la emisora permitieron identificar la procedencia del audio.']
};
const subject='Vocabulario en contexto';
const base=cards.map(([word,scene,meaning,a,b,c,objective])=>{
 const contexts=VOCABULARY_SEEDS.find(s=>s.word===word)?.contexts;
 const [fact,example]=extra[word]??[contexts[0],contexts[2]];
 return {word,scene,meaning,wrong:[a,b,c],fact,example,objective:'VC-0'+objective};
});
function rotate(xs,k){return [...xs.slice(k),...xs.slice(0,k)]}
function candidate(q,mode,refs,k){
 const many=refs.length>1;
 const sourceIds=q.sourceIds??[q.id];
 const parts=refs.map(({word,scene,fact,example},i)=>{
  const detail=mode==='quiz'?scene:mode==='clasificar'?fact:example;
  return 'FUENTE '+'ABC'[i]+'\n«'+word+'» · '+detail;
 });
 const words=refs.map(x=>'«'+x.word+'»').join(', ');
 const model={id:q.id,level:q.level,subtopic:subject,title:'Lectura de '+words,passage:parts.join('\n\n'),
  ...(many?{sourceIds}:{}),reviewStatus:'editorial-draft'};
 const first=refs[0];
 const explain=refs.map(({word,meaning,scene,fact,example,wrong},i)=>{
  const clue=mode==='quiz'?scene:mode==='clasificar'?fact:example;
  return 'En '+ 'ABC'[i]+', «'+clue+'» permite interpretar «'+word+'» como «'+meaning+'» y descartar «'+wrong[0]+'».';
 }).join(' ');
 if(mode==='quiz'){
  const render=xs=>xs.length===3?xs.map((v,i)=>'Fuente '+'ABC'[i]+': '+v).join('; '):xs.join(' / ');
  const key=render(refs.map(x=>x.meaning));
  // Todos los sentidos de cada columna se contrastan. Con dos o tres
  // fuentes, cada lectura por separado deja dos alternativas posibles.
  const masks=refs.length===2?[1,2,3]:[3,5,6];
  const other=many?masks.map(n=>render(refs.map((x,i)=>n&(1<<i)?x.wrong[0]:x.meaning))):first.wrong;
  const options=rotate([key,...other],(4-q.answer)%4);
  if(refs.length===3)return {...model,question:'Interpreta las expresiones.'+refs.map((x,i)=>' '+'ABC'[i]+': ¿Qué significa «'+x.word+'»?').join(''),options,answer:options.indexOf(key),explanation:explain,sourceContrast:{options,explanation:explain}};
  return {...model,question:many?'¿Qué serie conserva el sentido de cada expresión en el orden de las fuentes?':'¿Cómo se interpreta '+words+' en esta situación?',options,answer:options.indexOf(key),explanation:explain};
 }
 if(mode==='clasificar'){
  const [a,b=first,c=first]=rotate(refs,k%refs.length);
  const direct={text:a.fact,tag:'explicit',explanation:'El pasaje lo afirma literalmente al presentar «'+a.word+'».'};
  const gloss=(x,value)=>'Aquí «'+x.word+'» se interpreta como «'+value+'».';
  const yes={text:gloss(b,b.meaning),tag:'inference',explanation:'De «'+b.fact+'» se deduce «'+b.meaning+'» por sustitución.'};
  const no={text:gloss(c,c.wrong[k%3]),tag:'unsupported',explanation:'La pista «'+c.fact+'» apunta a «'+c.meaning+'». La interpretación propuesta cambia ese sentido.'};
  return {...model,question:'Clasifica las afirmaciones según las pistas de cada lectura.',claims:rotate(k%2?[yes,direct,no]:[no,direct,yes],k%3)};
 }
 const tiles=refs.map(x=>x.meaning);
 if(tiles.length===1)tiles.unshift('«'+first.word+'»',first.example);
 if(tiles.length===2)tiles.unshift(first.example);
 return {...model,order:{parts:tiles,distractor:refs[k%refs.length].wrong[0],
  hint:['','Ordena término, evidencia y sentido. Descarta la lectura incompatible.','Elige la evidencia de A y después los sentidos de A y B, en ese orden.','Relaciona cada palabra con su sentido en el orden A, B y C. Sobra una ficha.'][refs.length],explanation:explain}};
}
export function vocabularyBatch(){
 const revised=new Map(projectR251().map(x=>[x.id,x.candidate]));
 const rows=[];
 for(const [i,level] of ['principiante','intermedio','avanzado'].entries()){
  for(const mode of ['quiz','clasificar','construir']){
   const pool=readingPool(level,subject,mode);
   const lookup=new Map(pool.filter(q=>!q.sourceIds).map((q,j)=>[q.id,base[[0,10,25][i]+j]]));
   for(const [k,old] of pool.entries()){
    const refs=(old.sourceIds??[old.id]).map(id=>lookup.get(id));
    const item=old.sourceContrast?old:revised.get(old.id)??candidate(old,mode,refs,k);
    const adjudicated=['VC-03','VC-03','VC-01','VC-02','VC-03','VC-03','VC-03'];
    const mapped=adjudicated[[...revised.keys()].indexOf(old.id)];
    rows.push({old,item,mode,objectives:mapped?[mapped]:[...new Set(refs.map(x=>x.objective))]});
   }
  }
 }
 return rows;
}
