import type {ReviewRoute} from "@/components/review/SharedReview";
// Isolated partial candidate; no public activation or RDG_READY.
export const CRITICAL_REVIEW:ReviewRoute={
  "context": "Español · Comprensión lectora",
  "title": "Lectura crítica",
  "intro": "Construye relaciones y comprueba tu razonamiento mediante ejemplos originales.",
  "lessons": [
    {
      "id": "LC-A1",
      "objectiveIds": [
        "LC-01"
      ],
      "title": "Hecho frente a valoración",
      "prompt": "Un boletín dice: «La sala abrió a las 8 y registró 42 visitas. Es el espacio más acogedor del municipio». ¿Qué parte exige criterios de valoración adicionales?",
      "options": [
        "La hora de apertura",
        "El número de visitas",
        "La afirmación de que es el espacio más acogedor",
        "Que se trata de una sala"
      ],
      "answer": "La afirmación de que es el espacio más acogedor",
      "explanation": "La superioridad en acogida es una valoración comparativa sin criterio ni medición; hora y visitas son afirmaciones verificables.",
      "errors": {
        "La hora de apertura": "La hora puede contrastarse con el registro.",
        "El número de visitas": "El conteo puede verificarse.",
        "Que se trata de una sala": "La existencia de la sala no es la valoración comparativa."
      },
      "bridge": [
        {
          "label": "Registro",
          "text": "Un hecho comprobable puede contrastarse con registros u observaciones; no es necesariamente un hecho ya verificado. Aquí, la hora y el número de visitas son comprobables."
        },
        {
          "label": "Valoración",
          "text": "«Más acogedor» necesita criterio."
        },
        {
          "label": "Control",
          "text": "Distingue una afirmación comprobable de una comprobada. Ejemplo resuelto: En el pictograma de un vivero, cada símbolo representa cuatro bandejas. El huerto norte tiene tres símbolos y el sur tiene dos: son 12 y 8 bandejas, respectivamente. El norte preparó cuatro bandejas más; para decir que trabajó mejor harían falta criterios y datos de calidad."
        }
      ],
      "hint": "Distingue los datos que pueden verificarse de una comparación que necesita criterios.",
      "matrix": {
        "caption": "Clasificación de afirmaciones",
        "columns": [
          "Afirmación",
          "Tipo"
        ],
        "rows": [
          [
            "42 visitas",
            "Dato comprobable"
          ],
          [
            "Más acogedor",
            "Juicio valorativo"
          ]
        ]
      }
    },
    {
      "id": "LC-A2",
      "objectiveIds": [
        "LC-02"
      ],
      "title": "Tesis y argumento",
      "prompt": "En una carta se propone instalar sombra en una cancha porque las mediciones al mediodía muestran temperaturas altas en las gradas sin cubierta. ¿Qué evidencia respaldaría más directamente la propuesta?",
      "options": [
        "Un plano de una cancha de otra ciudad sin datos de temperatura",
        "Mediciones comparables de gradas cubiertas y descubiertas en horarios equivalentes",
        "Una fotografía antigua de un torneo",
        "Una encuesta sobre el color preferido de uniformes"
      ],
      "answer": "Mediciones comparables de gradas cubiertas y descubiertas en horarios equivalentes",
      "explanation": "Comparar condiciones equivalentes permite valorar si la sombra se relaciona con la temperatura; los demás materiales no examinan ese efecto.",
      "errors": {
        "Un plano de una cancha de otra ciudad sin datos de temperatura": "El plano no mide el efecto propuesto.",
        "Una fotografía antigua de un torneo": "La fotografía no compara temperaturas.",
        "Una encuesta sobre el color preferido de uniformes": "El color de uniformes no prueba la utilidad de la sombra."
      },
      "bridge": [
        {
          "label": "Tesis",
          "text": "Una tesis es la afirmación o propuesta que se defiende; un argumento ofrece una razón y la evidencia permite contrastarla. Aquí, la propuesta es instalar sombra."
        },
        {
          "label": "Evidencia inicial",
          "text": "Temperaturas altas sin cubierta."
        },
        {
          "label": "Contraste",
          "text": "Comparar con cubierta bajo condiciones similares. Ejemplo resuelto: para evaluar si una lámpara reduce consumo, compara energía usada con igual tiempo de encendido e iluminación equivalente; su color no mide consumo."
        }
      ],
      "hint": "Busca evidencia que compare las condiciones térmicas con y sin cubierta."
    },
    {
      "id": "LC-A3",
      "objectiveIds": [
        "LC-03"
      ],
      "title": "Propósito y límites",
      "prompt": "Una empresa publica un anuncio: «Elija nuestras lámparas: diez clientes entrevistados dijeron que iluminan bien». No informa cómo seleccionó a los clientes. ¿Cuál evaluación es más precisa?",
      "options": [
        "El anuncio busca persuadir y la selección desconocida limita la generalización",
        "Las diez respuestas prueban que todos los compradores están satisfechos",
        "La finalidad es exclusivamente informar sin vender",
        "La falta de selección descrita demuestra que las respuestas son falsas"
      ],
      "answer": "El anuncio busca persuadir y la selección desconocida limita la generalización",
      "explanation": "El imperativo y la marca indican finalidad persuasiva; la muestra no permite generalizar, pero tampoco demuestra falsedad.",
      "errors": {
        "Las diez respuestas prueban que todos los compradores están satisfechos": "Una muestra de selección desconocida no representa necesariamente a todos.",
        "La finalidad es exclusivamente informar sin vender": "El llamado a elegir el producto evidencia persuasión.",
        "La falta de selección descrita demuestra que las respuestas son falsas": "Falta de información metodológica no equivale a falsedad."
      },
      "bridge": [
        {
          "label": "Emisor",
          "text": "El propósito comunicativo puede ser informar, explicar o persuadir. Una muestra es un conjunto de casos observados; su selección limita a quiénes se puede generalizar. Aquí, el emisor es una empresa que ofrece un producto."
        },
        {
          "label": "Propósito",
          "text": "Influir en la elección."
        },
        {
          "label": "Límite",
          "text": "No se explica cómo se seleccionaron los entrevistados. Ejemplo resuelto: si un club encuesta solo a sus socios más activos, las respuestas pueden ser verdaderas, pero no representan necesariamente a todos los socios."
        }
      ],
      "hint": "Busca si el anuncio explica cómo eligió a los entrevistados y limita la conclusión a lo que esos datos permiten."
    }
  ],
  "transfer": [
    {
      "id": "LC-T1",
      "objectiveIds": [
        "LC-01"
      ],
      "title": "Verificar una afirmación",
      "prompt": "Un acta afirma que en junio se repararon 6 pupitres y califica el trabajo de «extraordinario». El registro de mantenimiento distingue las reparaciones terminadas de las pendientes al cierre de cada mes. En junio figuran 4 reparaciones terminadas y 2 pendientes; en mayo figuran 3 terminadas. ¿Qué conclusión respalda ese registro?",
      "options": [
        "El registro confirma las 6 reparaciones de junio, pues 4 terminadas y 2 pendientes suman 6",
        "El acta se queda corta: el registro muestra 7 reparaciones terminadas entre mayo y junio",
        "El registro confirma que el trabajo fue extraordinario, pues en junio terminaron más reparaciones que en mayo",
        "El registro contradice la cifra del acta: en junio solo constan 4 reparaciones terminadas"
      ],
      "answer": "El registro contradice la cifra del acta: en junio solo constan 4 reparaciones terminadas",
      "explanation": "Para contrastar la cifra hay que contar las reparaciones terminadas en junio: el registro solo confirma 4 de las 6 que afirma el acta. El registro consigna estado y fecha, pero no mide calidad.",
      "errors": {
        "El registro confirma las 6 reparaciones de junio, pues 4 terminadas y 2 pendientes suman 6": "Una reparación pendiente todavía no cuenta como terminada, aunque figure en el registro.",
        "El acta se queda corta: el registro muestra 7 reparaciones terminadas entre mayo y junio": "Las 3 reparaciones de mayo son de otro mes; el acta solo afirma una cifra para junio.",
        "El registro confirma que el trabajo fue extraordinario, pues en junio terminaron más reparaciones que en mayo": "Que se terminen más reparaciones indica cantidad. Para valorar la calidad se necesitan criterios y observaciones del trabajo."
      }
    },
    {
      "id": "LC-T2",
      "objectiveIds": [
        "LC-02"
      ],
      "title": "Seleccionar evidencia pertinente",
      "prompt": "Una editorial sostiene que reorganizar las filas del comedor reduce la espera. ¿Qué información permitiría evaluar mejor ese argumento?",
      "options": [
        "El menú favorito de los alumnos",
        "La cantidad de sillas pintadas",
        "Los tiempos de espera antes y después, con demanda y personal comparables",
        "Los nombres de quienes diseñaron el cartel del comedor"
      ],
      "answer": "Los tiempos de espera antes y después, con demanda y personal comparables",
      "explanation": "La comparación de tiempos controlando factores relevantes examina la consecuencia afirmada.",
      "errors": {
        "El menú favorito de los alumnos": "No mide espera.",
        "La cantidad de sillas pintadas": "No mide espera ni controla demanda.",
        "Los nombres de quienes diseñaron el cartel del comedor": "La autoría del cartel no aporta tiempos."
      }
    },
    {
      "id": "LC-T3",
      "objectiveIds": [
        "LC-03"
      ],
      "title": "Evaluar una fuente",
      "prompt": "Un folleto de una academia asegura que su método es superior porque tres estudiantes elegidos por la propia academia mejoraron. ¿Qué límite debe señalar un lector crítico?",
      "options": [
        "Las mejoras son necesariamente inventadas",
        "La selección de casos y la ausencia de comparación impiden establecer superioridad general",
        "La academia no puede comunicar ningún resultado",
        "Tres mejoras garantizan el mismo resultado a todos"
      ],
      "answer": "La selección de casos y la ausencia de comparación impiden establecer superioridad general",
      "explanation": "Los casos seleccionados pueden ser reales; sin muestra representativa ni comparación no prueban superioridad.",
      "errors": {
        "Las mejoras son necesariamente inventadas": "No hay prueba de falsificación.",
        "La academia no puede comunicar ningún resultado": "Comunicar casos es distinto de probar superioridad.",
        "Tres mejoras garantizan el mismo resultado a todos": "No se puede garantizar el resultado individual."
      }
    }
  ],
  "summary": [
    {
      "label": "Afirmación",
      "text": "¿Qué se afirma y con qué propósito?"
    },
    {
      "label": "Evidencia",
      "text": "¿Es pertinente y suficiente?"
    },
    {
      "label": "Límite",
      "text": "¿Qué no puede concluirse?"
    }
  ]
};
