// ADM ESPANOL-01: 17 advanced C/E repairs; shared finite synthesis skill, no novelty quota.
// Preserve original payloads and answer positions. Candidate projection only.
import {MAIN_IDEA_CHOICE_CASES,type MainIdeaChoiceCase} from "./main-idea-choice-cases";
const reviews=[
  {
    "id": "reading-main-quiz-v1-avanzado-19",
    "passage": "Dos programas escolares publicaron tasas de abandono diferentes. Uno contaba ausencias superiores a un mes y otro solo casos sin retorno al año siguiente. Una investigadora explicó que esas definiciones no medían exactamente el mismo fenómeno y propuso armonizar el indicador antes de comparar programas.",
    "oldOptions": [
      "Ambos programas contaban el abandono igual.",
      "La necesidad de definir de forma equivalente un indicador antes de comparar tasas.",
      "Los programas contaban el abandono de manera distinta.",
      "La tasa más alta demostró el peor programa."
    ],
    "answer": 1,
    "options": [
      "La comparación del abandono según el tiempo de ausencia de cada grupo.",
      "La necesidad de definir de forma equivalente un indicador antes de comparar tasas.",
      "La identificación de diferencias entre los plazos usados para registrar el abandono.",
      "La evaluación del desempeño de los programas a partir de sus tasas publicadas."
    ],
    "reasons": [
      "El tiempo de ausencia es solo una de las definiciones; el problema es que los criterios no son equivalentes.",
      "Los umbrales de un mes y de no retorno al año siguiente miden fenómenos distintos; armonizarlos permite comparar.",
      "Describe la discrepancia, pero omite la condición propuesta para comparar.",
      "Las tasas no permiten juzgar desempeño mientras las definiciones sean diferentes."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-20",
    "passage": "Un programa de tutorías comenzó con ciento veinte alumnos, pero cuarenta no completaron la medición final. Entre quienes continuaron aparecieron mejoras. Los investigadores advirtieron que las personas ausentes podían diferir de las restantes y solicitaron estudiar el sesgo de abandono.",
    "oldOptions": [
      "La dificultad de interpretar resultados de tutorías cuando se pierde parte de la muestra.",
      "Cuarenta alumnos no completaron el seguimiento.",
      "Quienes abandonaron necesariamente mejoraron.",
      "No se perdió ningún participante del seguimiento."
    ],
    "answer": 0,
    "options": [
      "La dificultad de interpretar resultados de tutorías cuando se pierde parte de la muestra.",
      "La mejora registrada entre los ochenta alumnos que completaron la evaluación de tutorías.",
      "La estimación del efecto del programa a partir de los alumnos que permanecieron.",
      "La explicación de los abandonos a partir de los resultados finales de los participantes."
    ],
    "reasons": [
      "La mejora se observa entre quienes continuaron; la pérdida de cuarenta participantes puede sesgar la interpretación.",
      "Es un hallazgo parcial que no recoge la limitación de la muestra.",
      "Los resultados de quienes permanecieron no bastan para estimar el efecto sin examinar el sesgo.",
      "No se investigaron los resultados de quienes abandonaron ni las razones de su salida."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-21",
    "passage": "Una revisión reunió estudios que llamaban bienestar a fenómenos medidos con instrumentos distintos. Unos usaban una escala breve y otros evaluaban varias dimensiones. Antes de producir una puntuación global, el equipo examinó si los cuestionarios medían constructos comparables.",
    "oldOptions": [
      "Los cuestionarios tenían diseños distintos.",
      "Las escalas de bienestar eran equivalentes por su nombre.",
      "Los cuestionarios medían dimensiones idénticas.",
      "La importancia de verificar equivalencia conceptual antes de combinar medidas de bienestar."
    ],
    "answer": 3,
    "options": [
      "La descripción de diferencias entre escalas breves y multidimensionales de bienestar.",
      "La integración de puntuaciones de bienestar a partir de instrumentos con nombres semejantes.",
      "La elección de un cuestionario más amplio para sustituir las escalas breves.",
      "La importancia de verificar equivalencia conceptual antes de combinar medidas de bienestar."
    ],
    "reasons": [
      "Describe las herramientas, pero no la condición conceptual que interesa a la revisión.",
      "El nombre compartido no garantiza que se mida el mismo constructo.",
      "No se recomienda sustituir instrumentos; primero se examina lo que miden.",
      "La combinación de puntuaciones requiere comprobar que las escalas evalúan constructos comparables."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-22",
    "passage": "Una ciudad amplió becas de transporte mientras varias escuelas cambiaban sus horarios. La asistencia aumentó después y un boletín atribuyó toda la mejora a las becas. El equipo evaluador advirtió que ambas medidas podían intervenir y solicitó comparar contextos similares antes de inferir causalidad.",
    "oldOptions": [
      "Las becas fueron la causa exclusiva de la mejora.",
      "Los horarios permanecieron iguales.",
      "La cautela necesaria para atribuir resultados cuando existen cambios simultáneos.",
      "Se ampliaron becas y cambiaron horarios."
    ],
    "answer": 2,
    "options": [
      "La valoración de las becas de transporte mediante el aumento posterior de asistencia.",
      "La comparación de los efectos de cambiar horarios en escuelas con nuevas becas.",
      "La cautela necesaria para atribuir resultados cuando existen cambios simultáneos.",
      "La descripción de las dos medidas que coincidieron con el aumento de asistencia."
    ],
    "reasons": [
      "La coincidencia temporal no aísla el efecto de las becas.",
      "El texto no estima por separado el efecto de horarios; pide contextos comparables.",
      "Becas y horarios cambian a la vez; se necesita un contraste comparable antes de atribuir causas.",
      "Enumera los cambios, pero no la advertencia causal que estructura el texto."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-23",
    "passage": "Dos regiones exhibieron tasas de atención médica que parecían muy diferentes. Los analistas descubrieron variaciones en la estructura de edades y en las definiciones de consulta. El informe propuso examinar ambos factores antes de ordenar las regiones por desempeño o combinar promedios.",
    "oldOptions": [
      "Las regiones tenían edades idénticas.",
      "La comparación de tasas sanitarias condicionada por diferencias demográficas y metodológicas.",
      "Las regiones tenían distintas estructuras de edad.",
      "Las tasas brutas demostraron mejor atención sin ajustes."
    ],
    "answer": 1,
    "options": [
      "La comparación del desempeño sanitario de ambas regiones ajustando las tasas solo por la edad.",
      "La comparación de tasas sanitarias condicionada por diferencias demográficas y metodológicas.",
      "La identificación de diferencias en edades y definiciones de consulta de ambas regiones.",
      "La clasificación de las regiones según el promedio de sus tasas de atención."
    ],
    "reasons": [
      "Además de la edad, las definiciones de consulta afectan la comparabilidad.",
      "El informe propone examinar población y definición antes de ordenar regiones o combinar tasas.",
      "Enumera factores, pero no explica su importancia para comparar desempeño.",
      "Combinar o clasificar tasas brutas sin examinar los factores contradice la cautela del informe."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-24",
    "passage": "Un archivo recibió entrevistas realizadas décadas después de un conflicto local. Varias personas recordaban fechas diferentes y algunas narraciones carecían de documentos de respaldo. Los historiadores registraron su procedencia y buscaron corroboración sin descartar automáticamente la memoria oral.",
    "oldOptions": [
      "La evaluación contextual de testimonios tardíos mediante comparación documental.",
      "Hubo discrepancias en las fechas recordadas.",
      "Las memorias tardías fueron descartadas automáticamente.",
      "Todos los testigos recordaban la misma fecha."
    ],
    "answer": 0,
    "options": [
      "La evaluación contextual de testimonios tardíos mediante comparación documental.",
      "La identificación de discrepancias cronológicas entre las entrevistas del archivo.",
      "La selección de testimonios únicamente cuando cuentan con documentos contemporáneos.",
      "La reconstrucción de una cronología común mediante la coincidencia de recuerdos."
    ],
    "reasons": [
      "La procedencia y corroboración permiten valorar la memoria oral sin descartarla automáticamente.",
      "Es un hallazgo que motiva la revisión de las fuentes, no la finalidad completa.",
      "La falta de documentos no se toma como motivo de exclusión automática.",
      "Las discrepancias se investigan, y el texto no confirma una cronología común."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-25",
    "passage": "Una evaluación de lectura halló una mejora media positiva, pero ciertas escuelas no mostraron avances. En lugar de comunicar un éxito uniforme, los autores publicaron resultados por grupos y señalaron limitaciones metodológicas. Planean estudiar qué condiciones podrían explicar las diferencias observadas.",
    "oldOptions": [
      "Algunas escuelas no registraron progreso.",
      "El promedio implicaba mejora uniforme.",
      "Se ocultaron los datos por escuela.",
      "La interpretación de una mejora media junto con la heterogeneidad entre grupos."
    ],
    "answer": 3,
    "options": [
      "La identificación de escuelas que no mejoraron sus resultados de lectura.",
      "La valoración del éxito del programa a partir de la mejora media general.",
      "La explicación de las diferencias entre escuelas mediante sus condiciones particulares.",
      "La interpretación de una mejora media junto con la heterogeneidad entre grupos."
    ],
    "reasons": [
      "Describe un subconjunto, no la relación entre promedio y variación.",
      "El promedio positivo no demuestra progreso uniforme ni elimina las limitaciones.",
      "Estudiar las causas es un plan futuro, no una explicación ya obtenida.",
      "El promedio y los resultados por grupos se presentan conjuntamente para evitar generalizar."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-26",
    "passage": "Una ciudad instaló sensores nuevos y después registró más episodios de contaminación. El equipo reconoció que una parte del aumento podría deberse a mayor capacidad de detección y propuso comparar instrumentos. Una columna había atribuido cada episodio a nuevas fábricas sin pruebas adicionales.",
    "oldOptions": [
      "Cada aviso fue causado por una fábrica nueva.",
      "Los sensores tenían la misma sensibilidad anterior.",
      "La necesidad de separar cambios reales de cambios en la capacidad de detección.",
      "Los sensores nuevos podrían detectar más episodios."
    ],
    "answer": 2,
    "options": [
      "La atribución del incremento de contaminación a la expansión de las fábricas.",
      "La comparación de instrumentos como medio para confirmar el aumento de emisiones.",
      "La necesidad de separar cambios reales de cambios en la capacidad de detección.",
      "La instalación de sensores y el incremento posterior de episodios registrados."
    ],
    "reasons": [
      "La columna hace esa atribución sin pruebas adicionales.",
      "La comparación puede aclarar diferencias de detección; no garantiza un aumento real.",
      "El registro puede aumentar por mayor sensibilidad; se deben distinguir detección y fenómeno real.",
      "Describe la sucesión de hechos, pero no el problema de interpretar el registro."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-27",
    "passage": "Un informe mostró que bajó el gasto eléctrico de edificios públicos después de una remodelación. También disminuyeron las tarifas y algunos edificios cerraron varias semanas. Para medir eficiencia real, el equipo decidió comparar unidades de energía consumida por día de funcionamiento.",
    "oldOptions": [
      "Las tarifas nunca cambiaron.",
      "La diferencia entre una reducción monetaria y una mejora energética demostrada.",
      "Los edificios tuvieron cierres temporales.",
      "El gasto menor demostró menos consumo físico."
    ],
    "answer": 1,
    "options": [
      "La evaluación del ahorro de edificios a partir del cambio en las tarifas eléctricas.",
      "La diferencia entre una reducción monetaria y una mejora energética demostrada.",
      "La identificación de tarifas reducidas y cierres temporales de edificios.",
      "La medición de eficiencia mediante el gasto total después de la remodelación."
    ],
    "reasons": [
      "El precio es solo un factor y no mide por sí solo consumo o eficiencia.",
      "Tarifas y días de operación cambian; comparar energía por día ayuda a evaluar consumo real.",
      "Son factores relevantes, pero no recoge el criterio de evaluación propuesto.",
      "El gasto total depende de precio y duración del uso, además de la energía consumida."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-28",
    "passage": "Una revisión reunió artículos con resultados favorables y desfavorables sobre un método de enseñanza. En vez de omitir estudios discrepantes, los autores analizaron los diseños y criterios de cada trabajo. La síntesis distinguió qué hallazgos permitían asociaciones y cuáles podían apoyar inferencias causales.",
    "oldOptions": [
      "Una síntesis crítica que compara resultados y diseños antes de extraer conclusiones.",
      "Se analizaron trabajos favorables y desfavorables.",
      "Se excluyeron todos los estudios negativos.",
      "Todas las fuentes probaban causas con el mismo diseño."
    ],
    "answer": 0,
    "options": [
      "Una síntesis crítica que compara resultados y diseños antes de extraer conclusiones.",
      "La incorporación de artículos con resultados favorables y desfavorables.",
      "La estimación de la eficacia del método a partir del balance de resultados positivos.",
      "La clasificación de todos los estudios como evidencia de asociación sin considerar su diseño."
    ],
    "reasons": [
      "La síntesis integra resultados, diseños y criterios para distinguir asociación de inferencia causal.",
      "Describe la inclusión de estudios, no el propósito de examinar su fuerza inferencial.",
      "Contar resultados favorables no reemplaza el análisis metodológico.",
      "El texto distingue hallazgos que permiten asociación de los que podrían sustentar causalidad."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-29",
    "passage": "Dos encuestas sobre hábitos de lectura dieron resultados distintos. Una preguntaba por novelas leídas por placer y otra por materiales escolares obligatorios. Los investigadores detectaron que las preguntas medían conductas diferentes y pidieron formularios equivalentes antes de comparar los porcentajes nacionales.",
    "oldOptions": [
      "Las encuestas preguntaron sobre lecturas diferentes.",
      "Las preguntas eran idénticas en ambas encuestas.",
      "La diferencia confirmó que una encuesta era falsa.",
      "El efecto de las definiciones y preguntas sobre la comparación de encuestas."
    ],
    "answer": 3,
    "options": [
      "La descripción de las dos clases de materiales de lectura incluidas en los formularios.",
      "La estimación de hábitos nacionales mediante la combinación de ambos porcentajes.",
      "La evaluación de la exactitud de las encuestas según la diferencia entre sus porcentajes.",
      "El efecto de las definiciones y preguntas sobre la comparación de encuestas."
    ],
    "reasons": [
      "Identifica qué preguntan, pero no por qué afecta la comparación.",
      "Las conductas medidas difieren; combinarlas sin equivalencia puede confundir resultados.",
      "Una diferencia no prueba que una encuesta sea inexacta cuando miden conductas distintas.",
      "Novelas por placer y materiales obligatorios son hábitos diferentes; se requieren preguntas equivalentes."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-30",
    "passage": "Antes de calcular un promedio, un equipo retiró las observaciones más altas sin explicar por qué. Después de una revisión, documentó la cantidad retirada y calculó nuevamente la media con todos los registros. El informe destacó que una exclusión selectiva puede modificar las estimaciones.",
    "oldOptions": [
      "Quitar datos extremos siempre mejora la precisión.",
      "La exclusión fue justificada desde el inicio.",
      "La necesidad de justificar la eliminación de datos y revisar su efecto en los resultados.",
      "Se había eliminado parte de la muestra."
    ],
    "answer": 2,
    "options": [
      "La elección de la media de todos los registros como única estimación válida.",
      "El registro de la cantidad de observaciones que el equipo retiró antes de calcular el primer promedio.",
      "La necesidad de justificar la eliminación de datos y revisar su efecto en los resultados.",
      "La mejora de la precisión del promedio mediante la exclusión de los valores más altos de la serie."
    ],
    "reasons": [
      "El texto exige justificación y evaluación del efecto, no prohíbe toda exclusión válida.",
      "Documentar cuántos datos se retiraron es un paso, no el principio general.",
      "Recalcular con todos los datos permite valorar el impacto de una exclusión selectiva.",
      "La exclusión inicial no fue explicada; no se demuestra que mejore la estimación."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-31",
    "passage": "Un organismo calculó proyecciones demográficas bajo tres escenarios migratorios. Las cifras dependían de supuestos sobre natalidad, movilidad y permanencia. El comunicado explicó que una predicción es una estimación condicionada y no equivale a contar hoy habitantes del futuro.",
    "oldOptions": [
      "Los tres escenarios garantizaban un único resultado.",
      "La naturaleza condicional de las proyecciones de población y su incertidumbre.",
      "Se contemplaron tres escenarios.",
      "Las proyecciones eran un censo futuro exacto."
    ],
    "answer": 1,
    "options": [
      "La comparación de tres escenarios para identificar una cifra de población definitiva.",
      "La naturaleza condicional de las proyecciones de población y su incertidumbre.",
      "La descripción de los supuestos migratorios, de natalidad y permanencia.",
      "La estimación de habitantes futuros como recuento independiente de los supuestos."
    ],
    "reasons": [
      "Los escenarios dependen de supuestos inciertos y no fijan una única cifra.",
      "Las proyecciones son estimaciones bajo supuestos, no un recuento de población futura observada.",
      "Los supuestos son componentes del método, no su implicación central.",
      "El comunicado subraya precisamente la dependencia de los supuestos."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-32",
    "passage": "Tras abrir una línea de emergencias, un municipio recibió más avisos de incendios. Durante el mismo período hubo semanas calurosas y nuevas brigadas vecinales. Los técnicos plantearon distinguir avisos de incidentes comprobados antes de señalar una tendencia real y atribuir causas.",
    "oldOptions": [
      "La interpretación de avisos de riesgo considerando la detección y las condiciones.",
      "Se habilitó una línea de emergencias.",
      "Todos los avisos eran incendios nuevos confirmados.",
      "La línea de emergencia no cambió el registro."
    ],
    "answer": 0,
    "options": [
      "La interpretación de avisos de riesgo considerando la detección y las condiciones.",
      "La descripción de la línea de emergencias y las nuevas brigadas vecinales.",
      "La estimación de una tendencia de incendios a partir del número de avisos recibidos.",
      "La atribución del aumento de avisos a las semanas calurosas del período."
    ],
    "reasons": [
      "Avisos, incidentes comprobados y condiciones de detección deben distinguirse antes de inferir tendencias o causas.",
      "Recoge cambios operativos, pero no el problema de interpretar avisos.",
      "El registro de avisos no equivale necesariamente al número de incendios confirmados.",
      "El calor es una posible condición, pero no se aisló su efecto."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-33",
    "passage": "Una comisión analizó un programa de becas y documentó beneficios en acceso a talleres. También reunió costos de transporte, materiales y personal, además de resultados aún no medidos. La recomendación fue ampliar primero en zonas comparables y seguir evaluando los gastos y limitaciones.",
    "oldOptions": [
      "Se registraron costos de transporte.",
      "Se aprobó expandir sin revisar costos.",
      "Todos los efectos habían sido medidos.",
      "La necesidad de integrar beneficios, costos y límites antes de ampliar un programa."
    ],
    "answer": 3,
    "options": [
      "La descripción de los gastos de transporte, materiales y personal de las becas.",
      "La ampliación del programa basada en los beneficios ya registrados en los talleres.",
      "La postergación de cualquier ampliación hasta medir la totalidad de los efectos.",
      "La necesidad de integrar beneficios, costos y límites antes de ampliar un programa."
    ],
    "reasons": [
      "Enumera costos, pero omite beneficios, resultados pendientes y decisión de expansión.",
      "La recomendación incluye costos y limitaciones, no solo beneficios.",
      "Se propone ampliar primero en zonas comparables y continuar la evaluación, no postergar toda ampliación.",
      "El informe considera beneficios y costos conocidos, reconoce lo no medido y recomienda expansión gradual."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-34",
    "passage": "Un comité comparó una carta de la época, una entrevista posterior y un resumen sin autor sobre un hecho comunitario. Los tres documentos coincidían en el lugar pero diferían en participantes. La síntesis explicó cada origen y mantuvo abiertas las discrepancias que todavía no podían resolverse.",
    "oldOptions": [
      "Todos los relatos coincidían en participantes.",
      "El resumen anónimo fue declarado la mejor fuente.",
      "La integración cuidadosa de fuentes históricas que contienen coincidencias y desacuerdos.",
      "Las fuentes coincidían en el lugar."
    ],
    "answer": 2,
    "options": [
      "La reconstrucción de los participantes del hecho a partir de las coincidencias documentales.",
      "La elección de la carta contemporánea como versión definitiva del acontecimiento.",
      "La integración cuidadosa de fuentes históricas que contienen coincidencias y desacuerdos.",
      "La identificación del lugar compartido por los tres relatos del acontecimiento."
    ],
    "reasons": [
      "Los relatos coinciden en lugar, no en participantes; no se resuelve esa discrepancia.",
      "Se explica la procedencia de cada fuente, sin declarar una versión definitiva.",
      "Se integran orígenes, coincidencias y discrepancias sin cerrar lo que aún no puede corroborarse.",
      "El lugar es un dato compartido, pero no sintetiza el método de integración."
    ]
  },
  {
    "id": "reading-main-quiz-v1-avanzado-35",
    "passage": "Una investigación sobre asistencia a bibliotecas observó que algunos distritos mejoraron su promedio anual, aunque otros sufrieron cierres temporales. Las encuestas fueron voluntarias y registraron horarios diferentes. Los autores recomendaron describir cada distrito por separado y reconocer que la muestra no permite atribuir las mejoras a una única medida municipal.",
    "oldOptions": [
      "Las encuestas voluntarias probaron una causa exclusiva.",
      "Los resultados de asistencia a bibliotecas deben interpretarse considerando diferencias entre distritos y selección de participantes.",
      "Las encuestas fueron voluntarias.",
      "Todos los distritos mejoraron idénticamente."
    ],
    "answer": 1,
    "options": [
      "El efecto de la medida municipal en la asistencia a las bibliotecas puede estimarse a partir de los distritos cuyo promedio anual mejoró.",
      "Los resultados de asistencia a bibliotecas deben interpretarse considerando diferencias entre distritos y selección de participantes.",
      "El estudio de asistencia a bibliotecas documentó cierres temporales en algunos distritos y diferencias de horario en las encuestas voluntarias.",
      "Los horarios registrados en las encuestas explican las diferencias de asistencia a bibliotecas entre los distritos estudiados."
    ],
    "reasons": [
      "La muestra voluntaria y las diferencias de distritos no permiten aislar el efecto municipal.",
      "Los resultados por distrito y la selección de participantes limitan la generalización y la atribución causal.",
      "Enumera condiciones, pero no la recomendación interpretativa.",
      "Se registraron horarios distintos, pero no se demostró que expliquen por sí solos las diferencias."
    ]
  }
];
const byId=new Map(reviews.map(r=>[r.id,r]));
export function repairAdvancedMainIdeaChoice(q:MainIdeaChoiceCase):MainIdeaChoiceCase {
 const r=byId.get(q.id);
 if(!r||q.level!=="avanzado"||q.subtopic!=="Idea principal"||q.reviewStatus!=="editorial-draft"||q.passage!==r.passage||q.answer!==r.answer||JSON.stringify(q.options)!==JSON.stringify(r.oldOptions))throw Error("Idea principal avanzado: predecessor drift "+q.id);
 const options=[...r.options] as MainIdeaChoiceCase["options"];
 const explanation="Idea central: "+r.reasons[q.answer]+" Alternativas descartadas: "+options.map((v,i)=>i===q.answer?"":"«"+v+"»: "+r.reasons[i]).filter(Boolean).join(" ");
 return {...q,options,explanation};
}
export function advancedMainIdeaChoiceCandidates(){return MAIN_IDEA_CHOICE_CASES.filter(q=>byId.has(q.id)).map(repairAdvancedMainIdeaChoice);}
