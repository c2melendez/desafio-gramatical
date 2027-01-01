import type { ReviewRoute } from "@/components/review/SharedReview";
export const SYNONYMS_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Sinónimos y antónimos",
  "intro": "¿Puede un café estar cargado sin pesar mucho? Usa las pistas del contexto para conservar o invertir el sentido.",
  "lessons": [
    {
      "id": "SY-A1",
      "objectiveIds": [
        "SY-01"
      ],
      "title": "Reconocer semejanza y oposición",
      "prompt": "El aula es amplia y caben dos grupos. ¿Qué palabra sustituye a amplia?",
      "options": [
        "Estrecha",
        "Espaciosa",
        "Ruidosa",
        "Luminosa"
      ],
      "answer": "Espaciosa",
      "errors": {
        "Estrecha": "Invierte la idea de espacio disponible.",
        "Ruidosa": "Describe el sonido, no el tamaño.",
        "Luminosa": "Se refiere a la luz y no a la capacidad."
      },
      "explanation": "El espacio permite acomodar a ambos grupos.",
      "hint": "Busca el rasgo que se compara.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Sustituye una palabra por otra y relee la oración. Si se conserva la idea son sinónimos en ese uso. Si se invierte el mismo rasgo son antónimos."
        },
        {
          "label": "Ejemplo",
          "text": "Un aviso corto es breve. Un aviso largo expresa lo contrario en cuanto a extensión."
        }
      ]
    },
    {
      "id": "SY-A2",
      "objectiveIds": [
        "SY-02"
      ],
      "title": "Distinguir sentidos según el contexto",
      "prompt": "El café está cargado porque usaron mucho grano. ¿Qué significa cargado?",
      "options": [
        "Pesado",
        "Dulce",
        "Fuerte",
        "Caliente"
      ],
      "answer": "Fuerte",
      "errors": {
        "Pesado": "El peso corresponde a otro uso de cargado.",
        "Dulce": "No hay indicios de azúcar en el café.",
        "Caliente": "La cantidad de grano no determina la temperatura."
      },
      "explanation": "La cantidad de grano indica intensidad del sabor.",
      "hint": "Sustituye la palabra en la oración completa.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Localiza la pista que fija el significado. Una palabra cercana en otro contexto puede dejar de ser equivalente aquí. Compara cada par por separado."
        },
        {
          "label": "Ejemplo",
          "text": "Una voz grave es profunda. Un error grave es serio. La voz y el error activan sentidos distintos."
        }
      ]
    },
    {
      "id": "SY-A3",
      "objectiveIds": [
        "SY-03"
      ],
      "title": "Conservar matices al reformular",
      "prompt": "La prueba sugiere una mejora, aunque faltan datos. ¿Qué reformulación conserva la cautela?",
      "options": [
        "Garantiza una mejora",
        "Descarta una mejora",
        "Demuestra un retroceso",
        "Apunta a una mejora"
      ],
      "answer": "Apunta a una mejora",
      "errors": {
        "Garantiza una mejora": "Convierte el indicio en certeza.",
        "Descarta una mejora": "Niega la posibilidad planteada.",
        "Demuestra un retroceso": "Invierte el resultado y además lo da por seguro."
      },
      "explanation": "Apuntar a una posibilidad mantiene la incertidumbre de sugerir.",
      "hint": "Comprueba si la segunda expresión asegura más que la primera.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Compara la afirmación con cada paráfrasis. Conserva la negación, la intensidad y los límites de la afirmación. Rechaza lo que añada certeza o cambie el alcance."
        },
        {
          "label": "Ejemplo",
          "text": "Una medida podría ayudar expresa posibilidad. Una medida ayudará afirma un resultado y pierde el matiz."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "SY-T1",
      "objectiveIds": [
        "SY-01"
      ],
      "title": "Equipaje",
      "prompt": "La maleta pesa poco. ¿Qué término expresa lo contrario de ligera en este caso?",
      "options": [
        "Pesada",
        "Liviana",
        "Rápida",
        "Grande"
      ],
      "answer": "Pesada",
      "errors": {
        "Liviana": "Conserva la idea de poco peso.",
        "Rápida": "La velocidad no es el rasgo comparado.",
        "Grande": "El tamaño no determina el peso."
      },
      "explanation": "La oposición se refiere al peso."
    },
    {
      "id": "SY-T2",
      "objectiveIds": [
        "SY-02"
      ],
      "title": "Una explicación",
      "prompt": "La explicación fue clara y todos la entendieron. ¿Qué adjetivo se opone a clara en esta oración?",
      "options": [
        "Transparente",
        "Confusa",
        "Breve",
        "Pálida"
      ],
      "answer": "Confusa",
      "errors": {
        "Transparente": "Puede conservar la idea de claridad.",
        "Breve": "Una explicación breve puede entenderse.",
        "Pálida": "Alude al color y aquí importa la comprensión."
      },
      "explanation": "Entender el mensaje indica claridad de ideas. Una explicación confusa dificulta la comprensión."
    },
    {
      "id": "SY-T3",
      "objectiveIds": [
        "SY-03"
      ],
      "title": "El informe del río",
      "prompt": "El informe no descarta que el río crezca. ¿Qué expresión mantiene ese alcance?",
      "options": [
        "Confirma la crecida",
        "Excluye esa posibilidad",
        "Admite esa posibilidad",
        "Predice una sequía"
      ],
      "answer": "Admite esa posibilidad",
      "errors": {
        "Confirma la crecida": "Añade una certeza que falta en el original.",
        "Excluye esa posibilidad": "Invierte el valor de la negación.",
        "Predice una sequía": "Introduce un pronóstico diferente."
      },
      "explanation": "No descartar deja abierta la posibilidad sin asegurar el hecho."
    }
  ],
  "summary": [
    {
      "label": "Reconocer semejanza y oposición",
      "text": "Sustituye una palabra por otra y relee la oración. Si se conserva la idea son sinónimos en ese uso. Si se invierte el mismo rasgo son antónimos."
    },
    {
      "label": "Distinguir sentidos según el contexto",
      "text": "Localiza la pista que fija el significado. Una palabra cercana en otro contexto puede dejar de ser equivalente aquí. Compara cada par por separado."
    },
    {
      "label": "Conservar matices al reformular",
      "text": "Compara la afirmación con cada paráfrasis. Conserva la negación, la intensidad y los límites de la afirmación. Rechaza lo que añada certeza o cambie el alcance."
    }
  ]
};
