import type { ReviewRoute } from "@/components/review/SharedReview";
export const GENERALIZATION_REVIEW: ReviewRoute = {
  "context": "Comunicación y Español · Redacción",
  "title": "Generalización e integración",
  "intro": "¿Cuándo puedes reunir varios datos en una sola frase? Prueba tu síntesis contra cada ejemplo y conserva los límites de lo observado.",
  "lessons": [
    {
      "id": "GI-A1",
      "objectiveIds": [
        "GI-01"
      ],
      "title": "Encontrar la categoría común",
      "prompt": "Una lista de compras dice «cuadernos, lápices y borradores». ¿Qué encabezado específico incluye todo?",
      "options": [
        "Material deportivo",
        "Útiles escolares",
        "Solo instrumentos de escritura",
        "Muebles de aula"
      ],
      "answer": "Útiles escolares",
      "explanation": "Los tres objetos sirven para el trabajo escolar. El cuaderno y el borrador no son instrumentos para escribir.",
      "errors": {
        "Material deportivo": "Ningún ejemplo se emplea para practicar deporte.",
        "Solo instrumentos de escritura": "El borrador sirve para quitar marcas, no para escribir.",
        "Muebles de aula": "Los tres objetos se pueden guardar en un pupitre, pero ninguno es un mueble."
      },
      "hint": "¿Cuál de las etiquetas sirve para cada objeto por separado?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Busca una categoría que abarque cada ejemplo. Descarta las etiquetas que dejen fuera algún elemento."
        },
        {
          "label": "Ejemplo",
          "text": "Buses y trenes se agrupan como transportes. La etiqueta «vehículos de carretera» deja fuera al tren."
        }
      ]
    },
    {
      "id": "GI-A2",
      "objectiveIds": [
        "GI-02"
      ],
      "title": "Limitar el alcance",
      "prompt": "De veinte familias encuestadas, ocho pidieron un parque. ¿Qué afirmación se sostiene?",
      "options": [
        "Toda la comunidad pidió un parque",
        "Nadie pidió un parque",
        "Ocho de las veinte familias encuestadas pidieron un parque",
        "Las otras doce rechazaron el parque"
      ],
      "answer": "Ocho de las veinte familias encuestadas pidieron un parque",
      "explanation": "Ocho solicitudes expresan una preferencia dentro del grupo encuestado. El silencio de las demás familias no implica rechazo.",
      "errors": {
        "Toda la comunidad pidió un parque": "La encuesta no cubre necesariamente a la comunidad entera.",
        "Nadie pidió un parque": "Se registraron ocho solicitudes.",
        "Las otras doce rechazaron el parque": "No pedir un parque no significa oponerse a él."
      },
      "hint": "¿Qué grupo participó y cuántas respuestas se conocen?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Distingue a quiénes se observó y cuántos cumplen la condición. No extiendas el resultado a personas ajenas a la muestra."
        },
        {
          "label": "Ejemplo",
          "text": "Si tres de siete visitantes piden una guía, escribe «tres de los siete visitantes», sin hablar por todo el público."
        }
      ]
    },
    {
      "id": "GI-A3",
      "objectiveIds": [
        "GI-03"
      ],
      "title": "Integrar sin inventar causas",
      "prompt": "El lunes abrió una sala de estudio. El martes aumentaron los préstamos. ¿Qué síntesis conserva ambos hechos?",
      "options": [
        "La sala abrió el lunes y los préstamos aumentaron el martes",
        "Los préstamos motivaron la apertura del lunes",
        "La sala causó el aumento de préstamos",
        "Ambos cambios ocurrieron el martes"
      ],
      "answer": "La sala abrió el lunes y los préstamos aumentaron el martes",
      "explanation": "La secuencia de fechas permite ordenar los hechos. Sin una comparación adicional no podemos establecer causalidad.",
      "errors": {
        "Los préstamos motivaron la apertura del lunes": "El aumento se observó después de abrir la sala.",
        "La sala causó el aumento de préstamos": "Que algo ocurra después no prueba que sea consecuencia de lo anterior.",
        "Ambos cambios ocurrieron el martes": "La apertura ocurrió el lunes."
      },
      "hint": "¿Qué relación muestran las fechas por sí solas?",
      "bridge": [
        {
          "label": "Criterio",
          "text": "Relaciona cada dato con su grupo y momento. Conserva las diferencias sin convertir una coincidencia en causa."
        },
        {
          "label": "Ejemplo",
          "text": "Una sede abre temprano y otra cierra tarde. Ambas amplían horarios por vías diferentes. No sabemos si una imitó a la otra."
        }
      ]
    }
  ],
  "summary": [
    {
      "label": "Encontrar la categoría común",
      "text": "Busca una categoría que abarque cada ejemplo. Descarta las etiquetas que dejen fuera algún elemento."
    },
    {
      "label": "Limitar el alcance",
      "text": "Distingue a quiénes se observó y cuántos cumplen la condición. No extiendas el resultado a personas ajenas a la muestra."
    },
    {
      "label": "Integrar sin inventar causas",
      "text": "Relaciona cada dato con su grupo y momento. Conserva las diferencias sin convertir una coincidencia en causa."
    }
  ],
  "transfer": [
    {
      "id": "GI-T1",
      "objectiveIds": [
        "GI-01"
      ],
      "title": "Una etiqueta para el archivo",
      "prompt": "Se archivan sonetos, romances y décimas. ¿Qué etiqueta reúne los tres tipos de composición?",
      "options": [
        "Relatos policiales",
        "Instrucciones",
        "Reportajes",
        "Formas poéticas"
      ],
      "answer": "Formas poéticas",
      "explanation": "Los tres ejemplos son composiciones en verso. La forma poética es el rasgo que comparten.",
      "errors": {
        "Relatos policiales": "La lista no clasifica argumentos narrativos.",
        "Instrucciones": "Ninguna de las formas se define por indicar pasos.",
        "Reportajes": "Un reportaje se define por su función informativa."
      }
    },
    {
      "id": "GI-T2",
      "objectiveIds": [
        "GI-02"
      ],
      "title": "Una nota para el periódico",
      "prompt": "Cinco de las nueve tiendas visitadas ofrecían envases retornables. ¿Qué puede publicarse?",
      "options": [
        "Las nueve tiendas aceptan devoluciones",
        "Cinco tiendas visitadas ofrecen envases retornables",
        "Solo cinco comercios del país usan esos envases",
        "Cuatro tiendas prohibieron las devoluciones"
      ],
      "answer": "Cinco tiendas visitadas ofrecen envases retornables",
      "explanation": "La observación se limita a nueve comercios y documenta la oferta en cinco. No mide la situación nacional.",
      "errors": {
        "Las nueve tiendas aceptan devoluciones": "La oferta se confirmó en cinco comercios.",
        "Solo cinco comercios del país usan esos envases": "La visita no fue un censo nacional.",
        "Cuatro tiendas prohibieron las devoluciones": "La ausencia de una oferta no demuestra una prohibición."
      }
    },
    {
      "id": "GI-T3",
      "objectiveIds": [
        "GI-03"
      ],
      "title": "Dos informes de campo",
      "prompt": "En la costa bajó la lluvia. En el valle se mantuvo estable. ¿Qué titular integra los informes?",
      "options": [
        "La lluvia disminuye en todas partes",
        "La lluvia del valle provoca sequía costera",
        "Menos lluvia en la costa y estabilidad en el valle",
        "La costa se mantiene estable y el valle recibe menos lluvia"
      ],
      "answer": "Menos lluvia en la costa y estabilidad en el valle",
      "explanation": "El titular conserva el lugar y la tendencia de cada informe sin afirmar un vínculo causal.",
      "errors": {
        "La lluvia disminuye en todas partes": "En el valle no hubo disminución.",
        "La lluvia del valle provoca sequía costera": "Los registros no identifican un mecanismo causal ni confirman una sequía.",
        "La costa se mantiene estable y el valle recibe menos lluvia": "Las tendencias quedaron atribuidas a las zonas opuestas."
      }
    }
  ]
};
