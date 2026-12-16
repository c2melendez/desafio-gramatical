import type { ReviewRoute } from "@/components/review/SharedReview";

export const INDEPENDENCE_REVIEW: ReviewRoute = {
  context: "Ciencias Sociales · Historia de Honduras",
  title: "Independencia",
  intro:
    "Ordena documentos, distingue sus efectos y explica qué evidencias ayudan a entender la Federación.",
  lessons: [
    {
      id: "IH-A1",
      objectiveIds: ["IH-01"],
      title: "Acuerdo y recepción de los pliegos",
      prompt:
        "Una ficha registra el acuerdo en Guatemala el 15 de septiembre de 1821. Otra registra la recepción de los pliegos en Comayagua el 28 del mismo mes. ¿Qué relación documentan las dos fichas?",
      options: [
        "La recepción en Comayagua ocurrió después del acuerdo en Guatemala.",
        "El acuerdo en Comayagua ocurrió después de recibir los pliegos en Guatemala.",
        "El acuerdo y la recepción ocurrieron en la misma fecha.",
        "La diferencia de fechas demuestra que la recepción fue aplazada por una orden.",
      ],
      answer: "La recepción en Comayagua ocurrió después del acuerdo en Guatemala.",
      explanation:
        "El día 15 corresponde a acordar y el día 28 a recibir. Comparar las fechas conserva la diferencia entre la acción registrada en cada lugar.",
      errors: {
        "El acuerdo en Comayagua ocurrió después de recibir los pliegos en Guatemala.":
          "Intercambiaste la acción de los dos lugares. Guatemala registra el acuerdo y Comayagua la recepción.",
        "El acuerdo y la recepción ocurrieron en la misma fecha.":
          "Ambas fichas son de septiembre, pero una lleva el día 15 y la otra el día 28.",
        "La diferencia de fechas demuestra que la recepción fue aplazada por una orden.":
          "Las fechas permiten ordenar los hechos. No hay una orden en las fichas que explique la diferencia.",
      },
      bridge: [
        {
          label: "Separar los datos",
          text: "Extrae de cada ficha el lugar, la fecha y el verbo. Acordar registra una decisión. Recibir registra la llegada de un documento.",
        },
        {
          label: "Alinear las fechas",
          text: "Con el mismo mes y año, ordena por día. En un ejemplo distinto, una circular emitida el 4 de mayo y recibida el 9 tiene dos momentos.",
        },
        {
          label: "Controlar la afirmación",
          text: "La circular del ejemplo llegó cinco días después. Para explicar la demora haría falta un registro adicional.",
        },
      ],
      matrix: {
        caption: "Ejemplo de distinguir emisión y recepción",
        columns: ["Fecha", "Acción documentada"],
        rows: [
          ["4 de mayo", "Se emite la circular"],
          ["9 de mayo", "Se recibe la circular"],
        ],
      },
      hint: "Identifica el verbo de cada ficha antes de comparar los días.",
    },
    {
      id: "IH-A2",
      objectiveIds: ["IH-02"],
      title: "Convocatoria, separación y constitución",
      prompt:
        "Una ficha de 1821 convoca a las provincias a elegir diputados. Una ficha de 1824 registra la promulgación de la Constitución federal. ¿Qué diferencia se observa?",
      options: [
        "La ficha de 1821 fija ya las reglas federales y la de 1824 las propone.",
        "La ficha de 1821 convoca a decidir y la de 1824 registra normas federales aprobadas.",
        "Ambas fichas convocan a la misma reunión sin registrar normas aprobadas.",
        "La ficha de 1821 convoca a decidir y la de 1824 regula solo un municipio.",
      ],
      answer:
        "La ficha de 1821 convoca a decidir y la de 1824 registra normas federales aprobadas.",
      explanation:
        "Elegir diputados prepara una deliberación. Promulgar una constitución deja asentadas reglas de gobierno de alcance federal.",
      errors: {
        "La ficha de 1821 fija ya las reglas federales y la de 1824 las propone.":
          "La ficha de 1821 habla de elegir representantes. La promulgación de 1824 documenta el acto que establece las reglas.",
        "Ambas fichas convocan a la misma reunión sin registrar normas aprobadas.":
          "La segunda ficha dice que las normas se promulgaron, un acto distinto de convocar.",
        "La ficha de 1821 convoca a decidir y la de 1824 regula solo un municipio.":
          "La primera parte concuerda con el texto. La segunda pierde el alcance expresamente federal.",
      },
      bridge: [
        {
          label: "Convocatoria",
          text: "Identifica una acción por realizar. Pedir que se elijan diputados prepara una deliberación.",
        },
        {
          label: "Separación",
          text: "El decreto de 1823 registra la separación formal de México. Una separación cambia un vínculo político y puede preceder a las reglas del nuevo gobierno.",
        },
        {
          label: "Norma promulgada",
          text: "Busca reglas aprobadas y su alcance. En otro contexto, convocar a una asamblea escolar y aprobar su reglamento se prueban con documentos distintos.",
        },
      ],
      hint: "Busca cuál ficha anuncia una decisión futura y cuál documenta reglas ya promulgadas.",
    },
    {
      id: "IH-A3",
      objectiveIds: ["IH-03"],
      title: "Indicios para una explicación histórica",
      prompt:
        "Dos resúmenes del período federal señalan desacuerdos sobre reformas y dificultades para asegurar aportes al gobierno común. ¿Qué explicación usa ambos datos?",
      options: [
        "El año en que salió un Estado explica por sí mismo el debilitamiento del pacto.",
        "La menor población explica a la vez las diferencias políticas y los aportes.",
        "Los desacuerdos sobre reformas y los problemas de financiación pudieron debilitar el pacto.",
        "Los problemas de financiación explican el pacto sin considerar el desacuerdo sobre reformas.",
      ],
      answer:
        "Los desacuerdos sobre reformas y los problemas de financiación pudieron debilitar el pacto.",
      explanation:
        "Un resumen aporta una dificultad política y el otro una dificultad fiscal. Juntos apoyan una explicación de coordinación, con el alcance limitado por las dos observaciones.",
      errors: {
        "El año en que salió un Estado explica por sí mismo el debilitamiento del pacto.":
          "El año ubica un desenlace. No explica el mecanismo que dificultó actuar en conjunto.",
        "La menor población explica a la vez las diferencias políticas y los aportes.":
          "Los dos resúmenes carecen de cifras de población. Esa causa no está documentada.",
        "Los problemas de financiación explican el pacto sin considerar el desacuerdo sobre reformas.":
          "Incluyes el segundo resumen, pero falta el desacuerdo político del primero.",
      },
      bridge: [
        {
          label: "Distinguir los indicios",
          text: "Etiqueta cada observación. Aquí hay un desacuerdo político y una dificultad para financiar decisiones comunes.",
        },
        {
          label: "Unirlos con un mecanismo",
          text: "Si dos oficinas discrepan en las prioridades y una entrega recursos tarde, ambas observaciones pueden explicar dificultades de coordinación.",
        },
        {
          label: "Acotar el alcance",
          text: "Una explicación compatible con dos registros muestra cómo pudieron contribuir. Para demostrar que eran las únicas causas necesitaríamos más evidencia.",
        },
      ],
      hint: "Comprueba que la opción recoge un dato de cada resumen y evita una causa que ninguno menciona.",
    },
  ],
  transfer: [
    {
      id: "IH-T1",
      objectiveIds: ["IH-01"],
      title: "Ordenar tres fichas del archivo",
      prompt:
        "Las fichas de un archivo escolar dicen: recepción en Tegucigalpa, 28 de septiembre de 1821; recepción en Gracias, 22 de septiembre de 1821; acuerdo en Guatemala, 15 de septiembre de 1821. ¿Cómo quedan en orden cronológico?",
      options: [
        "Recepción en Gracias → acuerdo en Guatemala → recepción en Tegucigalpa.",
        "Acuerdo en Guatemala → recepción en Tegucigalpa → recepción en Gracias.",
        "Recepción en Tegucigalpa → recepción en Gracias → acuerdo en Guatemala.",
        "Acuerdo en Guatemala → recepción en Gracias → recepción en Tegucigalpa.",
      ],
      answer: "Acuerdo en Guatemala → recepción en Gracias → recepción en Tegucigalpa.",
      explanation:
        "El mes y el año son iguales. El orden creciente de los días 15, 22 y 28 deja primero el acuerdo y luego las dos recepciones.",
      errors: {
        "Recepción en Gracias → acuerdo en Guatemala → recepción en Tegucigalpa.":
          "Esta secuencia deja el 22 antes del 15. La primera recepción de estas fichas es posterior al acuerdo.",
        "Acuerdo en Guatemala → recepción en Tegucigalpa → recepción en Gracias.":
          "Ubicaste bien el acuerdo, pero el 22 de Gracias va antes que el 28 de Tegucigalpa.",
        "Recepción en Tegucigalpa → recepción en Gracias → acuerdo en Guatemala.":
          "Esta secuencia ordena del más reciente al más antiguo. El acuerdo del 15 va primero.",
      },
    },
    {
      id: "IH-T2",
      objectiveIds: ["IH-02"],
      title: "Elegir el documento que acredita una norma",
      prompt:
        "Un museo prepara una cédula con tres fichas: A, solicitud de representantes en 1821; B, decisión de separarse formalmente de México en 1823; C, texto de reglas de gobierno federal promulgado en 1824. ¿Qué ficha basta para acreditar que ya se habían promulgado normas federales?",
      options: [
        "A, porque solicitar representantes aprueba reglas federales.",
        "B, porque separarse de México promulga una constitución.",
        "C, porque documenta la promulgación de las reglas federales.",
        "A y B juntas, porque todo cambio político equivale a una norma federal.",
      ],
      answer: "C, porque documenta la promulgación de las reglas federales.",
      explanation:
        "La ficha C registra tanto el alcance federal como el acto de promulgación. Las otras fichas documentan representación y separación, respectivamente.",
      errors: {
        "A, porque solicitar representantes aprueba reglas federales.":
          "Una solicitud de representación prepara una decisión. No acredita reglas ya promulgadas.",
        "B, porque separarse de México promulga una constitución.":
          "La separación cambia un vínculo político y por sí sola no documenta una constitución.",
        "A y B juntas, porque todo cambio político equivale a una norma federal.":
          "Juntar dos decisiones previas no aporta el documento que establece las reglas federales.",
      },
    },
    {
      id: "IH-T3",
      objectiveIds: ["IH-03"],
      title: "Revisar la causa que propone una cédula",
      prompt:
        "Una cédula de museo atribuye el retraso de una obra federal únicamente a cuotas impagas. En un expediente didáctico ficticio, el libro de cuentas registra que las cuotas se completaron el 3 de mayo. El acta del 5 de mayo, fecha prevista de inicio, dice que se aplazó la obra porque el Estado y la Federación disputaban quién podía firmar el permiso. ¿Qué corrección sustentan los dos registros?",
      options: [
        "El pago del 3 de mayo llegó tarde y causó el aplazamiento del inicio previsto el día 5.",
        "Las cuotas estaban pagadas. El acta atribuye este aplazamiento a una disputa sobre quién podía autorizar la obra.",
        "El acta demuestra que las disputas de autoridad causaron todos los retrasos de obras federales.",
        "El pago completo antes del 5 demuestra que la obra empezó ese día, aunque el acta señale un aplazamiento.",
      ],
      answer:
        "Las cuotas estaban pagadas. El acta atribuye este aplazamiento a una disputa sobre quién podía autorizar la obra.",
      explanation:
        "El libro sitúa el pago antes del inicio previsto. El acta atribuye el aplazamiento a la disputa por el permiso. Juntos permiten corregir la causa de este episodio.",
      errors: {
        "El pago del 3 de mayo llegó tarde y causó el aplazamiento del inicio previsto el día 5.":
          "El pago quedó completo el día 3, dos días antes del inicio previsto. La demora del permiso figura en otro registro.",
        "El acta demuestra que las disputas de autoridad causaron todos los retrasos de obras federales.":
          "El acta registra el aplazamiento de una sola obra. Para explicar otros retrasos harían falta sus propios registros.",
        "El pago completo antes del 5 demuestra que la obra empezó ese día, aunque el acta señale un aplazamiento.":
          "El libro de cuentas acredita el pago. El acta documenta que, aun con las cuotas completas, el inicio se aplazó.",
      },
    },
  ],
  summary: [
    {
      label: "Fecha y acción",
      text: "Ordena cada registro por su fecha y conserva el verbo que identifica lo que ocurrió.",
    },
    {
      label: "Documento y efecto",
      text: "Distingue una convocatoria, una separación y las reglas promulgadas. Cita la ficha que prueba el efecto.",
    },
    {
      label: "Indicios y alcance",
      text: "Usa cada dato pertinente y limita la explicación a lo que los registros sostienen.",
    },
  ],
};
