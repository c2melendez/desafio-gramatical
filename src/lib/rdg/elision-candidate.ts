import type { ReviewRoute } from "@/components/review/SharedReview";
export const ELISION_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Redacción",
  "title": "Elisión y adición",
  "intro": "¿Qué sobra y qué falta? Compara cada borrador con su fuente. Al editar, conserva los datos útiles y limita las afirmaciones a lo que puedes probar.",
  "lessons": [
    {
      "id": "EA-A1",
      "objectiveIds": [
        "EA-01"
      ],
      "title": "Quitar una repetición",
      "prompt": "El cartel dice «Entrada gratuita». Debajo se lee «Sin costo, el sábado a las diez en la plaza». ¿Qué sobra si se quiere evitar repeticiones?",
      "options": [
        "el sábado",
        "Sin costo",
        "a las diez",
        "en la plaza"
      ],
      "answer": "Sin costo",
      "explanation": "«Entrada gratuita» ya informa que no hay que pagar. Los demás fragmentos precisan cuándo y dónde asistir.",
      "errors": {
        "el sábado": "Perderías el día.",
        "a las diez": "Perderías la hora.",
        "en la plaza": "La plaza es el único lugar indicado."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Elimina una repetición si el mismo dato sigue disponible en el texto. Comprueba que no se pierda un detalle único."
        },
        {
          "label": "Ejemplo",
          "text": "«El lunes habrá cine. La función será el lunes a las ocho». Basta decir «El lunes habrá cine a las ocho»."
        }
      ],
      "hint": "Si lo borras, ¿puedes recuperar el mismo dato en otra parte?"
    },
    {
      "id": "EA-A2",
      "objectiveIds": [
        "EA-02"
      ],
      "title": "Añadir el dato que falta",
      "prompt": "La ficha anuncia una caminata el jueves a las siete desde la estación, con linterna obligatoria. El aviso ya incluye la hora, el día y el punto de partida. ¿Qué falta añadir?",
      "options": [
        "El jueves",
        "Desde la estación",
        "A las siete",
        "Lleva una linterna"
      ],
      "answer": "Lleva una linterna",
      "explanation": "La linterna es un requisito de la ficha que el aviso aún no comunica.",
      "errors": {
        "El jueves": "El día ya está incluido.",
        "Desde la estación": "El punto de partida ya figura en el aviso.",
        "A las siete": "La hora ya aparece."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Compara la fuente y el aviso dato por dato. Añade solo información respaldada que el lector aún necesita."
        },
        {
          "label": "Ejemplo",
          "text": "La invitación dice «Trae un vaso». Si la ficha exige un vaso reutilizable, añade «reutilizable»."
        }
      ],
      "hint": "Revisa dónde, cuándo y qué debe llevar el lector."
    },
    {
      "id": "EA-A3",
      "objectiveIds": [
        "EA-03"
      ],
      "title": "Corregir sin exagerar",
      "prompt": "De doce participantes, siete eligieron pintura. Un titular afirma «Todos eligieron pintura». ¿Qué sustitución elimina la exageración y aporta el recuento exacto?",
      "options": [
        "Siete de doce eligieron pintura",
        "Doce eligieron pintura",
        "Siete descartaron pintura",
        "Todo el barrio eligió pintura"
      ],
      "answer": "Siete de doce eligieron pintura",
      "explanation": "Siete de doce describe el resultado observado. El titular atribuye esa elección también a los otros cinco.",
      "errors": {
        "Doce eligieron pintura": "Doce es el total de participantes.",
        "Siete descartaron pintura": "Invertiste el sentido de la elección.",
        "Todo el barrio eligió pintura": "No se consultó al barrio entero."
      },
      "bridge": [
        {
          "label": "Criterio",
          "text": "Elimina una generalización sin respaldo y añade el grupo y la cantidad observados. Una muestra no representa automáticamente a toda la población."
        },
        {
          "label": "Ejemplo",
          "text": "De diez lectores, ocho pidieron novelas. Sustituye «Todos pidieron novelas» por «Ocho de los diez lectores pidieron novelas»."
        }
      ],
      "hint": "Compara el tamaño del grupo con el número de respuestas afirmativas."
    }
  ],
  "summary": [
    {
      "label": "Quitar una repetición",
      "text": "Elimina una repetición si el mismo dato sigue disponible en el texto. Comprueba que no se pierda un detalle único."
    },
    {
      "label": "Añadir el dato que falta",
      "text": "Compara la fuente y el aviso dato por dato. Añade solo información respaldada que el lector aún necesita."
    },
    {
      "label": "Corregir sin exagerar",
      "text": "Elimina una generalización sin respaldo y añade el grupo y la cantidad observados. Una muestra no representa automáticamente a toda la población."
    }
  ],
  "transfer": [
    {
      "id": "EA-T1",
      "objectiveIds": [
        "EA-01"
      ],
      "title": "Caso nuevo · Quitar una repetición",
      "prompt": "El boletín anuncia «Curso para principiantes». Sigue «Para quienes empiezan, los martes en el aula verde con cuaderno». ¿Qué puede suprimirse sin perder datos?",
      "options": [
        "los martes",
        "en el aula verde",
        "Para quienes empiezan",
        "con cuaderno"
      ],
      "answer": "Para quienes empiezan",
      "explanation": "El título ya define a los destinatarios como principiantes. Día, aula y material aparecen una sola vez.",
      "errors": {
        "los martes": "Se perdería la frecuencia semanal.",
        "en el aula verde": "Es la única ubicación.",
        "con cuaderno": "Se perdería el material necesario."
      }
    },
    {
      "id": "EA-T2",
      "objectiveIds": [
        "EA-02"
      ],
      "title": "Caso nuevo · Añadir el dato que falta",
      "prompt": "La receta pide hornear el pan durante veinte minutos a 180 grados. El borrador dice «Hornea el pan a 180 grados». ¿Qué añade el único dato omitido?",
      "options": [
        "durante veinte minutos",
        "a 180 grados",
        "en una bandeja nueva",
        "durante media hora"
      ],
      "answer": "durante veinte minutos",
      "explanation": "La duración de veinte minutos está en la receta y falta en el borrador.",
      "errors": {
        "a 180 grados": "La temperatura ya está escrita.",
        "en una bandeja nueva": "La receta no exige una bandeja nueva.",
        "durante media hora": "Media hora son treinta minutos."
      }
    },
    {
      "id": "EA-T3",
      "objectiveIds": [
        "EA-03"
      ],
      "title": "Caso nuevo · Corregir sin exagerar",
      "prompt": "Se revisaron quince bicicletas. Nueve necesitaban frenos nuevos. El informe dice «Todas requerían frenos». ¿Qué redacción recupera el dato y limita la afirmación?",
      "options": [
        "Quince requerían frenos",
        "Nueve de las quince revisadas necesitaban frenos nuevos",
        "Nueve funcionaban sin reparación",
        "Todas las bicicletas de la ciudad estaban dañadas"
      ],
      "answer": "Nueve de las quince revisadas necesitaban frenos nuevos",
      "explanation": "La revisión detectó la necesidad en nueve bicicletas de las quince examinadas. El dato no describe toda la ciudad.",
      "errors": {
        "Quince requerían frenos": "Quince es la cantidad revisada.",
        "Nueve funcionaban sin reparación": "Confundes la necesidad de reparar con el buen estado.",
        "Todas las bicicletas de la ciudad estaban dañadas": "La revisión abarca quince bicicletas."
      }
    }
  ]
};
