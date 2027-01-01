import type { ReviewRoute } from "@/components/review/SharedReview";
export const MORPHOSYNTAX_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Morfosintaxis",
  "intro": "¿Quién realiza la acción cuando el sujeto aparece al final? Cambia el número del verbo y sigue la concordancia.",
  "lessons": [
    {
      "id": "MF-A1",
      "objectiveIds": [
        "MF-01"
      ],
      "title": "Distinguir clases de palabras y concordancia",
      "prompt": "Las campanas ___ al mediodía. ¿Qué verbo concuerda con el sujeto?",
      "options": [
        "Suena",
        "Suenan",
        "Sueno",
        "Suenas"
      ],
      "answer": "Suenan",
      "errors": {
        "Suena": "Es tercera persona singular.",
        "Sueno": "Se refiere a quien habla en singular.",
        "Suenas": "Corresponde a la segunda persona singular."
      },
      "explanation": "Campanas exige tercera persona del plural.",
      "hint": "Pasa el sujeto al plural y observa qué palabras cambian.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Busca la palabra que cambia de tiempo para identificar el verbo. Localiza el sustantivo y el adjetivo que lo describe. Ajusta el verbo a la persona y el número del sujeto."
        },
        {
          "label": "Ejemplo",
          "text": "Elena canta contenta. Al hablar de dos personas decimos Elena y Luis cantan contentos. El verbo y el adjetivo cambian de forma."
        }
      ]
    },
    {
      "id": "MF-A2",
      "objectiveIds": [
        "MF-02"
      ],
      "title": "Separar sujeto, verbo principal y objeto",
      "prompt": "El estuche de pinceles contiene dos lápices. ¿Qué grupo es complemento directo?",
      "options": [
        "El estuche de pinceles",
        "De pinceles",
        "Dos lápices",
        "Contiene"
      ],
      "answer": "Dos lápices",
      "errors": {
        "El estuche de pinceles": "Es el sujeto de contiene.",
        "De pinceles": "Modifica al nombre estuche.",
        "Contiene": "Es el núcleo verbal del predicado."
      },
      "explanation": "Podemos decir que el estuche los contiene.",
      "hint": "Si te piden concordancia con el núcleo, fíjate en «grupo» en «el grupo de estudiantes». El núcleo es singular aunque el complemento sea plural.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Localiza el núcleo del sujeto sin dejarte guiar por el nombre más cercano. Separa los modificadores y la subordinada. Prueba a sustituir lo entregado por lo, la, los o las."
        },
        {
          "label": "Ejemplo",
          "text": "La caja de botones ocupa un estante. El núcleo caja pide ocupa. Podemos sustituir un estante y decir que la caja lo ocupa."
        }
      ]
    },
    {
      "id": "MF-A3",
      "objectiveIds": [
        "MF-03"
      ],
      "title": "Analizar funciones con cambios de orden",
      "prompt": "A los socios les escribieron las encargadas. ¿Qué grupo es el sujeto?",
      "options": [
        "A los socios",
        "Les",
        "Avisaron",
        "Las encargadas"
      ],
      "answer": "Las encargadas",
      "errors": {
        "A los socios": "Designa a quienes reciben el mensaje.",
        "Les": "Retoma a las personas destinatarias.",
        "Avisaron": "Es el verbo conjugado de la oración."
      },
      "explanation": "Las encargadas realizan la acción. En singular diríamos que les escribió la encargada.",
      "hint": "Comprueba qué grupo concuerda con el verbo y qué parte puedes sustituir por un pronombre.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Reconstruye el orden sujeto, verbo y complementos. Distingue el objeto del destinatario, que puede retomarse con le o les. Si hay una subordinada, determina su función y luego analiza sus elementos."
        },
        {
          "label": "Ejemplo",
          "text": "Al club le escriben las socias. El grupo «las socias» concuerda con escriben. En Dijo que vendría, la subordinada completa lo dicho y se sustituye por lo."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "MF-T1",
      "objectiveIds": [
        "MF-01"
      ],
      "title": "El salto",
      "prompt": "El gato saltó ágil. ¿Qué palabra describe al gato?",
      "options": [
        "Ágil",
        "Saltó",
        "Gato",
        "El"
      ],
      "answer": "Ágil",
      "errors": {
        "Saltó": "Expresa la acción en pasado.",
        "Gato": "Nombra al animal descrito.",
        "El": "Es el artículo que acompaña al nombre."
      },
      "explanation": "Ágil expresa una cualidad del gato al saltar."
    },
    {
      "id": "MF-T2",
      "objectiveIds": [
        "MF-02"
      ],
      "title": "La vitrina",
      "prompt": "La vitrina de los trofeos ___ cerrada. ¿Qué verbo concuerda con el núcleo del sujeto?",
      "options": [
        "Están",
        "Está",
        "Estoy",
        "Estáis"
      ],
      "answer": "Está",
      "errors": {
        "Están": "Concuerda con trofeos y no con vitrina.",
        "Estoy": "Requeriría un sujeto en primera persona.",
        "Estáis": "Se refiere a una segunda persona plural."
      },
      "explanation": "Vitrina es el núcleo singular. De los trofeos solo lo modifica."
    },
    {
      "id": "MF-T3",
      "objectiveIds": [
        "MF-03"
      ],
      "title": "La crónica",
      "prompt": "La cronista afirmó que volvería. ¿Qué función cumple «que volvería»?",
      "options": [
        "Sujeto",
        "Complemento indirecto",
        "Complemento directo",
        "Atributo"
      ],
      "answer": "Complemento directo",
      "errors": {
        "Sujeto": "La cronista realiza la afirmación.",
        "Complemento indirecto": "La subordinada expresa el contenido y carece de valor de destinatario.",
        "Atributo": "Afirmó es un verbo transitivo en esta oración."
      },
      "explanation": "La cronista lo afirmó. El pronombre sustituye el contenido afirmado."
    }
  ],
  "summary": [
    {
      "label": "Distinguir clases de palabras y concordancia",
      "text": "Busca la palabra que cambia de tiempo para identificar el verbo. Localiza el sustantivo y el adjetivo que lo describe. Ajusta el verbo a la persona y el número del sujeto."
    },
    {
      "label": "Separar sujeto, verbo principal y objeto",
      "text": "Localiza el núcleo del sujeto sin dejarte guiar por el nombre más cercano. Separa los modificadores y la subordinada. Prueba a sustituir lo entregado por lo, la, los o las."
    },
    {
      "label": "Analizar funciones con cambios de orden",
      "text": "Reconstruye el orden sujeto, verbo y complementos. Distingue el objeto del destinatario, que puede retomarse con le o les. Si hay una subordinada, determina su función y luego analiza sus elementos."
    }
  ]
};
