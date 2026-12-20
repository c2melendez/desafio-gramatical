import type { ReadingChallenge } from "./reading";
// R251 · Sucesores de los cinco Quiz base de Vocabulario en contexto con distractores
// anclados al pasaje y sin la señal de longitud única extrema (SAC R251). La clave,
// el pasaje y el feedback de la clave se conservan desde R236. Se instalan en
// readingPool después de componer M2/M3: las composiciones admitidas no cambian.
// Las dos bases coincidentes (intermedio-5 y avanzado-8) no se activan aquí.
export const VOCABULARY_R251_SUCCESSORS: readonly ReadingChallenge[] = [
  {
    id: "reading-avanzado-6-3--quiz",
    level: "avanzado",
    subtopic: "Vocabulario en contexto",
    title: "Tutorías y sesgo de selección",
    passage:
      "En una investigación con 240 estudiantes, quienes eligieron tutorías voluntarias promediaban 75 puntos al inicio y 81 al final. Quienes no asistieron pasaron de 71 a 74. En un apartado sobre posibles confusores, el equipo anotó que los grupos ya tenían medias iniciales distintas y no se midieron todas las condiciones de estudio doméstico. Un boletín atribuyó los siete puntos de diferencia final exclusivamente a las tutorías. Los autores del estudio rechazaron esa conclusión causal y mantuvieron abierta la comparación.",
    claims: [
      {
        text: "El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.",
        tag: "explicit",
        explanation: "El texto declara este hecho.",
      },
      {
        text: "La diferencia de cambios es de 3 puntos, aunque no basta para estimar un efecto causal sin controlar confusores.",
        tag: "inference",
        explanation:
          "Es una conclusión plausible apoyada en la información, no una afirmación literal.",
      },
      {
        text: "Las tutorías explican necesariamente los siete puntos de diferencia final.",
        tag: "unsupported",
        explanation: "Los datos disponibles no prueban esta afirmación.",
      },
    ],
    question: "En el texto, ¿qué sentido tiene la expresión «confusores»?",
    options: [
      "Cambios de puntaje medidos al terminar el periodo de tutorías voluntarias.",
      "Criterios para medir de la misma manera a ambos grupos.",
      "Efectos que las tutorías tuvieron sobre el estudio en casa.",
      "Factores ajenos a las tutorías que pueden explicar la diferencia.",
    ],
    answer: 3,
    explanation:
      "«Cambios de puntaje medidos al terminar el periodo de tutorías voluntarias.» Incorrecta. Esos cambios (de 75 a 81 y de 71 a 74) son los resultados. Los posibles confusores dificultan atribuir esos cambios solo a las tutorías. «Criterios para medir de la misma manera a ambos grupos.» Incorrecta. El texto no dice que se midiera igual. Señala diferencias entre los grupos que no se controlaron. «Efectos que las tutorías tuvieron sobre el estudio en casa.» Incorrecta. El equipo no midió todas las condiciones de estudio en casa. Las menciona como posibles factores previos, sin afirmar que las tutorías las cambiaran. «Factores ajenos a las tutorías que pueden explicar la diferencia.» Correcta. Las medias iniciales distintas y el estudio en casa no medido podrían explicar parte de la diferencia final. Por eso los autores rechazaron la conclusión causal.",
    order: {
      parts: [
        "Comparar las líneas de base de ambos grupos",
        "Calcular los cambios, no solo las medias finales",
        "Reconocer los límites causales del diseño",
      ],
      hint: "Organiza un razonamiento: observa, contrasta y concluye.",
      explanation:
        "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada.",
    },
  },
  {
    id: "reading-avanzado-7-3--quiz",
    level: "avanzado",
    subtopic: "Vocabulario en contexto",
    title: "Riesgo de inundaciones",
    passage:
      "Un municipio costero registró más avisos de inundación tras ampliar el sistema de alertas. También aumentaron viviendas cerca de la desembocadura y hubo años con lluvias intensas. El equipo técnico advirtió que un incremento de avisos no demuestra por sí solo un aumento equivalente de inundaciones reales. Solicitó series históricas con definiciones comparables. Un editorial interpretó cada aviso adicional como prueba directa de que toda la expansión urbana causaba nuevas inundaciones. El equipo indicó que «el registro iluminó zonas ciegas» y recordó que la incidencia real todavía debía estudiarse.",
    claims: [
      {
        text: "El número de avisos aumentó después de ampliar el sistema de alertas.",
        tag: "explicit",
        explanation: "El texto declara este hecho.",
      },
      {
        text: "Parte del aumento puede deberse a mejor detección, a más eventos reales o a ambos.",
        tag: "inference",
        explanation:
          "Es una conclusión plausible apoyada en la información, no una afirmación literal.",
      },
      {
        text: "Cada aviso adicional demuestra una inundación causada exclusivamente por nuevas viviendas.",
        tag: "unsupported",
        explanation: "Los datos disponibles no prueban esta afirmación.",
      },
    ],
    question: "En el texto, ¿qué sentido tiene la expresión «incidencia»?",
    options: [
      "La frecuencia con que el sistema emite avisos de inundación.",
      "La proporción de viviendas construidas cerca de la desembocadura.",
      "La frecuencia de las inundaciones que efectivamente ocurrieron.",
      "La intensidad de la lluvia registrada cada año.",
    ],
    answer: 2,
    explanation:
      "«La frecuencia con que el sistema emite avisos de inundación.» Incorrecta. Los avisos aumentaron al ampliar el sistema. El equipo advierte que más avisos no prueban más inundaciones reales. «La proporción de viviendas construidas cerca de la desembocadura.» Incorrecta. Las viviendas cerca de la desembocadura son un posible factor de riesgo, no la frecuencia de las inundaciones. «La frecuencia de las inundaciones que efectivamente ocurrieron.» Correcta. El equipo habla de «incidencia real» frente a los avisos y pide series históricas para conocer cuántas inundaciones hubo. «La intensidad de la lluvia registrada cada año.» Incorrecta. Los años de lluvias intensas son una posible causa. La incidencia que falta estudiar es la de las inundaciones, no la de la lluvia.",
    order: {
      parts: [
        "Identificar cambios en el sistema de registro",
        "Contrastar lluvia, uso del suelo y series comparables",
        "Evitar atribuir una sola causa sin controles",
      ],
      hint: "Organiza un razonamiento: observa, contrasta y concluye.",
      explanation:
        "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada.",
    },
  },
  {
    id: "reading-intermedio-3-3--quiz",
    level: "intermedio",
    subtopic: "Vocabulario en contexto",
    title: "Clubes voluntarios de lectura",
    passage:
      "Dos centros incorporaron clubes voluntarios de lectura. En el centro A, el promedio pasó de 60 a 72 puntos; en B, de 64 a 70. Los profesores aplicaron instrumentos distintos y no se asignaron participantes al azar. Un comunicado celebró las mejoras, mientras un informe técnico advirtió que los datos no establecen la causa exclusiva de los cambios. Tampoco se reportaron tasas de abandono. Los investigadores explicaron que «las cifras abrieron una ventana» para observar cambios.",
    claims: [
      {
        text: "El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.",
        tag: "explicit",
        explanation: "El texto declara este hecho.",
      },
      {
        text: "El centro A registró una mejora absoluta mayor, pero no necesariamente comparable en una misma escala.",
        tag: "inference",
        explanation:
          "Es una conclusión plausible apoyada en la información, no una afirmación literal.",
      },
      {
        text: "Los clubes causaron por sí solos todas las mejoras.",
        tag: "unsupported",
        explanation: "Los datos disponibles no prueban esta afirmación.",
      },
    ],
    question: "En el texto, ¿qué sentido tiene la expresión «instrumentos»?",
    options: [
      "Los libros elegidos para las sesiones de cada club.",
      "Los procedimientos para asignar estudiantes a los clubes.",
      "Las herramientas utilizadas para medir el rendimiento lector.",
      "Los reportes sobre cuántos estudiantes abandonaron los clubes.",
    ],
    answer: 2,
    explanation:
      "«Los libros elegidos para las sesiones de cada club.» Incorrecta. El pasaje no menciona qué se leyó en los clubes. Los instrumentos aparecen junto a los promedios en puntos. «Los procedimientos para asignar estudiantes a los clubes.» Incorrecta. La falta de asignación al azar se menciona como un límite aparte, después de los instrumentos. «Las herramientas utilizadas para medir el rendimiento lector.» Correcta. Los profesores los aplicaron para obtener los puntajes de cada centro. Como eran distintos, 72 y 70 puntos pueden no medir lo mismo. «Los reportes sobre cuántos estudiantes abandonaron los clubes.» Incorrecta. El texto dice que las tasas de abandono no se reportaron. Los instrumentos, en cambio, sí se aplicaron.",
    order: {
      parts: [
        "Calcular los cambios respecto del inicio",
        "Examinar instrumentos y selección de participantes",
        "Distinguir asociación observada de causalidad demostrada",
      ],
      hint: "Organiza un razonamiento: observa, contrasta y concluye.",
      explanation:
        "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada.",
    },
  },
  {
    id: "reading-intermedio-4-3--quiz",
    level: "intermedio",
    subtopic: "Vocabulario en contexto",
    title: "Agua en tres sectores",
    passage:
      "Una municipalidad registró consumos de agua antes y después de instalar dispositivos ahorradores. Norte pasó de 100 a 85 unidades, Centro de 80 a 72 y Sur de 120 a 114. Durante el período también hubo campañas de sensibilización y cambios en el clima. El titular de prensa afirmó que los dispositivos solucionaron el desperdicio; el informe técnico pidió observar varios meses para separar factores. La campaña celebró que «el ahorro echó raíces» en los hábitos de consumo.",
    claims: [
      {
        text: "Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.",
        tag: "explicit",
        explanation: "El texto declara este hecho.",
      },
      {
        text: "Los dispositivos pueden haber contribuido, pero no se aisló su efecto.",
        tag: "inference",
        explanation:
          "Es una conclusión plausible apoyada en la información, no una afirmación literal.",
      },
      {
        text: "En los tres sectores el consumo se redujo exactamente un 15 %.",
        tag: "unsupported",
        explanation: "Los datos disponibles no prueban esta afirmación.",
      },
    ],
    question: "En el texto, ¿qué sentido tiene la expresión «sensibilización»?",
    options: [
      "El seguimiento de cuánto cambió el consumo en cada sector.",
      "La promoción de hábitos de uso responsable del agua.",
      "La instalación de mecanismos para reducir el uso de agua.",
      "El anuncio de un descenso de consumo ya medido.",
    ],
    answer: 1,
    explanation:
      "«El seguimiento de cuánto cambió el consumo en cada sector.» Incorrecta. Ese seguimiento es el registro de consumos antes y después. La sensibilización se nombra como una campaña, no como una medición. «La promoción de hábitos de uso responsable del agua.» Correcta. La campaña de sensibilización buscó cambiar la conducta de quienes consumen agua: celebró que el ahorro «echó raíces» en los hábitos. «La instalación de mecanismos para reducir el uso de agua.» Incorrecta. Los dispositivos ahorradores son otro factor. El texto dice que «también» hubo campañas, así que no son lo mismo. «El anuncio de un descenso de consumo ya medido.» Incorrecta. Las campañas ocurrieron «durante el período», junto a los dispositivos y el clima, como posible causa del ahorro. No anunciaban un resultado ya medido.",
    order: {
      parts: [
        "Comparar el consumo inicial con el final",
        "Identificar factores simultáneos",
        "Formular una conclusión limitada a la evidencia",
      ],
      hint: "Organiza un razonamiento: observa, contrasta y concluye.",
      explanation:
        "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada.",
    },
  },
  {
    id: "reading-principiante-2-3--quiz",
    level: "principiante",
    subtopic: "Vocabulario en contexto",
    title: "La feria de ciencias",
    passage:
      "La feria de ciencias abrió el viernes con puestos de física, biología y reciclaje. La organización informó que el puesto de reciclaje recibió 60 visitas y el de biología 45. No publicó el registro de física. Un estudiante escribió que todas las actividades fueron interesantes, una apreciación personal. El boletín escolar señaló que falta reunir los registros para calcular la asistencia total. Una reseña destacó que «los experimentos encendieron preguntas» entre los visitantes.",
    claims: [
      {
        text: "Reciclaje registró 60 visitas y biología 45.",
        tag: "explicit",
        explanation: "El texto declara este hecho.",
      },
      {
        text: "Reciclaje recibió al menos 15 visitas más que biología.",
        tag: "inference",
        explanation:
          "Es una conclusión plausible apoyada en la información, no una afirmación literal.",
      },
      {
        text: "La feria recibió exactamente 105 visitantes únicos.",
        tag: "unsupported",
        explanation: "Los datos disponibles no prueban esta afirmación.",
      },
    ],
    question: "En el texto, ¿qué sentido tiene la expresión «registros»?",
    options: [
      "Una lista de los experimentos presentados en cada puesto.",
      "Una valoración personal de las actividades escrita por un visitante.",
      "Una relación de los puestos inscritos antes de la feria.",
      "Las anotaciones que reúnen los conteos de visitas por puesto.",
    ],
    answer: 3,
    explanation:
      "«Una lista de los experimentos presentados en cada puesto.» Incorrecta. Los registros sirven para «calcular la asistencia total». Una lista de experimentos no da cantidades de visitas. «Una valoración personal de las actividades escrita por un visitante.» Incorrecta. El texto llama a esa valoración «una apreciación personal». No es un registro y no sirve para contar visitas. «Una relación de los puestos inscritos antes de la feria.» Incorrecta. El texto ya nombra los puestos: física, biología y reciclaje. Lo que falta de física es el número de visitas. «Las anotaciones que reúnen los conteos de visitas por puesto.» Correcta. Se publicaron los de reciclaje (60) y biología (45), pero no el de física. Sin los tres no se puede calcular la asistencia total.",
    order: {
      parts: [
        "Localizar los dos conteos publicados",
        "Reconocer el registro que falta",
        "Evitar calcular un total sin todos los datos",
      ],
      hint: "Organiza un razonamiento: observa, contrasta y concluye.",
      explanation:
        "Un análisis sólido comienza localizando los datos, examina sus limitaciones y termina con una conclusión justificada.",
    },
  },
];
