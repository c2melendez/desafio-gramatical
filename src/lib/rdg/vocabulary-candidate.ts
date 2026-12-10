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
    {
      id: "VC-A4",
      objectiveIds: ["VC-04"],
      title: "Conservar el alcance de una palabra",
      prompt:
        "La restauración del mural es reversible en las zonas que conservan el barniz original: allí se puede retirar la capa añadida sin tocar la pintura. En el borde dañado, la capa nueva ya se mezcló con los pigmentos. ¿Qué interpretación conserva el alcance de «reversible»?",
      options: [
        "Toda la restauración se puede deshacer",
        "La pintura del borde se puede recuperar por completo",
        "La capa nueva desaparecerá con el tiempo",
        "La intervención se puede deshacer donde se conserva el barniz original",
      ],
      answer: "La intervención se puede deshacer donde se conserva el barniz original",
      explanation:
        "«Allí» remite a las zonas con barniz original. Solo en esas zonas se afirma que la capa se puede retirar sin tocar la pintura.",
      errors: {
        "Toda la restauración se puede deshacer":
          "La primera oración limita la afirmación a las zonas con barniz original y el borde presenta una condición distinta.",
        "La pintura del borde se puede recuperar por completo":
          "El texto indica que los pigmentos del borde se mezclaron con la capa, sin afirmar que se los pueda recuperar.",
        "La capa nueva desaparecerá con el tiempo":
          "El texto describe la posibilidad de retirar la capa, sin atribuir el cambio al paso del tiempo.",
      },
      bridge: [
        {
          label: "Fundamento",
          text: "Al sustituir una palabra, conserva las condiciones que delimitan su sentido. Busca a qué lugares, casos o momentos se aplica la afirmación.",
        },
        {
          label: "Ejemplo resuelto",
          text: "«El espectáculo es gratuito para menores de doce años; las demás personas pagan entrada». La expresión «sin costo» conserva el sentido de «gratuito» si se mantiene el grupo al que se aplica.",
        },
      ],
      hint: "Identifica a qué zonas remite «allí» y compara esas zonas con el borde.",
    },
    {
      id: "VC-A5",
      objectiveIds: ["VC-05"],
      title: "Distinguir una hipótesis de una confirmación",
      prompt:
        "Ficha A: «El nombre y el año son legibles en la placa del puente». Ficha B: «La fecha de la reparación es tentativa. Se propuso al comparar dos fotografías sin fecha y falta cotejar el libro de obras». ¿Cómo debe quedar la fecha de la reparación en el registro?",
      options: [
        "Como fecha cierta, porque en la placa hay un año legible",
        "Como fecha posible, pendiente de comprobación",
        "Como fecha descartada, porque no figura en las fotografías",
        "Como fecha registrada en el libro de obras",
      ],
      answer: "Como fecha posible, pendiente de comprobación",
      explanation:
        "La ficha B da un fundamento para proponer la fecha, pero indica que aún falta cotejar el libro. La ficha A solo habla de la placa y no confirma la reparación.",
      errors: {
        "Como fecha cierta, porque en la placa hay un año legible":
          "La ficha A no vincula el año de la placa con la reparación.",
        "Como fecha descartada, porque no figura en las fotografías":
          "Las fotografías sustentaron una fecha posible; la falta de verificación no la descarta.",
        "Como fecha registrada en el libro de obras":
          "La ficha B dice que ese libro queda por cotejar.",
      },
      bridge: [
        {
          label: "Fundamento",
          text: "Las palabras que expresan certeza o duda cambian lo que afirma el texto. Ubica el término en su fuente y distingue la pista que permite proponer algo de la prueba que permitiría confirmarlo.",
        },
        {
          label: "Ejemplo resuelto",
          text: "«El origen del ruido es incierto. Cesó cuando apagaron el ventilador, pero en ese momento también se cerró la puerta». El cambio permite considerar dos explicaciones. Hace falta observarlas por separado para confirmar una.",
        },
      ],
      hint: "Vuelve a la ficha que habla de la reparación y localiza qué falta revisar.",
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
    {
      id: "VC-T4",
      objectiveIds: ["VC-04"],
      title: "Mantener la condición del enunciado",
      prompt:
        "El manual describe las correas como intercambiables entre los relojes de la serie L, porque comparten el mismo broche. En la serie M, el broche es más ancho. ¿Qué reformulación conserva el sentido de «intercambiables» en el manual?",
      options: [
        "Las correas de los relojes de la serie L pueden sustituirse entre sí",
        "Cualquier correa sirve para los relojes de ambas series",
        "Los relojes de la serie L pueden cambiarse por relojes de la serie M",
        "Los broches de las series L y M tienen el mismo ancho",
      ],
      answer: "Las correas de los relojes de la serie L pueden sustituirse entre sí",
      explanation:
        "El manual limita la sustitución a las correas de la serie L, que comparten broche. El texto describe un ancho distinto en M y solo afirma la compatibilidad dentro de L.",
      errors: {
        "Cualquier correa sirve para los relojes de ambas series":
          "La compatibilidad se afirma dentro de la serie L; la serie M tiene otro ancho de broche.",
        "Los relojes de la serie L pueden cambiarse por relojes de la serie M":
          "El adjetivo describe las correas. El texto no habla de sustituir relojes.",
        "Los broches de las series L y M tienen el mismo ancho":
          "El manual señala explícitamente que el broche de la serie M es más ancho.",
      },
    },
    {
      id: "VC-T5",
      objectiveIds: ["VC-05"],
      title: "Leer el grado de certeza de cada fuente",
      prompt:
        "Inventario: «El sello de la vasija corresponde con seguridad al taller del valle». Informe de campo: «La función de la vasija es dudosa. Su forma sugiere que guardaba semillas, pero todavía no se analizaron los residuos del interior». ¿Qué interpretación conserva el sentido de «dudosa»?",
      options: [
        "Se comprobó el uso de la vasija al identificar el taller",
        "Se descartó que la vasija pudiera guardar semillas",
        "Guardar semillas es una posibilidad que aún requiere pruebas",
        "El análisis de residuos ya permitió determinar su función",
      ],
      answer: "Guardar semillas es una posibilidad que aún requiere pruebas",
      explanation:
        "La forma sugiere un uso, y el informe precisa que falta analizar los residuos. La certeza del inventario corresponde al taller, no a la función.",
      errors: {
        "Se comprobó el uso de la vasija al identificar el taller":
          "La procedencia y la función son afirmaciones distintas en las dos fuentes.",
        "Se descartó que la vasija pudiera guardar semillas":
          "El informe conserva ese uso como posibilidad apoyada por la forma.",
        "El análisis de residuos ya permitió determinar su función":
          "El análisis se menciona como trabajo pendiente.",
      },
    },
  ],
  summary: [
    { label: "Reformulación", text: "Busca una explicación cercana de la palabra." },
    { label: "Contraste", text: "Identifica la característica que cambia." },
    { label: "Acepciones", text: "Comprueba qué sustitución conserva el sentido del pasaje." },
    {
      label: "Alcance",
      text: "Mantén las condiciones que delimitan dónde o cuándo se aplica la palabra.",
    },
    {
      label: "Certeza",
      text: "Distingue lo posible de lo comprobado y conserva la fuente de cada pista.",
    },
  ],
};
