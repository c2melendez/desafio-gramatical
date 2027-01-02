import type { ReviewRoute } from "@/components/review/SharedReview";
export const HYPERNYMY_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Hiperonimia",
  "intro": "¿Qué palabra reúne varios ejemplos sin dejar ninguno fuera? Aprende a comprobar la relación y a elegir el término más preciso.",
  "lessons": [
    {
      "id": "HY-A1",
      "objectiveIds": [
        "HY-01"
      ],
      "title": "Reconocer la clase común",
      "prompt": "¿Qué hiperónimo reúne al clavel y a la margarita?",
      "options": [
        "Flor",
        "Pétalo",
        "Jardín",
        "Clavel"
      ],
      "answer": "Flor",
      "errors": {
        "Pétalo": "Un pétalo es parte de una flor.",
        "Jardín": "El jardín es un lugar donde crecen.",
        "Clavel": "Clavel solo nombra el primer tipo."
      },
      "explanation": "Ambos son tipos de flor.",
      "hint": "Prueba la misma categoría con ambas palabras.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Un hiperónimo nombra una clase. Prueba con cada ejemplo la frase «es un tipo de». El término específico es su hipónimo."
        },
        {
          "label": "Ejemplo",
          "text": "El tambor y el xilófono son instrumentos musicales. Cada uno es un tipo de instrumento."
        }
      ]
    },
    {
      "id": "HY-A2",
      "objectiveIds": [
        "HY-02"
      ],
      "title": "Distinguir una clase de una parte",
      "prompt": "¿Qué término incluye a la flauta y al clarinete como tipos suyos?",
      "options": [
        "Orquesta",
        "Instrumento de viento",
        "Boquilla",
        "Melodía"
      ],
      "answer": "Instrumento de viento",
      "errors": {
        "Orquesta": "La orquesta es una agrupación.",
        "Boquilla": "La boquilla es una pieza.",
        "Melodía": "La melodía se interpreta con instrumentos."
      },
      "explanation": "Ambos producen sonido mediante la vibración de una columna de aire.",
      "hint": "Distingue «es un tipo de» de «forma parte de».",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Una parte pertenece al objeto pero no es un tipo de ese objeto. Comprueba la inclusión para cada palabra por separado."
        },
        {
          "label": "Ejemplo",
          "text": "Una locomotora es un vehículo. La rueda forma parte de la locomotora, pero no es un vehículo."
        }
      ]
    },
    {
      "id": "HY-A3",
      "objectiveIds": [
        "HY-03"
      ],
      "title": "Escoger la clase común más precisa",
      "prompt": "¿Cuál es la clase más precisa que incluye al delfín y a la orca?",
      "options": [
        "Ser vivo",
        "Pez",
        "Cetáceo",
        "Animal"
      ],
      "answer": "Cetáceo",
      "errors": {
        "Ser vivo": "Ser vivo también abarca plantas.",
        "Pez": "Ambos son mamíferos.",
        "Animal": "Animal incluye también aves y reptiles."
      },
      "explanation": "Ambos son cetáceos, una clase más específica que animal o ser vivo.",
      "hint": "Comprueba primero la cobertura y luego la precisión.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Entre varias clases válidas, busca la más específica que conserve todos los casos. Descarta las que dejan fuera un ejemplo."
        },
        {
          "label": "Ejemplo",
          "text": "Un labrador y un caniche son perros y también animales. Perro conserva ambos ejemplos y da más información."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "HY-T1",
      "objectiveIds": [
        "HY-01"
      ],
      "title": "Reconocer la clase común",
      "prompt": "La lista contiene tamarindo y mango. ¿Qué categoría los reúne en la sección de alimentos?",
      "options": [
        "Semilla",
        "Huerto",
        "Mango",
        "Fruta"
      ],
      "answer": "Fruta",
      "errors": {
        "Semilla": "La semilla es una parte.",
        "Huerto": "El huerto es un lugar.",
        "Mango": "Mango excluye al tamarindo."
      },
      "explanation": "Ambos pueden consumirse como frutas."
    },
    {
      "id": "HY-T2",
      "objectiveIds": [
        "HY-02"
      ],
      "title": "Distinguir una clase de una parte",
      "prompt": "¿Qué término incluye como tipos al kayak y a la lancha?",
      "options": [
        "Remo",
        "Embarcación",
        "Muelle",
        "Motor"
      ],
      "answer": "Embarcación",
      "errors": {
        "Remo": "El remo sirve para impulsar.",
        "Muelle": "El muelle es un lugar de atraque.",
        "Motor": "El motor impulsa algunas lanchas."
      },
      "explanation": "El kayak y la lancha son medios de navegación."
    },
    {
      "id": "HY-T3",
      "objectiveIds": [
        "HY-03"
      ],
      "title": "Escoger la clase común más precisa",
      "prompt": "Para agrupar un águila y un halcón, ¿qué clase común aporta más precisión?",
      "options": [
        "Animal",
        "Ave",
        "Ave rapaz",
        "Águila"
      ],
      "answer": "Ave rapaz",
      "errors": {
        "Animal": "Animal incluye incluso reptiles.",
        "Ave": "Ave abarca especies no rapaces.",
        "Águila": "Águila excluye al halcón."
      },
      "explanation": "Ambos son aves rapaces. Esta categoría excluye aves como la paloma."
    }
  ],
  "summary": [
    {
      "label": "Reconocer la clase común",
      "text": "Un hiperónimo nombra una clase. Prueba con cada ejemplo la frase «es un tipo de». El término específico es su hipónimo."
    },
    {
      "label": "Distinguir una clase de una parte",
      "text": "Una parte pertenece al objeto pero no es un tipo de ese objeto. Comprueba la inclusión para cada palabra por separado."
    },
    {
      "label": "Escoger la clase común más precisa",
      "text": "Entre varias clases válidas, busca la más específica que conserve todos los casos. Descarta las que dejan fuera un ejemplo."
    }
  ]
};
