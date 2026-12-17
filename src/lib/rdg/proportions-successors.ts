// Generated from the native Proportions projector. Do not edit by hand.
// Regenerate and compare in rdg-proportions-r244-activation.test.ts.
export const PROPORTIONS_SUCCESSOR_DATA = {
  "authority": "ACTIVATION_DATA_FROM_NATIVE_PROJECTOR_NO_PASS",
  "source": "qa/certification/rdg/proportions-game-candidates.mjs",
  "generated_from_checkout": "9ee7b0b19aaa6baed0860779de3b1fb356e2ba9c",
  "records": [
    {
      "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-10",
      "previous_hash": "c430c7c4a9231f3975e61401fc456b4e18bc09af7c459a1bc602cafe20918c2e",
      "candidate_hash": "1300ce89323b887c90f6d75489a9f6262c5e452142e09555aab8fd3cec1b491b",
      "objective": "PR-02",
      "lesson": "PR-A2",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-10",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "clasificar",
        "seed": 770345,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-escala-plano-a-distancia-real",
        "operation": "escala-plano-a-distancia-real",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "En un croquis de un sendero, la escala es 1:600. El tramo dibujado mide 7 cm. ¿Cuántos metros mide el tramo real?",
        "expected": "42",
        "formula": "(7 × 600) ÷ 100 = 42",
        "explanation": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
        "feedbackConcept": "La escala 1:n representa n centímetros reales por cada centímetro dibujado.",
        "oracle": {
          "kind": "escala-plano-a-distancia-real",
          "inputs": [
            600,
            7
          ],
          "answer": {
            "n": 42,
            "d": 1
          },
          "intermediate": {
            "n": 4200,
            "d": 1
          }
        },
        "options": [
          "42",
          "4200",
          "420",
          "6"
        ],
        "answerIndex": 0,
        "assertions": [
          {
            "text": "El resultado solicitado es 4200.",
            "truth": false
          },
          {
            "text": "Distancia real antes de convertir, en centímetros: 4200.",
            "truth": true
          },
          {
            "text": "Para obtener la longitud real en centímetros, se multiplica la longitud dibujada por el denominador de la escala.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "6": "Convertiste la distancia que representa un centímetro del plano.",
          "42": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
          "420": "Para pasar de centímetros a metros hay que dividir entre 100.",
          "4200": "Conservaste la distancia en centímetros."
        },
        "assertionExplanations": {
          "El resultado solicitado es 4200.": "Conservaste la distancia en centímetros.",
          "Distancia real antes de convertir, en centímetros: 4200.": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
          "Para obtener la longitud real en centímetros, se multiplica la longitud dibujada por el denominador de la escala.": "La escala 1:n representa n centímetros reales por cada centímetro dibujado."
        },
        "stepOptionExplanations": {
          "7": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
          "420": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
          "600": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros.",
          "4200": "Multiplica la longitud dibujada por la escala: 4200 cm. Divide entre 100 para expresar la distancia en metros."
        },
        "steps": [
          {
            "label": "Distancia real antes de convertir, en centímetros",
            "choices": [
              "600",
              "7",
              "420",
              "4200"
            ],
            "answerIndex": 3
          },
          {
            "label": "Resultado final",
            "choices": [
              "42",
              "4200",
              "420",
              "6"
            ],
            "answerIndex": 0
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-11",
      "previous_hash": "eb8763e21e4ab4c077f754949e517d4b365a17568a49e4a39dd2aeeadcb1cc3f",
      "candidate_hash": "adb403ed412469a468926ae6759031eac40288a11e65a5fcd2526f5b9f112e69",
      "objective": "PR-03",
      "lesson": "PR-A3",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-11",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "clasificar",
        "seed": 770476,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-proporcionalidad-inversa-trabajo-fijo",
        "operation": "proporcionalidad-inversa-trabajo-fijo",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Un equipo de 4 personas limpia un depósito en 12 horas. Si cada persona trabaja al mismo ritmo y no hay interferencia, ¿cuántas horas requiere el mismo trabajo con 6 personas?",
        "expected": "8",
        "formula": "(4 × 12) ÷ 6 = 8",
        "explanation": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
        "feedbackConcept": "Con productividad constante y sin interferencia, más personas reducen el tiempo para el mismo trabajo.",
        "oracle": {
          "kind": "proporcionalidad-inversa-trabajo-fijo",
          "inputs": [
            4,
            12,
            6
          ],
          "answer": {
            "n": 8,
            "d": 1
          },
          "intermediate": {
            "n": 48,
            "d": 1
          }
        },
        "options": [
          "12",
          "48",
          "14",
          "8"
        ],
        "answerIndex": 3,
        "assertions": [
          {
            "text": "Trabajo fijo, en horas-persona: 48.",
            "truth": true
          },
          {
            "text": "Si aumenta el número de personas y el trabajo es el mismo, el tiempo requerido aumenta.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 8.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "8": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "12": "Usaste el tiempo anterior, correspondiente al primer equipo.",
          "14": "Sumaste al tiempo la diferencia de personas. La duración disminuye al aumentar el equipo.",
          "48": "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 8.": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "Trabajo fijo, en horas-persona: 48.": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "Si aumenta el número de personas y el trabajo es el mismo, el tiempo requerido aumenta.": "Con productividad constante y sin interferencia, más personas reducen el tiempo para el mismo trabajo."
        },
        "stepOptionExplanations": {
          "12": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "16": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "48": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas.",
          "72": "El trabajo permanece fijo en 48 horas-persona. Dividirlo entre 6 personas da 8 horas."
        },
        "steps": [
          {
            "label": "Trabajo fijo, en horas-persona",
            "choices": [
              "16",
              "12",
              "48",
              "72"
            ],
            "answerIndex": 2
          },
          {
            "label": "Resultado final",
            "choices": [
              "12",
              "48",
              "14",
              "8"
            ],
            "answerIndex": 3
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-12",
      "previous_hash": "f71e042649bf447d2578439a12d302f6ae97a031fcfc79a3b732f6fd696bc8b9",
      "candidate_hash": "c5529782007abb809212e6a865807ecccfb4e798fc0897be1c039d917dfee80f",
      "objective": "PR-04",
      "lesson": "PR-A4",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-12",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "clasificar",
        "seed": 770607,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-reparto-en-razon",
        "operation": "reparto-en-razon",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se reparten 72 semillas entre el vivero Norte y el vivero Sur en razón 5:7, en ese orden. ¿Cuántas recibe el vivero Sur?",
        "expected": "42",
        "formula": "[72 ÷ (5 + 7)] × 7 = 42",
        "explanation": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
        "feedbackConcept": "El total corresponde a la suma de ambas partes de la razón.",
        "oracle": {
          "kind": "reparto-en-razon",
          "inputs": [
            72,
            5,
            7
          ],
          "answer": {
            "n": 42,
            "d": 1
          },
          "intermediate": {
            "n": 6,
            "d": 1
          }
        },
        "options": [
          "6",
          "72",
          "42",
          "30"
        ],
        "answerIndex": 2,
        "assertions": [
          {
            "text": "Para hallar el valor de una parte se usan las partes de ambos viveros.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 42.",
            "truth": true
          },
          {
            "text": "Número de semillas por cada parte de la razón: 72.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "6": "Diste el valor de una parte; el vivero Sur recibe varias.",
          "30": "Calculaste la parte del vivero Norte.",
          "42": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
          "72": "Asignaste al vivero Sur todas las semillas."
        },
        "assertionExplanations": {
          "El resultado solicitado es 42.": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
          "Número de semillas por cada parte de la razón: 72.": "Tomaste el total como valor de una sola parte.",
          "Para hallar el valor de una parte se usan las partes de ambos viveros.": "El total corresponde a la suma de ambas partes de la razón."
        },
        "stepOptionExplanations": {
          "6": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
          "12": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
          "30": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur.",
          "72": "Entre ambos viveros hay 12 partes, con 6 semillas por parte. Multiplica por las 7 partes del vivero Sur."
        },
        "steps": [
          {
            "label": "Número de semillas por cada parte de la razón",
            "choices": [
              "12",
              "6",
              "72",
              "30"
            ],
            "answerIndex": 1
          },
          {
            "label": "Resultado final",
            "choices": [
              "6",
              "72",
              "42",
              "30"
            ],
            "answerIndex": 2
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-13",
      "previous_hash": "04574d641d3b81ad4e21ec7a92cd3b38365fd79be0c0e81c6aa204127cc61b12",
      "candidate_hash": "497318b114906005991cc1a1f32980cdee710d289ff105a20f25c1c1fc73881c",
      "objective": "PR-05",
      "lesson": "PR-A5",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-13",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "clasificar",
        "seed": 770738,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-combinacion-de-tasas-por-tramos",
        "operation": "combinacion-de-tasas-por-tramos",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Una estación filtra 14 litros por minuto durante 3 minutos y después filtra 9 litros por minuto durante 4 minutos. ¿Cuántos litros filtra en total?",
        "expected": "78",
        "formula": "(14 × 3) + (9 × 4) = 78",
        "explanation": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes.",
        "feedbackConcept": "La tasa cambia. Cada duración se multiplica por la tasa de su propio tramo.",
        "oracle": {
          "kind": "combinacion-de-tasas-por-tramos",
          "inputs": [
            14,
            3,
            9,
            4
          ],
          "answer": {
            "n": 78,
            "d": 1
          },
          "intermediate": {
            "n": 42,
            "d": 1
          }
        },
        "options": [
          "63",
          "78",
          "42",
          "98"
        ],
        "answerIndex": 1,
        "assertions": [
          {
            "text": "El resultado solicitado es 42.",
            "truth": false
          },
          {
            "text": "Litros filtrados durante el primer tramo: 27.",
            "truth": false
          },
          {
            "text": "Se puede aplicar la primera tasa a toda la duración del filtrado.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "42": "Contaste solo los litros del primer tramo.",
          "63": "Aplicaste la segunda tasa también al primer tramo.",
          "78": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes.",
          "98": "Mantuviste la primera tasa durante todo el tiempo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 42.": "Contaste solo los litros del primer tramo.",
          "Litros filtrados durante el primer tramo: 27.": "Aplicaste la tasa del segundo tramo al tiempo del primero.",
          "Se puede aplicar la primera tasa a toda la duración del filtrado.": "La tasa cambia. Cada duración se multiplica por la tasa de su propio tramo."
        },
        "stepOptionExplanations": {
          "27": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes.",
          "42": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes.",
          "56": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes.",
          "98": "El primer tramo aporta 42 litros y el segundo 36. Suma ambos volúmenes."
        },
        "steps": [
          {
            "label": "Litros filtrados durante el primer tramo",
            "choices": [
              "42",
              "27",
              "56",
              "98"
            ],
            "answerIndex": 0
          },
          {
            "label": "Resultado final",
            "choices": [
              "63",
              "78",
              "42",
              "98"
            ],
            "answerIndex": 1
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-14",
      "previous_hash": "aaf98dcbf5e5e48b14ff04c3e956cc46e499abd946e22b6386f43ed1c8b47e14",
      "candidate_hash": "6936550e371c52303ae7a49871304c2aa49ca41e9d226bf8efdf779f54bcc098",
      "objective": "PR-06",
      "lesson": "PR-A6",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-clasificar-intermedio-14",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "clasificar",
        "seed": 770869,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-consolidacion-de-mezclas-por-aportes",
        "operation": "consolidacion-de-mezclas-por-aportes",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se combinan 42 L de una mezcla de pigmento y agua en razón 2:5 con 36 L de otra mezcla de pigmento y agua en razón 1:3. ¿Cuántos litros de pigmento hay en total?",
        "expected": "21",
        "formula": "42 × 2/(2+5) + 36 × 1/(1+3) = 21",
        "explanation": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
        "feedbackConcept": "La fracción de pigmento divide sus partes entre el total de partes de la primera mezcla.",
        "oracle": {
          "kind": "consolidacion-de-mezclas-por-aportes",
          "inputs": [
            42,
            2,
            5,
            36,
            1,
            3
          ],
          "answer": {
            "n": 21,
            "d": 1
          },
          "intermediate": {
            "n": 12,
            "d": 1
          }
        },
        "options": [
          "21",
          "12",
          "9",
          "78"
        ],
        "answerIndex": 0,
        "assertions": [
          {
            "text": "Litros de pigmento de la primera mezcla: 12.",
            "truth": true
          },
          {
            "text": "Para calcular cuánto pigmento hay en la primera mezcla se utiliza la suma de las partes de pigmento y agua de esa mezcla.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 21.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "9": "Contaste solo el pigmento de la segunda mezcla.",
          "12": "Contaste solo el pigmento de la primera mezcla.",
          "21": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "78": "Sumaste los volúmenes completos; ambos contienen agua."
        },
        "assertionExplanations": {
          "El resultado solicitado es 21.": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "Litros de pigmento de la primera mezcla: 12.": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "Para calcular cuánto pigmento hay en la primera mezcla se utiliza la suma de las partes de pigmento y agua de esa mezcla.": "La fracción de pigmento divide sus partes entre el total de partes de la primera mezcla."
        },
        "stepOptionExplanations": {
          "9": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "12": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "30": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes.",
          "42": "El pigmento de cada mezcla se calcula usando sus propias partes: 12 L de la primera y 9 L de la segunda. Suma los aportes."
        },
        "steps": [
          {
            "label": "Litros de pigmento de la primera mezcla",
            "choices": [
              "30",
              "9",
              "42",
              "12"
            ],
            "answerIndex": 3
          },
          {
            "label": "Resultado final",
            "choices": [
              "21",
              "12",
              "9",
              "78"
            ],
            "answerIndex": 0
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-quiz-intermedio-10",
      "previous_hash": "c19a17084666873ea35a3ec9cb08a4007c3d3b74ffae8ea37bd323f6f733e2ef",
      "candidate_hash": "8ea7dc68eda785e25c1a66d2b002a82bc52b4e3c9d8d8879479a33d27acba959",
      "objective": "PR-02",
      "lesson": "PR-A2",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-quiz-intermedio-10",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "quiz",
        "seed": 800356,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-escala-plano-a-distancia-real",
        "operation": "escala-plano-a-distancia-real",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "En un croquis de un sendero, la escala es 1:800. El tramo dibujado mide 9 cm. ¿Cuántos metros mide el tramo real?",
        "expected": "72",
        "formula": "(9 × 800) ÷ 100 = 72",
        "explanation": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
        "feedbackConcept": "La escala 1:n representa n centímetros reales por cada centímetro dibujado.",
        "oracle": {
          "kind": "escala-plano-a-distancia-real",
          "inputs": [
            800,
            9
          ],
          "answer": {
            "n": 72,
            "d": 1
          },
          "intermediate": {
            "n": 7200,
            "d": 1
          }
        },
        "options": [
          "7200",
          "720",
          "8",
          "72"
        ],
        "answerIndex": 3,
        "assertions": [
          {
            "text": "El resultado solicitado es 7200.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 720.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 72.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "8": "Convertiste la distancia que representa un centímetro del plano.",
          "72": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
          "720": "Para pasar de centímetros a metros hay que dividir entre 100.",
          "7200": "Conservaste la distancia en centímetros."
        },
        "assertionExplanations": {
          "El resultado solicitado es 72.": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
          "El resultado solicitado es 7200.": "Conservaste la distancia en centímetros.",
          "El resultado solicitado es 720.": "Para pasar de centímetros a metros hay que dividir entre 100."
        },
        "stepOptionExplanations": {
          "9": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
          "720": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
          "800": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros.",
          "7200": "Multiplica la longitud dibujada por la escala: 7200 cm. Divide entre 100 para expresar la distancia en metros."
        },
        "steps": [
          {
            "label": "Distancia real antes de convertir, en centímetros",
            "choices": [
              "9",
              "720",
              "7200",
              "800"
            ],
            "answerIndex": 2
          },
          {
            "label": "Resultado final",
            "choices": [
              "7200",
              "720",
              "8",
              "72"
            ],
            "answerIndex": 3
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-quiz-intermedio-11",
      "previous_hash": "e1d5ffdced33f5d204dfa3e23f6a212315b8c5494788a1a99585be1e9159bba1",
      "candidate_hash": "61b919bfc797c4517de86abae45d708207c93c1c06311c7bfd1e927dc06b71a5",
      "objective": "PR-03",
      "lesson": "PR-A3",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-quiz-intermedio-11",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "quiz",
        "seed": 800487,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-proporcionalidad-inversa-trabajo-fijo",
        "operation": "proporcionalidad-inversa-trabajo-fijo",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Un equipo de 6 personas limpia un depósito en 14 horas. Si cada persona trabaja al mismo ritmo y no hay interferencia, ¿cuántas horas requiere el mismo trabajo con 7 personas?",
        "expected": "12",
        "formula": "(6 × 14) ÷ 7 = 12",
        "explanation": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
        "feedbackConcept": "Con productividad constante y sin interferencia, más personas reducen el tiempo para el mismo trabajo.",
        "oracle": {
          "kind": "proporcionalidad-inversa-trabajo-fijo",
          "inputs": [
            6,
            14,
            7
          ],
          "answer": {
            "n": 12,
            "d": 1
          },
          "intermediate": {
            "n": 84,
            "d": 1
          }
        },
        "options": [
          "84",
          "15",
          "12",
          "14"
        ],
        "answerIndex": 2,
        "assertions": [
          {
            "text": "El resultado solicitado es 84.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 12.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 14.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "12": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
          "14": "Usaste el tiempo anterior, correspondiente al primer equipo.",
          "15": "Sumaste al tiempo la diferencia de personas. La duración disminuye al aumentar el equipo.",
          "84": "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 12.": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
          "El resultado solicitado es 14.": "Usaste el tiempo anterior, correspondiente al primer equipo.",
          "El resultado solicitado es 84.": "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."
        },
        "stepOptionExplanations": {
          "14": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
          "20": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
          "84": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas.",
          "98": "El trabajo permanece fijo en 84 horas-persona. Dividirlo entre 7 personas da 12 horas."
        },
        "steps": [
          {
            "label": "Trabajo fijo, en horas-persona",
            "choices": [
              "14",
              "84",
              "98",
              "20"
            ],
            "answerIndex": 1
          },
          {
            "label": "Resultado final",
            "choices": [
              "84",
              "15",
              "12",
              "14"
            ],
            "answerIndex": 2
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-quiz-intermedio-12",
      "previous_hash": "8471eb66f76d7003f287a7852def4e1c03bd75a06dd066668cb98983a74298f7",
      "candidate_hash": "05ca862526aa876d6c417b7f4b2c586934ca63685f7f9071ee1f2fd77c1fb6a7",
      "objective": "PR-04",
      "lesson": "PR-A4",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-quiz-intermedio-12",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "quiz",
        "seed": 800618,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-reparto-en-razon",
        "operation": "reparto-en-razon",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se reparten 88 semillas entre el vivero Norte y el vivero Sur en razón 3:8, en ese orden. ¿Cuántas recibe el vivero Sur?",
        "expected": "64",
        "formula": "[88 ÷ (3 + 8)] × 8 = 64",
        "explanation": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
        "feedbackConcept": "El total corresponde a la suma de ambas partes de la razón.",
        "oracle": {
          "kind": "reparto-en-razon",
          "inputs": [
            88,
            3,
            8
          ],
          "answer": {
            "n": 64,
            "d": 1
          },
          "intermediate": {
            "n": 8,
            "d": 1
          }
        },
        "options": [
          "88",
          "64",
          "24",
          "8"
        ],
        "answerIndex": 1,
        "assertions": [
          {
            "text": "El resultado solicitado es 64.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 24.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 8.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "8": "Diste el valor de una parte; el vivero Sur recibe varias.",
          "24": "Calculaste la parte del vivero Norte.",
          "64": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
          "88": "Asignaste al vivero Sur todas las semillas."
        },
        "assertionExplanations": {
          "El resultado solicitado es 64.": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
          "El resultado solicitado es 24.": "Calculaste la parte del vivero Norte.",
          "El resultado solicitado es 8.": "Diste el valor de una parte; el vivero Sur recibe varias."
        },
        "stepOptionExplanations": {
          "8": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
          "11": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
          "24": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur.",
          "88": "Entre ambos viveros hay 11 partes, con 8 semillas por parte. Multiplica por las 8 partes del vivero Sur."
        },
        "steps": [
          {
            "label": "Número de semillas por cada parte de la razón",
            "choices": [
              "8",
              "88",
              "24",
              "11"
            ],
            "answerIndex": 0
          },
          {
            "label": "Resultado final",
            "choices": [
              "88",
              "64",
              "24",
              "8"
            ],
            "answerIndex": 1
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-quiz-intermedio-13",
      "previous_hash": "1ca22e23623e78a182a54ad257603fdc35246ece416efd3b8634fa8e4aa62429",
      "candidate_hash": "d478ff1e940be11863187ecfea07ff645590c1003991e89e4ce07f391488cf6a",
      "objective": "PR-05",
      "lesson": "PR-A5",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-quiz-intermedio-13",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "quiz",
        "seed": 800749,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-combinacion-de-tasas-por-tramos",
        "operation": "combinacion-de-tasas-por-tramos",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Una estación filtra 17 litros por minuto durante 4 minutos y después filtra 12 litros por minuto durante 5 minutos. ¿Cuántos litros filtra en total?",
        "expected": "128",
        "formula": "(17 × 4) + (12 × 5) = 128",
        "explanation": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
        "feedbackConcept": "La tasa cambia. Cada duración se multiplica por la tasa de su propio tramo.",
        "oracle": {
          "kind": "combinacion-de-tasas-por-tramos",
          "inputs": [
            17,
            4,
            12,
            5
          ],
          "answer": {
            "n": 128,
            "d": 1
          },
          "intermediate": {
            "n": 68,
            "d": 1
          }
        },
        "options": [
          "128",
          "68",
          "153",
          "108"
        ],
        "answerIndex": 0,
        "assertions": [
          {
            "text": "El resultado solicitado es 68.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 153.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 128.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "68": "Contaste solo los litros del primer tramo.",
          "108": "Aplicaste la segunda tasa también al primer tramo.",
          "128": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
          "153": "Mantuviste la primera tasa durante todo el tiempo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 128.": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
          "El resultado solicitado es 68.": "Contaste solo los litros del primer tramo.",
          "El resultado solicitado es 153.": "Mantuviste la primera tasa durante todo el tiempo."
        },
        "stepOptionExplanations": {
          "48": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
          "68": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
          "85": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes.",
          "153": "El primer tramo aporta 68 litros y el segundo 60. Suma ambos volúmenes."
        },
        "steps": [
          {
            "label": "Litros filtrados durante el primer tramo",
            "choices": [
              "48",
              "85",
              "153",
              "68"
            ],
            "answerIndex": 3
          },
          {
            "label": "Resultado final",
            "choices": [
              "128",
              "68",
              "153",
              "108"
            ],
            "answerIndex": 0
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-quiz-intermedio-14",
      "previous_hash": "2f04cfc32069d653bddcedffe78395e579e1e8efbf0cee6668387b80f7119aeb",
      "candidate_hash": "2bd560654c2d878c413ed2804246bc3ae7868a9943ae662b8662c8a7d8e4ae15",
      "objective": "PR-06",
      "lesson": "PR-A6",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-quiz-intermedio-14",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "quiz",
        "seed": 800880,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-consolidacion-de-mezclas-por-aportes",
        "operation": "consolidacion-de-mezclas-por-aportes",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se combinan 48 L de una mezcla de pigmento y agua en razón 1:5 con 28 L de otra mezcla de pigmento y agua en razón 3:4. ¿Cuántos litros de pigmento hay en total?",
        "expected": "20",
        "formula": "48 × 1/(1+5) + 28 × 3/(3+4) = 20",
        "explanation": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
        "feedbackConcept": "La fracción de pigmento divide sus partes entre el total de partes de la primera mezcla.",
        "oracle": {
          "kind": "consolidacion-de-mezclas-por-aportes",
          "inputs": [
            48,
            1,
            5,
            28,
            3,
            4
          ],
          "answer": {
            "n": 20,
            "d": 1
          },
          "intermediate": {
            "n": 8,
            "d": 1
          }
        },
        "options": [
          "8",
          "12",
          "76",
          "20"
        ],
        "answerIndex": 3,
        "assertions": [
          {
            "text": "El resultado solicitado es 12.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 20.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 8.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "8": "Contaste solo el pigmento de la primera mezcla.",
          "12": "Contaste solo el pigmento de la segunda mezcla.",
          "20": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
          "76": "Sumaste los volúmenes completos; ambos contienen agua."
        },
        "assertionExplanations": {
          "El resultado solicitado es 20.": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
          "El resultado solicitado es 8.": "Contaste solo el pigmento de la primera mezcla.",
          "El resultado solicitado es 12.": "Contaste solo el pigmento de la segunda mezcla."
        },
        "stepOptionExplanations": {
          "8": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
          "12": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
          "40": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes.",
          "48": "El pigmento de cada mezcla se calcula usando sus propias partes: 8 L de la primera y 12 L de la segunda. Suma los aportes."
        },
        "steps": [
          {
            "label": "Litros de pigmento de la primera mezcla",
            "choices": [
              "12",
              "48",
              "8",
              "40"
            ],
            "answerIndex": 2
          },
          {
            "label": "Resultado final",
            "choices": [
              "8",
              "12",
              "76",
              "20"
            ],
            "answerIndex": 3
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-construir-intermedio-10",
      "previous_hash": "cbab585962b1478d4af45338ecc01511f901aea0e8142c7b000a07019b893d6c",
      "candidate_hash": "b5cb6b986823ad5d00154a65c26dd25d64c10a67267f2ce8e8da9a282decfa0c",
      "objective": "PR-02",
      "lesson": "PR-A2",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-construir-intermedio-10",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "construir",
        "seed": 830367,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-escala-plano-a-distancia-real",
        "operation": "escala-plano-a-distancia-real",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "En un croquis de un sendero, la escala es 1:300. El tramo dibujado mide 16 cm. ¿Cuántos metros mide el tramo real?",
        "expected": "48",
        "formula": "(16 × 300) ÷ 100 = 48",
        "explanation": "Multiplica la longitud dibujada por la escala: 4800 cm. Divide entre 100 para expresar la distancia en metros.",
        "feedbackConcept": "La escala 1:n representa n centímetros reales por cada centímetro dibujado.",
        "oracle": {
          "kind": "escala-plano-a-distancia-real",
          "inputs": [
            300,
            16
          ],
          "answer": {
            "n": 48,
            "d": 1
          },
          "intermediate": {
            "n": 4800,
            "d": 1
          }
        },
        "options": [
          "480",
          "3",
          "48",
          "4800"
        ],
        "answerIndex": 2,
        "assertions": [
          {
            "text": "El resultado solicitado es 480.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 48.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 4800.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "3": "Convertiste la distancia que representa un centímetro del plano.",
          "48": "Multiplica la longitud dibujada por la escala: 4800 cm. Divide entre 100 para expresar la distancia en metros.",
          "480": "Para pasar de centímetros a metros hay que dividir entre 100.",
          "4800": "Conservaste la distancia en centímetros."
        },
        "assertionExplanations": {
          "El resultado solicitado es 48.": "Multiplica la longitud dibujada por la escala: 4800 cm. Divide entre 100 para expresar la distancia en metros.",
          "El resultado solicitado es 4800.": "Conservaste la distancia en centímetros.",
          "El resultado solicitado es 480.": "Para pasar de centímetros a metros hay que dividir entre 100."
        },
        "stepOptionExplanations": {
          "16": "Conservaste los centímetros del dibujo sin aplicar la escala.",
          "300": "Usaste la escala de un centímetro dibujado para todo el tramo.",
          "480": "Dividiste entre diez antes de expresar la longitud real en centímetros.",
          "4800": "Multiplica la longitud dibujada por la escala: 4800 cm. Divide entre 100 para expresar la distancia en metros."
        },
        "steps": [
          {
            "label": "Distancia real antes de convertir, en centímetros",
            "choices": [
              "480",
              "4800",
              "300",
              "16"
            ],
            "answerIndex": 1
          },
          {
            "label": "Resultado final",
            "choices": [
              "480",
              "3",
              "48",
              "4800"
            ],
            "answerIndex": 2
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-construir-intermedio-11",
      "previous_hash": "74fcbec7cb82459977a8789f6354aae46d0aa004ca76a74898d20d488e91b808",
      "candidate_hash": "4d8fb2a524359f1e2266227e79e8c488e85f7799e68485ac3de3840800c61b92",
      "objective": "PR-03",
      "lesson": "PR-A3",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-construir-intermedio-11",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "construir",
        "seed": 830498,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-proporcionalidad-inversa-trabajo-fijo",
        "operation": "proporcionalidad-inversa-trabajo-fijo",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Un equipo de 8 personas limpia un depósito en 15 horas. Si cada persona trabaja al mismo ritmo y no hay interferencia, ¿cuántas horas requiere el mismo trabajo con 10 personas?",
        "expected": "12",
        "formula": "(8 × 15) ÷ 10 = 12",
        "explanation": "El trabajo permanece fijo en 120 horas-persona. Dividirlo entre 10 personas da 12 horas.",
        "feedbackConcept": "Con productividad constante y sin interferencia, más personas reducen el tiempo para el mismo trabajo.",
        "oracle": {
          "kind": "proporcionalidad-inversa-trabajo-fijo",
          "inputs": [
            8,
            15,
            10
          ],
          "answer": {
            "n": 12,
            "d": 1
          },
          "intermediate": {
            "n": 120,
            "d": 1
          }
        },
        "options": [
          "17",
          "12",
          "15",
          "120"
        ],
        "answerIndex": 1,
        "assertions": [
          {
            "text": "El resultado solicitado es 12.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 15.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 120.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "12": "El trabajo permanece fijo en 120 horas-persona. Dividirlo entre 10 personas da 12 horas.",
          "15": "Usaste el tiempo anterior, correspondiente al primer equipo.",
          "17": "Sumaste al tiempo la diferencia de personas. La duración disminuye al aumentar el equipo.",
          "120": "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 12.": "El trabajo permanece fijo en 120 horas-persona. Dividirlo entre 10 personas da 12 horas.",
          "El resultado solicitado es 15.": "Usaste el tiempo anterior, correspondiente al primer equipo.",
          "El resultado solicitado es 120.": "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."
        },
        "stepOptionExplanations": {
          "15": "Anotaste horas de trabajo de un equipo sin contar el número de personas.",
          "23": "Sumaste personas y horas. El trabajo se calcula como su producto.",
          "120": "El trabajo permanece fijo en 120 horas-persona. Dividirlo entre 10 personas da 12 horas.",
          "150": "Calculaste el trabajo del nuevo equipo suponiendo que tarda las horas del equipo original."
        },
        "steps": [
          {
            "label": "Trabajo fijo, en horas-persona",
            "choices": [
              "120",
              "150",
              "23",
              "15"
            ],
            "answerIndex": 0
          },
          {
            "label": "Resultado final",
            "choices": [
              "17",
              "12",
              "15",
              "120"
            ],
            "answerIndex": 1
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-construir-intermedio-12",
      "previous_hash": "feeb0c13cda9f4a7fb499d1ebd86a90ffa65db9fa925a7309410135877f52669",
      "candidate_hash": "52c9412e345b5fd5a6ea6769fad8000b73605bd6cc08c18d67bd732fec002cc6",
      "objective": "PR-04",
      "lesson": "PR-A4",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-construir-intermedio-12",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "construir",
        "seed": 830629,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-reparto-en-razon",
        "operation": "reparto-en-razon",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se reparten 90 semillas entre el vivero Norte y el vivero Sur en razón 4:6, en ese orden. ¿Cuántas recibe el vivero Sur?",
        "expected": "54",
        "formula": "[90 ÷ (4 + 6)] × 6 = 54",
        "explanation": "Entre ambos viveros hay 10 partes, con 9 semillas por parte. Multiplica por las 6 partes del vivero Sur.",
        "feedbackConcept": "El total corresponde a la suma de ambas partes de la razón.",
        "oracle": {
          "kind": "reparto-en-razon",
          "inputs": [
            90,
            4,
            6
          ],
          "answer": {
            "n": 54,
            "d": 1
          },
          "intermediate": {
            "n": 9,
            "d": 1
          }
        },
        "options": [
          "54",
          "36",
          "9",
          "90"
        ],
        "answerIndex": 0,
        "assertions": [
          {
            "text": "El resultado solicitado es 36.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 9.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 54.",
            "truth": true
          }
        ],
        "optionExplanations": {
          "9": "Diste el valor de una parte; el vivero Sur recibe varias.",
          "36": "Calculaste la parte del vivero Norte.",
          "54": "Entre ambos viveros hay 10 partes, con 9 semillas por parte. Multiplica por las 6 partes del vivero Sur.",
          "90": "Asignaste al vivero Sur todas las semillas."
        },
        "assertionExplanations": {
          "El resultado solicitado es 54.": "Entre ambos viveros hay 10 partes, con 9 semillas por parte. Multiplica por las 6 partes del vivero Sur.",
          "El resultado solicitado es 36.": "Calculaste la parte del vivero Norte.",
          "El resultado solicitado es 9.": "Diste el valor de una parte; el vivero Sur recibe varias."
        },
        "stepOptionExplanations": {
          "9": "Entre ambos viveros hay 10 partes, con 9 semillas por parte. Multiplica por las 6 partes del vivero Sur.",
          "10": "Contaste las partes de la razón. Divide las semillas entre ese número.",
          "36": "Usaste el número de semillas asignadas al vivero Norte.",
          "90": "Tomaste el total como valor de una sola parte."
        },
        "steps": [
          {
            "label": "Número de semillas por cada parte de la razón",
            "choices": [
              "90",
              "36",
              "10",
              "9"
            ],
            "answerIndex": 3
          },
          {
            "label": "Resultado final",
            "choices": [
              "54",
              "36",
              "9",
              "90"
            ],
            "answerIndex": 0
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-construir-intermedio-13",
      "previous_hash": "a67d1599ee2200ed9a255701c9febe9ab5d5a4678b6e525e657feefe80a36ced",
      "candidate_hash": "92ffdc2cfa8a2441cefcd7822b3b422ea4d306a420547fda2eee7010c93c9f86",
      "objective": "PR-05",
      "lesson": "PR-A5",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-construir-intermedio-13",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "construir",
        "seed": 830760,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-combinacion-de-tasas-por-tramos",
        "operation": "combinacion-de-tasas-por-tramos",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Una estación filtra 19 litros por minuto durante 5 minutos y después filtra 11 litros por minuto durante 6 minutos. ¿Cuántos litros filtra en total?",
        "expected": "161",
        "formula": "(19 × 5) + (11 × 6) = 161",
        "explanation": "El primer tramo aporta 95 litros y el segundo 66. Suma ambos volúmenes.",
        "feedbackConcept": "La tasa cambia. Cada duración se multiplica por la tasa de su propio tramo.",
        "oracle": {
          "kind": "combinacion-de-tasas-por-tramos",
          "inputs": [
            19,
            5,
            11,
            6
          ],
          "answer": {
            "n": 161,
            "d": 1
          },
          "intermediate": {
            "n": 95,
            "d": 1
          }
        },
        "options": [
          "95",
          "209",
          "121",
          "161"
        ],
        "answerIndex": 3,
        "assertions": [
          {
            "text": "El resultado solicitado es 209.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 161.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 95.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "95": "Contaste solo los litros del primer tramo.",
          "121": "Aplicaste la segunda tasa también al primer tramo.",
          "161": "El primer tramo aporta 95 litros y el segundo 66. Suma ambos volúmenes.",
          "209": "Mantuviste la primera tasa durante todo el tiempo."
        },
        "assertionExplanations": {
          "El resultado solicitado es 161.": "El primer tramo aporta 95 litros y el segundo 66. Suma ambos volúmenes.",
          "El resultado solicitado es 95.": "Contaste solo los litros del primer tramo.",
          "El resultado solicitado es 209.": "Mantuviste la primera tasa durante todo el tiempo."
        },
        "stepOptionExplanations": {
          "55": "Aplicaste la tasa del segundo tramo al tiempo del primero.",
          "95": "El primer tramo aporta 95 litros y el segundo 66. Suma ambos volúmenes.",
          "114": "Usaste la duración del segundo tramo con la tasa del primero.",
          "209": "Aplicaste la tasa del primer tramo durante todo el tiempo."
        },
        "steps": [
          {
            "label": "Litros filtrados durante el primer tramo",
            "choices": [
              "114",
              "209",
              "95",
              "55"
            ],
            "answerIndex": 2
          },
          {
            "label": "Resultado final",
            "choices": [
              "95",
              "209",
              "121",
              "161"
            ],
            "answerIndex": 3
          }
        ]
      }
    },
    {
      "id": "math-m3-aritmetica-proporciones-construir-intermedio-14",
      "previous_hash": "1b58d0055d779fdcc602fae803c7c49415078817335205f0788f3dbca56a6aec",
      "candidate_hash": "c6c88fb7caa5248702f147549551dbe436c8ca1f0799d8acb96c5a0299c903f0",
      "objective": "PR-06",
      "lesson": "PR-A6",
      "status": "REVIEW",
      "model": {
        "id": "math-m3-aritmetica-proporciones-construir-intermedio-14",
        "topic": "Aritmética",
        "subtopic": "Proporciones",
        "level": "intermedio",
        "mode": "construir",
        "seed": 830891,
        "reviewStatus": "editorial-draft",
        "family": "proporciones-consolidacion-de-mezclas-por-aportes",
        "operation": "consolidacion-de-mezclas-por-aportes",
        "cognitiveStage": 2,
        "source": "GUIA-PRE-U-UNAH-2026:p6",
        "visualRequirement": "none",
        "prompt": "Se combinan 60 L de una mezcla de pigmento y agua en razón 2:3 con 21 L de otra mezcla de pigmento y agua en razón 1:6. ¿Cuántos litros de pigmento hay en total?",
        "expected": "27",
        "formula": "60 × 2/(2+3) + 21 × 1/(1+6) = 27",
        "explanation": "El pigmento de cada mezcla se calcula usando sus propias partes: 24 L de la primera y 3 L de la segunda. Suma los aportes.",
        "feedbackConcept": "La fracción de pigmento divide sus partes entre el total de partes de la primera mezcla.",
        "oracle": {
          "kind": "consolidacion-de-mezclas-por-aportes",
          "inputs": [
            60,
            2,
            3,
            21,
            1,
            6
          ],
          "answer": {
            "n": 27,
            "d": 1
          },
          "intermediate": {
            "n": 24,
            "d": 1
          }
        },
        "options": [
          "3",
          "81",
          "27",
          "24"
        ],
        "answerIndex": 2,
        "assertions": [
          {
            "text": "El resultado solicitado es 27.",
            "truth": true
          },
          {
            "text": "El resultado solicitado es 24.",
            "truth": false
          },
          {
            "text": "El resultado solicitado es 3.",
            "truth": false
          }
        ],
        "optionExplanations": {
          "3": "Contaste solo el pigmento de la segunda mezcla.",
          "24": "Contaste solo el pigmento de la primera mezcla.",
          "27": "El pigmento de cada mezcla se calcula usando sus propias partes: 24 L de la primera y 3 L de la segunda. Suma los aportes.",
          "81": "Sumaste los volúmenes completos; ambos contienen agua."
        },
        "assertionExplanations": {
          "El resultado solicitado es 27.": "El pigmento de cada mezcla se calcula usando sus propias partes: 24 L de la primera y 3 L de la segunda. Suma los aportes.",
          "El resultado solicitado es 24.": "Contaste solo el pigmento de la primera mezcla.",
          "El resultado solicitado es 3.": "Contaste solo el pigmento de la segunda mezcla."
        },
        "stepOptionExplanations": {
          "3": "Calculaste el pigmento de la segunda mezcla.",
          "24": "El pigmento de cada mezcla se calcula usando sus propias partes: 24 L de la primera y 3 L de la segunda. Suma los aportes.",
          "36": "Calculaste el agua de la primera mezcla, que complementa al pigmento.",
          "60": "Usaste el volumen completo de la primera mezcla sin separar el agua."
        },
        "steps": [
          {
            "label": "Litros de pigmento de la primera mezcla",
            "choices": [
              "60",
              "24",
              "36",
              "3"
            ],
            "answerIndex": 1
          },
          {
            "label": "Resultado final",
            "choices": [
              "3",
              "81",
              "27",
              "24"
            ],
            "answerIndex": 2
          }
        ]
      }
    }
  ]
} as const;
