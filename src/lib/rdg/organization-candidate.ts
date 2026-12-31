import type { ReviewRoute } from "@/components/review/SharedReview";
export const ORGANIZATION_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Redacción",
  "title": "Organización textual",
  "intro": "Lee cada grupo de oraciones. Decide qué información necesita el lector primero y qué puede concluir al final.",
  "lessons": [
    {
      "id": "OT-A1",
      "objectiveIds": [
        "OT-01"
      ],
      "title": "La secuencia de una acción",
      "prompt": "Una artesana quiere explicar el proceso. A) Pintó la pieza cocida. B) Modeló el barro. C) Coció la pieza modelada. ¿Qué orden sigue el trabajo?",
      "options": [
        "A – B – C",
        "A – C – B",
        "B – A – C",
        "B – C – A"
      ],
      "answer": "B – C – A",
      "explanation": "La forma se obtiene al modelar. La cocción requiere esa forma y la pintura espera a que la pieza esté cocida.",
      "errors": {
        "A – B – C": "Revisa el orden A – B – C. La forma se obtiene al modelar. La cocción requiere esa forma y la pintura espera a que la pieza esté cocida.",
        "A – C – B": "Revisa el orden A – C – B. La forma se obtiene al modelar. La cocción requiere esa forma y la pintura espera a que la pieza esté cocida.",
        "B – A – C": "Revisa el orden B – A – C. La forma se obtiene al modelar. La cocción requiere esa forma y la pintura espera a que la pieza esté cocida."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Una acción que utiliza el resultado de otra debe aparecer después de ella."
        },
        {
          "label": "Ejemplo",
          "text": "Se llenó un frasco. Ese frasco se selló. El envase sellado pasó al almacén. No se puede sellar después de almacenar el envase ya cerrado."
        }
      ],
      "hint": "Busca el objeto que debe existir antes de que alguien pueda usarlo."
    },
    {
      "id": "OT-A2",
      "objectiveIds": [
        "OT-02"
      ],
      "title": "Del origen al efecto",
      "prompt": "A) El hielo se derritió. B) La bebida se diluyó con el agua del deshielo. C) El vaso quedó al sol y se calentó. ¿Qué orden va de la causa al efecto final?",
      "options": [
        "B – A – C",
        "B – C – A",
        "C – A – B",
        "A – C – B"
      ],
      "answer": "C – A – B",
      "explanation": "El calentamiento explica el deshielo. El agua liberada permite explicar por qué se diluyó la bebida.",
      "errors": {
        "B – A – C": "Revisa el orden B – A – C. El calentamiento explica el deshielo. El agua liberada permite explicar por qué se diluyó la bebida.",
        "B – C – A": "Revisa el orden B – C – A. El calentamiento explica el deshielo. El agua liberada permite explicar por qué se diluyó la bebida.",
        "A – C – B": "Revisa el orden A – C – B. El calentamiento explica el deshielo. El agua liberada permite explicar por qué se diluyó la bebida."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "La causa explica el cambio intermedio. Este cambio permite entender la consecuencia final."
        },
        {
          "label": "Ejemplo",
          "text": "Se cortó la corriente. El motor se detuvo. Al detenerse dejó de bombear agua. La parada explica el último efecto."
        }
      ],
      "hint": "Pregunta qué hecho explica el siguiente, sin invertir la dirección de la causa."
    },
    {
      "id": "OT-A3",
      "objectiveIds": [
        "OT-03"
      ],
      "title": "El alcance del cierre",
      "prompt": "A) De ese grupo, doce eligieron teatro. B) El resultado solo describe a quienes participaron. C) Respondieron veinte estudiantes voluntarios. ¿Qué orden presenta la muestra, el dato y su límite?",
      "options": [
        "C – B – A",
        "C – A – B",
        "B – A – C",
        "B – C – A"
      ],
      "answer": "C – A – B",
      "explanation": "Los veinte voluntarios forman el grupo al que se refiere el dato de doce. La última frase restringe la conclusión a esas respuestas.",
      "errors": {
        "C – B – A": "Revisa el orden C – B – A. Los veinte voluntarios forman el grupo al que se refiere el dato de doce. La última frase restringe la conclusión a esas respuestas.",
        "B – A – C": "Revisa el orden B – A – C. Los veinte voluntarios forman el grupo al que se refiere el dato de doce. La última frase restringe la conclusión a esas respuestas.",
        "B – C – A": "Revisa el orden B – C – A. Los veinte voluntarios forman el grupo al que se refiere el dato de doce. La última frase restringe la conclusión a esas respuestas."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "La conclusión debe respetar los límites de la evidencia y del grupo observado."
        },
        {
          "label": "Ejemplo",
          "text": "Ocho de diez voluntarios prefieren el horario de tarde. Es una mayoría entre esos diez, pero no sabemos qué prefiere el resto de la escuela."
        }
      ],
      "hint": "Marca quiénes aportaron los datos. Comprueba a quiénes se refiere el cierre."
    }
  ],
  "summary": [
    {
      "label": "La secuencia de una acción",
      "text": "Una acción que utiliza el resultado de otra debe aparecer después de ella."
    },
    {
      "label": "Del origen al efecto",
      "text": "La causa explica el cambio intermedio. Este cambio permite entender la consecuencia final."
    },
    {
      "label": "El alcance del cierre",
      "text": "La conclusión debe respetar los límites de la evidencia y del grupo observado."
    }
  ],
  "transfer": [
    {
      "id": "OT-T1",
      "objectiveIds": [
        "OT-01"
      ],
      "title": "El concierto",
      "prompt": "A) El coro ensayó la canción nueva. B) El público aplaudió esa interpretación. C) El coro interpretó la canción ensayada. ¿Qué orden reconstruye la actuación?",
      "options": [
        "A – C – B",
        "A – B – C",
        "B – A – C",
        "B – C – A"
      ],
      "answer": "A – C – B",
      "explanation": "La canción se ensaya antes de interpretarla y el aplauso responde a la interpretación.",
      "errors": {
        "A – B – C": "Revisa el orden A – B – C. La canción se ensaya antes de interpretarla y el aplauso responde a la interpretación.",
        "B – A – C": "Revisa el orden B – A – C. La canción se ensaya antes de interpretarla y el aplauso responde a la interpretación.",
        "B – C – A": "Revisa el orden B – C – A. La canción se ensaya antes de interpretarla y el aplauso responde a la interpretación."
      }
    },
    {
      "id": "OT-T2",
      "objectiveIds": [
        "OT-02"
      ],
      "title": "El filtro",
      "prompt": "A) El polvo obstruyó el filtro. B) El cuarto se calentó por falta de ventilación. C) La obstrucción impidió el paso del aire. ¿Qué orden explica la cadena de causas?",
      "options": [
        "A – C – B",
        "B – A – C",
        "B – C – A",
        "C – A – B"
      ],
      "answer": "A – C – B",
      "explanation": "El polvo causa el bloqueo. Sin circulación de aire se explica el aumento de temperatura.",
      "errors": {
        "B – A – C": "Revisa el orden B – A – C. El polvo causa el bloqueo. Sin circulación de aire se explica el aumento de temperatura.",
        "B – C – A": "Revisa el orden B – C – A. El polvo causa el bloqueo. Sin circulación de aire se explica el aumento de temperatura.",
        "C – A – B": "Revisa el orden C – A – B. El polvo causa el bloqueo. Sin circulación de aire se explica el aumento de temperatura."
      }
    },
    {
      "id": "OT-T3",
      "objectiveIds": [
        "OT-03"
      ],
      "title": "La consulta vecinal",
      "prompt": "A) Esa proporción no se puede atribuir al barrio entero. B) Contestaron quince vecinos que acudieron al encuentro. C) Nueve de ellos pidieron más árboles. ¿Qué orden expone el grupo, el hallazgo y la cautela?",
      "options": [
        "B – A – C",
        "C – A – B",
        "C – B – A",
        "B – C – A"
      ],
      "answer": "B – C – A",
      "explanation": "El pronombre ellos remite a los asistentes. La proporción de nueve entre quince solo representa a quienes contestaron.",
      "errors": {
        "B – A – C": "Revisa el orden B – A – C. El pronombre ellos remite a los asistentes. La proporción de nueve entre quince solo representa a quienes contestaron.",
        "C – A – B": "Revisa el orden C – A – B. El pronombre ellos remite a los asistentes. La proporción de nueve entre quince solo representa a quienes contestaron.",
        "C – B – A": "Revisa el orden C – B – A. El pronombre ellos remite a los asistentes. La proporción de nueve entre quince solo representa a quienes contestaron."
      }
    }
  ]
};
