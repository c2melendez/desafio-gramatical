import type { ReviewRoute } from "@/components/review/SharedReview";
export const FACTORS_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Aritmética",
  "title": "MCD y MCM",
  "intro": "¿Conviene dividir cantidades o seguir repeticiones? Prueba las dos estrategias y compara los resultados.",
  "lessons": [
    {
      "id": "MC-A1",
      "objectiveIds": [
        "MC-01"
      ],
      "title": "Repartir al máximo",
      "prompt": "Se reparten 18 naranjas y 24 manzanas en bolsas idénticas sin sobrantes. ¿Cuántas bolsas pueden hacerse como máximo?",
      "options": [
        "3",
        "6",
        "12",
        "42"
      ],
      "answer": "6",
      "errors": {
        "3": "3 sirve, pero permite duplicar la cantidad de bolsas.",
        "12": "12 no divide 18 exactamente.",
        "42": "42 cuenta las frutas, no las bolsas iguales."
      },
      "explanation": "Los divisores comunes son 1, 2, 3 y 6. Con 6 bolsas van 3 naranjas y 4 manzanas en cada una.",
      "hint": "Busca los divisores de la cantidad menor y prueba cuáles sirven en la mayor.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Un divisor común deja resto cero en ambas cantidades. El MCD es el mayor de esos divisores."
        },
        {
          "label": "Ejemplo",
          "text": "Con 8 lápices y 12 gomas puedes armar 4 paquetes de 2 lápices y 3 gomas. Los divisores comunes son 1, 2 y 4."
        }
      ]
    },
    {
      "id": "MC-A2",
      "objectiveIds": [
        "MC-02"
      ],
      "title": "Coincidir por primera vez",
      "prompt": "Dos luces se encienden juntas y repiten cada 6 y 9 segundos. ¿Tras cuántos segundos volverán a coincidir por primera vez?",
      "options": [
        "3",
        "15",
        "54",
        "18"
      ],
      "answer": "18",
      "errors": {
        "3": "3 divide los periodos, pero ninguna luz ha repetido aún.",
        "15": "15 suma los periodos y no es múltiplo de 6.",
        "54": "54 es una coincidencia posterior."
      },
      "explanation": "Los múltiplos 6, 12, 18 y 9, 18 coinciden primero en 18.",
      "hint": "Escribe los tiempos de cada ciclo a partir de su primera repetición.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "El mínimo común múltiplo o MCM es el primer múltiplo positivo compartido. El MCD multiplicado por el MCM da el producto de ambos enteros positivos."
        },
        {
          "label": "Ejemplo",
          "text": "Para 4 y 6 minutos, las listas 4, 8, 12 y 6, 12 coinciden en 12. El MCD es 2 y 24 entre 2 da 12."
        }
      ]
    },
    {
      "id": "MC-A3",
      "objectiveIds": [
        "MC-03"
      ],
      "title": "Superar un límite",
      "prompt": "Dos alarmas parten juntas y suenan cada 4 y 10 minutos. ¿En qué minuto desde el inicio coinciden por primera vez después del minuto 35?",
      "options": [
        "20",
        "40",
        "35",
        "60"
      ],
      "answer": "40",
      "errors": {
        "20": "20 es anterior a la llegada.",
        "35": "35 no es múltiplo de 4 ni de 10.",
        "60": "60 omite la coincidencia en 40."
      },
      "explanation": "El MCM es 20. La lista 20, 40, 60 supera por primera vez 35 en 40.",
      "hint": "Marca el límite en la lista de coincidencias. Descarta también la igualdad.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Calcula el periodo común y busca su primer múltiplo mayor que el límite. Si el límite coincide con un evento, avanza otro periodo."
        },
        {
          "label": "Ejemplo",
          "text": "Con ciclos de 3 y 5 minutos hay coincidencias en 15, 30 y 45. Tras el minuto 30 la primera es 45."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "Repartir al máximo",
      "text": "Un divisor común deja resto cero en ambas cantidades. El MCD es el mayor de esos divisores."
    },
    {
      "label": "Coincidir por primera vez",
      "text": "El mínimo común múltiplo o MCM es el primer múltiplo positivo compartido. El MCD multiplicado por el MCM da el producto de ambos enteros positivos."
    },
    {
      "label": "Superar un límite",
      "text": "Calcula el periodo común y busca su primer múltiplo mayor que el límite. Si el límite coincide con un evento, avanza otro periodo."
    }
  ],
  "transfer": [
    {
      "id": "MC-T1",
      "objectiveIds": [
        "MC-01"
      ],
      "title": "Caso nuevo · Repartir al máximo",
      "prompt": "Dos listones de 20 y 30 cm se cortan en piezas iguales sin desperdicio. ¿Cuál es la longitud máxima en cm?",
      "options": [
        "5",
        "20",
        "10",
        "60"
      ],
      "answer": "10",
      "errors": {
        "5": "5 permite usar piezas más largas.",
        "20": "Con 20 queda un resto de 10 en el segundo listón.",
        "60": "60 supera la longitud de cada listón."
      },
      "explanation": "Los divisores comunes son 1, 2, 5 y 10. Con 10 cm se obtienen dos piezas de un listón y tres del otro."
    },
    {
      "id": "MC-T2",
      "objectiveIds": [
        "MC-02"
      ],
      "title": "Caso nuevo · Coincidir por primera vez",
      "prompt": "Dos rutas de autobús salen juntas y repiten cada 8 y 12 minutos. ¿Cuántos minutos faltan para la siguiente salida conjunta?",
      "options": [
        "24",
        "4",
        "20",
        "48"
      ],
      "answer": "24",
      "errors": {
        "4": "4 divide los dos intervalos.",
        "20": "20 suma intervalos sin comprobar coincidencia.",
        "48": "48 es la segunda coincidencia positiva."
      },
      "explanation": "Las salidas a los 8, 16 y 24 minutos y a los 12 y 24 coinciden primero en 24."
    },
    {
      "id": "MC-T3",
      "objectiveIds": [
        "MC-03"
      ],
      "title": "Caso nuevo · Superar un límite",
      "prompt": "Dos satélites dan una señal simultánea al iniciar y repiten cada 6 y 8 horas. ¿En qué hora desde el inicio coinciden por primera vez después de la hora 48?",
      "options": [
        "24",
        "48",
        "96",
        "72"
      ],
      "answer": "72",
      "errors": {
        "24": "24 es el periodo, anterior al límite.",
        "48": "48 es el propio límite.",
        "96": "96 omite la coincidencia anterior."
      },
      "explanation": "El MCM es 24. La coincidencia en 48 no es posterior al límite. La siguiente ocurre en 72."
    }
  ]
};
