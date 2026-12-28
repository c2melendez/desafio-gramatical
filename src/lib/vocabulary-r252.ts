import type {Level,Mode} from './grammar';
import type {ReadingItem} from './reading';
import {VOCABULARY_SEEDS} from './reading-vocabulary-block';
type Seed=ReadingItem & {answer:number;sourceIds?:string[];sourceContrast?:unknown};
// R236/R251 · regenerar únicamente con projectR251 y cotejar el SHA individual.
const revised:Record<string,ReadingItem>={
 "reading-principiante-2-3--quiz": {
  "id": "reading-principiante-2-3--quiz",
  "level": "principiante",
  "subtopic": "Vocabulario en contexto",
  "title": "La feria de ciencias",
  "passage": "La feria de ciencias abrió el viernes con puestos de física, biología y reciclaje. La organización informó que el puesto de reciclaje recibió 60 visitas y el de biología 45. No publicó el registro de física. Un estudiante escribió que todas las actividades fueron interesantes, una apreciación personal. El boletín escolar señaló que falta reunir los registros para calcular la asistencia total. Una reseña destacó que «los experimentos encendieron preguntas» entre los visitantes.",
  "claims": [
   {
    "text": "Reciclaje registró 60 visitas y biología 45.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "Reciclaje recibió al menos 15 visitas más que biología.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "La feria recibió exactamente 105 visitantes únicos.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «registros»?",
  "options": [
   "Una lista de los experimentos presentados en cada puesto.",
   "Una valoración personal de las actividades escrita por un visitante.",
   "Una relación de los puestos inscritos antes de la feria.",
   "Las anotaciones que reúnen los conteos de visitas por puesto."
  ],
  "answer": 3,
  "explanation": "«Una lista de los experimentos presentados en cada puesto.» Incorrecta. Los registros sirven para «calcular la asistencia total». Una lista de experimentos no da cantidades de visitas. «Una valoración personal de las actividades escrita por un visitante.» Incorrecta. El texto llama a esa valoración «una apreciación personal». No es un registro y no sirve para contar visitas. «Una relación de los puestos inscritos antes de la feria.» Incorrecta. El texto ya nombra los puestos: física, biología y reciclaje. Lo que falta de física es el número de visitas. «Las anotaciones que reúnen los conteos de visitas por puesto.» Correcta. Se publicaron los de reciclaje (60) y biología (45), pero no el de física. Sin los tres no se puede calcular la asistencia total.",
  "order": {
   "parts": [
    "Localizar los dos conteos publicados",
    "Reconocer el registro que falta",
    "Evitar calcular un total sin todos los datos"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-intermedio-3-3--quiz": {
  "id": "reading-intermedio-3-3--quiz",
  "level": "intermedio",
  "subtopic": "Vocabulario en contexto",
  "title": "Clubes voluntarios de lectura",
  "passage": "Dos centros incorporaron clubes voluntarios de lectura. En el centro A, el promedio pasó de 60 a 72 puntos; en B, de 64 a 70. Los profesores aplicaron instrumentos distintos y no se asignaron participantes al azar. Un comunicado celebró las mejoras, mientras un informe técnico advirtió que los datos no establecen la causa exclusiva de los cambios. Tampoco se reportaron tasas de abandono. Los investigadores explicaron que «las cifras abrieron una ventana» para observar cambios.",
  "claims": [
   {
    "text": "El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "El centro A registró una mejora absoluta mayor, pero no necesariamente comparable en una misma escala.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "Los clubes causaron por sí solos todas las mejoras.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «instrumentos»?",
  "options": [
   "Los libros elegidos para las sesiones de cada club.",
   "Los procedimientos para asignar estudiantes a los clubes.",
   "Las herramientas utilizadas para medir el rendimiento lector.",
   "Los reportes sobre cuántos estudiantes abandonaron los clubes."
  ],
  "answer": 2,
  "explanation": "«Los libros elegidos para las sesiones de cada club.» Incorrecta. El pasaje no menciona qué se leyó en los clubes. Los instrumentos aparecen junto a los promedios en puntos. «Los procedimientos para asignar estudiantes a los clubes.» Incorrecta. La falta de asignación al azar se menciona como un límite aparte, después de los instrumentos. «Las herramientas utilizadas para medir el rendimiento lector.» Correcta. Los profesores los aplicaron para obtener los puntajes de cada centro. Como eran distintos, 72 y 70 puntos pueden no medir lo mismo. «Los reportes sobre cuántos estudiantes abandonaron los clubes.» Incorrecta. El texto dice que las tasas de abandono no se reportaron. Los instrumentos, en cambio, sí se aplicaron.",
  "order": {
   "parts": [
    "Calcular los cambios respecto del inicio",
    "Examinar instrumentos y selección de participantes",
    "Distinguir asociación observada de causalidad demostrada"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-intermedio-4-3--quiz": {
  "id": "reading-intermedio-4-3--quiz",
  "level": "intermedio",
  "subtopic": "Vocabulario en contexto",
  "title": "Agua en tres sectores",
  "passage": "Una municipalidad registró consumos de agua antes y después de instalar dispositivos ahorradores. Norte pasó de 100 a 85 unidades, Centro de 80 a 72 y Sur de 120 a 114. Durante el período también hubo campañas de sensibilización y cambios en el clima. El titular de prensa afirmó que los dispositivos solucionaron el desperdicio; el informe técnico pidió observar varios meses para separar factores. La campaña celebró que «el ahorro echó raíces» en los hábitos de consumo.",
  "claims": [
   {
    "text": "Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "Los dispositivos pueden haber contribuido, pero no se aisló su efecto.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "En los tres sectores el consumo se redujo exactamente un 15 %.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «sensibilización»?",
  "options": [
   "El seguimiento de cuánto cambió el consumo en cada sector.",
   "La promoción de hábitos de uso responsable del agua.",
   "La instalación de mecanismos para reducir el uso de agua.",
   "El anuncio de un descenso de consumo ya medido."
  ],
  "answer": 1,
  "explanation": "«El seguimiento de cuánto cambió el consumo en cada sector.» Incorrecta. Ese seguimiento es el registro de consumos antes y después. La sensibilización se nombra como una campaña, no como una medición. «La promoción de hábitos de uso responsable del agua.» Correcta. La campaña de sensibilización buscó cambiar la conducta de quienes consumen agua: celebró que el ahorro «echó raíces» en los hábitos. «La instalación de mecanismos para reducir el uso de agua.» Incorrecta. Los dispositivos ahorradores son otro factor. El texto dice que «también» hubo campañas, así que no son lo mismo. «El anuncio de un descenso de consumo ya medido.» Incorrecta. Las campañas ocurrieron «durante el período», junto a los dispositivos y el clima, como posible causa del ahorro. No anunciaban un resultado ya medido.",
  "order": {
   "parts": [
    "Comparar el consumo inicial con el final",
    "Identificar factores simultáneos",
    "Formular una conclusión limitada a la evidencia"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-intermedio-5-3--quiz": {
  "id": "reading-intermedio-5-3--quiz",
  "level": "intermedio",
  "subtopic": "Vocabulario en contexto",
  "title": "Memoria regional",
  "passage": "Un museo recopiló fotografías, testimonios y documentos sobre una celebración histórica. Dos relatos orales situaban el acontecimiento en fechas diferentes. La curadora explicó que una discrepancia no significa que ambos testimonios carezcan de valor: hace falta comparar registros cercanos a los hechos. Una reseña del museo destacó la diversidad de memorias; una columna de opinión sostuvo que solo un relato podía aceptarse sin discusión. La curadora señaló que «las fotografías dieron voz al pasado» de la comunidad.",
  "claims": [
   {
    "text": "Dos testimonios discrepan en la fecha del mismo acontecimiento.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "Contrastar documentos de época puede ayudar a aclarar la diferencia.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "El museo ya demostró que uno de los testimonios era inventado.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «discrepancia»?",
  "options": [
   "Una diferencia entre las fechas que dan dos testimonios.",
   "Una falta de documentos sobre la historia de la celebración.",
   "Una coincidencia entre recuerdos recogidos por el museo.",
   "Una pérdida de credibilidad demostrada en uno de los relatos."
  ],
  "answer": 0,
  "explanation": "«Una diferencia entre las fechas que dan dos testimonios.» Correcta. Los dos relatos orales sitúan el mismo acontecimiento en fechas diferentes. La curadora llama «discrepancia» a esa diferencia. «Una falta de documentos sobre la historia de la celebración.» Incorrecta. El museo sí recopiló documentos. La palabra se refiere a los dos relatos que no concuerdan. «Una coincidencia entre recuerdos recogidos por el museo.» Incorrecta. Es lo contrario: los testimonios no coinciden en la fecha, y por eso hace falta comparar registros. «Una pérdida de credibilidad demostrada en uno de los relatos.» Incorrecta. La curadora pide contrastar los registros. Una diferencia de fechas por sí sola no demuestra que uno de los testimonios haya perdido credibilidad.",
  "order": {
   "parts": [
    "Identificar las versiones discrepantes",
    "Buscar fuentes cercanas al acontecimiento",
    "Separar comprobaciones de interpretaciones"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-avanzado-6-3--quiz": {
  "id": "reading-avanzado-6-3--quiz",
  "level": "avanzado",
  "subtopic": "Vocabulario en contexto",
  "title": "Tutorías y sesgo de selección",
  "passage": "En una investigación con 240 estudiantes, quienes eligieron tutorías voluntarias promediaban 75 puntos al inicio y 81 al final. Quienes no asistieron pasaron de 71 a 74. En un apartado sobre posibles confusores, el equipo anotó que los grupos ya tenían medias iniciales distintas y no se midieron todas las condiciones de estudio doméstico. Un boletín atribuyó los siete puntos de diferencia final exclusivamente a las tutorías. Los autores del estudio rechazaron esa conclusión causal y mantuvieron abierta la comparación.",
  "claims": [
   {
    "text": "El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "La diferencia de cambios es de 3 puntos, aunque no basta para estimar un efecto causal sin controlar confusores.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "Las tutorías explican necesariamente los siete puntos de diferencia final.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «confusores»?",
  "options": [
   "Cambios de puntaje medidos al terminar el periodo de tutorías voluntarias.",
   "Criterios para medir de la misma manera a ambos grupos.",
   "Efectos que las tutorías tuvieron sobre el estudio en casa.",
   "Factores ajenos a las tutorías que pueden explicar la diferencia."
  ],
  "answer": 3,
  "explanation": "«Cambios de puntaje medidos al terminar el periodo de tutorías voluntarias.» Incorrecta. Esos cambios (de 75 a 81 y de 71 a 74) son los resultados. Los posibles confusores dificultan atribuir esos cambios solo a las tutorías. «Criterios para medir de la misma manera a ambos grupos.» Incorrecta. El texto no dice que se midiera igual. Señala diferencias entre los grupos que no se controlaron. «Efectos que las tutorías tuvieron sobre el estudio en casa.» Incorrecta. El equipo no midió todas las condiciones de estudio en casa. Las menciona como posibles factores previos, sin afirmar que las tutorías las cambiaran. «Factores ajenos a las tutorías que pueden explicar la diferencia.» Correcta. Las medias iniciales distintas y el estudio en casa no medido podrían explicar parte de la diferencia final. Por eso los autores rechazaron la conclusión causal.",
  "order": {
   "parts": [
    "Comparar las líneas de base de ambos grupos",
    "Calcular los cambios, no solo las medias finales",
    "Reconocer los límites causales del diseño"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-avanzado-7-3--quiz": {
  "id": "reading-avanzado-7-3--quiz",
  "level": "avanzado",
  "subtopic": "Vocabulario en contexto",
  "title": "Riesgo de inundaciones",
  "passage": "Un municipio costero registró más avisos de inundación tras ampliar el sistema de alertas. También aumentaron viviendas cerca de la desembocadura y hubo años con lluvias intensas. El equipo técnico advirtió que un incremento de avisos no demuestra por sí solo un aumento equivalente de inundaciones reales. Solicitó series históricas con definiciones comparables. Un editorial interpretó cada aviso adicional como prueba directa de que toda la expansión urbana causaba nuevas inundaciones. El equipo indicó que «el registro iluminó zonas ciegas» y recordó que la incidencia real todavía debía estudiarse.",
  "claims": [
   {
    "text": "El número de avisos aumentó después de ampliar el sistema de alertas.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "Parte del aumento puede deberse a mejor detección, a más eventos reales o a ambos.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "Cada aviso adicional demuestra una inundación causada exclusivamente por nuevas viviendas.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «incidencia»?",
  "options": [
   "La frecuencia con que el sistema emite avisos de inundación.",
   "La proporción de viviendas construidas cerca de la desembocadura.",
   "La frecuencia de las inundaciones que efectivamente ocurrieron.",
   "La intensidad de la lluvia registrada cada año."
  ],
  "answer": 2,
  "explanation": "«La frecuencia con que el sistema emite avisos de inundación.» Incorrecta. Los avisos aumentaron al ampliar el sistema. El equipo advierte que más avisos no prueban más inundaciones reales. «La proporción de viviendas construidas cerca de la desembocadura.» Incorrecta. Las viviendas cerca de la desembocadura son un posible factor de riesgo, no la frecuencia de las inundaciones. «La frecuencia de las inundaciones que efectivamente ocurrieron.» Correcta. El equipo habla de «incidencia real» frente a los avisos y pide series históricas para conocer cuántas inundaciones hubo. «La intensidad de la lluvia registrada cada año.» Incorrecta. Los años de lluvias intensas son una posible causa. La incidencia que falta estudiar es la de las inundaciones, no la de la lluvia.",
  "order": {
   "parts": [
    "Identificar cambios en el sistema de registro",
    "Contrastar lluvia, uso del suelo y series comparables",
    "Evitar atribuir una sola causa sin controles"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 },
 "reading-avanzado-8-3--quiz": {
  "id": "reading-avanzado-8-3--quiz",
  "level": "avanzado",
  "subtopic": "Vocabulario en contexto",
  "title": "Tres fuentes sobre un acontecimiento",
  "passage": "Un equipo analizó un decreto redactado el año de un suceso, una entrevista tomada cuarenta años después y un resumen anónimo sin fecha. El decreto aporta proximidad temporal, pero puede reflejar los intereses institucionales del autor. La entrevista conserva memorias personales, susceptibles de reelaboración. El resumen carece de datos para verificar procedencia. En su informe, los investigadores no eligieron automáticamente la fuente más antigua: contrastaron detalles con registros independientes. La curadora señaló que «el documento habló desde su época» y por ello debía situarse en contexto.",
  "claims": [
   {
    "text": "Se examinaron un decreto, una entrevista tardía y un resumen sin autor ni fecha.",
    "tag": "explicit",
    "explanation": "El texto declara este hecho."
   },
   {
    "text": "La combinación de procedencia y contraste independiente ofrece más rigor que elegir solo por antigüedad.",
    "tag": "inference",
    "explanation": "Es una conclusión plausible apoyada en la información, no una afirmación literal."
   },
   {
    "text": "El resumen anónimo es la fuente más confiable porque no revela su autor.",
    "tag": "unsupported",
    "explanation": "Los datos disponibles no prueban esta afirmación."
   }
  ],
  "question": "En el texto, ¿qué sentido tiene la expresión «procedencia»?",
  "options": [
   "La cercanía en el tiempo entre la fuente y el suceso.",
   "El origen verificable: quién produjo la fuente y cuándo.",
   "La coincidencia de la fuente con registros independientes.",
   "El valor que el investigador le asigna a la fuente."
  ],
  "answer": 1,
  "explanation": "«La cercanía en el tiempo entre la fuente y el suceso.» Incorrecta. El texto llama a eso «proximidad temporal», una cualidad del decreto. Sin fecha no se puede determinar la cercanía del resumen al suceso. La procedencia abarca también quién lo redactó. «El origen verificable: quién produjo la fuente y cuándo.» Correcta. El resumen es «anónimo» y «sin fecha»: no tiene datos para verificar quién lo hizo ni cuándo. Eso es carecer de datos de procedencia. «La coincidencia de la fuente con registros independientes.» Incorrecta. Contrastar con registros independientes es lo que hicieron los investigadores después, para todas las fuentes. La comparación es un método de verificación. El pasaje identifica dos datos ausentes del resumen, su autor y su fecha. «El valor que el investigador le asigna a la fuente.» Incorrecta. Valorar una fuente es un juicio de los investigadores. La procedencia es un dato de la fuente que puede verificarse o no.",
  "order": {
   "parts": [
    "Examinar origen, fecha e intereses de cada fuente",
    "Corroborar afirmaciones con registros externos",
    "Formular conclusiones según su grado de evidencia"
   ],
   "hint": "Organiza un razonamiento: observa, contrasta y concluye.",
   "explanation": "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada."
  }
 }
};
// Término, situación de transferencia, sentido y tres lecturas incompatibles.
// El número final identifica la operación del plan de Repaso R2.
const cards=`
horario|El horario pasó de dos tardes de atención a cinco por semana. El cierre diario sigue a las seis.|distribución de las horas de servicio|duración de cada préstamo|plazo para devolver cada libro|turno asignado al personal de la biblioteca|2
periodo|Las semillas se observaron durante un periodo de cuatro semanas. La revisión se hacía cada lunes.|intervalo completo de observación|pausa entre dos revisiones|momento de la primera medición|tiempo que tomó preparar el terreno de siembra|4
registros|Cada puesto anotó cuántas personas lo visitaron. Faltan los registros del último puesto para sumar las visitas.|anotaciones de asistencia|opiniones de visitantes|permisos de cada puesto|nombres de los expositores|3
banco|En la plaza instalaron un banco con respaldo. Marta se sentó allí a esperar el autobús.|asiento de uso compartido|entidad de ahorro local|conjunto de peces del lago|depósito de semillas|3
planta|La planta perdió hojas durante la sequía. Tras el riego brotaron dos tallos.|organismo de origen vegetal|piso superior de un edificio|fábrica de abono orgánico|plano de una vivienda|3
llave|La llave giró en la cerradura del archivo. La puerta se abrió y pudieron leer el acta.|pieza para abrir una puerta|clave de lectura del acta|herramienta para ajustar tubos|palanca para cortar el agua|3
claro|Antes nadie sabía cómo inscribirse. Con el aviso claro cada vecino entendió los pasos.|fácil de comprender|de color muy pálido|de tonalidad muy pálida|sin obstáculos|2
corriente|El río creció y la corriente arrastró los remos. La canoa acabó aguas abajo.|movimiento del agua|paso de electricidad|tendencia de opinión|ráfaga de aire|3
hoja|Una hoja amarilla se desprendió de la rama. Al recogerla vieron sus nervaduras.|órgano de un árbol|lámina de una puerta|página de una libreta|filo de navaja|3
raíz|Una raíz levantó la acera al crecer bajo el suelo. Seguía unida al tronco.|parte subterránea del árbol|motivo de una discusión|base de una palabra|resultado de un cálculo aritmético|3
instrumentos|Para evaluar la lectura usaron dos instrumentos. Una prueba medía rapidez y la otra medía comprensión.|recursos para medir un desempeño|aparatos de grabación de voces|recursos para enseñar a leer|materiales de consulta para los estudiantes|1
sensibilización|La campaña de sensibilización mostró cuánto se desperdicia con un grifo abierto. Buscaba cambiar los hábitos del barrio.|desarrollo de conciencia sobre un problema|medición de la presión del agua|cobro por el consumo de agua|sustitución de los grifos dañados en las viviendas|3
discrepancia|El acta fecha la reunión el lunes y el diario la sitúa el martes. Esa discrepancia obliga a buscar otra fuente.|diferencia entre dos versiones|acuerdo para corregir una fecha|ausencia de una fecha en el acta|prueba de una falsificación|2
ambiguo|El aviso decía que Ana llamó a Laura al salir. Resultó ambiguo porque ambas pudieron ser quienes salieron.|abierto a distintas lecturas|difícil por sus tecnicismos|contrario a los hechos narrados|impreciso por falta de nombres|3
conciso|El primer aviso repetía la hora tres veces. El segundo fue conciso y conservó todos los datos en una línea.|breve y suficiente|breve pero incompleto|detallado y redundante|largo y preciso|2
implícito|El cuento nunca menciona el miedo. El temblor de las manos deja ese temor implícito.|sugerido por indicios|declarado por el autor|negado por las acciones|declarado en portada|2
contrastar|Para contrastar los relatos, la editora puso las dos fechas lado a lado y marcó sus diferencias.|comparar dos versiones|fusionar ambos relatos|elegir la primera versión|omitir los relatos|1
respaldar|Para respaldar su petición de más buses, la comisión adjuntó conteos de viajeros que se quedaron en la parada.|dar apoyo con pruebas|archivar una copia digital|autorizar la nueva ruta|reemplazar el plan|3
matizar|El titular decía que todos mejoraron. Hubo que matizar la frase porque solo mejoraron los asistentes regulares.|limitar el alcance de una afirmación|retirar la afirmación completa|ampliar el alcance de una conclusión|confirmar el efecto en toda la población|4
inferir|Nadie vio entrar al perro. Las huellas mojadas permitieron inferir que había pasado por el patio.|deducir a partir de señales|narrar una observación directa|descartar una explicación posible|citar a quien lo vio|3
pertinente|Para explicar el retraso se consideró pertinente la hora de salida del bus. El color de los asientos quedó fuera del análisis.|relacionado con la pregunta|atractivo para el público|favorable al conductor|confirmado por todos los pasajeros|2
coherente|La versión inicial situaba el regreso antes de la salida. Tras corregir la fecha, el relato fue coherente.|compatible entre sus partes|fiel a las palabras del testigo|completo en todos los detalles|probado con documentos|2
literal|La frase decía que el actor rompió el hielo. Era literal porque usó un martillo sobre el estanque congelado.|ajustado al sentido directo|empleado como símbolo social|usado como exageración cómica|alusivo a una charla|3
provisional|El recuento es provisional. Faltan dos mesas y el orden podría cambiar al sumar sus votos.|sujeto a revisión posterior|dado por definitivo|rechazado por error de cálculo|limitado a las impugnaciones iniciales|5
exhaustivo|El examen fue exhaustivo dentro del archivo municipal. Se revisó cada expediente allí guardado, sin consultar otros archivos.|completo dentro del fondo indicado|extendido a todos los archivos del país|limitado a una muestra de expedientes|centrado en fechas recientes|4
confusores|El estudio compara dos cursos que ya diferían en edad y rendimiento. Esos posibles confusores impiden atribuir la diferencia solo al método.|factores que ofrecen otra explicación|errores verificados de transcripción|efectos causados por el nuevo método|enunciados que los estudiantes dejaron sin responder|5
incidencia|Los avisos aumentaron al instalar sensores. Para estimar la incidencia se contaron solo inundaciones nuevas y comprobadas durante el año.|frecuencia de sucesos nuevos|cantidad de alertas recibidas|gravedad de los daños acumulados|sensibilidad del sensor|4
procedencia|Antes de citar la carta se investigó su procedencia. Se comprobó quién la escribió, en qué lugar y en qué fecha.|origen documentado de la pieza|veracidad de cada afirmación|estado actual del manuscrito|efecto político de la publicación|1
polisemia|El diccionario reúne bajo una misma entrada el brazo humano y el brazo de un río. La clase estudió esa polisemia.|diversidad de sentidos de un término|equivalencia entre dos palabras|variación regional de la pronunciación|formación de una palabra por unión de otras|1
connotación|El anuncio llama hogar al albergue. La autora eligió esa voz por su connotación de afecto y refugio.|asociación emocional evocada|descripción física del edificio|clasificación legal del albergue|origen del término|3
denotación|El glosario describe el puente como estructura para salvar un obstáculo. Esa denotación se distingue del símbolo de unión del poema.|referencia directa del término|resonancia afectiva del poema|intención persuasiva del poeta|historia de la palabra empleada|2
ambivalente|La crítica fue ambivalente. La innovación le produjo entusiasmo y a la vez recelo por sus consecuencias.|presencia de valoraciones opuestas|ausencia de una valoración personal|rechazo de todas las consecuencias|aprobación sin reservas|1
subyacente|Las grietas eran visibles. El peritaje detectó humedad detrás del muro como causa subyacente del deterioro.|que opera bajo lo aparente|que aparece después del daño|que se percibe a primera vista|sin efecto material|2
disonancia|Se prometió ampliar el horario, pero se redujeron los turnos. La disonancia entre anuncio y práctica motivó la queja.|falta de correspondencia|perturbación del sonido|demora en difundir el anuncio|diferencia de tono entre voces|2
sesgo|La encuesta sobre transporte solo llegó a usuarios de automóvil. Ese sesgo deja fuera a quienes dependen del bus.|distorsión por la selección|variación por azar en el recuento|error al sumar las respuestas|fraude intencional|3
extrapolar|Se probó la técnica en una finca. La agrónoma pidió más ensayos antes de extrapolar el resultado a toda la región.|extender una conclusión a otros casos|repetir el ensayo en la misma finca|calcular el promedio de las parcelas|descartar los resultados del primer ensayo|4
operacionalizar|Para operacionalizar la participación, el equipo decidió contar las intervenciones por sesión y registrar su duración.|traducir un concepto en indicadores|establecer las causas de una conducta|mejorar la asistencia a las sesiones|confirmar la hipótesis del equipo|1
circunscribir|Solo se estudió a residentes urbanos. El informe pidió circunscribir las conclusiones a esa población.|delimitar el campo de aplicación|extender la muestra a otras zonas|describir el perímetro de la ciudad|clasificar por distrito|4
contingente|La ampliación del centro es contingente. Únicamente se hará si se renueva el convenio de financiación.|dependiente de una condición|garantizada por una partida vigente|cancelada por falta de recursos|con fecha inamovible|4
refutar|La tesis sostenía que todos los metales se hunden en agua. Un ejemplo de litio flotante bastó para refutar esa afirmación universal.|mostrar que una tesis es falsa|poner un caso a favor de la tesis|precisar el vocabulario de la tesis|confirmar la frecuencia|3
dilucidar|Las actas discrepaban sobre la autoría. Para dilucidar la cuestión se cotejaron firmas y borradores hasta identificar a la autora.|aclarar una cuestión dudosa|presentar una duda adicional|preservar el anonimato de la fuente|aplazar el fallo|3
taxativo|El reglamento es taxativo para esta sala. Prohíbe el ingreso con alimentos sin contemplar excepciones.|terminante en lo que dispone|abierto a acuerdos individuales|pendiente de una resolución futura|válido en cualquier sala|4
anacrónico|Una película ambientada en el siglo XVI mostró un reloj digital. El crítico señaló ese detalle anacrónico.|ajeno a la época representada|impreciso en su ubicación espacial|incompatible con el género dramático|ausente en la restauración|3
intertextual|La novela retoma el final de una leyenda y lo invierte. El comentario destaca esa relación intertextual.|vínculo entre obras distintas|contradicción interna de la trama|alternancia de voces narrativas|misma fecha de edición|3
paráfrasis|La alumna conservó la idea del ensayo y la reformuló con palabras propias. Su paráfrasis ocupó tanto espacio como el original.|reformulación fiel del contenido|reproducción textual del fragmento|síntesis de las ideas principales|opinión personal|2
`.trim().split('\n').map(row=>row.split('|'));
const extra:Record<string,[string,string]>={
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
type Card=typeof base[number];
function rotate<T>(xs:T[],k:number){return [...xs.slice(k),...xs.slice(0,k)]}
function candidate(q:Seed,mode:Mode,refs:Card[],k:number,occupied:Set<string>){
 const many=refs.length>1;
 const sourceIds=q.sourceIds??[q.id];
 const parts=refs.map(({word,scene,fact,example},i)=>{
  const detail=mode==='quiz'?scene:mode==='clasificar'?fact:example;
  return 'FUENTE '+'ABC'[i]+'\n«'+word+'» · '+detail;
 });
 const words=refs.map(x=>'«'+x.word+'»').join(', ');
 const model={id:q.id,level:q.level,subtopic:subject,title:refs.length===3?'Análisis comparativo de tres textos':'Lectura de '+words,passage:parts.join('\n\n'),
  ...(many?{sourceIds}:{}),reviewStatus:'editorial-draft'};
 const first=refs[0];
 let explain=refs.map(({word,meaning,scene,fact,example,wrong},i)=>{
  const clue=mode==='quiz'?scene:mode==='clasificar'?fact:example;
  return 'En '+ 'ABC'[i]+', «'+clue+'» permite interpretar «'+word+'» como «'+meaning+'» y descartar «'+wrong[0]+'».';
 }).join(' ');
 if(mode==='quiz'){
  const render=(xs:string[])=>xs.length===3?xs.map((v,i)=>'Fuente '+'ABC'[i]+': '+v).join('; '):xs.join(' / ');
  const key=render(refs.map(x=>x.meaning));
  // Todos los sentidos de cada columna se contrastan. Con dos o tres
  // fuentes, cada lectura por separado deja dos alternativas posibles.
  const masks=refs.length===2?[1,2,3]:[3,5,6];
  // Las combinaciones se eligen sin cambiar las claves ni repetir un valor
  // en más de dos filas. Descartar indicios de longitud en el conjunto.
  const variants=refs.reduce<string[][]>((out,x)=>out.flatMap(v=>x.wrong.map(w=>[...v,w])),[[]]);
  const mix=(v:string[])=>masks.map(n=>render(refs.map((x,i)=>n&(1<<i)?v[i]:x.meaning)));
  const signal=(v:string[])=>{
   const errors=mix(v);
   const extreme=(size:(s:string)=>number)=>Number(errors.every(o=>size(o)>size(key))||errors.every(o=>size(o)<size(key)));
   return 2*extreme(x=>x.length)+extreme(x=>x.split(' ').length);
  };
  const chosen=many?variants.sort((a,b)=>signal(a)-signal(b))[0]:first.wrong;
  const other=many?mix(chosen):first.wrong;
  if(many)explain=refs.map((x,i)=>'En '+'ABC'[i]+', «'+x.scene+'» apunta a «'+x.meaning+'». Sustituirlo por «'+chosen[i]+'» cambia el sentido del pasaje.').join(' ');
  const options=rotate([key,...other],(4-q.answer)%4);
  if(!many)explain+=' Al sustituir la expresión, «'+other.join('», «')+'» no describen el uso que muestra la situación.';
  if(refs.length===3)return {...model,question:'Interpreta las expresiones.'+refs.map((x,i)=>' '+'ABC'[i]+': ¿Qué significa «'+x.word+'»?').join(''),options,answer:options.indexOf(key),explanation:explain,sourceContrast:{options,explanation:explain}};
  return {...model,question:many?'¿Qué serie conserva el sentido de cada expresión en el orden de las fuentes?':'¿Cómo se interpreta '+words+' en esta situación?',options,answer:options.indexOf(key),explanation:explain};
 }
 if(mode==='clasificar'){
  // Un indicio por juicio. En las bases y pares, un uso de transferencia
  // evita resolver dos proposiciones por simple exclusión.
  const room=base.slice(...(q.level==='principiante'?[0,10]:q.level==='intermedio'?[10,25]:[25,45]) as [number,number]);
  const contexts=[...refs];
  const identity=(xs:Card[])=>xs.map(x=>x.word).sort().join('|');
  const choices=rotate(room,k%room.length);
  const extensions=contexts.length===1?choices.flatMap(a=>choices.map(b=>[a,b])):choices.map(a=>[a]);
  const extension=contexts.length===3?[]:extensions.find(xs=>{
   const full=[...contexts,...xs];
   return new Set(full).size===3&&!occupied.has(identity(full));
  });
  if(!extension)throw Error('Sin contraste independiente '+q.id);
  occupied.add(identity([...contexts,...extension]));
  for(const x of extension){
   if(contexts.length===3)break;
   if(!contexts.includes(x)){
    model.passage+='\n\nCASO DE TRANSFERENCIA · «'+x.word+'» · '+x.fact;
    contexts.push(x);
   }
  }
  const [a,b,c]=rotate(contexts,k%3);
  const direct={text:a.fact,tag:'explicit',explanation:'El pasaje lo afirma literalmente al presentar «'+a.word+'».'};
  const gloss=(x:Card,value:string)=>'Aquí «'+x.word+'» se interpreta como «'+value+'».';
  const yes={text:gloss(b,b.meaning),tag:'inference',explanation:'De «'+b.fact+'» se deduce «'+b.meaning+'» por sustitución.'};
  const no={text:gloss(c,c.wrong[k%3]),tag:'unsupported',explanation:'La pista «'+c.fact+'» apunta a «'+c.meaning+'». La interpretación propuesta cambia ese sentido.'};
  const alt=(x:Card,valid:boolean)=>({text:gloss(x,valid?x.meaning:x.wrong[(k+1)%3]),tag:valid?'inference':'unsupported',explanation:'En «'+x.fact+'», el sentido que conserva la situación es «'+x.meaning+'». La frase lo sugiere mediante la acción o el contraste.'});
  const firstClaim=refs.length===2||k%3===0?direct:alt(a,k%3===1);
  const third=refs.length!==2&&k%5===2?alt(c,true):no;
  return {...model,question:'Clasifica las afirmaciones según las pistas de cada lectura.',claims:rotate(k%2?[yes,firstClaim,third]:[third,firstClaim,yes],refs.length===2?k%3:(k+Math.floor(k/3))%3)};
 }
 const tiles=refs.map(x=>x.meaning);
 if(tiles.length===1)tiles.unshift('«'+first.word+'»',first.example);
 if(tiles.length===2)tiles.unshift(first.example);
 const distractor=refs[k%refs.length].wrong[0];
 explain+=' El orden pedido es '+tiles.join(' → ')+'. Se descarta «'+distractor+'» porque contradice la pista de '+('ABC'[k%refs.length])+'.';
 return {...model,order:{parts:tiles,distractor,
  hint:['','Ordena término, evidencia y sentido. Descarta la lectura incompatible.','Elige la evidencia de A y después los sentidos de A y B, en ese orden.','Relaciona cada palabra con su sentido en el orden A, B y C. Sobra una ficha.'][refs.length],explanation:explain}};
}

export function vocabularyLevel(level:Level,mode:Mode,source:ReadingItem[]){
 const pool=source as Seed[];
 const offset={principiante:0,intermedio:10,avanzado:25}[level];
 const lookup=new Map(pool.filter(q=>!q.sourceIds).map((q,j)=>[q.id,base[offset+j]]));
 const occupied=new Set(pool.filter(q=>q.sourceIds?.length===3).map(q=>q.sourceIds!.map(id=>lookup.get(id)!.word).sort().join('|')));
 return pool.map((old,k)=>{
  const refs=(old.sourceIds??[old.id]).map(id=>lookup.get(id)!);
  const item=old.sourceContrast||(mode!=='quiz'&&refs.length===3)?old:revised[old.id]??candidate(old,mode,refs,k,occupied) as ReadingItem;
  const objectives=[...new Set(refs.map(x=>x.objective))];
  return {item,old,mode,objectives};
 });
}

// Las siete bases revisadas usan otros pasajes. Para sus composiciones se
// conserva el sentido del testigo literal que aparece en cada fuente visible.
export function vocabularySource(level:Level,ids:string[],id:string){
 const pos=ids.indexOf(id);
 if(pos<0)throw Error('Fuente ausente '+id);
 const {word,scene,meaning}=base[{principiante:0,intermedio:10,avanzado:25}[level]+pos];
 return {text:'«'+word+'» · '+scene,meaning};
}
