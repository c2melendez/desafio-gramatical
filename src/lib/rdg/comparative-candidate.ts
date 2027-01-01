import type { ReviewRoute } from "@/components/review/SharedReview";
export const COMPARATIVE_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Comprensión lectora",
  "title": "Lectura comparada",
  "intro": "Dos textos pueden defender una misma meta y proponer caminos distintos. Busca qué afirma cada uno antes de sacar una conclusión.",
  "lessons": [
    {
      "id": "CM-A1",
      "objectiveIds": [
        "CM-01"
      ],
      "title": "La meta común",
      "prompt": "A propone poner toldos para dar sombra en el recreo. B quiere plantar árboles para proteger del sol a los alumnos. ¿Qué buscan ambos?",
      "options": [
        "Plantar árboles",
        "Dar sombra al alumnado",
        "Instalar toldos",
        "Acortar el recreo"
      ],
      "answer": "Dar sombra al alumnado",
      "explanation": "El toldo y los árboles protegen del sol. La protección es la meta compartida.",
      "errors": {
        "Plantar árboles": "Solo B propone árboles.",
        "Instalar toldos": "Solo A menciona toldos.",
        "Acortar el recreo": "Nadie propone cambiar la duración."
      },
      "hint": "¿Qué se intenta conseguir en ambos textos?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Pregúntate para qué sirve cada medida. La meta común debe explicar las dos acciones."
        },
        {
          "label": "Ejemplo",
          "text": "A propone reparar goteras y B impermeabilizar el techo. Las dos medidas buscan evitar filtraciones."
        }
      ]
    },
    {
      "id": "CM-A2",
      "objectiveIds": [
        "CM-02"
      ],
      "title": "Decisiones distintas",
      "prompt": "A descarta el cartel y elige la radio para anunciar la feria. B prefiere el cartel a la radio. ¿Qué elige cada uno?",
      "options": [
        "Ambos eligen el cartel",
        "A elige el cartel y B la radio",
        "Los dos eligen la radio",
        "A elige la radio y B el cartel"
      ],
      "answer": "A elige la radio y B el cartel",
      "explanation": "A descarta el cartel y B lo prefiere. Coinciden en anunciar la feria, pero usan medios distintos.",
      "errors": {
        "Ambos eligen el cartel": "A descarta ese medio.",
        "A elige el cartel y B la radio": "Intercambias las dos elecciones.",
        "Los dos eligen la radio": "B menciona la radio como segunda opción."
      },
      "hint": "¿Qué verbos señalan la decisión final?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Distingue qué opción acepta y cuál descarta cada autor. Compara las decisiones finales."
        },
        {
          "label": "Ejemplo",
          "text": "Si A descarta el tren y toma el bus mientras B viaja en tren, las dos menciones del tren no indican acuerdo."
        }
      ]
    },
    {
      "id": "CM-A3",
      "objectiveIds": [
        "CM-03"
      ],
      "title": "Hasta dónde llegan los datos",
      "prompt": "En A, 16 de 20 vecinos apoyan una ruta nueva. En B, 11 de 20 apoyan otra ruta. ¿Qué se puede concluir?",
      "options": [
        "A registra más apoyo en su grupo",
        "La ruta de A es más rápida",
        "B registra más apoyo en su grupo",
        "Todos prefieren la primera ruta"
      ],
      "answer": "A registra más apoyo en su grupo",
      "explanation": "Dieciséis supera a once en grupos iguales. Los votos describen el apoyo y no miden la rapidez.",
      "errors": {
        "La ruta de A es más rápida": "No se midió el tiempo.",
        "B registra más apoyo en su grupo": "Once es menor que dieciséis.",
        "Todos prefieren la primera ruta": "Cuatro personas de A no la respaldaron."
      },
      "hint": "¿A quién describen los datos?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Identifica a quién se consultó y qué se midió. Compara el apoyo sin confundirlo con un resultado demostrado."
        },
        {
          "label": "Ejemplo",
          "text": "Si 8 de 10 personas prefieren un diseño y 5 de 10 otro, el primero recibe más apoyo en la muestra. La preferencia no demuestra calidad."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "La meta común",
      "text": "Pregúntate para qué sirve cada medida. La meta común debe explicar las dos acciones."
    },
    {
      "label": "Decisiones distintas",
      "text": "Distingue qué opción acepta y cuál descarta cada autor. Compara las decisiones finales."
    },
    {
      "label": "Hasta dónde llegan los datos",
      "text": "Identifica a quién se consultó y qué se midió. Compara el apoyo sin confundirlo con un resultado demostrado."
    }
  ],
  "transfer": [
    {
      "id": "CM-T1",
      "objectiveIds": [
        "CM-01"
      ],
      "title": "Caso nuevo · La meta común",
      "prompt": "A organiza turnos para acompañar a los recién llegados. B prepara una guía para que los nuevos alumnos se orienten. ¿Qué propósito comparten?",
      "options": [
        "Publicar una guía",
        "Organizar turnos",
        "Facilitar la llegada a la escuela",
        "Evaluar los conocimientos"
      ],
      "answer": "Facilitar la llegada a la escuela",
      "explanation": "La compañía y la guía facilitan la adaptación de quienes acaban de llegar.",
      "errors": {
        "Publicar una guía": "Solo B prepara una guía.",
        "Organizar turnos": "A es quien asigna turnos.",
        "Evaluar los conocimientos": "Ningún texto plantea una prueba."
      }
    },
    {
      "id": "CM-T2",
      "objectiveIds": [
        "CM-02"
      ],
      "title": "Caso nuevo · Decisiones distintas",
      "prompt": "A considera repartir folletos, pero decide enviar mensajes. B rechaza los mensajes y opta por folletos. ¿Qué decisión tomó cada grupo?",
      "options": [
        "A usará mensajes y B folletos",
        "Los dos enviarán mensajes",
        "A usará folletos y B mensajes",
        "Los dos repartirán folletos"
      ],
      "answer": "A usará mensajes y B folletos",
      "explanation": "«Decide» y «opta por» señalan las elecciones finales. A enviará mensajes y B repartirá folletos.",
      "errors": {
        "Los dos enviarán mensajes": "B rechaza los mensajes.",
        "A usará folletos y B mensajes": "Inviertes las decisiones.",
        "Los dos repartirán folletos": "A consideró los folletos y eligió otro medio."
      }
    },
    {
      "id": "CM-T3",
      "objectiveIds": [
        "CM-03"
      ],
      "title": "Caso nuevo · Hasta dónde llegan los datos",
      "prompt": "En el taller A, 7 de 15 asistentes piden más sesiones. En el taller B las piden 12 de 15. ¿Qué comparación es válida?",
      "options": [
        "B enseña mejor",
        "A tiene más solicitudes",
        "Todos en B quieren continuar",
        "B recibió más solicitudes entre los asistentes"
      ],
      "answer": "B recibió más solicitudes entre los asistentes",
      "explanation": "Doce solicitudes superan a siete. Los datos describen la demanda de los asistentes, sin evaluar la enseñanza.",
      "errors": {
        "B enseña mejor": "Pedir otra sesión no mide el aprendizaje.",
        "A tiene más solicitudes": "Siete es menor que doce.",
        "Todos en B quieren continuar": "Tres asistentes de B no la pidieron."
      }
    }
  ]
};
