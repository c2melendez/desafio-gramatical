import type { ReviewRoute } from "@/components/review/SharedReview";
export const ADEQUACY_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Gramática y semántica",
  "title": "Adecuación y referente",
  "intro": "¿Cómo cambia una petición al pasar del chat familiar a una oficina? Comprueba el trato, el propósito y a quién aluden los pronombres.",
  "lessons": [
    {
      "id": "AR-A1",
      "objectiveIds": [
        "AR-01"
      ],
      "title": "Reconocer el registro",
      "prompt": "¿Qué saludo conviene para abrir una carta formal a la decana?",
      "options": [
        "Estimada decana",
        "Hola, amiga",
        "¿Qué tal, profe?",
        "¡Ey, tú!"
      ],
      "answer": "Estimada decana",
      "errors": {
        "Hola, amiga": "Hay una confianza que no se ha indicado.",
        "¿Qué tal, profe?": "El apodo presupone trato cercano.",
        "¡Ey, tú!": "La llamada resulta demasiado familiar."
      },
      "explanation": "El cargo y el saludo cortés corresponden a una carta institucional.",
      "hint": "Fíjate en la forma de dirigirse a la otra persona.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "El registro depende de la relación entre los interlocutores y del medio. Busca marcas de trato, cortesía y cercanía."
        },
        {
          "label": "Ejemplo",
          "text": "En una carta al rector, «Le solicito una entrevista» expresa respeto. Entre amigos puede bastar «¿Nos vemos?»."
        }
      ]
    },
    {
      "id": "AR-A2",
      "objectiveIds": [
        "AR-02"
      ],
      "title": "Ajustar el mensaje al propósito",
      "prompt": "Necesitas conocer el costo de un curso. ¿Qué mensaje formal cumple el propósito?",
      "options": [
        "Agradezco el descuento.",
        "¿Podría indicarme la tarifa?",
        "Confirmo mi matrícula.",
        "¿Cuánto vale, compa?"
      ],
      "answer": "¿Podría indicarme la tarifa?",
      "errors": {
        "Agradezco el descuento.": "Da las gracias por una rebaja ya concedida.",
        "Confirmo mi matrícula.": "Confirma la inscripción sin preguntar el precio.",
        "¿Cuánto vale, compa?": "Pregunta el costo con un trato demasiado familiar."
      },
      "explanation": "La pregunta cortés solicita el importe del curso.",
      "hint": "Busca el verbo que expresa la acción necesaria.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Identifica qué debe hacer el destinatario. Una frase cortés puede cumplir otro propósito. Ordena la acción, el asunto y los detalles."
        },
        {
          "label": "Ejemplo",
          "text": "Para cambiar una cita, «Solicito otra fecha para la consulta» funciona mejor que agradecer su confirmación."
        }
      ]
    },
    {
      "id": "AR-A3",
      "objectiveIds": [
        "AR-03"
      ],
      "title": "Comprobar el referente y el sentido",
      "prompt": "La gerente envió los recibos al contador. Él los archivó. ¿A qué se refiere «los» en la segunda oración?",
      "options": [
        "La gerente",
        "El contador",
        "Los recibos",
        "La oficina"
      ],
      "answer": "Los recibos",
      "errors": {
        "La gerente": "Es femenino singular y envía los documentos.",
        "El contador": "Es el sujeto de la segunda oración.",
        "La oficina": "No se menciona ninguna oficina."
      },
      "explanation": "El contador archivó los recibos. El pronombre concuerda con el objeto plural.",
      "hint": "Prueba cada opción en el lugar del pronombre.",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Localiza el pronombre, comprueba género y número y sustituye la expresión por su antecedente. Verifica que la acción conserve su sentido."
        },
        {
          "label": "Ejemplo",
          "text": "En «El comité revisó las becas y las aprobó», el segundo «las» sustituye a «las becas». El comité realiza la acción."
        }
      ]
    }
  ],
  "transfer": [
    {
      "id": "AR-T1",
      "objectiveIds": [
        "AR-01"
      ],
      "title": "Reconocer el registro",
      "prompt": "En un chat entre amigos, ¿qué invitación usa un registro coloquial?",
      "options": [
        "Se ruega su asistencia.",
        "Queda usted invitado.",
        "Solicitamos su presencia.",
        "¿Te apuntas?"
      ],
      "answer": "¿Te apuntas?",
      "errors": {
        "Se ruega su asistencia.": "La fórmula impersonal es protocolaria.",
        "Queda usted invitado.": "El tratamiento es ceremonioso.",
        "Solicitamos su presencia.": "Es una expresión institucional."
      },
      "explanation": "El tuteo y la expresión cotidiana indican confianza."
    },
    {
      "id": "AR-T2",
      "objectiveIds": [
        "AR-02"
      ],
      "title": "Ajustar el mensaje al propósito",
      "prompt": "Debes avisar a la dirección que el laboratorio cerrará el lunes. ¿Qué escribes?",
      "options": [
        "Solicito permiso para cerrar.",
        "Informo que el lunes no habrá servicio en el laboratorio.",
        "El lunes abrimos temprano.",
        "Ojo, el lunes no abrimos."
      ],
      "answer": "Informo que el lunes no habrá servicio en el laboratorio.",
      "errors": {
        "Solicito permiso para cerrar.": "Pide autorización en vez de comunicar la decisión.",
        "El lunes abrimos temprano.": "Invierte el sentido del aviso.",
        "Ojo, el lunes no abrimos.": "El tono es de conversación informal."
      },
      "explanation": "El aviso indica el lugar, el día y la suspensión del servicio."
    },
    {
      "id": "AR-T3",
      "objectiveIds": [
        "AR-03"
      ],
      "title": "Comprobar el referente y el sentido",
      "prompt": "El editor entregó las pruebas a Julia. Ella las corrigió. ¿Qué interpretación conserva ambas referencias?",
      "options": [
        "El editor corrigió las pruebas.",
        "Julia corrigió al editor.",
        "Julia corrigió las pruebas.",
        "Las pruebas corrigieron a Julia."
      ],
      "answer": "Julia corrigió las pruebas.",
      "errors": {
        "El editor corrigió las pruebas.": "El editor no concuerda con «Ella».",
        "Julia corrigió al editor.": "El editor no concuerda con «las».",
        "Las pruebas corrigieron a Julia.": "Invierte quién realiza la acción."
      },
      "explanation": "«Ella» identifica a Julia y «las» recupera las pruebas entregadas."
    }
  ],
  "summary": [
    {
      "label": "Reconocer el registro",
      "text": "El registro depende de la relación entre los interlocutores y del medio. Busca marcas de trato, cortesía y cercanía."
    },
    {
      "label": "Ajustar el mensaje al propósito",
      "text": "Identifica qué debe hacer el destinatario. Una frase cortés puede cumplir otro propósito. Ordena la acción, el asunto y los detalles."
    },
    {
      "label": "Comprobar el referente y el sentido",
      "text": "Localiza el pronombre, comprueba género y número y sustituye la expresión por su antecedente. Verifica que la acción conserve su sentido."
    }
  ]
};
