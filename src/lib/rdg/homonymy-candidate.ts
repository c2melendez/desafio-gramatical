import type { ReviewRoute } from "@/components/review/SharedReview";
export const HOMONYMY_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Homonimia y polisemia",
  "intro": "Una palabra, dos lecturas. ¿Qué detalle de la frase te permite elegir el sentido adecuado?",
  "lessons": [
    {
      "id": "HP-A1",
      "objectiveIds": [
        "HP-01"
      ],
      "title": "Interpretar una palabra por sus indicios",
      "prompt": "En el taller, Inés apretó la tuerca con una llave. ¿Qué es la llave?",
      "options": [
        "Código",
        "Grifo",
        "Pieza de cerradura",
        "Herramienta"
      ],
      "answer": "Herramienta",
      "errors": {
        "Código": "Un código permite acceder a datos.",
        "Grifo": "Un grifo regula el paso del agua.",
        "Pieza de cerradura": "La tuerca se ajusta sin abrir una puerta."
      },
      "explanation": "Apretar una tuerca exige una herramienta que se ajuste a ella.",
      "hint": "Busca qué se hace con el objeto.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Sustituye la palabra por un significado posible. Comprueba que la acción y los objetos conserven el sentido de la frase."
        },
        {
          "label": "Ejemplo",
          "text": "Al coser un botón, el hilo pasa por el ojo de la aguja. Aquí ojo se refiere al orificio."
        }
      ]
    },
    {
      "id": "HP-A2",
      "objectiveIds": [
        "HP-02"
      ],
      "title": "Contrastar dos usos de la misma forma",
      "prompt": "El jardinero cortó una hoja del rosal y el músico leyó una hoja de la partitura. ¿Qué par respeta el orden?",
      "options": [
        "Dos páginas",
        "Dos partes vegetales",
        "Parte vegetal y página",
        "Página y parte vegetal"
      ],
      "answer": "Parte vegetal y página",
      "errors": {
        "Página y parte vegetal": "La partitura corresponde al segundo caso.",
        "Dos páginas": "La primera hoja se corta en el jardín.",
        "Dos partes vegetales": "La segunda lleva música escrita."
      },
      "explanation": "El jardín orienta al sentido vegetal y la partitura al papel escrito.",
      "hint": "Prueba cada interpretación en ambas oraciones.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "En la polisemia, una palabra tiene varios sentidos relacionados. En la homonimia, palabras distintas coinciden en su forma. Para comprender una frase, contrasta ambos usos sin suponer que la grafía decide el significado."
        },
        {
          "label": "Ejemplo",
          "text": "La entrada del túnel y la entrada de la casa permiten el paso. En cambio, una entrada de cine es el billete de acceso."
        }
      ]
    },
    {
      "id": "HP-A3",
      "objectiveIds": [
        "HP-03"
      ],
      "title": "Justificar una lectura y descartar otra",
      "prompt": "En una crónica se lee que la sala aplaudió de pie. ¿Qué dato permite interpretar «sala» como el público?",
      "options": [
        "El precio del boleto",
        "La acción de aplaudir",
        "El tamaño del recinto",
        "La hora de la función"
      ],
      "answer": "La acción de aplaudir",
      "errors": {
        "El tamaño del recinto": "La capacidad no identifica al agente.",
        "La hora de la función": "El horario no determina quién actúa.",
        "El precio del boleto": "El precio no permite atribuir la acción."
      },
      "explanation": "Solo las personas presentes pueden ponerse de pie y aplaudir.",
      "hint": "Comprueba qué dato perdería sentido al intercambiar las lecturas.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Identifica el ámbito del texto y comprueba qué pista excluye la segunda lectura. Si se pregunta por homonimia o polisemia, consulta las entradas y acepciones del diccionario."
        },
        {
          "label": "Ejemplo",
          "text": "En una guía de informática, la instrucción de arrastrar el ratón hasta un icono alude al dispositivo. El icono descarta la lectura zoológica."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "HP-T1",
      "objectiveIds": [
        "HP-01"
      ],
      "title": "En el taller",
      "prompt": "El mecánico cambió la bujía del motor. ¿Qué significa «motor» aquí?",
      "options": [
        "Motivo",
        "Promotor",
        "Impulso emocional",
        "Máquina"
      ],
      "answer": "Máquina",
      "errors": {
        "Motivo": "Un motivo no contiene bujías.",
        "Promotor": "Una persona no lleva esa pieza integrada.",
        "Impulso emocional": "Una emoción carece de componentes mecánicos."
      },
      "explanation": "La bujía es una pieza de una máquina de combustión."
    },
    {
      "id": "HP-T2",
      "objectiveIds": [
        "HP-02"
      ],
      "title": "La fotografía y el deporte",
      "prompt": "El fotógrafo retiró el objetivo de la cámara. La atleta cumplió su objetivo. ¿Qué sentidos aparecen en ese orden?",
      "options": [
        "Dos metas",
        "Dos lentes",
        "Lente y meta",
        "Meta y lente"
      ],
      "answer": "Lente y meta",
      "errors": {
        "Meta y lente": "La atleta cumple una meta en el segundo caso.",
        "Dos metas": "El fotógrafo cambia una pieza de su equipo.",
        "Dos lentes": "La segunda acción expresa un logro."
      },
      "explanation": "La cámara admite una lente intercambiable y la atleta alcanza un propósito."
    },
    {
      "id": "HP-T3",
      "objectiveIds": [
        "HP-03"
      ],
      "title": "La página del periódico",
      "prompt": "Un editor pidió recortar la columna para que cupiera en la página. ¿Qué indicio descarta una pieza arquitectónica?",
      "options": [
        "El artículo la",
        "El espacio en la página",
        "La palabra columna",
        "El verbo pedir"
      ],
      "answer": "El espacio en la página",
      "errors": {
        "La palabra columna": "Columna admite las dos lecturas.",
        "El verbo pedir": "Se pueden pedir cambios de ambos tipos.",
        "El artículo la": "El género gramatical coincide en ambos usos."
      },
      "explanation": "La página limita la extensión de un texto periodístico."
    }
  ],
  "summary": [
    {
      "label": "Interpretar una palabra por sus indicios",
      "text": "Sustituye la palabra por un significado posible. Comprueba que la acción y los objetos conserven el sentido de la frase."
    },
    {
      "label": "Contrastar dos usos de la misma forma",
      "text": "En la polisemia, una palabra tiene varios sentidos relacionados. En la homonimia, palabras distintas coinciden en su forma. Para comprender una frase, contrasta ambos usos sin suponer que la grafía decide el significado."
    },
    {
      "label": "Justificar una lectura y descartar otra",
      "text": "Identifica el ámbito del texto y comprueba qué pista excluye la segunda lectura. Si se pregunta por homonimia o polisemia, consulta las entradas y acepciones del diccionario."
    }
  ]
};
