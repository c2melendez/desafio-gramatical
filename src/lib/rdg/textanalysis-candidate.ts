import type { ReviewRoute } from "@/components/review/SharedReview";
export const TEXT_ANALYSIS_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Comprensión lectora",
  "title": "Análisis de textos",
  "intro": "¿Para qué se escribió el texto? Observa cómo se relacionan sus partes y comprueba si las razones sostienen la conclusión.",
  "lessons": [
    {
      "id": "AX-A1",
      "objectiveIds": [
        "AX-01"
      ],
      "title": "La finalidad del texto",
      "prompt": "La escuela quiere cuidar la vista del alumnado. Cambiará las lámparas y ampliará la letra de las guías. ¿Cuál es el propósito general?",
      "options": [
        "Cambiar las lámparas",
        "Proteger la salud visual",
        "Ampliar la letra",
        "Ahorrar electricidad"
      ],
      "answer": "Proteger la salud visual",
      "explanation": "La luz y el tamaño de la letra contribuyen al cuidado de la vista.",
      "errors": {
        "Cambiar las lámparas": "Es una de las dos medidas.",
        "Ampliar la letra": "Solo explica el cambio en las guías.",
        "Ahorrar electricidad": "El texto no habla del consumo."
      },
      "hint": "¿Qué propósito une las acciones?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Busca la finalidad que explica todas las medidas. Un ejemplo concreto ilustra solo parte del plan."
        },
        {
          "label": "Ejemplo",
          "text": "Para evitar caídas se colocan pasamanos y se secan los pisos. Ambas medidas sirven a la seguridad."
        }
      ]
    },
    {
      "id": "AX-A2",
      "objectiveIds": [
        "AX-02"
      ],
      "title": "La postura y sus matices",
      "prompt": "Aunque reconoce el costo del puente, la autora recomienda construirlo para conectar las aldeas. ¿Qué postura mantiene?",
      "options": [
        "Rechazar el puente",
        "Negar que tenga costo",
        "Aplazar la obra",
        "Construir el puente"
      ],
      "answer": "Construir el puente",
      "explanation": "La concesión admite el costo. La recomendación se apoya en la conexión entre aldeas.",
      "errors": {
        "Rechazar el puente": "Invierte la recomendación.",
        "Negar que tenga costo": "La autora admite el costo.",
        "Aplazar la obra": "No se propone una demora."
      },
      "hint": "¿Qué sostiene el autor a pesar de la objeción?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Distingue la concesión de la tesis. Localiza qué admite el autor y qué postura mantiene."
        },
        {
          "label": "Ejemplo",
          "text": "Aunque el tren cuesta más, lo elijo por su rapidez. Reconozco el costo y defiendo viajar en tren."
        }
      ]
    },
    {
      "id": "AX-A3",
      "objectiveIds": [
        "AX-03"
      ],
      "title": "La fuerza de la evidencia",
      "prompt": "Después de abrir una sala, las visitas pasaron de 20 a 31. Ese mes hubo una feria. ¿Qué permiten afirmar los datos?",
      "options": [
        "Hubo más visitas, sin aislar la causa",
        "La sala explica todo el aumento",
        "La feria redujo las visitas",
        "El público se duplicó"
      ],
      "answer": "Hubo más visitas, sin aislar la causa",
      "explanation": "Hay once visitas más y dos cambios simultáneos. No se puede aislar el efecto de la sala.",
      "errors": {
        "La sala explica todo el aumento": "También hubo una feria.",
        "La feria redujo las visitas": "La cifra observada subió.",
        "El público se duplicó": "El doble de veinte es cuarenta."
      },
      "hint": "¿Se descartaron otras explicaciones?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Separa el dato de su interpretación. Una variación en el tiempo puede tener varias causas."
        },
        {
          "label": "Ejemplo",
          "text": "Subieron las ventas al cambiar el rótulo. También era temporada alta. El aumento por sí solo no demuestra qué lo provocó."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "La finalidad del texto",
      "text": "Busca la finalidad que explica todas las medidas. Un ejemplo concreto ilustra solo parte del plan."
    },
    {
      "label": "La postura y sus matices",
      "text": "Distingue la concesión de la tesis. Localiza qué admite el autor y qué postura mantiene."
    },
    {
      "label": "La fuerza de la evidencia",
      "text": "Separa el dato de su interpretación. Una variación en el tiempo puede tener varias causas."
    }
  ],
  "transfer": [
    {
      "id": "AX-T1",
      "objectiveIds": [
        "AX-01"
      ],
      "title": "Caso nuevo · La finalidad del texto",
      "prompt": "El centro colocó rampas y ensanchó las puertas para facilitar la entrada en silla de ruedas. ¿Qué finalidad une las medidas?",
      "options": [
        "Construir rampas",
        "Renovar la fachada",
        "Mejorar el acceso al centro",
        "Comprar sillas"
      ],
      "answer": "Mejorar el acceso al centro",
      "explanation": "Ambas obras eliminan obstáculos para entrar.",
      "errors": {
        "Construir rampas": "Solo recoge una de las obras.",
        "Renovar la fachada": "El aspecto exterior no es la finalidad.",
        "Comprar sillas": "No hay una compra prevista."
      }
    },
    {
      "id": "AX-T2",
      "objectiveIds": [
        "AX-02"
      ],
      "title": "Caso nuevo · La postura y sus matices",
      "prompt": "El editorial prefiere conservar el mercado, pese a que admite la necesidad de reparaciones. ¿Qué posición defiende?",
      "options": [
        "Conservar el mercado",
        "Derribar el mercado",
        "Negar los desperfectos",
        "Trasladar los puestos"
      ],
      "answer": "Conservar el mercado",
      "explanation": "La preferencia es conservarlo. Las reparaciones son una dificultad reconocida.",
      "errors": {
        "Derribar el mercado": "Es contrario a conservarlo.",
        "Negar los desperfectos": "Se reconoce la necesidad de reparar.",
        "Trasladar los puestos": "No propone una mudanza."
      }
    },
    {
      "id": "AX-T3",
      "objectiveIds": [
        "AX-03"
      ],
      "title": "Caso nuevo · La fuerza de la evidencia",
      "prompt": "Tras una campaña, los préstamos bajaron de 60 a 45. La biblioteca cerró una semana por obras. ¿Qué conclusión es prudente?",
      "options": [
        "La campaña provocó la caída",
        "Los préstamos aumentaron",
        "Solo las obras causaron la caída",
        "Hubo una caída de causa incierta"
      ],
      "answer": "Hubo una caída de causa incierta",
      "explanation": "El descenso es observable. Los datos no separan los efectos de la campaña y del cierre.",
      "errors": {
        "La campaña provocó la caída": "El cierre también pudo influir.",
        "Los préstamos aumentaron": "Se registraron quince préstamos menos.",
        "Solo las obras causaron la caída": "No se aisló el efecto de las obras."
      }
    }
  ]
};
