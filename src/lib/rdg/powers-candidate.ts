import type { ReviewRoute } from "@/components/review/SharedReview";
export const POWERS_REVIEW: ReviewRoute = {
  "context": "Matemáticas · Aritmética",
  "title": "Potencias",
  "intro": "¿Cuándo se suman los exponentes y cuándo se multiplican? Prueba primero con factores escritos y comprueba tu decisión en otro contexto.",
  "lessons": [
    {
      "id": "PT-A1",
      "objectiveIds": [
        "PT-01"
      ],
      "title": "Contar factores",
      "prompt": "Eleva 4 al cubo y suma 2 al resultado. ¿Qué valor obtienes?",
      "options": [
        "14",
        "66",
        "64",
        "216"
      ],
      "answer": "66",
      "errors": {
        "14": "Multiplicaste la base por el exponente en lugar de repetir la base.",
        "64": "Calculaste la potencia, pero falta sumar dos.",
        "216": "Sumaste dos a la base antes de elevarla."
      },
      "explanation": "4 × 4 × 4 = 64. Al añadir 2 obtienes 66.",
      "hint": "Escribe un factor por cada unidad del exponente.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "El exponente indica cuántos factores iguales a la base se multiplican. Suma cualquier término exterior solo después de multiplicar."
        },
        {
          "label": "Ejemplo",
          "text": "En un cuadrado de lado 5 hay 5 filas de 5 unidades. El cuadrado de 5 vale 25. Si se añaden 2 unidades fuera, hay 27."
        }
      ]
    },
    {
      "id": "PT-A2",
      "objectiveIds": [
        "PT-02"
      ],
      "title": "Encadenar productos",
      "prompt": "Multiplica dos potencias de base 2 con exponentes 3 y 2. ¿Cuánto vale el producto?",
      "options": [
        "12",
        "64",
        "32",
        "5"
      ],
      "answer": "32",
      "errors": {
        "12": "Sumaste los valores de las dos potencias.",
        "64": "Multiplicaste los exponentes como si fueran potencias anidadas.",
        "5": "Hallaste el exponente, aún falta calcular la potencia."
      },
      "explanation": "Hay cinco factores de 2. Los grupos valen 8 y 4, cuyo producto es 32.",
      "hint": "Cuenta los factores de los dos grupos antes de multiplicar.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Para multiplicar potencias de igual base, conserva la base y suma los exponentes. Cada etapa añade factores."
        },
        {
          "label": "Ejemplo",
          "text": "El cuadrado de 3 por el cubo de 3 reúne cinco factores de 3. El resultado es 243."
        }
      ]
    },
    {
      "id": "PT-A3",
      "objectiveIds": [
        "PT-03"
      ],
      "title": "Deshacer grupos",
      "prompt": "Eleva el cuadrado de 3 al cubo y divide entre 3. ¿Cuál es el resultado?",
      "options": [
        "729",
        "81",
        "27",
        "243"
      ],
      "answer": "243",
      "errors": {
        "729": "Falta dividir entre la base.",
        "81": "Sumaste los exponentes de la potencia anidada antes de restar uno.",
        "27": "Calculaste el cubo de tres sin partir del cuadrado ni dividir al final."
      },
      "explanation": "El cuadrado vale 9. El cubo de 9 es 729. Al dividir entre 3 quedan 243.",
      "hint": "Cuenta los factores antes de cancelar los del divisor.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Para elevar una potencia a otra, multiplica exponentes. Al dividir por una potencia de la misma base no nula, resta el exponente del divisor."
        },
        {
          "label": "Ejemplo",
          "text": "El cubo del cuadrado de 2 reúne seis factores de 2. Dividirlo entre el cuadrado de 2 cancela dos factores y quedan cuatro. El resultado es 16."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "PT-T1",
      "objectiveIds": [
        "PT-01"
      ],
      "title": "Piezas en el espacio",
      "prompt": "Un cubo tiene 3 piezas por arista. Hay además 5 piezas sueltas. ¿Cuántas piezas hay?",
      "options": [
        "32",
        "14",
        "27",
        "512"
      ],
      "answer": "32",
      "errors": {
        "14": "Contaste una sola capa y las piezas sueltas.",
        "27": "Omitiste las piezas sueltas.",
        "512": "Las piezas sueltas no aumentan la longitud de cada arista."
      },
      "explanation": "Cada capa tiene 9 piezas y hay tres capas. Las 27 del cubo y las 5 sueltas suman 32."
    },
    {
      "id": "PT-T2",
      "objectiveIds": [
        "PT-02"
      ],
      "title": "Etapas de una señal",
      "prompt": "Una señal se triplica en cada etapa. Pasa por 2 etapas y luego por otras 2. Si empieza en una unidad, ¿con cuántas termina?",
      "options": [
        "18",
        "81",
        "12",
        "9"
      ],
      "answer": "81",
      "errors": {
        "18": "Sumaste las intensidades de dos tramos aislados.",
        "12": "Sumaste tres por etapa sin triplicar lo acumulado.",
        "9": "Solo aplicaste dos etapas."
      },
      "explanation": "Tras las primeras dos etapas hay 9 unidades. Dos etapas más multiplican ese valor por 9 y dan 81."
    },
    {
      "id": "PT-T3",
      "objectiveIds": [
        "PT-03"
      ],
      "title": "Claves binarias",
      "prompt": "Una clave tiene 3 bloques de 2 cifras binarias. Cada cifra puede ser cero o uno. Se fija la primera cifra. ¿Cuántas claves quedan?",
      "options": [
        "64",
        "16",
        "32",
        "10"
      ],
      "answer": "32",
      "errors": {
        "64": "Contaste ambas alternativas de la primera cifra.",
        "16": "Fijaste un bloque completo en vez de una cifra.",
        "10": "Multiplicaste por cinco en lugar de duplicar cinco veces."
      },
      "explanation": "Los tres bloques contienen seis cifras. Al fijar una quedan cinco posiciones libres, cada una con dos opciones. El producto es 32."
    }
  ],
  "summary": [
    {
      "label": "Contar factores",
      "text": "El exponente indica cuántos factores iguales a la base se multiplican. Suma cualquier término exterior solo después de multiplicar."
    },
    {
      "label": "Encadenar productos",
      "text": "Para multiplicar potencias de igual base, conserva la base y suma los exponentes. Cada etapa añade factores."
    },
    {
      "label": "Deshacer grupos",
      "text": "Para elevar una potencia a otra, multiplica exponentes. Al dividir por una potencia de la misma base no nula, resta el exponente del divisor."
    }
  ]
};
