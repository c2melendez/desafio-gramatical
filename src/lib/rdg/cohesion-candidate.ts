import type { ReviewRoute } from "@/components/review/SharedReview";
export const COHESION_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Cohesión y coherencia",
  "intro": "¿Cómo cambia el relato si intercambias la causa y el efecto? Sigue las pistas que enlazan las ideas.",
  "lessons": [
    {
      "id": "CH-A1",
      "objectiveIds": [
        "CH-01"
      ],
      "title": "Reconocer la relación entre ideas",
      "prompt": "La senda quedó bloqueada. ___, el grupo tuvo que volver. ¿Qué expresión marca el resultado?",
      "options": [
        "Sin embargo",
        "Por eso",
        "Además",
        "Antes"
      ],
      "answer": "Por eso",
      "errors": {
        "Sin embargo": "Presenta un contraste en vez del efecto del bloqueo.",
        "Además": "Suma datos sin señalar la consecuencia.",
        "Antes": "Sitúa el regreso antes del bloqueo."
      },
      "explanation": "El bloqueo obligó al grupo a regresar.",
      "hint": "Distingue el motivo del resultado.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Lee las dos ideas sin el conector. Pregunta si la segunda explica la primera, resulta de ella, añade información o se opone a lo esperado."
        },
        {
          "label": "Ejemplo",
          "text": "La calle se inundó porque llovió. Si contamos primero la lluvia, podemos decir que llovió y por eso se inundó la calle."
        }
      ]
    },
    {
      "id": "CH-A2",
      "objectiveIds": [
        "CH-02"
      ],
      "title": "Seguir el referente",
      "prompt": "Julia contó los cuadernos y luego los repartió. ¿Qué repartió?",
      "options": [
        "Julia",
        "El aula",
        "Los cuadernos",
        "Las hojas"
      ],
      "answer": "Los cuadernos",
      "errors": {
        "Julia": "Julia es quien realiza la acción.",
        "El aula": "El aula no aparece y es singular.",
        "Las hojas": "El femenino plural requeriría las."
      },
      "explanation": "El pronombre los retoma el nombre masculino plural cuadernos.",
      "hint": "Prueba a repetir el nombre en el lugar del pronombre.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Localiza el nombre que retoma el pronombre. Comprueba el género y el número, sustituye el pronombre por el nombre y verifica que la acción tenga sentido."
        },
        {
          "label": "Ejemplo",
          "text": "Leo recogió las llaves y las guardó. Al sustituir las por las llaves, sabemos qué guardó Leo."
        }
      ]
    },
    {
      "id": "CH-A3",
      "objectiveIds": [
        "CH-03"
      ],
      "title": "Construir una secuencia coherente",
      "prompt": "Falta revisar dos de los diez informes. ¿Qué cierre respeta el avance anunciado?",
      "options": [
        "Ya se revisaron todos",
        "Faltan los diez",
        "Se revisaron solo dos",
        "Quedan dos pendientes"
      ],
      "answer": "Quedan dos pendientes",
      "errors": {
        "Ya se revisaron todos": "Ignora los dos informes pendientes.",
        "Faltan los diez": "Omite los ocho informes revisados.",
        "Se revisaron solo dos": "Intercambia los pendientes y los revisados."
      },
      "explanation": "Dos informes todavía necesitan revisión.",
      "hint": "Descarta un cierre que dé por terminado un proceso aún abierto.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Ordena los hechos por sus dependencias. Comprueba si el cierre se refiere al mismo tema y si respeta los datos, el tiempo y el alcance del texto."
        },
        {
          "label": "Ejemplo",
          "text": "Antes de anunciar un ganador se cuentan los votos. Si quedan urnas por abrir, el recuento sigue siendo provisional."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "CH-T1",
      "objectiveIds": [
        "CH-01"
      ],
      "title": "El pronóstico",
      "prompt": "Se pronosticó una tormenta. ___, el cielo siguió despejado. ¿Qué enlace destaca el contraste?",
      "options": [
        "Sin embargo",
        "Por ello",
        "También",
        "Por tanto"
      ],
      "answer": "Sin embargo",
      "errors": {
        "Por ello": "Presenta el cielo despejado como efecto del pronóstico.",
        "También": "Suma información sin destacar la oposición.",
        "Por tanto": "Introduce una deducción que el pronóstico no permite."
      },
      "explanation": "El cielo despejado contradice la expectativa de tormenta."
    },
    {
      "id": "CH-T2",
      "objectiveIds": [
        "CH-02"
      ],
      "title": "Las revistas",
      "prompt": "Ana encontró un mapa entre las revistas y lo desplegó. ¿Qué desplegó?",
      "options": [
        "Las revistas",
        "El mapa",
        "Ana",
        "La mesa"
      ],
      "answer": "El mapa",
      "errors": {
        "Las revistas": "El plural femenino pediría las.",
        "Ana": "Ana es quien despliega el objeto.",
        "La mesa": "Es un referente femenino ausente del relato."
      },
      "explanation": "Lo concuerda con mapa y desplegarlo permite consultarlo."
    },
    {
      "id": "CH-T3",
      "objectiveIds": [
        "CH-03"
      ],
      "title": "Los turnos",
      "prompt": "Solo se consultó al turno de mañana. La mayoría de ese turno pidió más luz. ¿Qué conclusión se justifica?",
      "options": [
        "Todos piden más luz",
        "La tarde prefiere menos luz",
        "Predomina esa petición en la mañana",
        "Nadie pidió cambios"
      ],
      "answer": "Predomina esa petición en la mañana",
      "errors": {
        "Todos piden más luz": "Una mayoría no implica unanimidad.",
        "La tarde prefiere menos luz": "No se consultó al turno de tarde.",
        "Nadie pidió cambios": "Contradice la petición de más luz."
      },
      "explanation": "La mayoría expresa la preferencia dentro del turno consultado."
    }
  ],
  "summary": [
    {
      "label": "Reconocer la relación entre ideas",
      "text": "Lee las dos ideas sin el conector. Pregunta si la segunda explica la primera, resulta de ella, añade información o se opone a lo esperado."
    },
    {
      "label": "Seguir el referente",
      "text": "Localiza el nombre que retoma el pronombre. Comprueba el género y el número, sustituye el pronombre por el nombre y verifica que la acción tenga sentido."
    },
    {
      "label": "Construir una secuencia coherente",
      "text": "Ordena los hechos por sus dependencias. Comprueba si el cierre se refiere al mismo tema y si respeta los datos, el tiempo y el alcance del texto."
    }
  ]
};
