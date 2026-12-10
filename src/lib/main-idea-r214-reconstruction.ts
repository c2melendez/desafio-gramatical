// R214: exact passage-bound causal repair of 36 original reconstruction candidates.
// Source: GUIA PRE-U UNAH 2026 p. 5; PAA Guía de estudio p. 6, ideas e inferencias.
// Candidate only: no activation, semantic PASS or teacher approval.
import type {MainIdeaReconstructCase} from "./main-idea-reconstruct-cases";
import {MAIN_IDEA_RECONSTRUCT_CASES} from "./main-idea-reconstruct-cases";
type Review={id:string;passage:string;parts:string[];explanation:string;replacements?:Record<number,string>};
const reviews:Review[]=[
  {
    "id": "reading-main-reconstruct-v1-principiante-0",
    "passage": "Un boletín escolar informó que el martes hubo lluvia intensa. El miércoles se limpiaron los canales del patio y el jueves se revisó si quedaban charcos. El texto explica una respuesta gradual a un problema del entorno.",
    "parts": [
      "Identificar la lluvia intensa del martes.",
      "Reconocer las acciones de limpieza y revisión posteriores.",
      "Sintetizar que la escuela respondió al problema de drenaje."
    ],
    "explanation": "El boletín vincula la lluvia del martes con la limpieza del miércoles y la revisión del jueves: la secuencia completa describe una respuesta al problema del patio, no solo el episodio de lluvia."
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-1",
    "passage": "El coro recibió instrumentos donados y anotó cuáles necesitaban reparación. Después organizó una jornada de mantenimiento antes de iniciar los ensayos. El artículo describe la preparación de una actividad musical, no un concierto ya realizado.",
    "parts": [
      "Reconocer la donación de instrumentos.",
      "Relacionar la revisión y el mantenimiento con los ensayos.",
      "Concluir que se preparó el material para comenzar actividades."
    ],
    "explanation": "La donación inicia el proceso; identificar los instrumentos dañados y darles mantenimiento prepara los ensayos. No se afirma que el coro ya haya ofrecido un concierto."
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-2",
    "passage": "Un curso decidió reservar flores nativas en un rincón del patio. Primero observó qué especies crecían allí y después plantó otras variedades recomendadas por un vivero. El relato cuenta una intervención ambiental que aún está siendo observada.",
    "parts": [
      "Localizar la observación de plantas existentes.",
      "Ordenar la incorporación de especies recomendadas.",
      "Resumir la creación gradual de un espacio para mariposas."
    ],
    "explanation": "Observar las plantas existentes orienta la incorporación de otras variedades. Las acciones describen una intervención ambiental gradual con flores nativas, cuyo resultado todavía se observa.",
    "replacements": {
      "2": "Resumir la creación gradual de un espacio con flores nativas cuyo resultado todavía se observa."
    }
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-3",
    "passage": "Un alumno preparó fotografías de edificios antiguos para una exposición. Consultó fechas con vecinos y escribió pequeños carteles sobre cada imagen. El resultado fue una muestra sobre la memoria del pueblo.",
    "parts": [
      "Identificar las fotografías de edificios seleccionadas.",
      "Comprender la verificación de fechas y la elaboración de carteles.",
      "Concluir que la muestra comunica memoria local con contexto."
    ],
    "explanation": "Las fotografías aportan el objeto de la exposición y la consulta de fechas con vecinos y los carteles aportan contexto: juntos permiten presentar la memoria del pueblo.",
    "replacements": {
      "1": "Relacionar la consulta de fechas con vecinos y la elaboración de carteles."
    }
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-4",
    "passage": "Un colectivo reunió abrigos para familias de una zona fría. Los voluntarios clasificaron las prendas por talla antes de organizar puntos de entrega. El anuncio explica cómo se preparó una ayuda comunitaria.",
    "parts": [
      "Reconocer la recolección de prendas.",
      "Explicar la clasificación por tallas y puntos de reparto.",
      "Resumir la organización de una entrega solidaria."
    ],
    "explanation": "Reunir abrigos aporta los recursos; clasificarlos por talla y planear puntos de reparto organiza su distribución. La idea central es la preparación de ayuda, no una entrega ya confirmada."
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-5",
    "passage": "Un grupo de jóvenes recorrió un sendero natural y detectó señales deterioradas. Dibujó un mapa de los tramos afectados y lo entregó a quienes mantienen el parque. El escrito presenta un diagnóstico, no la reparación completa.",
    "parts": [
      "Identificar las señales deterioradas.",
      "Relacionar el mapa con la localización de daños.",
      "Concluir que el grupo documentó necesidades de mantenimiento."
    ],
    "explanation": "Las señales deterioradas son el problema detectado; el mapa localiza los tramos afectados y comunica la información a mantenimiento. Es un diagnóstico, no una reparación terminada."
  },
  {
    "id": "reading-main-reconstruct-v1-principiante-6",
    "passage": "Dos escuelas organizaron un campeonato sin clasificación por puntos. Prepararon reglas comunes y acordaron turnos para que participaran todos los equipos inscritos. La nota resalta el carácter cooperativo del encuentro.",
    "parts": [
      "Identificar el propósito amistoso del campeonato.",
      "Ordenar los acuerdos de reglas y turnos.",
      "Sintetizar que se organizó una participación cooperativa."
    ],
    "explanation": "La ausencia de clasificación por puntos, las reglas comunes y los turnos para incluir a todos sostienen el carácter cooperativo del campeonato."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-7",
    "passage": "Tres escuelas compartieron una biblioteca de recursos digitales. Un análisis encontró horas de conexión distintas entre los centros y describió las restricciones de sus redes. La propuesta planteó horarios escalonados antes de aumentar las licencias.",
    "parts": [
      "Identificar diferencias de conexión entre centros.",
      "Relacionar esas diferencias con la propuesta de turnos.",
      "Concluir que se buscó un uso equitativo de recursos digitales."
    ],
    "explanation": "Las conexiones desiguales y las restricciones de las redes explican por qué se proponen turnos escalonados antes de adquirir más licencias; no se afirma que la igualdad de acceso ya se logró."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-8",
    "passage": "Un parque registró más visitas después de inaugurar un mirador. Durante el mismo mes también mejoró la carretera de acceso. El informe evitó atribuir toda la asistencia al mirador porque hubo dos cambios relevantes.",
    "parts": [
      "Localizar el aumento de visitas registrado.",
      "Considerar la mejora simultánea del acceso por carretera.",
      "Concluir que no se puede señalar una única causa con esos datos."
    ],
    "explanation": "Las visitas aumentan tras el mirador, pero también mejora la carretera durante el mismo mes. Los dos cambios impiden atribuir todo el aumento a uno de ellos."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-9",
    "passage": "Una clase leyó dos crónicas sobre una celebración antigua. Ambas coincidían en la plaza, pero diferían en la cantidad de asistentes. Los estudiantes examinaron la procedencia y señalaron qué cifra requería corroboración.",
    "parts": [
      "Identificar las coincidencias y discrepancias de las crónicas.",
      "Examinar la procedencia de cada relato.",
      "Sintetizar la necesidad de contrastar la cifra de asistencia."
    ],
    "explanation": "Las crónicas coinciden en la plaza y difieren en la asistencia. Examinar su procedencia permite identificar la cifra que necesita corroboración, sin desechar las coincidencias."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-10",
    "passage": "Un laboratorio móvil visitó tres centros educativos para demostrar experimentos sencillos. Los instructores registraron qué materiales se utilizaron y qué preguntas formularon los estudiantes. El informe se limitó a esas visitas y no supuso iguales resultados en todos los colegios.",
    "parts": [
      "Identificar las tres visitas realizadas.",
      "Ordenar el registro de materiales y preguntas.",
      "Concluir que el informe describe experiencias concretas sin generalizar."
    ],
    "explanation": "Las tres visitas y el registro de materiales y preguntas delimitan lo observado. No permiten extender los resultados a colegios que no participaron."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-11",
    "passage": "Una cooperativa registró capturas de distintas especies durante dos meses. Encontró diferencias entre playas, pero los pescadores también habían utilizado redes de tamaños distintos. El documento pidió comparar métodos antes de afirmar que una playa tenía mayor abundancia.",
    "parts": [
      "Reconocer diferencias de capturas entre playas.",
      "Considerar la diversidad de tamaños de redes.",
      "Concluir que hacen falta métodos comparables para interpretar abundancia."
    ],
    "explanation": "Las capturas difieren entre playas y se usaron redes de tamaños distintos; el método puede afectar lo capturado. Comparar abundancia exige considerar esa diferencia."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-12",
    "passage": "El teatro escolar presentó una obra para recaudar fondos. Los responsables registraron boletos y gastos de montaje y después calcularon el dinero disponible para materiales. La nota distinguió ingresos brutos de ganancias finales.",
    "parts": [
      "Identificar la venta de boletos.",
      "Relacionar gastos y recaudación para calcular el saldo.",
      "Concluir que la recaudación debe interpretarse descontando costos."
    ],
    "explanation": "Los boletos aportan ingresos y el montaje genera gastos. El saldo disponible se obtiene al descontar estos últimos; los ingresos brutos no equivalen a la ganancia."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-13",
    "passage": "Un centro ofreció tutorías por las tardes. Quienes asistieron mejoraron su promedio, pero el informe destacó que se inscribieron voluntariamente y tenían notas iniciales distintas. El equipo pidió controlar esas diferencias antes de atribuir mejoras.",
    "parts": [
      "Identificar la mejora observada en participantes.",
      "Reconocer la selección voluntaria y las notas iniciales.",
      "Concluir que el efecto causal aún requiere comprobación."
    ],
    "explanation": "Las notas mejoraron entre asistentes voluntarios, pero sus notas iniciales eran distintas. Esas diferencias pueden influir en el resultado: aún no se aisló el efecto de la tutoría."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-14",
    "passage": "Dos mapas mostraban caminos de la montaña en épocas diferentes. El más nuevo incluía un sendero que no figuraba en el anterior, pero la escala era distinta. El informe propuso verificar el terreno antes de hablar de un camino recién construido.",
    "parts": [
      "Identificar el sendero representado solo en el mapa reciente.",
      "Considerar la diferencia de escalas cartográficas.",
      "Concluir que el cambio dibujado no prueba una construcción reciente."
    ],
    "explanation": "El sendero aparece solo en el mapa reciente, pero la escala cambió. Esa diferencia de representación no demuestra que el sendero se construyera después del primer mapa."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-15",
    "passage": "Un colegio consultó a familias sobre el desayuno escolar. Participaron principalmente personas que pudieron asistir a una reunión matutina. La comisión propuso recoger respuestas en otros horarios antes de hablar de las preferencias de todas las familias.",
    "parts": [
      "Identificar quiénes contestaron durante la reunión.",
      "Reconocer la limitación horaria de la consulta.",
      "Concluir que deben ampliarse los horarios para representar más opiniones."
    ],
    "explanation": "La consulta recoge principalmente a quienes podían asistir por la mañana; ofrecer otros horarios amplía la oportunidad de responder. La muestra inicial no representa necesariamente a todas las familias."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-16",
    "passage": "Una brigada midió el diámetro de árboles urbanos en tres avenidas. La muestra no incluyó parques ni zonas rurales. El reporte enumeró sus resultados sin afirmar que describían toda la vegetación del municipio.",
    "parts": [
      "Localizar las tres avenidas medidas.",
      "Identificar las zonas no incluidas en la muestra.",
      "Concluir que el reporte solo permite describir los árboles observados."
    ],
    "explanation": "Las mediciones proceden de tres avenidas y excluyen parques y áreas rurales; por eso el reporte describe los árboles medidos y no toda la vegetación municipal."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-17",
    "passage": "Dos asociaciones entrevistaron a personas mayores sobre el origen de una fiesta. Varias recordaban la misma plaza, aunque las fechas diferían. Los autores compararon registros parroquiales antes de preparar un folleto explicativo.",
    "parts": [
      "Identificar coincidencias sobre el lugar de celebración.",
      "Reconocer discrepancias temporales entre testimonios.",
      "Sintetizar la necesidad de documentos para comprobar fechas."
    ],
    "explanation": "Los testimonios coinciden en la plaza, no en las fechas. Los registros parroquiales aportan un contraste documental para evaluar las discrepancias temporales."
  },
  {
    "id": "reading-main-reconstruct-v1-intermedio-18",
    "passage": "Un club científico comparó la germinación de semillas en cajas colocadas a temperaturas diferentes. Al revisar el ensayo, notó que una caja también tenía mayor humedad. El grupo decidió repetirlo manteniendo el riego constante.",
    "parts": [
      "Identificar la diferencia de temperatura observada.",
      "Reconocer la diferencia de humedad como variable adicional.",
      "Concluir que se requiere controlar el riego para evaluar el efecto térmico."
    ],
    "explanation": "Las cajas difieren en temperatura y humedad; repetir el ensayo con riego constante permite reducir esa segunda fuente de variación antes de valorar la temperatura."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-19",
    "passage": "Dos universidades publicaron tasas de graduación. Una contaba títulos otorgados durante el año y otra incluía estudiantes que terminaron materias aunque aún no recibían diploma. Los analistas advirtieron que los valores no podían compararse sin una definición común.",
    "parts": [
      "Precisar las dos definiciones de egreso usadas.",
      "Examinar cómo cambian los denominadores y numeradores.",
      "Concluir que se requiere armonizar criterios antes de comparar tasas."
    ],
    "explanation": "Una universidad cuenta títulos otorgados y otra incluye personas que terminaron materias sin diploma. Cambia el criterio de quién integra el recuento de egreso; las tasas requieren una definición comparable.",
    "replacements": {
      "1": "Examinar cómo las definiciones modifican quién se incluye en el recuento de egresados."
    }
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-20",
    "passage": "Una ciudad modificó semáforos y rutas de autobús durante el mismo trimestre. Los tiempos de viaje disminuyeron, pero no existía un grupo de comparación. Un informe técnico recomendó un estudio adicional antes de asignar a una medida el cambio completo.",
    "parts": [
      "Identificar las dos intervenciones simultáneas.",
      "Reconocer la ausencia de un grupo de comparación.",
      "Concluir que los efectos causales individuales siguen sin estimarse."
    ],
    "explanation": "Semáforos y rutas cambiaron a la vez y no hubo grupo de comparación. La reducción observada no permite separar cuánto aportó cada medida."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-21",
    "passage": "Un equipo encontró cartas privadas, un acta pública y una crónica posterior sobre una disputa histórica. Las versiones discrepaban en los motivos, aunque coincidían en el año. El informe examinó propósitos e intereses antes de integrar una interpretación provisional.",
    "parts": [
      "Identificar las fuentes y la coincidencia cronológica.",
      "Comparar diferencias de motivación y posibles intereses.",
      "Formular una interpretación histórica explícitamente provisional."
    ],
    "explanation": "Las cartas, el acta y la crónica coinciden en el año, pero discrepan en motivos; analizar propósitos e intereses permite integrar una interpretación provisional, no una certeza definitiva."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-22",
    "passage": "Una red de escuelas compartió notas expresadas en escalas de cero a diez y de cero a cien. Los profesores explicaron que las pruebas no medían necesariamente las mismas competencias. El análisis recomendó revisar contenido y criterios antes de transformar puntuaciones.",
    "parts": [
      "Identificar las escalas numéricas diferentes.",
      "Examinar si los instrumentos evalúan competencias equivalentes.",
      "Concluir que una conversión numérica no garantiza comparabilidad."
    ],
    "explanation": "Las escalas numéricas pueden transformarse, pero las pruebas no necesariamente miden lo mismo. Primero deben compararse contenidos y criterios."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-23",
    "passage": "Dos barrios publicaron cantidades de residuos recuperados por semana. Uno contaba con más habitantes y contenedores, mientras el otro tenía recogidas menos frecuentes. La comparación propuso calcular cantidades por persona y por jornada de servicio.",
    "parts": [
      "Identificar las cantidades totales recuperadas.",
      "Considerar población y frecuencia de recogidas.",
      "Concluir que deben normalizarse los datos antes de comparar desempeños."
    ],
    "explanation": "Los totales semanales dependen de población y frecuencia de recolección. Las cantidades por persona y por jornada ofrecen referencias comparables entre barrios."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-24",
    "passage": "Un informe observó más consultas respiratorias durante días fríos. Los autores señalaron que también podían variar los niveles de contaminación y las prácticas de atención médica. El estudio presentó asociación temporal sin atribuir una causa exclusiva.",
    "parts": [
      "Identificar el aumento de consultas durante días fríos.",
      "Considerar contaminación y acceso sanitario como variables alternativas.",
      "Concluir que la asociación temporal no establece causalidad única."
    ],
    "explanation": "El frío coincide con más consultas, pero contaminación y prácticas de atención también pueden variar. La asociación temporal por sí sola no identifica una causa exclusiva.",
    "replacements": {
      "1": "Considerar la contaminación y las prácticas de atención médica como variables alternativas."
    }
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-25",
    "passage": "Una biblioteca comparó dos cuestionarios sobre comprensión. Uno medía la identificación de ideas principales y otro incluía preguntas sobre vocabulario técnico. Los coordinadores se negaron a combinar promedios sin comprobar la equivalencia de habilidades evaluadas.",
    "parts": [
      "Identificar las diferencias entre los dos cuestionarios.",
      "Examinar si ambos miden la misma habilidad lectora.",
      "Concluir que la integración exige equivalencia de instrumentos."
    ],
    "explanation": "Un cuestionario mide ideas principales y el otro incorpora vocabulario técnico; combinar sus promedios presupone equivalencia de habilidades que todavía no se comprobó."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-26",
    "passage": "Un programa inició con trescientos participantes y terminó con doscientos cuarenta. Las personas ausentes tenían mayor distancia de transporte según registros iniciales. El informe discutió el sesgo de abandono antes de presentar el promedio final.",
    "parts": [
      "Identificar cuántas personas abandonaron.",
      "Considerar la distancia inicial como posible sesgo de deserción.",
      "Concluir que el promedio final exige cautela de generalización."
    ],
    "explanation": "De 300 participantes quedaron 240, es decir, faltaron 60. La mayor distancia inicial de los ausentes sugiere que el abandono puede sesgar el promedio de quienes permanecieron."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-27",
    "passage": "Un equipo eliminó diez observaciones extremas antes de calcular un indicador. La primera versión no explicó los criterios; la segunda mostró cálculos con y sin exclusiones. El documento final destacó cuánto dependía la conclusión de la selección de datos.",
    "parts": [
      "Identificar las diez observaciones excluidas.",
      "Comparar indicadores con y sin esos registros.",
      "Concluir que las exclusiones deben justificarse y evaluarse."
    ],
    "explanation": "Excluir diez observaciones puede cambiar el indicador. Los cálculos con y sin ellas permiten ver cuánto depende la conclusión de esa decisión y por qué debe justificarse."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-28",
    "passage": "Un programa de becas mostró una mejora media, aunque los beneficios fueron mayores en áreas urbanas que rurales. La evaluación presentó resultados separados por zona y propuso estudiar diferencias de acceso antes de extender la intervención.",
    "parts": [
      "Reconocer el aumento promedio y la diferencia territorial.",
      "Examinar las condiciones de acceso entre zonas.",
      "Concluir que el promedio no describe beneficios uniformes."
    ],
    "explanation": "La mejora promedio coexistió con beneficios mayores en áreas urbanas. Separar resultados por zona y estudiar acceso evita atribuir el mismo efecto a todas las personas."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-29",
    "passage": "Dos regiones registraron distintas tasas de enfermedad. Una tenía mayor proporción de personas mayores y otra contaba con población más joven. Los investigadores calcularon tasas ajustadas antes de interpretar diferencias de riesgo.",
    "parts": [
      "Identificar las diferencias de estructura poblacional.",
      "Revisar cómo la edad influye en las tasas brutas.",
      "Concluir que se requieren comparaciones ajustadas."
    ],
    "explanation": "Las regiones tienen distinta proporción de personas mayores; la edad puede afectar las tasas brutas. Ajustarlas permite comparar riesgos teniendo en cuenta la composición poblacional."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-30",
    "passage": "Un organismo elaboró escenarios de cosecha basados en tres patrones posibles de lluvia. Las cifras dependían de supuestos climáticos todavía inciertos. La nota explicó que no debían leerse como producción efectivamente recogida.",
    "parts": [
      "Identificar los tres escenarios de lluvia.",
      "Reconocer que las cifras futuras dependen de supuestos.",
      "Concluir que una predicción no equivale a una cosecha observada."
    ],
    "explanation": "Los tres patrones de lluvia son supuestos posibles que condicionan la proyección. Las cifras corresponden a escenarios y no a cantidades de cosecha ya recogidas."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-31",
    "passage": "Un estudio entrevistó familias migrantes y consultó registros administrativos. Algunos testimonios hablaron de empleo y otros de factores ambientales, sin que existiera una sola causa común. El informe diferenció experiencias individuales de estimaciones poblacionales.",
    "parts": [
      "Identificar testimonios y registros administrativos.",
      "Examinar razones múltiples y diferencias entre fuentes.",
      "Concluir que los relatos no prueban una causa universal."
    ],
    "explanation": "Los testimonios aportan motivos diversos y los registros administrativos información de otro tipo. Las experiencias individuales no establecen una única causa para toda la población migrante."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-32",
    "passage": "Un laboratorio instaló un sensor nuevo a mitad de una serie ambiental. Las lecturas posteriores aumentaron, pero el equipo tenía una sensibilidad distinta. El grupo midió ambos instrumentos en paralelo antes de concluir que los cambios reflejaban el entorno.",
    "parts": [
      "Identificar el cambio de sensor en la serie.",
      "Examinar las diferencias de sensibilidad entre equipos.",
      "Concluir que hace falta calibración para comparar mediciones."
    ],
    "explanation": "El aumento de lecturas coincide con un sensor más reciente de sensibilidad distinta. Medir ambos en paralelo permite evaluar si el cambio procede del instrumento o del entorno."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-33",
    "passage": "Una revisión de investigaciones encontró estudios positivos y negativos sobre un método. Algunos tenían muestras pequeñas y otros seguimientos largos. Los autores clasificaron diseños y límites antes de evitar una conclusión de consenso inexistente.",
    "parts": [
      "Identificar resultados favorables y desfavorables.",
      "Distinguir tamaños muestrales y diseños de investigación.",
      "Concluir que la síntesis debe reconocer desacuerdos sustentados."
    ],
    "explanation": "Los estudios informan resultados favorables y desfavorables y emplean diseños distintos. Reconocer esos límites evita transformar una evidencia discrepante en un consenso inexistente."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-34",
    "passage": "Un municipio anunció una reducción de costos energéticos. También habían bajado tarifas y se cerraron edificios parte del mes. El informe propuso separar precio, consumo y días operativos antes de valorar la eficiencia de la intervención.",
    "parts": [
      "Identificar el descenso de gasto reportado.",
      "Examinar tarifas y días de funcionamiento.",
      "Concluir que una variación monetaria no prueba sola mayor eficiencia."
    ],
    "explanation": "El gasto bajó mientras también descendían tarifas y días operativos. Separar precio, consumo y tiempo de funcionamiento evita confundir menor gasto con mayor eficiencia."
  },
  {
    "id": "reading-main-reconstruct-v1-avanzado-35",
    "passage": "Una evaluación escolar informó mejora en la media de escritura, aunque algunos grados empeoraron. La conclusión inicial decía que toda la escuela había mejorado. La revisión corrigió esa generalización y describió las diferencias entre niveles.",
    "parts": [
      "Identificar la mejora media y retrocesos por grado.",
      "Reconocer que el promedio puede ocultar resultados diversos.",
      "Formular una conclusión limitada a los datos desagregados."
    ],
    "explanation": "El promedio de escritura mejoró, pero algunos grados retrocedieron. Desagregar resultados corrige la generalización de que toda la escuela mejoró."
  }
];
const byId=new Map(reviews.map(r=>[r.id,r]));
export function repairMainIdeaReconstructionR214(q:MainIdeaReconstructCase):MainIdeaReconstructCase{
 const r=byId.get(q.id);
 if(!r||q.subtopic!=="Idea principal"||q.passage!==r.passage||JSON.stringify(q.order.parts)!==JSON.stringify(r.parts))throw Error("R214 predecessor drift "+q.id);
 const parts=q.order.parts.map((part,i)=>r.replacements?.[i]??part) as [string,string,string];
 return {...q,order:{...q.order,parts,explanation:r.explanation}};
}
export function mainIdeaReconstructionR214(){return MAIN_IDEA_RECONSTRUCT_CASES.map(repairMainIdeaReconstructionR214);}
