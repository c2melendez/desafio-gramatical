import type { ReviewRoute } from "@/components/review/SharedReview";
export const CATEGORIES_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Categorías gramaticales",
  "intro": "Una palabra puede cambiar de categoría. Prueba qué pasa si modificas el tiempo, el número o las palabras que la rodean.",
  "lessons": [
    {
      "id": "CG-A1",
      "objectiveIds": [
        "CG-01"
      ],
      "title": "Reconocer el núcleo y la acción",
      "prompt": "En «El músico practica», ¿qué categoría tiene «practica»?",
      "options": [
        "Sustantivo",
        "Verbo",
        "Adjetivo",
        "Determinante"
      ],
      "answer": "Verbo",
      "errors": {
        "Sustantivo": "El sustantivo es músico, que nombra a la persona.",
        "Adjetivo": "No atribuye una propiedad al músico.",
        "Determinante": "El determinante que presenta al músico es El."
      },
      "explanation": "Practica pasa a practicó al cambiar el tiempo. Expresa la acción del músico.",
      "hint": "Cambia el tiempo de la oración y observa qué palabra cambia.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "El sustantivo nombra y puede llevar un determinante. El verbo conjugado varía con el tiempo. Comprueba qué palabra cambia si pasas la oración al pasado."
        },
        {
          "label": "Ejemplo",
          "text": "En «El panadero amasa», el presenta a panadero, que nombra a la persona. Amasa cambia a amasó."
        }
      ]
    },
    {
      "id": "CG-A2",
      "objectiveIds": [
        "CG-02"
      ],
      "title": "Distinguir cualidad y circunstancia",
      "prompt": "En «La corredora veloz entrena diariamente», ¿qué categoría tiene «veloz»?",
      "options": [
        "Adverbio",
        "Verbo",
        "Adjetivo",
        "Sustantivo"
      ],
      "answer": "Adjetivo",
      "errors": {
        "Adverbio": "Diariamente modifica al verbo, mientras veloz cambia en plural.",
        "Verbo": "La forma que cambia de tiempo es entrena.",
        "Sustantivo": "Corredora nombra a la persona."
      },
      "explanation": "En plural decimos corredoras veloces. La concordancia revela una cualidad del nombre.",
      "hint": "Prueba el plural. ¿La palabra describe a alguien o indica cómo ocurre la acción?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "El adjetivo concuerda con el sustantivo. El adverbio puede modificar al verbo y permanece invariable cuando cambia el número del sujeto."
        },
        {
          "label": "Ejemplo",
          "text": "En «Las alumnas tranquilas leen despacio», tranquilas concuerda con alumnas. Despacio indica cómo leen y no cambia en singular."
        }
      ]
    },
    {
      "id": "CG-A3",
      "objectiveIds": [
        "CG-03"
      ],
      "title": "Interpretar la función en contexto",
      "prompt": "En «La vecina la llamó», ¿qué categoría tiene la segunda «la»?",
      "options": [
        "Determinante",
        "Preposición",
        "Conjunción",
        "Pronombre"
      ],
      "answer": "Pronombre",
      "errors": {
        "Determinante": "La primera presenta el nombre vecina.",
        "Preposición": "No introduce un término, representa a una persona.",
        "Conjunción": "No enlaza dos unidades."
      },
      "explanation": "La segunda la sustituye a la persona llamada y aparece delante del verbo.",
      "hint": "Identifica qué acompaña a la palabra marcada. ¿Introduce un nombre, enlaza o sustituye?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Un pronombre ocupa el puesto de un grupo nominal. Un determinante acompaña al sustantivo. Una preposición introduce un término y una conjunción enlaza. Compara las funciones antes de decidir."
        },
        {
          "label": "Ejemplo",
          "text": "En «La guía la conoce», la primera la presenta el nombre guía. La segunda sustituye al objeto de conoce. En «Vino con Ana pero se fue», con introduce a Ana y pero enlaza dos ideas."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "CG-T1",
      "objectiveIds": [
        "CG-01"
      ],
      "title": "Un cartel",
      "prompt": "Un cartel dice «Los talleres abren». ¿Qué categoría tiene «talleres»?",
      "options": [
        "Sustantivo",
        "Determinante",
        "Verbo",
        "Adjetivo"
      ],
      "answer": "Sustantivo",
      "errors": {
        "Determinante": "Los presenta a talleres.",
        "Verbo": "Abren es la palabra que pasa a abrieron.",
        "Adjetivo": "Talleres nombra lo que abre, no una cualidad."
      },
      "explanation": "Nombra las actividades y admite el determinante los. En singular queda el taller."
    },
    {
      "id": "CG-T2",
      "objectiveIds": [
        "CG-02"
      ],
      "title": "En la estación",
      "prompt": "En «Los trenes nuevos avanzan lentamente», ¿qué categoría tiene «lentamente»?",
      "options": [
        "Adjetivo",
        "Adverbio",
        "Sustantivo",
        "Verbo"
      ],
      "answer": "Adverbio",
      "errors": {
        "Adjetivo": "Nuevos concuerda con trenes. Lentamente se mantiene igual.",
        "Sustantivo": "Trenes es el nombre del sujeto.",
        "Verbo": "Avanzan expresa la acción."
      },
      "explanation": "Expresa cómo avanzan y no cambia en el tren avanza lentamente."
    },
    {
      "id": "CG-T3",
      "objectiveIds": [
        "CG-03"
      ],
      "title": "Dos usos de bajo",
      "prompt": "En «Bajo el toldo hay un banco bajo», ¿qué categoría tiene el primer «Bajo»?",
      "options": [
        "Adjetivo",
        "Verbo",
        "Preposición",
        "Pronombre"
      ],
      "answer": "Preposición",
      "errors": {
        "Adjetivo": "Ese análisis corresponde al segundo bajo.",
        "Verbo": "No expresa que alguien descienda. El verbo de la oración es hay.",
        "Pronombre": "No está en lugar de un grupo nominal, lo introduce."
      },
      "explanation": "Introduce el grupo el toldo para situar el banco. El segundo bajo sí describe al banco."
    }
  ],
  "summary": [
    {
      "label": "Reconocer el núcleo y la acción",
      "text": "El sustantivo nombra y puede llevar un determinante. El verbo conjugado varía con el tiempo. Comprueba qué palabra cambia si pasas la oración al pasado."
    },
    {
      "label": "Distinguir cualidad y circunstancia",
      "text": "El adjetivo concuerda con el sustantivo. El adverbio puede modificar al verbo y permanece invariable cuando cambia el número del sujeto."
    },
    {
      "label": "Interpretar la función en contexto",
      "text": "Un pronombre ocupa el puesto de un grupo nominal. Un determinante acompaña al sustantivo. Una preposición introduce un término y una conjunción enlaza. Compara las funciones antes de decidir."
    }
  ]
};
