// ADM ESPANOL-01: reparación C/E de 12 candidatos intermedios existentes.
// Guía Pre-U UNAH 2026 p. impresa 5; PAA Guía de estudio p. 6.
// Flexibilidad F/G: conservar síntesis como operación común; distinguir detalle, alcance e inferencia.
// Proyección editorial aislada: sin activación ni PASS automático.
import {MAIN_IDEA_CHOICE_CASES,type MainIdeaChoiceCase} from "./main-idea-choice-cases";
const reviews=[
  {
    "id": "reading-main-quiz-v1-intermedio-7",
    "passage": "Un centro cultural reportó un aumento de visitas mientras estrenaba un sistema de registro. Antes no contaba a quienes llegaban en excursiones escolares y ahora sí. El equipo técnico pidió comparar datos bajo una misma definición antes de atribuir la diferencia a un mayor interés del público.",
    "oldOptions": [
      "El nuevo sistema excluyó excursiones escolares.",
      "La necesidad de interpretar el aumento de visitantes considerando cambios en la medición.",
      "El nuevo sistema incluye excursiones escolares.",
      "Todas las visitas adicionales fueron por publicidad."
    ],
    "answer": 1,
    "options": [
      "La incorporación de las excursiones como explicación suficiente del aumento de visitas.",
      "La interpretación del aumento de visitas tomando en cuenta el cambio de medición.",
      "La inclusión de excursiones escolares en el nuevo registro de asistencia.",
      "La confirmación del mayor interés del público mediante los datos del nuevo sistema."
    ],
    "reasons": [
      "El cambio de registro es relevante, pero no se ha cuantificado cuánto explica del aumento.",
      "La definición de visitante cambió y se pide comparar datos equivalentes antes de atribuir causas.",
      "Describe una modificación concreta sin integrar la advertencia metodológica.",
      "El texto pide verificar la comparabilidad antes de confirmar un cambio de interés."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-8",
    "passage": "Un grupo comparó dos mapas urbanos separados por veinte años y encontró expansión residencial. Sin embargo, los documentos usaban escalas distintas y algunas zonas carecían de registros. Los investigadores eligieron puntos de referencia comunes y evitaron calcular superficies donde los datos eran insuficientes.",
    "oldOptions": [
      "Una comparación histórica de mapas que reconoce límites de escala y cobertura.",
      "Los mapas utilizaban escalas distintas.",
      "Los mapas tenían escalas iguales y completas.",
      "No hubo crecimiento residencial en veinte años."
    ],
    "answer": 0,
    "options": [
      "La comparación histórica del crecimiento urbano considerando los límites de los mapas.",
      "La identificación de los puntos de referencia comunes entre ambos documentos.",
      "La estimación de la superficie residencial a partir de todos los sectores representados.",
      "La explicación del crecimiento urbano por las diferencias de escala cartográfica."
    ],
    "reasons": [
      "La expansión observada se interpreta con cautela por escalas y registros incompletos.",
      "Es una estrategia de comparación, no el propósito completo.",
      "Se evitó calcular superficies donde faltaban datos suficientes.",
      "La escala afecta la comparación, pero no explica por sí misma el crecimiento real."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-9",
    "passage": "En un taller de radio los estudiantes prepararon noticias y entrevistas para su colegio. Detectaron que dos fuentes daban fechas diferentes sobre un evento, consultaron documentos y corrigieron el guion. El programa final explicó el origen de los datos y distinguió hechos verificables de opiniones.",
    "oldOptions": [
      "Los jóvenes corrigieron un guion.",
      "El taller prohibió verificar noticias.",
      "Todos los programas de radio eran falsos.",
      "El aprendizaje de una comunicación responsable mediante verificación de fuentes."
    ],
    "answer": 3,
    "options": [
      "La corrección del guion tras consultar documentos para aclarar la fecha de un acontecimiento narrado.",
      "La preparación de entrevistas para el programa escolar como actividad principal del taller de radio.",
      "La selección de una fuente como sustituto de toda comprobación documental.",
      "La formación en comunicación responsable mediante verificación y distinción entre hechos y opiniones."
    ],
    "reasons": [
      "La corrección de fechas es un ejemplo de la práctica responsable, no toda la idea.",
      "Las entrevistas son una actividad mencionada, pero no el eje de la experiencia descrita.",
      "Los estudiantes consultaron documentos y explicaron la procedencia de sus datos.",
      "La consulta de fuentes, la corrección y la distinción entre hechos y opiniones integran el sentido del pasaje."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-10",
    "passage": "Un municipio colocó estaciones de bicicletas en varios barrios. El centro registró más viajes, pero allí había más bicicletas disponibles y una población mayor. El equipo recomendó comparar préstamos por estación antes de decidir qué sector necesitaba nuevas unidades.",
    "oldOptions": [
      "Se cerraron las estaciones de otros barrios.",
      "La demanda por estación fue idéntica en todos los sectores.",
      "La interpretación de los préstamos de bicicletas mediante indicadores comparables.",
      "El barrio central registró más viajes."
    ],
    "answer": 2,
    "options": [
      "La asignación de nuevas bicicletas al centro por registrar el mayor número de viajes.",
      "La comparación de barrios según la cantidad total de bicicletas disponibles.",
      "La interpretación del uso de bicicletas mediante indicadores comparables entre barrios.",
      "El registro de más viajes en el barrio central y su mayor disponibilidad de bicicletas."
    ],
    "reasons": [
      "El equipo pide comparar antes de decidir la distribución; el total no basta.",
      "La disponibilidad importa, pero se recomienda comparar préstamos por estación.",
      "Las diferencias de disponibilidad y población motivan usar un indicador comparable antes de decidir.",
      "Reúne dos datos del centro sin incorporar el criterio de comparación propuesto."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-11",
    "passage": "Una exposición reunió fotografías familiares y anuncios de periódicos para mostrar costumbres de otro tiempo. Los materiales reflejaban experiencias y objetivos diferentes. La curadora propuso explicar la procedencia de cada fuente y evitar que una sola imagen representara a toda una generación.",
    "oldOptions": [
      "Los anuncios fueron descartados por completo.",
      "La integración crítica de fuentes distintas para comprender costumbres históricas.",
      "Se utilizaron fotografías y anuncios.",
      "Una fotografía representaba a todas las familias."
    ],
    "answer": 1,
    "options": [
      "La identificación de las costumbres de una época mediante una fotografía representativa.",
      "La interpretación crítica de costumbres históricas mediante fuentes de distinta procedencia.",
      "La reunión de fotografías familiares y anuncios de prensa en una exposición sobre el pasado.",
      "La clasificación de las fuentes según la época sin considerar su propósito."
    ],
    "reasons": [
      "La curadora advierte contra representar una generación por una sola imagen.",
      "La diversidad de experiencias y propósitos exige contextualizar las fuentes para interpretar costumbres.",
      "Enumera los materiales, pero omite la finalidad de interpretar sus límites.",
      "La procedencia y los objetivos diferentes de los materiales son relevantes para su interpretación."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-12",
    "passage": "La escuela cambió sus lámparas y ofreció charlas sobre ahorro de energía. Durante los meses siguientes el consumo bajó, pero también hubo vacaciones y menos días lectivos. La dirección solicitó comparar días equivalentes antes de atribuir toda la reducción a las lámparas.",
    "oldOptions": [
      "La evaluación cautelosa de una reducción energética ocurrida durante varios cambios.",
      "Se realizaron charlas de ahorro eléctrico.",
      "Solo las lámparas explicaron el ahorro observado.",
      "No hubo días de vacaciones en ese período."
    ],
    "answer": 0,
    "options": [
      "La evaluación del descenso de consumo considerando cambios simultáneos y días comparables.",
      "La organización de charlas dirigidas a la comunidad escolar para promover el ahorro de energía eléctrica.",
      "La explicación de la reducción del consumo eléctrico por el cambio de lámparas en la escuela.",
      "La comparación del consumo total sin ajustar el número de días lectivos."
    ],
    "reasons": [
      "El descenso coincide con lámparas, charlas y vacaciones; se pide comparar días equivalentes antes de atribuir causas.",
      "Las charlas son una de las medidas, no el sentido del informe.",
      "No se aisló el efecto de las lámparas de los demás cambios.",
      "La dirección solicita precisamente comparar días equivalentes."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-13",
    "passage": "Un grupo comparó los tiempos de viaje hacia el hospital por dos rutas. Una tenía recorridos más cortos, pero esperas mucho más largas. Los vecinos pidieron incluir tanto el tiempo de traslado como el de espera y las conexiones antes de recomendar una ruta para todas las personas.",
    "oldOptions": [
      "Una ruta tenía esperas más largas.",
      "La ruta más corta fue siempre la más rápida.",
      "Todas las rutas fueron canceladas.",
      "La necesidad de comparar rutas por el tiempo total y no solo por el trayecto."
    ],
    "answer": 3,
    "options": [
      "La identificación de una ruta con trayecto más corto y mayores esperas.",
      "La recomendación general de la ruta de menor distancia hacia el hospital.",
      "La comparación de rutas considerando únicamente la duración de las esperas.",
      "La comparación integral de rutas mediante traslado, espera y conexiones."
    ],
    "reasons": [
      "Es una observación que motiva la comparación, no su criterio general.",
      "El trayecto corto puede quedar compensado por esperas prolongadas.",
      "Las esperas son relevantes, pero no reemplazan el tiempo de traslado ni las conexiones.",
      "El texto pide incluir todas esas dimensiones antes de recomendar una ruta."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-14",
    "passage": "Un club científico observó plantas de distinto tamaño y sospechó que la luz era decisiva. Antes de llegar a una conclusión notó que también variaba el riego. El grupo planteó repetir el ensayo controlando el agua y midiendo la exposición luminosa de cada maceta.",
    "oldOptions": [
      "La luz quedó probada como causa única.",
      "Todas las macetas tuvieron idéntico riego.",
      "La importancia de controlar variables antes de atribuir diferencias de crecimiento.",
      "El riego no había sido uniforme."
    ],
    "answer": 2,
    "options": [
      "La identificación de la luz como explicación comprobada del crecimiento desigual.",
      "La medición de la exposición luminosa como único requisito para repetir el ensayo.",
      "La necesidad de controlar variables antes de atribuir diferencias de crecimiento.",
      "La observación de diferencias en el riego de las macetas."
    ],
    "reasons": [
      "La luz era una hipótesis y también variaba el riego.",
      "La propuesta incluye medir la luz y controlar el agua.",
      "La coexistencia de diferencias en luz y riego motiva un ensayo con control de variables.",
      "Es un hallazgo que justifica el control, pero no sintetiza su propósito."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-15",
    "passage": "La biblioteca consultó preferencias lectoras a personas que seguían sus redes sociales. La mayoría de respondientes eligió novelas, pero quienes no usan internet no estaban representados. El informe propuso entrevistas presenciales para conocer opiniones de públicos distintos.",
    "oldOptions": [
      "Nadie sin internet quedó fuera de la muestra.",
      "Una encuesta con resultados útiles pero limitados por la selección de participantes.",
      "Las novelas fueron populares entre quienes respondieron.",
      "Toda la ciudad respondió la encuesta."
    ],
    "answer": 1,
    "options": [
      "La identificación de las novelas como preferencia general de toda la comunidad.",
      "La interpretación de preferencias lectoras reconociendo límites de la muestra y ampliando la consulta.",
      "La preferencia por las novelas entre quienes respondieron a la consulta en las redes sociales de la biblioteca.",
      "El reemplazo de los resultados de la encuesta en redes por los que se obtengan en entrevistas presenciales."
    ],
    "reasons": [
      "La consulta no representa a quienes carecen de acceso a internet.",
      "La preferencia observada es útil para la muestra y las entrevistas pueden incorporar públicos ausentes.",
      "Expresa un resultado parcial, sin el límite de selección ni la propuesta de ampliación.",
      "Las entrevistas se proponen para conocer otras opiniones, no para desechar los resultados existentes."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-16",
    "passage": "Voluntarios midieron la turbidez del río durante varias semanas y hallaron valores más altos tras las lluvias. No habían investigado todas las fuentes de sedimentos, así que remitieron los registros a un laboratorio. El comunicado evitó culpar sin pruebas a una actividad económica concreta.",
    "oldOptions": [
      "Una observación ambiental acompañada de cautela al determinar sus causas.",
      "La turbidez creció después de días lluviosos.",
      "Una fábrica resultó culpable de todos los sedimentos.",
      "El río nunca presentó turbidez."
    ],
    "answer": 0,
    "options": [
      "El seguimiento de la turbidez del río y la cautela al atribuir sus causas.",
      "El aumento observado de turbidez después de las lluvias.",
      "La identificación de una actividad económica como principal fuente de sedimentos.",
      "La confirmación de las lluvias como explicación suficiente de la turbidez."
    ],
    "reasons": [
      "Los registros muestran un patrón temporal, pero faltan datos sobre fuentes de sedimentos.",
      "Es un hallazgo relevante sin incorporar la advertencia sobre causalidad.",
      "El comunicado evita responsabilizar a una actividad concreta sin pruebas.",
      "La asociación con lluvia no establece todas las causas posibles."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-17",
    "passage": "El periódico del instituto preparó una noticia sobre una competencia deportiva. Los redactores encontraron nombres duplicados y un marcador contradictorio, por lo que consultaron las actas antes de imprimir. La edición final incluyó una nota sobre las correcciones realizadas.",
    "oldOptions": [
      "La redacción consultó actas del torneo.",
      "Las noticias se imprimieron sin comprobar nada.",
      "El instituto eliminó todos los torneos.",
      "La verificación y corrección de datos como parte de una noticia responsable."
    ],
    "answer": 3,
    "options": [
      "La consulta de actas para aclarar datos de una competencia deportiva.",
      "La publicación de los resultados deportivos como finalidad exclusiva de la noticia.",
      "La corrección de nombres sin revisar las discrepancias del marcador.",
      "La verificación y la corrección transparente de datos como práctica periodística."
    ],
    "reasons": [
      "Consultar actas es un procedimiento dentro de la verificación y corrección descritas.",
      "El texto destaca cómo se comprueban los datos y se comunican las correcciones.",
      "Se detectaron tanto nombres duplicados como un marcador contradictorio antes de consultar las actas.",
      "La comprobación previa y la nota de correcciones integran la práctica descrita."
    ]
  },
  {
    "id": "reading-main-quiz-v1-intermedio-18",
    "passage": "Una casa cultural invitó a personas mayores y jóvenes a narrar historias del barrio. Algunos relatos coincidían en personajes, pero diferían en fechas. Los organizadores publicaron versiones con su contexto y señalaron qué detalles aún debían comprobarse con documentos.",
    "oldOptions": [
      "Todas las fechas de los relatos fueron idénticas.",
      "Los organizadores eligieron una única versión verdadera.",
      "La preservación de memorias comunitarias sin ocultar discrepancias entre relatos.",
      "Algunas narraciones discreparon sobre fechas."
    ],
    "answer": 2,
    "options": [
      "La reconstrucción de una cronología única a partir de las coincidencias entre testimonios.",
      "La publicación de relatos sin indicar las diferencias de sus fechas.",
      "La conservación contextualizada de memorias comunitarias con discrepancias aún por comprobar.",
      "Las coincidencias de personajes y las diferencias de fechas en los relatos de varios vecinos."
    ],
    "reasons": [
      "Las fechas siguen en discrepancia y requieren comprobación documental.",
      "Los organizadores indicaron qué detalles aún debían comprobarse.",
      "Se preservan versiones contextualizadas y se reconocen los límites de la evidencia.",
      "Resume un contraste puntual, no la decisión de preservar y contextualizar los relatos."
    ]
  }
];
const byId=new Map(reviews.map(r=>[r.id,r]));
export function repairIntermediateMainIdeaChoice(q:MainIdeaChoiceCase):MainIdeaChoiceCase {
 const r=byId.get(q.id);
 if(!r||q.level!=="intermedio"||q.subtopic!=="Idea principal"||q.reviewStatus!=="editorial-draft"||q.passage!==r.passage||q.answer!==r.answer||JSON.stringify(q.options)!==JSON.stringify(r.oldOptions))throw Error("Idea principal intermedio: predecessor drift "+q.id);
 const options=[...r.options] as MainIdeaChoiceCase["options"];
 const explanation="Idea central: "+r.reasons[q.answer]+" Alternativas descartadas: "+options.map((v,i)=>i===q.answer?"":"«"+v+"»: "+r.reasons[i]).filter(Boolean).join(" ");
 return {...q,options,explanation};
}
export function intermediateMainIdeaChoiceCandidates(){return MAIN_IDEA_CHOICE_CASES.filter(q=>byId.has(q.id)).map(repairIntermediateMainIdeaChoice);}
