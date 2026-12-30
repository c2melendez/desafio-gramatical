import type { ReviewRoute } from "@/components/review/SharedReview";
export const DISPERSION_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Estadística y probabilidad",
  "title": "Dispersión de datos",
  "intro": "Dos grupos pueden tener el mismo promedio y ser muy distintos. ¿Basta comparar sus extremos o importa también lo que ocurre entre ellos?",
  "lessons": [
    {
      "id": "DD-A1",
      "objectiveIds": [
        "DD-01"
      ],
      "title": "Medir el recorrido",
      "prompt": "Las temperaturas diarias en grados fueron 18, 12, 21 y 18. ¿Cuál es el rango en grados?",
      "options": [
        "21",
        "9",
        "4",
        "6"
      ],
      "answer": "9",
      "errors": {
        "21": "21 es solo el máximo.",
        "4": "Contaste días en lugar de medir la distancia.",
        "6": "Elegiste 18 como extremo, pero también hay un 21."
      },
      "explanation": "De 12 a 21 hay 21 − 12 = 9 grados. Repetir 18 no cambia los extremos.",
      "hint": "Busca los extremos aunque no aparezcan al inicio y al final.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Localiza el mínimo y el máximo en toda la lista. El rango es el máximo menos el mínimo, no el número de valores."
        },
        {
          "label": "Ejemplo",
          "text": "En 8, 2, 5 y 10, el mínimo es 2. El recorrido de 2 a 10 mide 8."
        }
      ]
    },
    {
      "id": "DD-A2",
      "objectiveIds": [
        "DD-02"
      ],
      "title": "Comparar dos rangos",
      "prompt": "Los tiempos en minutos fueron A (5, 10, 15) y B (8, 10, 12). ¿En cuántos minutos difieren los rangos?",
      "options": [
        "0",
        "10",
        "4",
        "6"
      ],
      "answer": "6",
      "errors": {
        "0": "Comparaste los promedios.",
        "10": "Calculaste solo el rango de A.",
        "4": "Calculaste solo el rango de B."
      },
      "explanation": "Ambos promedios son 10. Los rangos son 15 − 5 = 10 y 12 − 8 = 4. Su diferencia es 6 minutos.",
      "hint": "Calcula la amplitud de cada grupo antes de compararlos.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Calcula cada rango por separado. Resta el menor rango del mayor para conocer la diferencia sin mezclar los grupos."
        },
        {
          "label": "Ejemplo",
          "text": "Para A (2, 3, 8) y B (9, 10, 11), los rangos son 6 y 2. Difieren en 4, aunque B tiene valores más altos."
        }
      ]
    },
    {
      "id": "DD-A3",
      "objectiveIds": [
        "DD-03"
      ],
      "title": "Volver a las unidades originales",
      "prompt": "Toda la población está formada por los tiempos de 3, 3, 7 y 7 minutos. ¿Cuál es la desviación estándar poblacional en minutos?",
      "options": [
        "4",
        "2",
        "5",
        "16"
      ],
      "answer": "2",
      "errors": {
        "4": "Ese valor es la varianza, expresada en minutos cuadrados.",
        "5": "Calculaste la media.",
        "16": "Sumaste los cuadrados sin promediar ni extraer la raíz."
      },
      "explanation": "La media es 5. Las cuatro diferencias al cuadrado valen 4 cada una. La varianza es 16 ÷ 4 = 4 y su raíz es 2 minutos.",
      "hint": "Usa los cuatro datos como población completa. La varianza todavía tiene unidades al cuadrado.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Resta la media a cada dato y eleva cada diferencia al cuadrado. Divide la suma entre el tamaño de la población y toma la raíz cuadrada."
        },
        {
          "label": "Ejemplo",
          "text": "En la población 6 y 12, la media es 9. Las diferencias son −3 y 3. La raíz del promedio de 9 y 9 es 3."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "Medir el recorrido",
      "text": "Localiza el mínimo y el máximo en toda la lista. El rango es el máximo menos el mínimo, no el número de valores."
    },
    {
      "label": "Comparar dos rangos",
      "text": "Calcula cada rango por separado. Resta el menor rango del mayor para conocer la diferencia sin mezclar los grupos."
    },
    {
      "label": "Volver a las unidades originales",
      "text": "Resta la media a cada dato y eleva cada diferencia al cuadrado. Divide la suma entre el tamaño de la población y toma la raíz cuadrada."
    }
  ],
  "transfer": [
    {
      "id": "DD-T1",
      "objectiveIds": [
        "DD-01"
      ],
      "title": "Caso nuevo · Medir el recorrido",
      "prompt": "Una tienda registró ventas de 30, 25, 30, 36 y 28 unidades. ¿Cuál es el rango de ventas?",
      "options": [
        "11",
        "36",
        "5",
        "8"
      ],
      "answer": "11",
      "errors": {
        "36": "Falta restar la venta mínima.",
        "5": "Contaste registros.",
        "8": "El último dato no es el menor."
      },
      "explanation": "El menor dato es 25 y el mayor es 36. Al restar, 36 − 25 = 11."
    },
    {
      "id": "DD-T2",
      "objectiveIds": [
        "DD-02"
      ],
      "title": "Caso nuevo · Comparar dos rangos",
      "prompt": "Dos equipos anotaron A (12, 15, 18) y B (8, 15, 22) puntos. ¿Cuál es la diferencia absoluta entre sus rangos?",
      "options": [
        "6",
        "14",
        "8",
        "4"
      ],
      "answer": "8",
      "errors": {
        "6": "Ese es el rango de A.",
        "14": "Ese es el rango de B.",
        "4": "Solo comparaste los máximos."
      },
      "explanation": "Los rangos son 6 y 14 puntos. La distancia entre ellos es 14 − 6 = 8 puntos."
    },
    {
      "id": "DD-T3",
      "objectiveIds": [
        "DD-03"
      ],
      "title": "Caso nuevo · Volver a las unidades originales",
      "prompt": "Las masas de todos los paquetes de un envío son 7, 9, 10, 11 y 13 kg. ¿Cuál es la desviación estándar poblacional en kg?",
      "options": [
        "4",
        "6",
        "2",
        "10"
      ],
      "answer": "2",
      "errors": {
        "4": "Falta extraer la raíz de la varianza.",
        "6": "Calculaste el rango.",
        "10": "Hallaste la media."
      },
      "explanation": "La media es 10 kg. Los cuadrados suman 9 + 1 + 0 + 1 + 9 = 20. La raíz de 20 ÷ 5 es 2 kg."
    }
  ]
};
