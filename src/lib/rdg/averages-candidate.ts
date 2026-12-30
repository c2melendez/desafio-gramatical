import type { ReviewRoute } from "@/components/review/SharedReview";
export const AVERAGES_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Estadística y probabilidad",
  "title": "Promedios",
  "intro": "¿Qué recibiría cada persona si el total se repartiera por igual? Pon a prueba tu predicción y comprueba si al repartir conservas el total.",
  "lessons": [
    {
      "id": "AV-A1",
      "objectiveIds": [
        "AV-01"
      ],
      "title": "Repartir sin perder",
      "prompt": "Tres cajas contienen 0, 5 y 7 libros. Si se redistribuyen por igual, ¿cuántos quedan por caja?",
      "options": [
        "6",
        "4",
        "12",
        "5"
      ],
      "answer": "4",
      "errors": {
        "6": "Dividiste solo entre las cajas ocupadas.",
        "12": "12 es el total antes del reparto.",
        "5": "5 es el dato central al ordenar, pero tres grupos de 5 exigirían 15 libros."
      },
      "explanation": "12 libros entre 3 cajas dan 4. Tres grupos de 4 recuperan los 12 libros.",
      "hint": "Cuenta también los recipientes vacíos.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Sumar los valores y dividir por el número de observaciones, incluidos los ceros."
        },
        {
          "label": "Ejemplo",
          "text": "Con 1, 2 y 9 fichas hay 12 en total. Al formar tres grupos iguales quedan 4 en cada uno. Las 4 fichas no eran un dato inicial."
        }
      ]
    },
    {
      "id": "AV-A2",
      "objectiveIds": [
        "AV-02"
      ],
      "title": "Corregir una lectura",
      "prompt": "Se registraron 3, 7 y 8 minutos. El 3 debía ser 9. ¿Cuál es la media corregida en minutos?",
      "options": [
        "6",
        "12",
        "9",
        "8"
      ],
      "answer": "8",
      "errors": {
        "6": "6 corresponde al registro sin corregir.",
        "12": "Sumaste toda la diferencia a la media en lugar de repartirla.",
        "9": "9 es la nueva lectura individual."
      },
      "explanation": "La suma pasa de 18 a 24 al añadir 6. Siguen siendo tres tiempos y 24 entre 3 da 8.",
      "hint": "Distingue una sustitución de una observación nueva.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Restar el valor anterior y sumar el correcto antes de repartir entre el mismo número de registros."
        },
        {
          "label": "Ejemplo",
          "text": "Con 4, 5 y 6 la media es 5. Sustituir el 5 por 8 añade 3 al total de 15. El nuevo total de 18 entre tres da 6."
        }
      ]
    },
    {
      "id": "AV-A3",
      "objectiveIds": [
        "AV-03"
      ],
      "title": "Reunir grupos",
      "prompt": "Dos equipos de 2 y 4 personas promedian 6 y 12 puntos por persona, respectivamente. ¿Cuál es la media conjunta por persona?",
      "options": [
        "9",
        "10",
        "18",
        "60"
      ],
      "answer": "10",
      "errors": {
        "9": "9 da el mismo peso a dos equipos de tamaños distintos.",
        "18": "Sumar las medias ignora los tamaños.",
        "60": "60 es el total sin repartir."
      },
      "explanation": "Los totales son 12 y 48. Los 60 puntos entre 6 personas dan 10.",
      "hint": "Cada persona tiene el mismo peso. ¿Cuántas representa cada media?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Reconstruir el total de cada grupo multiplicando su media por su tamaño y dividir la suma entre todos los participantes."
        },
        {
          "label": "Ejemplo",
          "text": "Dos lectores con media de 4 páginas suman 8. Tres con media de 9 suman 27. En conjunto son 35 páginas entre 5 personas, es decir, 7 por lector."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "Repartir sin perder",
      "text": "Sumar los valores y dividir por el número de observaciones, incluidos los ceros."
    },
    {
      "label": "Corregir una lectura",
      "text": "Restar el valor anterior y sumar el correcto antes de repartir entre el mismo número de registros."
    },
    {
      "label": "Reunir grupos",
      "text": "Reconstruir el total de cada grupo multiplicando su media por su tamaño y dividir la suma entre todos los participantes."
    }
  ],
  "transfer": [
    {
      "id": "AV-T1",
      "objectiveIds": [
        "AV-01"
      ],
      "title": "Caso nuevo · Repartir sin perder",
      "prompt": "Un ciclista recorrió 7, 0, 8 y 5 km en cuatro días. ¿Cuál fue su media diaria en km?",
      "options": [
        "20",
        "7",
        "5",
        "6"
      ],
      "answer": "5",
      "errors": {
        "20": "20 reúne todas las distancias.",
        "7": "7 es la distancia del primer día.",
        "6": "Cuatro días a 6 km sumarían 24 km."
      },
      "explanation": "Los cuatro días cuentan. La suma es 20 km y 20 dividido entre 4 da 5 km diarios."
    },
    {
      "id": "AV-T2",
      "objectiveIds": [
        "AV-02"
      ],
      "title": "Caso nuevo · Corregir una lectura",
      "prompt": "En cuatro turnos se anotaron 8, 10, 14 y 16 piezas. El último recuento era 12. ¿Qué promedio por turno corresponde?",
      "options": [
        "11",
        "12",
        "8",
        "15"
      ],
      "answer": "11",
      "errors": {
        "12": "12 era la media anterior.",
        "8": "Restaste la diferencia completa a la media.",
        "15": "15 supone añadir las 12 piezas sin retirar las 16."
      },
      "explanation": "El total de 48 pierde 4. Los 44 artículos entre cuatro turnos dan 11 por turno."
    },
    {
      "id": "AV-T3",
      "objectiveIds": [
        "AV-03"
      ],
      "title": "Caso nuevo · Reunir grupos",
      "prompt": "Tres parcelas producen en promedio 5 sacos cada una y otras siete promedian 15. ¿Cuál es la media de sacos por parcela en el conjunto?",
      "options": [
        "10",
        "20",
        "120",
        "12"
      ],
      "answer": "12",
      "errors": {
        "10": "10 solo sirve con grupos igual de grandes.",
        "20": "20 suma las medias sin ponderarlas.",
        "120": "120 es la producción conjunta."
      },
      "explanation": "Las producciones suman 3 × 5 + 7 × 15 = 120. Entre 10 parcelas corresponden 12 sacos por parcela."
    }
  ]
};
