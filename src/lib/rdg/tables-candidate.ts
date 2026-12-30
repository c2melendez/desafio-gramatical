import type { ReviewRoute } from "@/components/review/SharedReview";
export const TABLES_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Estadística y probabilidad",
  "title": "Tablas y gráficas",
  "intro": "¿Qué cambia al pasar de una tabla a una gráfica? Sigue las etiquetas, comprueba la escala y decide qué cantidades comparar.",
  "lessons": [
    {
      "id": "TG-A1",
      "objectiveIds": [
        "TG-01"
      ],
      "title": "Leer filas y barras",
      "prompt": "Tabla de pasajeros por turno (mañana, tarde). Ruta A (12, 7). Ruta B (9, 6). ¿Cuántos viajaron en la ruta A?",
      "options": [
        "12",
        "19",
        "21",
        "34"
      ],
      "answer": "19",
      "errors": {
        "12": "Solo contaste el turno de la mañana.",
        "21": "Sumaste las mañanas de dos rutas.",
        "34": "Incluiste también los dos turnos de B."
      },
      "explanation": "Busca la fila A. Los dos turnos de esa ruta suman 12 + 7 = 19 pasajeros.",
      "hint": "Conserva la ruta y cambia de turno.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Lee el encabezado y la unidad. En una tabla, cruza la fila y la columna. En una gráfica, lee la altura de cada barra según la escala. Suma solo las categorías pedidas."
        },
        {
          "label": "Ejemplo",
          "text": "Tres barras de 2, 3 y 4 divisiones, a 5 personas por división, representan 10, 15 y 20 personas. Juntas suman 45."
        }
      ]
    },
    {
      "id": "TG-A2",
      "objectiveIds": [
        "TG-02"
      ],
      "title": "Conservar el orden de la resta",
      "prompt": "Las barras de ventas de lunes a miércoles indican 6, 8 y 17 libros. ¿Cuál es el saldo de los dos primeros días menos el tercero?",
      "options": [
        "3",
        "31",
        "14",
        "-3"
      ],
      "answer": "-3",
      "errors": {
        "3": "Invertiste la comparación y perdiste el signo.",
        "31": "Sumaste las tres barras en vez de comparar.",
        "14": "Falta descontar las ventas del miércoles."
      },
      "explanation": "El lunes y martes suman 6 + 8 = 14 libros. Al restar 17 se obtiene −3. El signo indica que faltan tres para igualar al miércoles.",
      "hint": "Compara primero el subtotal con el valor de referencia.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Agrupa las barras o los turnos de cada registro antes de restar. Un saldo negativo indica que el primer total es menor."
        },
        {
          "label": "Ejemplo",
          "text": "Tabla de envíos por turno. A (8, 4) y B (5, 9). A suma 12 y B suma 14. El saldo A menos B es −2."
        }
      ]
    },
    {
      "id": "TG-A3",
      "objectiveIds": [
        "TG-03"
      ],
      "title": "Corregir el registro antes de comparar",
      "prompt": "Un gráfico muestra 9, 5 y 12 pedidos de lunes a miércoles. Se quitan 2 del lunes y se agregan 3 al martes y 4 al miércoles. ¿Qué saldo queda al restar el miércoles del total de los dos primeros días?",
      "options": [
        "-1",
        "2",
        "3",
        "1"
      ],
      "answer": "-1",
      "errors": {
        "2": "Usaste las alturas iniciales sin corregir.",
        "3": "Olvidaste añadir cuatro pedidos al miércoles.",
        "1": "Cambiaste el orden de la resta final."
      },
      "explanation": "Las cantidades corregidas son 7, 8 y 16. Al comparar, 7 + 8 − 16 = −1 pedido. El incremento de la referencia reduce el saldo.",
      "hint": "Escribe una fila nueva con cada corrección antes de calcular el saldo.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Asocia cada cambio a su categoría. Actualiza solo las celdas afectadas y vuelve a calcular los totales en el orden pedido."
        },
        {
          "label": "Ejemplo",
          "text": "Si A suma 18 y B suma 15, retirar 2 de A y agregar 3 a B deja 16 frente a 18. El nuevo saldo es −2."
        }
      ]
    }
  ],
  "summary": [
    {"label":"Leer la representación","text":"En una tabla cruza fila y columna. En una gráfica identifica la categoría y multiplica las divisiones por el valor de cada una."},
    {"label":"Comparar los totales","text":"Agrupa los datos de cada conjunto y resta en el orden pedido. Un saldo negativo indica cuánto le falta al primer conjunto para igualar al segundo."},
    {"label":"Revisar los cambios","text":"Corrige solo las celdas o barras indicadas. Calcula de nuevo los totales y comprueba si el saldo cambia en la dirección esperada."}
  ],
  "transfer": [
    {
      "id": "TG-T1",
      "objectiveIds": [
        "TG-01"
      ],
      "title": "Leer una escala",
      "prompt": "En una gráfica de entradas, cada división equivale a 4 visitantes. Las barras de tres salas alcanzan 2, 5 y 3 divisiones. ¿Cuántos visitantes hay en total?",
      "options": [
        "10",
        "20",
        "40",
        "28"
      ],
      "answer": "40",
      "errors": {
        "10": "Contaste divisiones sin convertirlas en visitantes.",
        "20": "Tomaste únicamente la barra más alta.",
        "28": "Omitiste la última sala."
      },
      "explanation": "Las alturas representan 8, 20 y 12 visitantes. Juntas dan 40."
    },
    {
      "id": "TG-T2",
      "objectiveIds": [
        "TG-02"
      ],
      "title": "Comparar dos filas",
      "prompt": "Tabla de cajas (pequeñas, grandes). Bodega norte (7, 11). Bodega sur (12, 9). ¿Qué saldo resulta del total norte menos el total sur?",
      "options": [
        "-5",
        "-3",
        "3",
        "39"
      ],
      "answer": "-3",
      "errors": {
        "-5": "Comparaste solo las cajas pequeñas.",
        "3": "Restaste norte de sur.",
        "39": "Sumaste las dos filas completas."
      },
      "explanation": "Norte reúne 18 cajas y sur reúne 21. El saldo norte menos sur es 18 − 21 = −3 cajas."
    },
    {
      "id": "TG-T3",
      "objectiveIds": [
        "TG-03"
      ],
      "title": "Revisar dos filas",
      "prompt": "Tabla de viajes (mañana, tarde). Línea A (15, 6). Línea B (8, 10). Se descuentan 2 viajes de la tarde de A y se añaden 4 a la mañana de B. ¿Cuánto da A menos B tras la revisión?",
      "options": [
        "3",
        "1",
        "-1",
        "-3"
      ],
      "answer": "-3",
      "errors": {
        "3": "Usaste los totales originales.",
        "1": "Solo descontaste dos viajes de A.",
        "-1": "Solo agregaste cuatro viajes a B."
      },
      "explanation": "A pasa de 21 a 19 viajes y B de 18 a 22. Al restar 19 − 22, el saldo es −3 viajes."
    }
  ]
};
