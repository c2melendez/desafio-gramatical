import type { ReviewRoute } from "@/components/review/SharedReview";
export const PROBABILITY_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Estadística y probabilidad",
  "title": "Probabilidad",
  "intro": "Antes de calcular, identifica qué puede salir y qué resultados te sirven. ¿Cambia la segunda elección si guardas la primera ficha?",
  "lessons": [
    {
      "id": "PB-A1",
      "objectiveIds": [
        "PB-01"
      ],
      "title": "Casos favorables",
      "prompt": "Una caja contiene 3 lápices verdes y 5 negros. Si todos tienen la misma oportunidad de salir, ¿qué probabilidad hay de sacar uno verde?",
      "options": [
        "3/5",
        "3/8",
        "5/8",
        "1/2"
      ],
      "answer": "3/8",
      "errors": {
        "3/5": "Comparaste verdes con negros, excluyendo los verdes del total.",
        "5/8": "Contaste los negros como favorables.",
        "1/2": "Dos colores no implican dos grupos iguales."
      },
      "explanation": "Las 3 opciones verdes están entre 8 lápices. Por eso la probabilidad es 3/8.",
      "hint": "Cuenta los dos colores para formar el denominador.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Cuenta los objetos que cumplen la condición y divide entre todos los objetos igualmente probables."
        },
        {
          "label": "Ejemplo",
          "text": "De 7 sobres equiprobables, 2 contienen una foto. La probabilidad de obtener foto es 2/7."
        }
      ]
    },
    {
      "id": "PB-A2",
      "objectiveIds": [
        "PB-02"
      ],
      "title": "El evento contrario",
      "prompt": "Una ruleta tiene 12 sectores iguales. Hay 5 con estrella. ¿Qué probabilidad hay de que no salga estrella?",
      "options": [
        "5/12",
        "7/5",
        "1/12",
        "7/12"
      ],
      "answer": "7/12",
      "errors": {
        "5/12": "Ese es el evento opuesto.",
        "7/5": "Dividiste por los sectores con estrella. El total es 12.",
        "1/12": "Una sola vuelta puede acabar en cualquiera de los 7 sectores favorables."
      },
      "explanation": "Hay 12 − 5 = 7 sectores sin estrella. Los 12 siguen siendo posibles. El resultado es 7/12.",
      "hint": "Identifica qué sectores quedan fuera de la estrella.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Para hallar la probabilidad de que un evento no ocurra, resta sus casos del total y conserva el mismo denominador."
        },
        {
          "label": "Ejemplo",
          "text": "En 9 casillas iguales hay 2 trampas. Al elegir al azar se evita la trampa en 7 de 9 casos."
        }
      ]
    },
    {
      "id": "PB-A3",
      "objectiveIds": [
        "PB-03"
      ],
      "title": "Dos elecciones sin devolución",
      "prompt": "En una bolsa hay 3 bolas blancas y 2 grises. Se sacan dos al azar sin devolución. ¿Cuál es la probabilidad de obtener blanca y luego gris?",
      "options": [
        "6/25",
        "3/10",
        "3/5",
        "1/5"
      ],
      "answer": "3/10",
      "errors": {
        "6/25": "Contaste cinco opciones en la segunda extracción.",
        "3/5": "Incluiste el orden inverso.",
        "1/5": "Retiraste una gris aunque salió blanca."
      },
      "explanation": "Hay 5 × 4 = 20 pares y 3 × 2 = 6 favorables. Simplifica 6/20 a 3/10.",
      "hint": "Si la primera bola es blanca, ¿cuántas grises siguen dentro?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Para dos extracciones sin devolución, cuenta los pares ordenados. Tras apartar el primer objeto queda uno menos para el segundo lugar."
        },
        {
          "label": "Ejemplo",
          "text": "Con 2 fichas A y 4 B, sacar A y luego B sin reposición al azar admite 8 pares entre 6 × 5 = 30. La probabilidad es 4/15."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "Casos favorables",
      "text": "Cuenta los objetos que cumplen la condición y divide entre todos los objetos igualmente probables."
    },
    {
      "label": "El evento contrario",
      "text": "Para hallar la probabilidad de que un evento no ocurra, resta sus casos del total y conserva el mismo denominador."
    },
    {
      "label": "Dos elecciones sin devolución",
      "text": "Para dos extracciones sin devolución, cuenta los pares ordenados. Tras apartar el primer objeto queda uno menos para el segundo lugar."
    }
  ],
  "transfer": [
    {
      "id": "PB-T1",
      "objectiveIds": [
        "PB-01"
      ],
      "title": "Aplica lo aprendido · 1",
      "prompt": "Entre 10 boletos equiprobables, 4 dan premio. ¿Qué probabilidad tiene un boleto de ganar?",
      "options": [
        "2/5",
        "3/5",
        "1/4",
        "2/3"
      ],
      "answer": "2/5",
      "errors": {
        "3/5": "Contaste los boletos sin premio.",
        "1/4": "El 4 es el número de premios, no el total de boletos.",
        "2/3": "El denominador debe incluir los boletos premiados."
      },
      "explanation": "De los 10 boletos sirven 4. Al dividir ambos términos entre 2, resulta 2/5."
    },
    {
      "id": "PB-T2",
      "objectiveIds": [
        "PB-02"
      ],
      "title": "Aplica lo aprendido · 2",
      "prompt": "De 15 tarjetas, 6 tienen sello. Se elige una al azar. ¿Cuál es la probabilidad de elegir una sin sello?",
      "options": [
        "2/5",
        "3/2",
        "3/5",
        "1/15"
      ],
      "answer": "3/5",
      "errors": {
        "2/5": "Esa es la proporción con sello.",
        "3/2": "Una probabilidad no puede superar 1.",
        "1/15": "Hay más de una tarjeta sin sello."
      },
      "explanation": "Quedan 9 tarjetas sin sello de 15 posibles. Simplifica 9/15 a 3/5."
    },
    {
      "id": "PB-T3",
      "objectiveIds": [
        "PB-03"
      ],
      "title": "Aplica lo aprendido · 3",
      "prompt": "Se sortean dos puestos entre 4 músicos y 3 pintores, sin repetir persona. ¿Qué probabilidad hay de elegir primero un pintor y luego un músico?",
      "options": [
        "12/49",
        "4/7",
        "2/7",
        "3/7"
      ],
      "answer": "2/7",
      "errors": {
        "12/49": "La segunda elección tiene seis candidatos.",
        "4/7": "Contaste los dos órdenes.",
        "3/7": "Solo comprobaste el primer puesto."
      },
      "explanation": "Hay 7 × 6 pares posibles y 3 × 4 pares favorables. Así, 12/42 equivale a 2/7."
    }
  ]
};
