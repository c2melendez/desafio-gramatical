import type { ReviewRoute } from "@/components/review/SharedReview";
export const BIOMOLECULES_REVIEW: ReviewRoute = {
  "context": "Ciencias Naturales · Biología",
  "title": "Biomoléculas",
  "intro": "Usa los registros para identificar funciones y reconocer los límites de cada conclusión.",
  "lessons": [
    {
      "id": "BM-A1",
      "objectiveIds": [
        "BM-01"
      ],
      "title": "Reservas y membranas",
      "prompt": "Un informe identifica glucógeno en la reserva A y fosfolípidos en la capa B. ¿Qué clasificación y función son compatibles con ambas observaciones?",
      "options": [
        "Ambas son reservas de carbohidratos.",
        "El glucógeno de A es un carbohidrato de reserva; los fosfolípidos de B son lípidos de membrana.",
        "A forma la membrana y B es la reserva.",
        "Las dos son proteínas de soporte."
      ],
      "answer": "El glucógeno de A es un carbohidrato de reserva; los fosfolípidos de B son lípidos de membrana.",
      "errors": {
        "Ambas son reservas de carbohidratos.": "Los fosfolípidos de la capa B son lípidos.",
        "A forma la membrana y B es la reserva.": "El informe sitúa la reserva en A.",
        "Las dos son proteínas de soporte.": "Ni el glucógeno ni los fosfolípidos son proteínas."
      },
      "explanation": "El almidón de una semilla y la grasa de una nuez almacenan energía, pero solo el primero es un carbohidrato. El glucógeno de A es un carbohidrato de reserva; los fosfolípidos de B son lípidos de membrana.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "La composición permite distinguir dos reservas que cumplen una función semejante."
        },
        {
          "label": "Ejemplo",
          "text": "El almidón de una semilla y la grasa de una nuez almacenan energía, pero solo el primero es un carbohidrato."
        }
      ],
      "hint": "Distingue la reserva de la capa que delimita la célula."
    },
    {
      "id": "BM-A2",
      "objectiveIds": [
        "BM-02"
      ],
      "title": "Dos funciones de las proteínas",
      "prompt": "Un registro muestra que la proteína R acelera una transformación y que la proteína S refuerza una fibra. ¿Qué función se atribuye a R y cuál a S?",
      "options": [
        "R aporta soporte y S actúa como enzima.",
        "Ambas aceleran la transformación.",
        "Ambas refuerzan la fibra.",
        "La aceleración de una transformación apoya la función enzimática de R; el refuerzo apoya la función estructural de S."
      ],
      "answer": "La aceleración de una transformación apoya la función enzimática de R; el refuerzo apoya la función estructural de S.",
      "errors": {
        "R aporta soporte y S actúa como enzima.": "Se invierten las dos observaciones.",
        "Ambas aceleran la transformación.": "No se midió aceleración con S.",
        "Ambas refuerzan la fibra.": "El registro de R describe velocidad, no resistencia."
      },
      "explanation": "Si una fibra con proteína resiste una carga que deforma el control, hay indicios de soporte. Eso no mide catálisis. La aceleración de una transformación apoya la función enzimática de R; el refuerzo apoya la función estructural de S.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Compara la formación de producto en el mismo tiempo y la resistencia a la deformación por separado."
        },
        {
          "label": "Ejemplo",
          "text": "Si una fibra con proteína resiste una carga que deforma el control, hay indicios de soporte. Eso no mide catálisis."
        }
      ],
      "hint": "Subraya qué cambia en cada comparación."
    },
    {
      "id": "BM-A3",
      "objectiveIds": [
        "BM-03"
      ],
      "title": "El alcance de una comparación",
      "prompt": "Un modelo de dos células señala que una región de ADN tiene distinto orden de componentes. No se compararon productos celulares. ¿Qué conclusión permite el registro?",
      "options": [
        "Se documenta una diferencia en la secuencia de un ácido nucleico. El efecto sobre un producto celular queda sin observar.",
        "Todos los productos son diferentes.",
        "Toda la secuencia es idéntica.",
        "Se demostró que la función celular cambia."
      ],
      "answer": "Se documenta una diferencia en la secuencia de un ácido nucleico. El efecto sobre un producto celular queda sin observar.",
      "errors": {
        "Todos los productos son diferentes.": "No se midió ningún producto.",
        "Toda la secuencia es idéntica.": "Se observó una diferencia en la región leída.",
        "Se demostró que la función celular cambia.": "Una diferencia local no determina por sí sola la función."
      },
      "explanation": "Si coinciden ocho de nueve posiciones, hay una diferencia local. Falta observar el producto para saber si cambia. Se documenta una diferencia en la secuencia de un ácido nucleico. El efecto sobre un producto celular queda sin observar.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Distingue lo que se leyó del ADN de lo que se midió en el producto celular."
        },
        {
          "label": "Ejemplo",
          "text": "Si coinciden ocho de nueve posiciones, hay una diferencia local. Falta observar el producto para saber si cambia."
        }
      ],
      "hint": "Busca qué variable quedó sin medir."
    }
  ],
  "summary": [
    {
      "label": "Reservas y membranas",
      "text": "La composición permite distinguir dos reservas que cumplen una función semejante."
    },
    {
      "label": "Dos funciones de las proteínas",
      "text": "Compara la formación de producto en el mismo tiempo y la resistencia a la deformación por separado."
    },
    {
      "label": "El alcance de una comparación",
      "text": "Distingue lo que se leyó del ADN de lo que se midió en el producto celular."
    }
  ],
  "transfer": [
    {
      "id": "BM-T1",
      "objectiveIds": [
        "BM-01"
      ],
      "title": "Dos depósitos y una envoltura",
      "prompt": "Los depósitos A y B se usan como reserva de energía. No se midió la composición de A. El análisis identificó triglicéridos en B y fosfolípidos en la envoltura C. ¿Qué clasificación admite el registro?",
      "options": [
        "A y B contienen el mismo lípido.",
        "B contiene un carbohidrato de reserva.",
        "B es una reserva lipídica y C tiene componentes lipídicos de membrana. La clase química de A queda abierta.",
        "C contiene solo proteínas."
      ],
      "answer": "B es una reserva lipídica y C tiene componentes lipídicos de membrana. La clase química de A queda abierta.",
      "errors": {
        "A y B contienen el mismo lípido.": "La composición de A se desconoce.",
        "B contiene un carbohidrato de reserva.": "Los triglicéridos son lípidos.",
        "C contiene solo proteínas.": "Se identificaron fosfolípidos en C."
      },
      "explanation": "Los triglicéridos identifican un lípido de reserva en B. Los fosfolípidos son lípidos y su ubicación en C sustenta la relación con la membrana. Ambos depósitos sirven de reserva, pero A podría contener carbohidratos o lípidos porque no se analizó su composición."
    },
    {
      "id": "BM-T2",
      "objectiveIds": [
        "BM-02"
      ],
      "title": "Producto y resistencia",
      "prompt": "En comparaciones de igual duración se midieron 4 unidades de producto sin proteína, 12 con P y 4 con Q. En otra comparación, el soporte con Q mantuvo su forma y el soporte sin Q se deformó. ¿Qué función queda respaldada para cada proteína?",
      "options": [
        "Los datos respaldan una función enzimática para P y una función estructural para Q.",
        "P y Q aceleran la transformación.",
        "Solo P da soporte.",
        "Q acelera la transformación y P da soporte."
      ],
      "answer": "Los datos respaldan una función enzimática para P y una función estructural para Q.",
      "errors": {
        "P y Q aceleran la transformación.": "Con Q se obtuvieron las mismas cuatro unidades del control.",
        "Solo P da soporte.": "La resistencia a la deformación se comprobó con Q.",
        "Q acelera la transformación y P da soporte.": "El aumento de producto se registró con P."
      },
      "explanation": "En el mismo intervalo P produce más que el control, lo que respalda la aceleración de la transformación con P. Q iguala al control en esa comparación y su presencia coincide con la conservación de la forma en la otra."
    },
    {
      "id": "BM-T3",
      "objectiveIds": [
        "BM-03"
      ],
      "title": "Las fichas del museo",
      "prompt": "Dos fichas de un museo comparan una región de ADN de dos muestras vegetales. El orden coincide en esa región. No hay datos sobre otras regiones ni sobre las hojas. ¿Qué puede afirmarse?",
      "options": [
        "Ambos genomas son idénticos.",
        "Solo coincide el tramo de ADN comparado. Faltan datos sobre otras regiones y las hojas.",
        "Las hojas tienen que ser diferentes.",
        "Ambas muestras producen la misma cantidad de proteínas."
      ],
      "answer": "Solo coincide el tramo de ADN comparado. Faltan datos sobre otras regiones y las hojas.",
      "errors": {
        "Ambos genomas son idénticos.": "Solo se comparó una región.",
        "Las hojas tienen que ser diferentes.": "No se describieron las hojas.",
        "Ambas muestras producen la misma cantidad de proteínas.": "No se cuantificó la producción de proteínas."
      },
      "explanation": "Las fichas limitan la comparación a una región. No describen el resto del ADN ni las características de hojas."
    }
  ]
};
