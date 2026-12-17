import type {ReviewRoute} from "@/components/review/SharedReview";
// Isolated partial candidate; no public activation or RDG_READY.
export const GENETICS_REVIEW:ReviewRoute={
  "context": "Ciencias Naturales · Biología",
  "title": "Genética",
  "intro": "Construye relaciones y comprueba tu razonamiento mediante ejemplos originales.",
  "lessons": [
    {
      "id": "GE-A1",
      "objectiveIds": [
        "GE-01"
      ],
      "title": "ADN, gen y ARN",
      "prompt": "Una célula produce una molécula de ARN mensajero a partir de una región de su ADN. ¿Qué relación describe el proceso?",
      "options": [
        "La región de ADN se transforma físicamente en una proteína",
        "La información de la región de ADN se transcribe en ARN",
        "El ARN siempre reemplaza al ADN hereditario",
        "El cromosoma sale entero hacia el ribosoma"
      ],
      "answer": "La información de la región de ADN se transcribe en ARN",
      "explanation": "La transcripción genera ARN a partir de una plantilla de ADN; el ARN mensajero puede utilizarse en la traducción.",
      "errors": {
        "La región de ADN se transforma físicamente en una proteína": "La transcripción no convierte físicamente ADN en proteína.",
        "El ARN siempre reemplaza al ADN hereditario": "En el modelo celular el ADN sigue siendo el material hereditario.",
        "El cromosoma sale entero hacia el ribosoma": "Un cromosoma entero no se desplaza al ribosoma."
      },
      "bridge": [
        {
          "label": "Información, no sustancia",
          "text": "El ADN conserva información en una secuencia de bases. Un gen es una región funcional de ADN; los cromosomas organizan ese ADN. ARN y ADN son moléculas distintas."
        },
        {
          "label": "Cromosoma",
          "text": "Organización de ADN y proteínas."
        },
        {
          "label": "Gen",
          "text": "Región de ADN asociada a un producto funcional."
        },
        {
          "label": "Expresión",
          "text": "ADN → ARN; el ARNm puede dirigir la síntesis proteica."
        },
        {
          "label": "Ejemplo de comparación",
          "text": "En los fragmentos alineados AGCTGA y AGTTCA cambian las posiciones 3 y 5. Cuenta posiciones diferentes; no cuentes toda la longitud ni confundas una diferencia con una pérdida cromosómica."
        }
      ],
      "hint": "Distingue la molécula que sirve de plantilla del producto sintetizado."
    },
    {
      "id": "GE-A2",
      "objectiveIds": [
        "GE-02"
      ],
      "title": "Segregación y cuadro de Punnett",
      "prompt": "En una especie vegetal hipotética, R domina completamente sobre r. Se cruzan Rr × rr; los gametos son equiprobables. ¿Qué proporción esperada de descendientes es rr?",
      "options": [
        "100 %",
        "25 %",
        "50 %",
        "0 %"
      ],
      "answer": "50 %",
      "explanation": "El primer progenitor aporta r en la mitad de sus gametos; el segundo siempre aporta r. Dos de las cuatro combinaciones equiprobables son rr.",
      "errors": {
        "100 %": "El progenitor Rr también aporta R.",
        "25 %": "No es el cruce Rr × Rr.",
        "0 %": "Los dos progenitores pueden aportar r."
      },
      "bridge": [
        {
          "label": "Un alelo por gameto",
          "text": "Un individuo diploide tiene dos copias de cada gen autosómico del modelo. Un homocigoto tiene dos alelos iguales; un heterocigoto, distintos. Cada gameto recibe uno. Dominancia describe el fenotipo del heterocigoto, no qué alelo se transmite. Con codominancia se observan los dos rasgos del heterocigoto. La segregación de los alelos sigue la misma regla."
        },
        {
          "label": "Progenitor 1",
          "text": "Gametos R y r en proporción 1:1."
        },
        {
          "label": "Progenitor 2",
          "text": "Solo gametos r; se repiten para representar cuatro casillas."
        },
        {
          "label": "Combinar",
          "text": "Cada casilla representa una combinación equiprobable. En una especie hipotética, LL muestra solo líneas, LP muestra líneas y puntos, y PP muestra solo puntos. En LP × LP se obtienen LL, LP, PL y PP con igual probabilidad. Dos de las cuatro combinaciones muestran ambos rasgos, así que entre 14 descendientes se esperan 7 con líneas y puntos."
        },
        {
          "label": "Contar copias y personas",
          "text": "En un grupo de 4 MM, 3 Mm y 2 mm hay 11 copias de M distribuidas entre 7 individuos. Entre los 9 individuos, 3 son heterocigotos. Si contamos solo a quienes tienen al menos una copia de M, el denominador pasa de 9 a 7 y la fracción de heterocigotos pasa de 3/9 a 3/7."
        },
        {
          "label": "Dos genes independientes",
          "text": "MmNn × mmNn: en M, la probabilidad de mm es 1/2; en N, nn es 1/4. Si segregan independientemente, ambos recesivos tienen probabilidad 1/8. No sumes probabilidades cuando se exigen las dos condiciones."
        },
        {
          "label": "Repetir nacimientos independientes",
          "text": "En un cruce de prueba con probabilidad 1/2 de recesivo, exactamente dos recesivos en tres nacimientos pueden aparecer en tres órdenes (RRd, RdR, dRR, con R = recesivo y d = no recesivo). Cada orden tiene probabilidad (1/2)^3; total 3/8."
        }
      ],
      "hint": "Enumera los gametos posibles de cada progenitor y combina sus alelos.",
      "matrix": {
        "caption": "Cuadro de Punnett Rr × rr",
        "columns": [
          "Gametos",
          "R",
          "r"
        ],
        "rows": [
          [
            "r",
            "Rr",
            "rr"
          ],
          [
            "r",
            "Rr",
            "rr"
          ]
        ]
      }
    },
    {
      "id": "GE-A3",
      "objectiveIds": [
        "GE-03"
      ],
      "title": "Genotipo y ambiente",
      "prompt": "Dos plantas del mismo clon crecen con diferente disponibilidad de agua; una alcanza mayor altura. ¿Qué conclusión es compatible con lo observado?",
      "options": [
        "El ambiente puede influir en el fenotipo aun con genotipos iguales",
        "La planta más alta tiene necesariamente una mutación hereditaria",
        "El fenotipo depende exclusivamente de los alelos",
        "La diferencia demuestra que ambas son especies distintas"
      ],
      "answer": "El ambiente puede influir en el fenotipo aun con genotipos iguales",
      "explanation": "La disponibilidad de agua puede modificar el crecimiento sin que sea necesario un cambio de secuencia hereditaria.",
      "errors": {
        "La planta más alta tiene necesariamente una mutación hereditaria": "La diferencia de altura no demuestra mutación.",
        "El fenotipo depende exclusivamente de los alelos": "El ambiente también puede influir.",
        "La diferencia demuestra que ambas son especies distintas": "El crecimiento desigual no establece especies distintas."
      },
      "bridge": [
        {
          "label": "Una comparación controlada",
          "text": "Genotipo es la composición genética; fenotipo, el rasgo observado. Para evaluar el ambiente mantén el genotipo y cambia la condición; para evaluar una variante genética mantén las condiciones."
        },
        {
          "label": "Genotipo",
          "text": "Composición genética."
        },
        {
          "label": "Ambiente",
          "text": "Disponibilidad de recursos y condiciones."
        },
        {
          "label": "Fenotipo",
          "text": "Rasgos observables resultantes de su interacción."
        },
        {
          "label": "Contraste de respuestas",
          "text": "En un ensayo controlado P crece 2 cm con poca luz y 6 cm con más luz; Q crece 3 y 9 cm. El efecto de luz es +4 frente a +6: la respuesta depende del genotipo. Si ambas variedades se probaran con una sola luz diferente, no podría separarse la causa."
        }
      ],
      "hint": "Identifica qué característica genética se mantiene y qué condición ambiental cambia."
    },
    {
      "id": "GE-A4",
      "objectiveIds": [
        "GE-04"
      ],
      "title": "Grupo ABO",
      "prompt": "En el modelo ABO habitual, una persona tiene genotipo Iᴬi y otra ii. ¿Qué grupos sanguíneos pueden resultar en su descendencia?",
      "options": [
        "AB y B",
        "Solo AB",
        "Solo O",
        "A y O"
      ],
      "answer": "A y O",
      "explanation": "Los gametos Iᴬ o i se combinan con i: los genotipos Iᴬi e ii corresponden a grupos A y O.",
      "errors": {
        "AB y B": "No aparece el alelo Iᴮ.",
        "Solo AB": "No existe alelo Iᴮ para producir AB.",
        "Solo O": "Iᴬ también puede transmitirse."
      },
      "bridge": [
        {
          "label": "Tres alelos, cuatro grupos",
          "text": "En el modelo ABO, IᴬIᴬ e Iᴬi producen A; IᴮIᴮ e Iᴮi producen B; IᴬIᴮ produce AB e ii produce O. Iᴬ e Iᴮ son codominantes; i es recesivo. Cada progenitor aporta un alelo."
        },
        {
          "label": "Alelos",
          "text": "Iᴬ e Iᴮ se expresan conjuntamente; i es recesivo en este modelo."
        },
        {
          "label": "Gametos",
          "text": "Iᴬ o i frente a i."
        },
        {
          "label": "Resultado",
          "text": "Iᴬi → A; ii → O."
        },
        {
          "label": "Ejemplo de codominancia",
          "text": "Una persona Iᴮi puede aportar Iᴮ o i. Si se cruza con IᴬIᴬ, los descendientes previstos son IᴬIᴮ (AB) o Iᴬi (A), con igual probabilidad."
        }
      ],
      "hint": "Separa los alelos que puede aportar cada progenitor antes de identificar los fenotipos.",
      "matrix": {
        "caption": "Cruce ABO simplificado",
        "columns": [
          "Gametos",
          "Iᴬ",
          "i"
        ],
        "rows": [
          [
            "i",
            "Iᴬi (A)",
            "ii (O)"
          ],
          [
            "i",
            "Iᴬi (A)",
            "ii (O)"
          ]
        ]
      }
    },
    {
      "id": "GE-A5",
      "objectiveIds": [
        "GE-05"
      ],
      "title": "Alteraciones cromosómicas",
      "prompt": "En un modelo de cariotipo, aparece una copia adicional completa de un cromosoma. ¿Qué clase de alteración describe?",
      "options": [
        "Sustitución de una base de ADN únicamente",
        "Alteración numérica cromosómica",
        "Traducción de ARN a proteína",
        "Cambio de fenotipo por riego"
      ],
      "answer": "Alteración numérica cromosómica",
      "explanation": "Una copia cromosómica adicional cambia el número de cromosomas; no se trata de una mera sustitución de un nucleótido.",
      "errors": {
        "Sustitución de una base de ADN únicamente": "Afectaría una posición de la secuencia, no el número de cromosomas.",
        "Traducción de ARN a proteína": "La traducción es expresión genética.",
        "Cambio de fenotipo por riego": "El riego no describe un cariotipo."
      },
      "bridge": [
        {
          "label": "Tres escalas de cambio",
          "text": "Una sustitución, inserción o pérdida pequeña cambia la secuencia de ADN. Una inversión o pérdida de segmento cambia la estructura de un cromosoma. Una copia completa extra o ausente cambia el número."
        },
        {
          "label": "Nivel molecular",
          "text": "Una mutación puede alterar la secuencia de ADN."
        },
        {
          "label": "Nivel cromosómico",
          "text": "Puede haber cambios de estructura o número."
        },
        {
          "label": "Límite",
          "text": "No toda variación fenotípica prueba una alteración hereditaria."
        },
        {
          "label": "Comparar escala y evidencia",
          "text": "Si un cariotipo conserva el número total pero muestra un segmento invertido, hay alteración estructural; si únicamente se observa una diferencia de color, todavía no se demuestra una alteración genética."
        }
      ],
      "hint": "Distingue un cambio en el número de cromosomas de un cambio en una secuencia de bases."
    },
    {
      "id": "GE-A6",
      "objectiveIds": [
        "GE-06"
      ],
      "title": "ABO y factor Rh",
      "prompt": "Un modelo de tipificación informa grupo B y presencia del antígeno D del sistema Rh en los eritrocitos. ¿Cómo se expresa ese resultado?",
      "options": [
        "B−",
        "AB+",
        "B+",
        "O+"
      ],
      "answer": "B+",
      "explanation": "El grupo ABO es B y la presencia del antígeno D corresponde al Rh positivo en la tipificación habitual.",
      "errors": {
        "B−": "El signo negativo indica ausencia del antígeno D.",
        "AB+": "La información ABO es B, no AB.",
        "O+": "El grupo ABO no es O."
      },
      "bridge": [
        {
          "label": "Dos sistemas independientes en el modelo",
          "text": "ABO identifica A, B, AB u O; Rh habitual informa presencia (+) o ausencia (−) de D. Para los cruces escolares, Dd y DD se modelan como positivos y dd como negativo; no es un modelo clínico completo."
        },
        {
          "label": "Sistema ABO",
          "text": "Determina A, B, AB u O."
        },
        {
          "label": "Sistema Rh",
          "text": "La presencia de D da signo positivo en la tipificación habitual."
        },
        {
          "label": "Integración",
          "text": "Se comunican ambos resultados por separado en una etiqueta."
        },
        {
          "label": "Cruce Rh y combinación ABO/Rh",
          "text": "En el modelo IᴬIᴮ Dd × ii dd, ABO da A o B con probabilidad 1/2; Rh da positivo o negativo con probabilidad 1/2. Con segregación independiente, cada etiqueta (A+, A−, B+, B−) tiene probabilidad 1/4."
        }
      ],
      "hint": "Interpreta por separado el sistema ABO y la presencia o ausencia del antígeno D."
    },
    {
      "id": "GE-A7",
      "objectiveIds": [
        "GE-07"
      ],
      "title": "Herencia ligada al cromosoma X",
      "prompt": "En un modelo simplificado, un padre XY presenta una variante en su cromosoma X y una madre XX no la porta. ¿Qué descendencia recibe necesariamente el X paterno en el modelo?",
      "options": [
        "Los hijos XY",
        "Las hijas XX",
        "Toda la descendencia",
        "Ninguna persona descendiente"
      ],
      "answer": "Las hijas XX",
      "explanation": "Las hijas XX reciben un X de cada progenitor; los hijos XY reciben el Y paterno. Recibir la variante no garantiza por sí solo manifestar un trastorno.",
      "errors": {
        "Los hijos XY": "Los hijos XY reciben el Y paterno.",
        "Toda la descendencia": "Los hijos XY no reciben ese X.",
        "Ninguna persona descendiente": "Las hijas XX sí reciben el X paterno."
      },
      "bridge": [
        {
          "label": "Rastrea el cromosoma, luego el alelo",
          "text": "En el modelo XX/XY, el progenitor XX aporta un X y el XY aporta X o Y. Distingue recibir una variante de manifestarla; la probabilidad depende de los genotipos y las hipótesis del modelo."
        },
        {
          "label": "Genoma",
          "text": "Conjunto de información genética; incluye regiones en cromosomas."
        },
        {
          "label": "Modelo cromosómico",
          "text": "Un progenitor XY aporta X o Y; el XX aporta X."
        },
        {
          "label": "Límite",
          "text": "La transmisión de una variante no equivale a su expresión clínica."
        },
        {
          "label": "Probabilidad conjunta y condicionada",
          "text": "En un modelo con madre portadora XᴺXⁿ y padre XᴺY, cuatro combinaciones tienen igual probabilidad: XᴺXᴺ, XᴺXⁿ, XᴺY, XⁿY. Entre todos los nacimientos, XY con la variante n es 1/4; entre los XY solamente, 1/2."
        }
      ],
      "hint": "Sigue la transmisión de los cromosomas sexuales paternos en el modelo indicado."
    },
    {
      "id": "GE-A8",
      "objectiveIds": [
        "GE-08"
      ],
      "title": "Ambiente y variantes",
      "prompt": "En células de piel expuestas a radiación ultravioleta se detecta una sustitución de ADN ausente en una muestra de células germinales del mismo individuo. ¿Qué interpretación está apoyada?",
      "options": [
        "La variante somática se detectó en piel, sin evidencia de transmisión germinal",
        "El sol modifica necesariamente todos los genes del organismo",
        "El cambio demuestra que todo descendiente lo heredará",
        "La sustitución no es un cambio genético"
      ],
      "answer": "La variante somática se detectó en piel, sin evidencia de transmisión germinal",
      "explanation": "La radiación UV puede contribuir a variantes adquiridas; el dato muestra una sustitución en piel, no una transmisión hereditaria ni causalidad exclusiva.",
      "errors": {
        "El sol modifica necesariamente todos los genes del organismo": "No se observó cambio de todos los genes.",
        "El cambio demuestra que todo descendiente lo heredará": "No hay evidencia de variante en células germinales.",
        "La sustitución no es un cambio genético": "Una sustitución de ADN sí es un cambio genético."
      },
      "bridge": [
        {
          "label": "Observación, variante y transmisión",
          "text": "Un fenotipo diferente no prueba un cambio de ADN. Una variante somática se observa en tejidos corporales; una variante germinal puede transmitirse. Para demostrar transmisión, sigue la variante hasta la descendencia."
        },
        {
          "label": "Exposición",
          "text": "Algunos factores ambientales pueden favorecer alteraciones del ADN."
        },
        {
          "label": "Muestra",
          "text": "La sustitución se detecta en piel, no en la muestra germinal."
        },
        {
          "label": "Conclusión",
          "text": "Distingue daño o variante somática de herencia; no atribuyas todos los cambios al ambiente."
        },
        {
          "label": "Límite de una inferencia",
          "text": "Si se encuentra una variante en un gameto pero todavía no se ha estudiado progenie, se documenta su presencia germinal, no una transmisión ya ocurrida. Un marcador que identifica su origen parental en un descendiente sí aporta evidencia de transmisión."
        }
      ],
      "hint": "Compara el tejido donde se detectó la variante con la muestra germinal antes de inferir herencia."
    }
  ],
  "transfer": [
    {
      "id": "GE-T1",
      "objectiveIds": [
        "GE-01"
      ],
      "title": "Rastrear la información del gen",
      "prompt": "En un modelo escolar, el gen permanece en su cromosoma. Una copia temporal de su información llega a un ribosoma antes de que aparezca la proteína. ¿Qué molécula llega al ribosoma en ese paso?",
      "options": [
        "ARN mensajero",
        "ADN del gen",
        "Proteína recién sintetizada",
        "Cromosoma que contiene el gen"
      ],
      "answer": "ARN mensajero",
      "explanation": "La transcripción produce un ARN mensajero a partir del ADN. Ese ARN lleva la información al ribosoma, donde la traducción produce la proteína.",
      "errors": {
        "ADN del gen": "El ADN sirve de plantilla y permanece en el cromosoma. Al ribosoma llega la copia en ARN.",
        "Proteína recién sintetizada": "La proteína aparece después de que el ribosoma recibe y traduce el mensaje.",
        "Cromosoma que contiene el gen": "El cromosoma permanece en su lugar. Se desplaza una copia de la información del gen, no todo el cromosoma."
      }
    },
    {
      "id": "GE-T2",
      "objectiveIds": [
        "GE-02"
      ],
      "title": "Descendencia de un cruce",
      "prompt": "En una especie hipotética, B domina sobre b. Se cruzan Bb × Bb, con segregación y fecundación aleatoria. ¿Qué proporción esperada presenta el fenotipo recesivo?",
      "options": [
        "50 %",
        "75 %",
        "0 %",
        "25 %"
      ],
      "answer": "25 %",
      "explanation": "Los genotipos esperados son BB, Bb, Bb y bb. Solo bb presenta el fenotipo recesivo.",
      "errors": {
        "50 %": "Confunde heterocigotos con recesivos.",
        "75 %": "Corresponde al fenotipo dominante.",
        "0 %": "Ambos progenitores pueden aportar b."
      }
    },
    {
      "id": "GE-T3",
      "objectiveIds": [
        "GE-03"
      ],
      "title": "Distinguir evidencia y herencia",
      "prompt": "Dos esquejes clonales desarrollan distinto número de hojas bajo condiciones de luz diferentes. ¿Qué dato adicional ayudaría a probar si existe una diferencia genética?",
      "options": [
        "Una comparación de la luz recibida en los dos sitios de cultivo",
        "Una comparación directa de las secuencias de ADN relevantes",
        "Un recuento de hojas tras prolongar la exposición a luces distintas",
        "Un registro de la altura sin modificar las condiciones de luz"
      ],
      "answer": "Una comparación directa de las secuencias de ADN relevantes",
      "explanation": "Comparar secuencias relevantes aporta evidencia genética directa; el fenotipo solo puede variar por ambiente.",
      "errors": {
        "Una comparación de la luz recibida en los dos sitios de cultivo": "Medir la luz comprueba una diferencia ambiental. No permite observar si los esquejes tienen secuencias distintas.",
        "Un recuento de hojas tras prolongar la exposición a luces distintas": "Recontar hojas con luces distintas vuelve a medir un rasgo que el ambiente puede modificar.",
        "Un registro de la altura sin modificar las condiciones de luz": "Agregar la altura aporta otro rasgo observable. Sin comparar el ADN, no comprueba una diferencia genética."
      }
    },
    {
      "id": "GE-T4",
      "objectiveIds": [
        "GE-04"
      ],
      "title": "Grupos sanguíneos en la descendencia",
      "prompt": "En el modelo ABO habitual, se cruzan IᴬIᴮ × ii. ¿Qué grupos sanguíneos pueden obtenerse?",
      "options": [
        "AB y O",
        "Solo O",
        "A y B",
        "Solo AB"
      ],
      "answer": "A y B",
      "explanation": "Los gametos Iᴬ o Iᴮ se combinan siempre con i, dando Iᴬi o Iᴮi.",
      "errors": {
        "AB y O": "No puede combinarse Iᴬ con Iᴮ ni i con i.",
        "Solo O": "El primer progenitor no aporta i.",
        "Solo AB": "Cada descendiente recibe i del segundo progenitor."
      }
    },
    {
      "id": "GE-T5",
      "objectiveIds": [
        "GE-05"
      ],
      "title": "Distinguir escalas",
      "prompt": "Una muestra tiene el número habitual de cromosomas, pero se detecta una sustitución de un nucleótido en un gen. ¿Qué conclusión se sostiene?",
      "options": [
        "Secuencia con sustitución; número de cromosomas alterado.",
        "Secuencia sin sustitución; número de cromosomas habitual.",
        "Secuencia sin sustitución; número de cromosomas alterado.",
        "Secuencia con sustitución; número de cromosomas habitual."
      ],
      "answer": "Secuencia con sustitución; número de cromosomas habitual.",
      "explanation": "La sustitución cambia la secuencia; el recuento normal no excluye mutaciones moleculares.",
      "errors": {
        "Secuencia con sustitución; número de cromosomas alterado.": "La sustitución sí se detectó, pero el recuento cromosómico fue el habitual.",
        "Secuencia sin sustitución; número de cromosomas habitual.": "El recuento cromosómico fue el habitual, pero la comparación de secuencia sí detectó una sustitución.",
        "Secuencia sin sustitución; número de cromosomas alterado.": "La comparación de secuencia detectó una sustitución y el recuento cromosómico fue el habitual."
      }
    },
    {
      "id": "GE-T6",
      "objectiveIds": [
        "GE-06"
      ],
      "title": "Interpretar dos sistemas",
      "prompt": "En un ejercicio de laboratorio escolar simulado, el resultado ABO es A y no se detecta el antígeno D en la prueba Rh habitual. ¿Qué etiqueta corresponde?",
      "options": [
        "O−",
        "A+",
        "AB−",
        "A−"
      ],
      "answer": "A−",
      "explanation": "El grupo es A y la prueba Rh indica ausencia de D; ambos datos se conservan en A−.",
      "errors": {
        "O−": "El grupo ABO no es O.",
        "A+": "El signo positivo contradice la prueba D.",
        "AB−": "No se informó AB."
      }
    },
    {
      "id": "GE-T7",
      "objectiveIds": [
        "GE-07"
      ],
      "title": "Rastrear cromosomas",
      "prompt": "En un modelo XX/XY, se sigue una variante situada en el X paterno. Si nace un descendiente XY, ¿de qué progenitor recibió su cromosoma X?",
      "options": [
        "De ambos en partes iguales",
        "Del padre exclusivamente",
        "De la madre",
        "De ninguno"
      ],
      "answer": "De la madre",
      "explanation": "El cromosoma X de un descendiente XY proviene del progenitor XX en este modelo; el Y, del progenitor XY.",
      "errors": {
        "De ambos en partes iguales": "Se pregunta por el origen del cromosoma X completo.",
        "Del padre exclusivamente": "El padre aporta Y a este descendiente.",
        "De ninguno": "El cromosoma X tiene origen parental."
      }
    },
    {
      "id": "GE-T8",
      "objectiveIds": [
        "GE-08"
      ],
      "title": "Distinguir cambio y exposición",
      "prompt": "En una población de plantas sometida a un contaminante, un grupo cambia de color. No se analizó el ADN ni la descendencia. ¿Qué conclusión respeta la evidencia?",
      "options": [
        "Se observó un cambio de color. Se comprobó su transmisión.",
        "Se observó un cambio de color. Falta comprobar su transmisión.",
        "Se detectó una variante de ADN. Se comprobó su transmisión.",
        "Se detectó una variante de ADN. Falta comprobar su transmisión."
      ],
      "answer": "Se observó un cambio de color. Falta comprobar su transmisión.",
      "explanation": "El color es un fenotipo; para atribuir un cambio heredable se requieren evidencias genéticas y de transmisión. No se puede descartar ni afirmar una mutación solo con ese dato.",
      "errors": {
        "Se observó un cambio de color. Se comprobó su transmisión.": "El color cambió, pero no se examinó la descendencia para determinar si el rasgo se transmite.",
        "Se detectó una variante de ADN. Se comprobó su transmisión.": "No se examinó el ADN para identificar una variante ni la descendencia para comprobar su transmisión.",
        "Se detectó una variante de ADN. Falta comprobar su transmisión.": "La falta de datos de descendencia deja abierta la cuestión de la herencia, pero tampoco se examinó el ADN para identificar una variante."
      }
    },
    {
      "id": "GE-T9",
      "objectiveIds": [
        "GE-02"
      ],
      "title": "El registro incompleto",
      "prompt": "En un registro de 18 plantas diploides, 6 tienen genotipo NN y 7 tienen genotipo Nn. Las restantes tienen genotipo nn. ¿Cuántas copias del alelo n hay en las 18 plantas?",
      "options": [
        "12",
        "19",
        "17",
        "10"
      ],
      "answer": "17",
      "explanation": "Quedan 18 − 6 − 7 = 5 plantas nn. Cada una aporta dos copias de n y cada Nn aporta una. Las NN no aportan ninguna. En total hay 5 × 2 + 7 = 17 copias de n.",
      "errors": {
        "10": "Contaste solo las dos copias de cada planta nn. Las siete Nn también aportan una cada una.",
        "12": "Contaste las 12 plantas que tienen n. Cada planta nn aporta una segunda copia.",
        "19": "Contaste las copias de N mayúscula al sumar 6 × 2 + 7. Se pide n minúscula."
      }
    }
  ],
  "summary": [
    {
      "label": "Información",
      "text": "Cromosomas, genes, ADN y ARN."
    },
    {
      "label": "Herencia",
      "text": "Separar gametos y combinar alelos."
    },
    {
      "label": "Variación",
      "text": "Distinguir ambiente, secuencia y cromosomas."
    },
    {
      "label": "Genética humana y ambiente",
      "text": "Integra ABO/Rh, transmisión ligada a X y distinción entre variantes adquiridas y hereditarias."
    }
  ]
};
