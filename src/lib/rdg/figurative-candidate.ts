import type { ReviewRoute } from "@/components/review/SharedReview";
export const FIGURATIVE_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Comprensión lectora",
  "title": "Lenguaje figurado",
  "intro": "Una frase puede sugerir algo distinto de su sentido literal. Lee lo que ocurre a su alrededor antes de decidir qué comunica.",
  "lessons": [
    {
      "id": "LF-A1",
      "objectiveIds": [
        "LF-01"
      ],
      "title": "De la imagen al sentido",
      "prompt": "«El salón era un horno». Los alumnos se abanicaban. ¿Qué comunica la imagen?",
      "options": [
        "Se horneaba pan",
        "Hacía mucho calor",
        "Había fuego",
        "Se sentía frío"
      ],
      "answer": "Hacía mucho calor",
      "explanation": "El gesto de abanicarse señala calor. El horno sirve para representar su intensidad.",
      "errors": {
        "Se horneaba pan": "«Se horneaba pan» no se sostiene con el relato. El gesto de abanicarse señala calor. El horno sirve para representar su intensidad.",
        "Había fuego": "«Había fuego» no se sostiene con el relato. El gesto de abanicarse señala calor. El horno sirve para representar su intensidad.",
        "Se sentía frío": "«Se sentía frío» no se sostiene con el relato. El gesto de abanicarse señala calor. El horno sirve para representar su intensidad."
      },
      "hint": "¿Qué ocurrió de verdad?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Identifica la expresión que no encaja literalmente. Sustitúyela por un sentido compatible con el hecho narrado."
        },
        {
          "label": "Ejemplo",
          "text": "«Mi mochila es una roca». Si me cuesta levantarla, la roca sugiere peso."
        }
      ]
    },
    {
      "id": "LF-A2",
      "objectiveIds": [
        "LF-02"
      ],
      "title": "El efecto de la imagen",
      "prompt": "El gato pasó sin despertar al bebé. «Era una sombra». ¿Qué destaca la comparación?",
      "options": [
        "La rapidez del bebé",
        "La oscuridad del cuarto",
        "El temor del animal",
        "El sigilo del gato"
      ],
      "answer": "El sigilo del gato",
      "explanation": "Una sombra se desplaza sin hacer ruido. Que el bebé siga dormido apoya esa lectura.",
      "errors": {
        "La rapidez del bebé": "«La rapidez del bebé» no se sostiene con el relato. Una sombra se desplaza sin hacer ruido. Que el bebé siga dormido apoya esa lectura.",
        "La oscuridad del cuarto": "«La oscuridad del cuarto» no se sostiene con el relato. Una sombra se desplaza sin hacer ruido. Que el bebé siga dormido apoya esa lectura.",
        "El temor del animal": "«El temor del animal» no se sostiene con el relato. Una sombra se desplaza sin hacer ruido. Que el bebé siga dormido apoya esa lectura."
      },
      "hint": "¿Qué rasgo de la imagen explica el detalle?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Relaciona una cualidad de la imagen con una pista del relato. Explica qué sensación o intensidad destaca."
        },
        {
          "label": "Ejemplo",
          "text": "«La lluvia tamborileaba». Los golpes repetidos sobre el techo sugieren ritmo."
        }
      ]
    },
    {
      "id": "LF-A3",
      "objectiveIds": [
        "LF-03"
      ],
      "title": "Los límites de la lectura",
      "prompt": "«Me cayó un balde de agua fría», dijo Eva al recibir una noticia que la desanimó. ¿Qué se puede afirmar?",
      "options": [
        "La noticia la decepcionó",
        "Eva se mojó la ropa",
        "Eva perdió su empleo",
        "La tristeza fue permanente"
      ],
      "answer": "La noticia la decepcionó",
      "explanation": "El desánimo explica el golpe emocional. El texto no establece su duración ni la causa concreta.",
      "errors": {
        "Eva se mojó la ropa": "«Eva se mojó la ropa» no se sostiene con el relato. El desánimo explica el golpe emocional. El texto no establece su duración ni la causa concreta.",
        "Eva perdió su empleo": "«Eva perdió su empleo» no se sostiene con el relato. El desánimo explica el golpe emocional. El texto no establece su duración ni la causa concreta.",
        "La tristeza fue permanente": "«La tristeza fue permanente» no se sostiene con el relato. El desánimo explica el golpe emocional. El texto no establece su duración ni la causa concreta."
      },
      "hint": "¿Qué dato faltaría para afirmar eso?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Separa la interpretación respaldada por el relato de lo que agrega el lector. Conserva solo lo que permite la evidencia."
        },
        {
          "label": "Ejemplo",
          "text": "«El viaje fue un suspiro». Pareció breve, pero no conocemos el número de minutos."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "De la imagen al sentido",
      "text": "Identifica la expresión que no encaja literalmente. Sustitúyela por un sentido compatible con el hecho narrado."
    },
    {
      "label": "El efecto de la imagen",
      "text": "Relaciona una cualidad de la imagen con una pista del relato. Explica qué sensación o intensidad destaca."
    },
    {
      "label": "Los límites de la lectura",
      "text": "Separa la interpretación respaldada por el relato de lo que agrega el lector. Conserva solo lo que permite la evidencia."
    }
  ],
  "transfer": [
    {
      "id": "LF-T1",
      "objectiveIds": [
        "LF-01"
      ],
      "title": "La pregunta",
      "prompt": "«La pregunta me dejó en blanco». No pude decir una palabra. ¿Qué sucedió?",
      "options": [
        "Cambié de camisa",
        "Entregué un dibujo",
        "No supe qué responder",
        "Respondí sin dudar"
      ],
      "answer": "No supe qué responder",
      "explanation": "La falta de respuesta indica un bloqueo momentáneo. El color no describe una superficie.",
      "errors": {
        "Cambié de camisa": "«Cambié de camisa» no se sostiene con el relato. La falta de respuesta indica un bloqueo momentáneo. El color no describe una superficie.",
        "Entregué un dibujo": "«Entregué un dibujo» no se sostiene con el relato. La falta de respuesta indica un bloqueo momentáneo. El color no describe una superficie.",
        "Respondí sin dudar": "«Respondí sin dudar» no se sostiene con el relato. La falta de respuesta indica un bloqueo momentáneo. El color no describe una superficie."
      }
    },
    {
      "id": "LF-T2",
      "objectiveIds": [
        "LF-02"
      ],
      "title": "Las agujas",
      "prompt": "«Las palabras de Joel eran agujas». Al oírlas, Alba se sintió herida. ¿Qué sugiere la imagen?",
      "options": [
        "La habilidad de Joel para coser",
        "El dolor que causó el comentario",
        "La alegría de Alba",
        "El volumen de la voz"
      ],
      "answer": "El dolor que causó el comentario",
      "explanation": "La punzada se asocia con el daño emocional que Alba sintió al escuchar a Joel.",
      "errors": {
        "La habilidad de Joel para coser": "«La habilidad de Joel para coser» no se sostiene con el relato. La punzada se asocia con el daño emocional que Alba sintió al escuchar a Joel.",
        "La alegría de Alba": "«La alegría de Alba» no se sostiene con el relato. La punzada se asocia con el daño emocional que Alba sintió al escuchar a Joel.",
        "El volumen de la voz": "«El volumen de la voz» no se sostiene con el relato. La punzada se asocia con el daño emocional que Alba sintió al escuchar a Joel."
      }
    },
    {
      "id": "LF-T3",
      "objectiveIds": [
        "LF-03"
      ],
      "title": "La reunión",
      "prompt": "La reunión terminó entre aplausos. «Por fin rompimos el hielo», escribió Sol tras conversar con sus compañeros. ¿Qué conclusión es prudente?",
      "options": [
        "Todos se hicieron amigos para siempre",
        "Se reunieron en invierno",
        "Se canceló la reunión",
        "Superaron la reserva inicial"
      ],
      "answer": "Superaron la reserva inicial",
      "explanation": "Comenzar a conversar sugiere que vencieron la incomodidad. Nada garantiza una amistad duradera.",
      "errors": {
        "Todos se hicieron amigos para siempre": "«Todos se hicieron amigos para siempre» no se sostiene con el relato. Comenzar a conversar sugiere que vencieron la incomodidad. Nada garantiza una amistad duradera.",
        "Se reunieron en invierno": "«Se reunieron en invierno» no se sostiene con el relato. Comenzar a conversar sugiere que vencieron la incomodidad. Nada garantiza una amistad duradera.",
        "Se canceló la reunión": "«Se canceló la reunión» no se sostiene con el relato. Comenzar a conversar sugiere que vencieron la incomodidad. Nada garantiza una amistad duradera."
      }
    }
  ]
};
