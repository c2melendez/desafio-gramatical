// ADM: lote aparte de 16 candidatos de Idea principal, fuera del banco servido.
// NO se importa desde src/lib/reading.ts ni desde los reparadores de sucesores.
// Por eso la línea base servida sigue en 150 ítems Quiz y el contrato
// MAIN_IDEA_CHOICE_CASES sigue en 36. Sin adjudicación, sin PASS, sin activación.
//
// Procedencia: contenido recuperado del diff de trabajo retirado el 22-dic-2026
// (copia /tmp/ip-backup perdida). Las predecesoras no se reescriben.
//
// Reescritura del 22-dic-2026: se redactaron de nuevo diez pasajes que repetían el
// estímulo de un caso servido — exactos contra el contrato de 36: intermedio-23,
// intermedio-24, avanzado-40 y avanzado-41; casi literales contra el contrato:
// avanzado-37, avanzado-38 y avanzado-39; y copias abreviadas de ítems del pool
// servido de 150, detectadas al medir contra el pool completo: principiante-9 (de
// reading-principiante-2-0--quiz), principiante-10 (de reading-principiante-1-0--quiz)
// y avanzado-36 (de reading-main-quiz-v1-avanzado-19) —, y se equilibró la posición
// de la clave: 4 casos en cada una de las cuatro opciones.
// Se conserva la norma del banco: la síntesis es la opción más larga en los 16.
// Ningún pasaje del lote supera ahora 0,65 de solapamiento de palabras con el pool.
//
// Estado: PENDING_ADJUDICATION. Falta oráculo independiente (criterio B), A–H y
// testigo M4 por ID. Revisar también el descarte parcial antes de admitir.
// - tsconfig solo incluye src/: este archivo no entra en el typecheck del proyecto;
//   se carga con scripts/ts-resolve.mjs.
import type {MainIdeaChoiceCase} from "../../../../src/lib/main-idea-choice-cases";

export const MAIN_IDEA_CHOICE_CANDIDATE_LOT_16: MainIdeaChoiceCase[] = [
  {
    "id": "reading-main-quiz-v1-principiante-7",
    "level": "principiante",
    "subtopic": "Idea principal",
    "title": "Aviso de la huerta comunitaria",
    "passage": "La huerta comunitaria del barrio anunció que abrirá un taller de compostaje los sábados. La coordinadora aclaró que no se entregarán herramientas nuevas ni se cobrará por participar. Durante dos meses se registrará cuántos vecinos asisten para decidir si el taller continúa.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La huerta comunitaria abrirá un taller los sábados.",
      "Un taller de compostaje gratuito cuya continuidad se medirá por la asistencia.",
      "La huerta compró herramientas nuevas para todos los vecinos.",
      "El número de vecinos que participan se duplicó exactamente."
    ],
    "answer": 1,
    "explanation": "Idea central: El taller gratuito se evaluará mediante el registro de asistencia durante dos meses. Alternativas descartadas: «La huerta comunitaria abrirá un taller los sábados.»: Solo indica el día y la existencia del taller. «La huerta compró herramientas nuevas para todos los vecinos.»: La coordinadora aclara que no se entregarán herramientas nuevas. «El número de vecinos que participan se duplicó exactamente.»: Se anuncia un registro futuro, no un resultado de participación.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-principiante-8",
    "level": "principiante",
    "subtopic": "Idea principal",
    "title": "Visita al río",
    "passage": "Un grupo de estudiantes visitó un río cercano para observar la calidad del agua. Tomaron muestras y anotaron la temperatura y el color. La guía pidió comparar los resultados antes de afirmar que una sola causa explica los cambios observados en el agua del río.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Los estudiantes tomaron muestras del río.",
      "La guía afirmó que la temperatura es la única causa.",
      "La observación de un río y la comparación de datos antes de atribuir causas.",
      "Todas las muestras tuvieron el mismo color."
    ],
    "answer": 2,
    "explanation": "Idea central: Las muestras y mediciones sirven para comparar antes de atribuir un único motivo a los cambios. Alternativas descartadas: «Los estudiantes tomaron muestras del río.»: La toma de muestras es una acción parcial de la visita. «La guía afirmó que la temperatura es la única causa.»: La guía pide comparar antes de afirmar una sola causa. «Todas las muestras tuvieron el mismo color.»: No se afirma que el color fuera idéntico en todas las muestras.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-principiante-9",
    "level": "principiante",
    "subtopic": "Idea principal",
    "title": "Aviso de la colecta de alimentos",
    "passage": "La colecta de alimentos del colegio juntó 60 cajas en la sede norte y 45 en la sede sur. La sede del centro todavía no envió su conteo al equipo organizador. El boletín informó que, sin ese dato pendiente, aún no se puede anunciar el total de cajas de la campaña.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La sede norte juntó 60 cajas y la sede sur 45.",
      "La campaña juntó exactamente 105 cajas en total.",
      "Todas las cajas se repartieron el mismo día.",
      "La imposibilidad de anunciar un total mientras falte el conteo de una sede."
    ],
    "answer": 3,
    "explanation": "Idea central: El total de la colecta no se puede anunciar mientras falte el conteo de la sede del centro. Alternativas descartadas: «La sede norte juntó 60 cajas y la sede sur 45.»: Los conteos de dos sedes son datos parciales. «La campaña juntó exactamente 105 cajas en total.»: Sumar dos sedes sin el tercer conteo da un total falso. «Todas las cajas se repartieron el mismo día.»: El texto no dice cuándo se repartieron las cajas.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-principiante-10",
    "level": "principiante",
    "subtopic": "Idea principal",
    "title": "Concurso de dibujo del barrio",
    "passage": "El concurso de dibujo del barrio recibió trabajos de dos categorías. El jurado revisó la categoría infantil el primer día y la juvenil la semana siguiente. Antes de dar los premios, la organización avisó que no se pueden comparar dibujos revisados en días distintos sin las mismas reglas.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La necesidad de usar las mismas reglas para comparar los dibujos del concurso.",
      "El jurado revisó la categoría infantil el primer día.",
      "La categoría juvenil recibió el doble de trabajos.",
      "Todos los dibujos se revisaron con las mismas reglas."
    ],
    "answer": 0,
    "explanation": "Idea central: Sin las mismas reglas, los dibujos revisados en días distintos no admiten comparación. Alternativas descartadas: «El jurado revisó la categoría infantil el primer día.»: Es un dato del calendario de revisión. «La categoría juvenil recibió el doble de trabajos.»: El texto no compara cantidades de trabajos. «Todos los dibujos se revisaron con las mismas reglas.»: La organización advierte que faltan reglas comunes.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-19",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Encuesta de transporte escolar",
    "passage": "Una escuela consultó a familias sobre el uso del transporte escolar. La mayoría respondió que lo usa a diario, pero las familias sin acceso a internet no participaron. El informe propuso entrevistas presenciales para conocer opiniones de otros grupos que no pudieron responder.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Todas las familias usan el transporte escolar a diario.",
      "La mayoría respondió que usa el transporte a diario.",
      "Una encuesta útil pero limitada por la selección de los participantes que respondieron.",
      "Nadie sin internet quedó fuera de la muestra."
    ],
    "answer": 2,
    "explanation": "Idea central: La encuesta informa sobre sus participantes, pero excluye a quienes no usan internet. Alternativas descartadas: «Todas las familias usan el transporte escolar a diario.»: Solo la mayoría de respondientes afirmó usarlo. «La mayoría respondió que usa el transporte a diario.»: Es un resultado parcial de los participantes. «Nadie sin internet quedó fuera de la muestra.»: El texto identifica precisamente esa exclusión.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-20",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Observación de un parque",
    "passage": "Voluntarios observaron un parque durante varias semanas y notaron más aves tras la siembra de árboles. No habían controlado otros factores como el clima o la presencia de depredadores, por lo que remitieron los registros a un especialista. El comunicado evitó atribuir el aumento a una sola causa.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Más aves llegaron tras la siembra de árboles.",
      "La siembra de árboles fue la única causa del aumento.",
      "El parque nunca tuvo aves.",
      "Una observación ambiental acompañada de cautela al determinar sus causas."
    ],
    "answer": 3,
    "explanation": "Idea central: El aumento de aves observado no basta para identificar todas las causas. Alternativas descartadas: «Más aves llegaron tras la siembra de árboles.»: La asociación con la siembra es un resultado parcial. «La siembra de árboles fue la única causa del aumento.»: No se controlaron otros factores como el clima. «El parque nunca tuvo aves.»: Se observaron aves y se registró un aumento.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-21",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Registro de una biblioteca escolar",
    "passage": "La biblioteca escolar amplió su horario y registró más préstamos durante el primer mes. También hubo una campaña de lectura en la misma época. El informe pidió comparar días equivalentes antes de atribuir todo el aumento a la ampliación del horario de atención de la biblioteca.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Se amplió el horario de la biblioteca escolar.",
      "La evaluación cautelosa de un aumento de préstamos ocurrido durante varios cambios.",
      "Solo la ampliación del horario explicó el aumento.",
      "No hubo campaña de lectura en ese período."
    ],
    "answer": 1,
    "explanation": "Idea central: La ampliación del horario y la campaña coinciden con el aumento; se necesitan días comparables. Alternativas descartadas: «Se amplió el horario de la biblioteca escolar.»: La ampliación es solo uno de los cambios. «Solo la ampliación del horario explicó el aumento.»: No se aisló el efecto de la ampliación. «No hubo campaña de lectura en ese período.»: El texto menciona una campaña en la misma época.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-22",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Fuentes de un museo",
    "passage": "Un museo reunió fotografías y entrevistas para mostrar la historia de un barrio. Las fuentes diferían en fechas y en el tipo de información. La curadora propuso explicar la procedencia de cada una y evitar que una sola representara a toda la comunidad del barrio.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La integración crítica de fuentes distintas para comprender la historia de un barrio.",
      "Se utilizaron fotografías y entrevistas.",
      "Una sola fuente representaba a toda la comunidad.",
      "Todas las fuentes coincidían en fechas."
    ],
    "answer": 0,
    "explanation": "Idea central: La procedencia y finalidad de cada fuente limitan las generalizaciones sobre el barrio. Alternativas descartadas: «Se utilizaron fotografías y entrevistas.»: La enumeración de materiales omite cómo se interpretan. «Una sola fuente representaba a toda la comunidad.»: La curadora rechaza esa representación. «Todas las fuentes coincidían en fechas.»: Las fuentes diferían en fechas.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-23",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Visitas a un jardín botánico",
    "passage": "Un jardín botánico abrió gratis los fines de semana y registró más visitas ese mes. En el mismo período empezó una nueva ruta de autobús y comenzaron las vacaciones escolares. La administración pidió comparar fines de semana de años anteriores antes de atribuir el aumento a la entrada gratuita.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La entrada gratuita fue la única causa del aumento.",
      "La nueva ruta de autobús dejó de funcionar.",
      "Las vacaciones escolares no coincidieron con el aumento.",
      "La valoración prudente de un aumento de visitas coincidente con la entrada gratuita y otros cambios."
    ],
    "answer": 3,
    "explanation": "Idea central: La entrada gratuita, la ruta de autobús y las vacaciones coinciden con el aumento; se necesitan fines de semana comparables. Alternativas descartadas: «La entrada gratuita fue la única causa del aumento.»: No se aisló el efecto de la entrada gratuita. «La nueva ruta de autobús dejó de funcionar.»: La ruta empezó a funcionar en ese período. «Las vacaciones escolares no coincidieron con el aumento.»: El texto dice que comenzaron en el mismo período.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-intermedio-24",
    "level": "intermedio",
    "subtopic": "Idea principal",
    "title": "Catálogo de semillas nativas",
    "passage": "Un equipo catalogó semillas nativas de tres temporadas. Algunas muestras llegaron sin fecha y otras sin el nombre de quien las recolectó. En lugar de completar los huecos con estimaciones, el catálogo marcó cada dato faltante y explicó cómo ese hueco limita las comparaciones entre temporadas.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "El catálogo completó los datos faltantes con estimaciones.",
      "Todas las muestras llegaron con fecha y recolector.",
      "Un catálogo que declara los datos faltantes en vez de completarlos con estimaciones.",
      "Las tres temporadas produjeron la misma cantidad de muestras."
    ],
    "answer": 2,
    "explanation": "Idea central: El catálogo deja visibles los datos que faltan y explica cómo limitan las comparaciones. Alternativas descartadas: «El catálogo completó los datos faltantes con estimaciones.»: El equipo rechazó completar los huecos con estimaciones. «Todas las muestras llegaron con fecha y recolector.»: Algunas muestras llegaron sin fecha o sin recolector. «Las tres temporadas produjeron la misma cantidad de muestras.»: El texto no compara cantidades por temporada.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-36",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Medición de tiempo de espera en una clínica",
    "passage": "Dos clínicas publicaron tiempos de espera distintos para el área de urgencias. Una mide desde la llegada hasta la clasificación inicial; la otra, desde la llegada hasta la salida del paciente. Una especialista advirtió que esas cifras no describen el mismo tramo y propuso alinear los indicadores antes de comparar la atención de las dos clínicas.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Las dos clínicas medían el tiempo de espera de la misma manera.",
      "La necesidad de alinear el tramo medido antes de comparar tiempos de espera entre clínicas.",
      "Las clínicas medían tramos distintos del mismo proceso de atención.",
      "La clínica con el tiempo más corto atendía mejor a sus pacientes."
    ],
    "answer": 1,
    "explanation": "Idea central: Los dos tramos medidos deben alinearse para que los tiempos de espera sean comparables. Alternativas descartadas: «Las dos clínicas medían el tiempo de espera de la misma manera.»: Una mide hasta la clasificación y la otra hasta la salida. «Las clínicas medían tramos distintos del mismo proceso de atención.»: La diferencia de tramos es el motivo, no la conclusión metodológica. «La clínica con el tiempo más corto atendía mejor a sus pacientes.»: Sin un tramo común no se puede ordenar la atención por la cifra bruta.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-37",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Encuesta de horas de sueño",
    "passage": "Una encuesta sobre horas de sueño en tres turnos de una fábrica recibió pocas respuestas del turno nocturno. El equipo publicó los resultados separados por turno, indicó cuántas personas respondieron en cada uno y advirtió que el promedio general no puede leerse como descripción de toda la plantilla, porque los turnos respondieron de forma muy desigual.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "El turno nocturno respondió más que los otros dos turnos.",
      "El promedio general describía a toda la plantilla de la empresa.",
      "El equipo decidió no publicar los resultados del turno nocturno.",
      "La lectura prudente de un promedio general acompañada de la respuesta desigual por turno."
    ],
    "answer": 3,
    "explanation": "Idea central: El promedio general no describe a toda la plantilla porque los turnos respondieron de forma desigual. Alternativas descartadas: «El turno nocturno respondió más que los otros dos turnos.»: El turno nocturno respondió menos. «El promedio general describía a toda la plantilla de la empresa.»: El equipo pidió no leerlo de esa manera. «El equipo decidió no publicar los resultados del turno nocturno.»: Los resultados se publicaron separados por turno.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-38",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Medición de ruido en aulas",
    "passage": "Un estudio midió el ruido de seis aulas con ventanas abiertas y cerradas, en horas distintas y con distinto número de estudiantes. El equipo expresó cada registro por hora ocupada y advirtió que sus mediciones no permiten comparar aulas entre sí si no se consideran esas condiciones de registro y la cantidad de personas presentes.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Una medición de ruido que solo admite comparaciones entre aulas con condiciones equivalentes.",
      "Las ventanas abiertas nunca cambiaron el nivel de ruido.",
      "Las seis aulas se midieron en las mismas condiciones.",
      "El aula con más estudiantes tuvo el doble de ruido."
    ],
    "answer": 0,
    "explanation": "Idea central: Los registros por hora ocupada solo son comparables entre aulas medidas en condiciones equivalentes. Alternativas descartadas: «Las ventanas abiertas nunca cambiaron el nivel de ruido.»: El estudio midió las dos condiciones y no afirma eso. «Las seis aulas se midieron en las mismas condiciones.»: Variaron las horas y el número de estudiantes. «El aula con más estudiantes tuvo el doble de ruido.»: El texto no compara niveles entre aulas.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-39",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Estimación de cosecha de cacao",
    "passage": "Un centro agrícola estimó la cosecha de cacao del próximo año con tres supuestos de lluvia. Presentó cada escenario por separado y aclaró que las cifras no anticipan precios ni decisiones de compra de las empresas. La recomendación fue actualizar los supuestos cuando la estación seca deje datos disponibles.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Los tres escenarios de lluvia daban la misma cifra de cosecha.",
      "Las cifras anticipaban los precios de compra del próximo año.",
      "La presentación de una estimación agrícola como escenario condicionado por supuestos de lluvia.",
      "La estación seca ya había terminado cuando se hizo la estimación."
    ],
    "answer": 2,
    "explanation": "Idea central: La cosecha estimada depende de supuestos de lluvia y no anticipa precios ni compras. Alternativas descartadas: «Los tres escenarios de lluvia daban la misma cifra de cosecha.»: Hay tres escenarios distintos, no una cifra única. «Las cifras anticipaban los precios de compra del próximo año.»: El centro aclaró que no anticipan precios. «La estación seca ya había terminado cuando se hizo la estimación.»: Los datos de la estación seca aún no estaban disponibles.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-40",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Evaluación de un taller de lectura",
    "passage": "Una biblioteca evaluó un taller de lectura vespertino: documentó más visitas de estudiantes y reunió costos de materiales, traslados y horas del personal. También dejó constancia de que la comprensión lectora todavía no se había medido. La propuesta fue repetir el taller en dos sedes parecidas y seguir registrando gastos y resultados.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "La conveniencia de sostener un taller tras comparar sus beneficios, sus costos y lo que aún no se ha medido.",
      "La comprensión lectora ya se había medido en todo el taller.",
      "El taller se repitió en todas las sedes de la ciudad.",
      "Los costos de traslados fueron los únicos gastos registrados."
    ],
    "answer": 0,
    "explanation": "Idea central: La propuesta considera visitas, costos y resultados pendientes antes de repetir el taller. Alternativas descartadas: «La comprensión lectora ya se había medido en todo el taller.»: Quedó constancia de que no se había medido. «El taller se repitió en todas las sedes de la ciudad.»: Se propone repetirlo en dos sedes parecidas. «Los costos de traslados fueron los únicos gastos registrados.»: También se registraron materiales y horas del personal.",
    "reviewStatus": "editorial-draft"
  },
  {
    "id": "reading-main-quiz-v1-avanzado-41",
    "level": "avanzado",
    "subtopic": "Idea principal",
    "title": "Testimonios sobre la fundación de un club",
    "passage": "Para reconstruir la fundación de un club deportivo, una estudiante comparó el acta de la primera reunión, dos entrevistas grabadas décadas después y una nota de prensa sin fecha. Los relatos coinciden en el año y difieren en quiénes asistieron. El trabajo cita el origen de cada versión y deja visible la discrepancia sin resolverla.",
    "question": "¿Qué opción sintetiza mejor la idea central del texto?",
    "options": [
      "Todos los relatos coincidían en las personas que asistieron.",
      "La reconstrucción de un hecho con fuentes de origen distinto que coinciden en parte y difieren en parte.",
      "La nota de prensa se consideró la fuente más confiable de todas.",
      "Los relatos coincidían en el año de fundación del club."
    ],
    "answer": 1,
    "explanation": "Idea central: Los orígenes distintos de las fuentes y la discrepancia de asistentes deben quedar visibles. Alternativas descartadas: «Todos los relatos coincidían en las personas que asistieron.»: Coinciden en el año, no en los asistentes. «La nota de prensa se consideró la fuente más confiable de todas.»: No se jerarquiza ninguna fuente como la más confiable. «Los relatos coincidían en el año de fundación del club.»: Esa coincidencia es un dato parcial de la comparación.",
    "reviewStatus": "editorial-draft"
  }
];
