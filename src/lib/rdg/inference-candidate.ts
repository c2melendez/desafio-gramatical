import type {ReviewRoute} from "@/components/review/SharedReview";
// P0/P1 candidate; not public until individual RDG gate.
export const INFERENCE_REVIEW:ReviewRoute={
  "context": "Español · Comprensión lectora",
  "title": "Inferencias",
  "intro": "Conecta indicios, reconstruye relaciones y limita tus conclusiones a lo que el texto permite.",
  "lessons": [
    {
      "id": "IN-A1",
      "objectiveIds": [
        "IN-01"
      ],
      "title": "Dato, inferencia y suposición",
      "prompt": "Antes de salir, Omar observó que el cartel del cine decía «función cancelada». Guardó las entradas y llamó a sus amigos para cambiar el plan. ¿Qué se puede inferir razonablemente?",
      "options": [
        "El cine cerró para siempre",
        "El grupo probablemente no verá esa función",
        "Omar compró entradas nuevas",
        "Los amigos habían llegado al cine"
      ],
      "answer": "El grupo probablemente no verá esa función",
      "explanation": "El cartel anuncia la cancelación y el cambio de plan permite inferir que el grupo no verá esa función; no se conoce el destino del cine.",
      "errors": {
        "El cine cerró para siempre": "Una cancelación no demuestra cierre definitivo.",
        "Omar compró entradas nuevas": "No se menciona una compra nueva.",
        "Los amigos habían llegado al cine": "El texto no indica dónde estaban sus amigos."
      },
      "bridge": [
        {
          "label": "Dato explícito",
          "text": "Un dato explícito es lo que el texto dice; una inferencia es una conclusión apoyada en indicios, y una suposición no tiene apoyo suficiente. Aquí, el dato explícito es que la función está cancelada."
        },
        {
          "label": "Acción",
          "text": "Omar llama para cambiar el plan."
        },
        {
          "label": "Conclusión limitada",
          "text": "Relaciona ambas pistas sin inventar hechos. Ejemplo resuelto: si un aviso dice que se suspendió una excursión y el grupo devuelve los permisos, es razonable inferir que cambiará el plan; no que la escuela cerró."
        }
      ],
      "hint": "Relaciona el aviso con la reacción de Omar; distingue lo que ocurrió de lo que solo podría ocurrir."
    },
    {
      "id": "IN-A2",
      "objectiveIds": [
        "IN-02"
      ],
      "title": "Conectar causas y efectos",
      "prompt": "En un taller de cerámica, el lote recién pintado debía secarse antes de entrar al horno. Una filtración elevó la humedad durante la noche. Al amanecer, las piezas seguían húmedas y la encargada retrasó la cocción. ¿Qué explica mejor el retraso?",
      "options": [
        "La encargada decidió dejar de fabricar cerámica",
        "El horno se rompió durante la noche",
        "La humedad dificultó que las piezas estuvieran listas",
        "Las piezas ya habían sido cocidas"
      ],
      "answer": "La humedad dificultó que las piezas estuvieran listas",
      "explanation": "La condición de secado, la humedad y las piezas aún húmedas forman una cadena causal compatible con el retraso.",
      "errors": {
        "La encargada decidió dejar de fabricar cerámica": "Un retraso no implica abandonar la producción.",
        "El horno se rompió durante la noche": "No hay dato de avería.",
        "Las piezas ya habían sido cocidas": "El texto sitúa el secado antes de la cocción."
      },
      "bridge": [
        {
          "label": "Condición",
          "text": "Una condición necesaria debe cumplirse para que ocurra un paso; una causa explica un cambio con evidencia pertinente. Aquí, las piezas deben secarse antes de cocerse."
        },
        {
          "label": "Cambio",
          "text": "La filtración aumentó la humedad."
        },
        {
          "label": "Consecuencia observada",
          "text": "Las piezas aún estaban húmedas. Ejemplo resuelto: si una impresora necesita papel y el depósito está vacío, la falta de papel explica que no imprima; no demuestra una avería del motor."
        }
      ],
      "hint": "Identifica el requisito previo a la cocción y el cambio ambiental que lo afecta."
    },
    {
      "id": "IN-A3",
      "objectiveIds": [
        "IN-03"
      ],
      "title": "Evaluar límites de una conclusión",
      "prompt": "Una cooperativa comparó entregas antes y después de cambiar sus rutas. En el primer mes del nuevo sistema hubo menos retrasos, pero también disminuyó el volumen de pedidos. ¿Qué conclusión está mejor sustentada?",
      "options": [
        "El sistema nuevo pudo contribuir, pero no se aisló su efecto",
        "El sistema nuevo causó todos los cambios",
        "Reducir pedidos siempre garantiza puntualidad",
        "Las rutas no tuvieron ningún efecto"
      ],
      "answer": "El sistema nuevo pudo contribuir, pero no se aisló su efecto",
      "explanation": "Dos factores variaron al mismo tiempo; los datos no permiten atribuir todo el resultado al sistema nuevo ni descartar su contribución.",
      "errors": {
        "El sistema nuevo causó todos los cambios": "Atribuye causalidad exclusiva sin controlar el volumen.",
        "Reducir pedidos siempre garantiza puntualidad": "Generaliza a todos los casos a partir de un mes.",
        "Las rutas no tuvieron ningún efecto": "Niega una contribución que no fue descartada."
      },
      "bridge": [
        {
          "label": "Resultado",
          "text": "Una asociación muestra que dos hechos varían juntos; por sí sola no demuestra causalidad. Aquí se observaron menos retrasos."
        },
        {
          "label": "Factor 1",
          "text": "Cambio de rutas."
        },
        {
          "label": "Factor 2",
          "text": "Menos pedidos: otra explicación posible. Ejemplo resuelto: si un comedor agrega una caja y al mismo tiempo disminuyen los clientes, una fila más corta no permite aislar el efecto de la nueva caja."
        }
      ],
      "hint": "Busca los dos factores que cambiaron simultáneamente antes de atribuir una causa."
    }
  ],
  "transfer": [
    {
      "id": "IN-T1",
      "objectiveIds": [
        "IN-01"
      ],
      "title": "Inferencia de una acción",
      "prompt": "Al llegar a la sala de ensayo, Nuria encontró el atril vacío. Revisó su mochila, miró hacia el salón anterior y regresó por el pasillo. ¿Qué conclusión resulta más razonable?",
      "options": [
        "El atril está roto",
        "Nuria terminó el ensayo",
        "Nuria probablemente busca algo que olvidó",
        "Todos abandonaron la sala"
      ],
      "answer": "Nuria probablemente busca algo que olvidó",
      "explanation": "La revisión de la mochila y el regreso al salón anterior sugieren que busca algo faltante, sin identificar con certeza el objeto.",
      "errors": {
        "El atril está roto": "No se describe daño.",
        "Nuria terminó el ensayo": "Regresar no demuestra que terminó.",
        "Todos abandonaron la sala": "El texto solo describe a Nuria."
      }
    },
    {
      "id": "IN-T2",
      "objectiveIds": [
        "IN-02"
      ],
      "title": "Reconstruir la relación causal",
      "prompt": "Una revista debía incluir un gráfico elaborado con las cifras definitivas del año. La imprenta ya tenía las páginas de texto, pero el equipo recibió las últimas cifras dos días después del cierre. ¿Por qué resulta razonable inferir que el gráfico no pudo cerrarse a tiempo?",
      "options": [
        "Dependía de información que todavía no estaba disponible",
        "El texto de la revista no se había escrito",
        "Las cifras no eran necesarias para el gráfico",
        "La imprenta había perdido las páginas"
      ],
      "answer": "Dependía de información que todavía no estaba disponible",
      "explanation": "El requisito de usar cifras definitivas y su llegada posterior al cierre explican por qué faltaba un insumo indispensable.",
      "errors": {
        "El texto de la revista no se había escrito": "Las páginas de texto ya estaban disponibles.",
        "Las cifras no eran necesarias para el gráfico": "Contradice el requisito explícito.",
        "La imprenta había perdido las páginas": "No se menciona pérdida de páginas."
      }
    },
    {
      "id": "IN-T3",
      "objectiveIds": [
        "IN-03"
      ],
      "title": "Separar indicio de demostración",
      "prompt": "Un club contó a todas las personas que asistieron a sus encuentros, tanto socios como visitantes. En marzo los encuentros fueron por la mañana y la inscripción tenía costo. En abril pasaron a la tarde y se ofreció inscripción gratuita a los visitantes. En abril se registraron más asistentes que en marzo. ¿Qué inferencia respeta los datos?",
      "options": [
        "El horario explica por sí solo toda la subida",
        "La gratuidad no influyó en ningún asistente",
        "La asistencia aumentará todos los meses",
        "El horario pudo ayudar, pero la gratuidad también pudo influir"
      ],
      "answer": "El horario pudo ayudar, pero la gratuidad también pudo influir",
      "explanation": "El recuento incluye a los visitantes que podían inscribirse gratis. Tanto el horario como la gratuidad pudieron cambiar la asistencia. Como los dos cambios ocurrieron juntos, el recuento no permite saber cuánto influyó cada uno.",
      "errors": {
        "El horario explica por sí solo toda la subida": "También cambió el costo de inscripción para los visitantes incluidos en el recuento.",
        "La gratuidad no influyó en ningún asistente": "El recuento incluye a quienes podían inscribirse gratis, pero no registra por qué asistieron.",
        "La asistencia aumentará todos los meses": "Una sola comparación entre marzo y abril no establece una tendencia."
      }
    }
  ],
  "summary": [
    {
      "label": "Pistas",
      "text": "Localiza hechos y condiciones explícitos."
    },
    {
      "label": "Relación",
      "text": "Integra indicios y conocimiento pertinente; no sustituyas el texto por una opinión."
    },
    {
      "label": "Límite",
      "text": "Comprueba que tu conclusión no agrega certezas ni causas que la evidencia no permite."
    }
  ]
};
