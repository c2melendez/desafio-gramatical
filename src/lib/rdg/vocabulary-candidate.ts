import type { ReviewRoute } from "@/components/review/SharedReview";

export const VOCABULARY_REVIEW: ReviewRoute = {
  context: "Comunicación y Español · Comprensión lectora",
  title: "Vocabulario en contexto",
  intro:
    "Usa indicios del pasaje para elegir el sentido de una palabra y comprueba que tu sustitución conserva la idea.",
  lessons: [
    {
      id: "VC-A1",
      objectiveIds: ["VC-01"],
      title: "Reconocer una reformulación",
      prompt:
        "Al final de la jornada se registró una merma de cinco frascos. El inventario bajó de cuarenta y ocho a cuarenta y tres porque cinco frascos se rompieron. ¿Qué significa «merma» en el informe?",
      options: ["Pérdida", "Entrega", "Reposición", "Recuento"],
      answer: "Pérdida",
      explanation:
        "El informe dice que quedaron menos frascos y explica la causa. «Pérdida» conserva ese sentido.",
      errors: {
        Entrega: "El texto atribuye la reducción a roturas, sin una entrega a otra persona.",
        Reposición: "Una reposición agregaría frascos. Aquí la cantidad se redujo.",
        Recuento:
          "El recuento permite observar la diferencia. «Merma» nombra la pérdida observada.",
      },
      bridge: [
        {
          label: "Fundamento",
          text: "Una frase cercana puede explicar una palabra con otros términos. Busca el hecho que reformula la palabra y prueba si tu sustitución conserva la idea.",
        },
        {
          label: "Ejemplo resuelto",
          text: "«Hubo un aplazamiento: la reunión se pasó del martes al jueves». El cambio a un día posterior permite sustituir «aplazamiento» por «postergación».",
        },
      ],
      hint: "Compara el inventario inicial con el final y localiza por qué cambió.",
    },
    {
      id: "VC-A2",
      objectiveIds: ["VC-02"],
      title: "Interpretar el contraste",
      prompt:
        "Mientras el aviso anterior ocupaba tres párrafos, el nuevo fue escueto: apenas informó la hora de apertura. ¿Qué palabra puede sustituir «escueto»?",
      options: ["Impreciso", "Breve", "Ceremonioso", "Repetitivo"],
      answer: "Breve",
      explanation:
        "«Mientras» contrasta los tres párrafos con un aviso que apenas da un dato. El contraste se refiere a la extensión.",
      errors: {
        Impreciso: "El aviso informa una hora; la brevedad no obliga a que el dato sea vago.",
        Ceremonioso: "El pasaje compara la extensión, sin describir un tono solemne.",
        Repetitivo: "La frase indica que apenas da un dato, sin afirmar repeticiones.",
      },
      bridge: [
        {
          label: "Fundamento",
          text: "Un contraste puede delimitar el significado. Identifica qué característica cambia: extensión, frecuencia, intensidad u otra.",
        },
        {
          label: "Ejemplo resuelto",
          text: "«Antes dejaban pasar a cualquiera, pero hoy el acceso es restringido y solo entran quienes tienen credencial». El contraste indica que el acceso es «limitado».",
        },
      ],
      hint: "Pregunta qué diferencia concreta indica «mientras» entre los dos avisos.",
    },
    {
      id: "VC-A3",
      objectiveIds: ["VC-03"],
      title: "Elegir entre acepciones",
      prompt:
        "El museo cerró la segunda planta. Para ver la muestra, los visitantes tuvieron que subir otra escalera hasta el tercer piso. ¿Qué significa «planta» en la primera oración?",
      options: ["Vegetal", "Fábrica", "Nivel del edificio", "Plano arquitectónico"],
      answer: "Nivel del edificio",
      explanation:
        "«Segunda», «escalera» y «tercer piso» ubican la muestra en niveles del edificio.",
      errors: {
        Vegetal: "La escalera y el tercer piso sitúan el recorrido dentro del inmueble.",
        Fábrica: "Se habla de salas de un museo, sin instalaciones de producción.",
        "Plano arquitectónico":
          "El texto cuenta por dónde se desplazan los visitantes; no describe un dibujo.",
      },
      bridge: [
        {
          label: "Fundamento",
          text: "Una palabra puede tener varios usos. Combina las pistas cercanas y sustituye la palabra por una acepción que conserve lo que sucede en el pasaje.",
        },
        {
          label: "Ejemplo resuelto",
          text: "«Saca la llave inglesa de la caja de herramientas para ajustar la tuerca». La función y la ubicación permiten leer «llave» como herramienta, no como objeto para abrir una puerta.",
        },
      ],
      hint: "Relaciona el lugar que se cerró con el recorrido que hicieron los visitantes.",
    },
  ],
  transfer: [
    {
      id: "VC-T1",
      objectiveIds: ["VC-01"],
      title: "Comprobar la reformulación",
      prompt:
        "La lluvia obligó a reprogramar el concierto. La organización fijó una nueva fecha y confirmó que las entradas seguirían vigentes. ¿Qué significa «reprogramar» en el comunicado?",
      options: [
        "Cambiar la fecha",
        "Cancelar definitivamente",
        "Volver a vender entradas",
        "Modificar el repertorio",
      ],
      answer: "Cambiar la fecha",
      explanation:
        "El comunicado confirma que el evento tendrá una nueva fecha y que las entradas siguen vigentes.",
      errors: {
        "Cancelar definitivamente": "El concierto tiene una nueva fecha, así que sigue previsto.",
        "Volver a vender entradas":
          "El comunicado indica que las entradas existentes se pueden usar.",
        "Modificar el repertorio":
          "El cambio anunciado es de fecha; no describe cambios de música.",
      },
    },
    {
      id: "VC-T2",
      objectiveIds: ["VC-02"],
      title: "Resolver el contraste sin ayudas",
      prompt:
        "Durante la mañana, el suministro de agua fue continuo. Por la tarde, en cambio, se volvió intermitente: el agua salía unos minutos y luego se detenía. ¿Qué significa «intermitente»?",
      options: [
        "De mayor presión",
        "A intervalos",
        "De menor temperatura",
        "Interrumpido para siempre",
      ],
      answer: "A intervalos",
      explanation:
        "La alternancia entre salida y pausas contrasta con el suministro continuo de la mañana.",
      errors: {
        "De mayor presión": "Describe cuándo sale el agua, sin comparar la fuerza del chorro.",
        "De menor temperatura": "El texto contrasta la frecuencia del agua, no su temperatura.",
        "Interrumpido para siempre": "El agua volvía a salir después de cada pausa.",
      },
    },
    {
      id: "VC-T3",
      objectiveIds: ["VC-03"],
      title: "Descartar un significado habitual",
      prompt:
        "Tras el apagón, las familias formaron una red de apoyo. Se turnaron para prestar linternas y acompañar a quienes vivían solos. ¿Qué significa «red» en este pasaje?",
      options: [
        "Malla de protección",
        "Instalación eléctrica",
        "Grupo organizado para colaborar",
        "Conexión a internet",
      ],
      answer: "Grupo organizado para colaborar",
      explanation:
        "Prestar objetos y organizar turnos de acompañamiento indica que «red» se refiere a las personas que cooperan.",
      errors: {
        "Malla de protección":
          "Las acciones descritas son acuerdos entre personas, sin una barrera física.",
        "Instalación eléctrica":
          "El apagón explica la necesidad de apoyo. Los turnos describen cómo se organizó el grupo.",
        "Conexión a internet":
          "Coordinar linternas y acompañamiento no indica que instalaran un servicio digital.",
      },
    },
  ],
  summary: [
    { label: "Reformulación", text: "Busca una explicación cercana de la palabra." },
    { label: "Contraste", text: "Identifica la característica que cambia." },
    { label: "Acepciones", text: "Comprueba qué sustitución conserva el sentido del pasaje." },
  ],
};
