import type { ReviewTask } from "./operations";
import { IDEA_PRINCIPAL_ROUTE } from "./reading-cell-candidates";

const titleSynthesis: ReviewTask = {
  id: "IP-T3",
  objectiveIds: ["IP-03"],
  title: "El taller de fotografías",
  prompt: "En un taller sobre fotografías familiares, se recomienda guardarlas en un lugar seco para evitar que se deterioren. También se enseña a agruparlas por fecha para encontrar con facilidad las de cada época. ¿Qué título sintetiza mejor el contenido del taller?",
  options: [
    "Cómo proteger del deterioro las fotografías familiares",
    "Cómo conservar y organizar las fotografías familiares",
    "Cómo ordenar por fecha las fotografías familiares",
    "Cómo conservar y digitalizar las fotografías familiares",
  ],
  answer: "Cómo conservar y organizar las fotografías familiares",
  explanation: "Conservar recoge la recomendación de proteger las fotografías del deterioro. Organizar recoge la propuesta de agruparlas por fecha para encontrarlas. El título reúne ambas ideas y se ajusta al pasaje.",
  errors: {
    "Cómo proteger del deterioro las fotografías familiares":
      "El título recoge la recomendación de conservar las fotos. Le falta la propuesta de ordenarlas por fecha para encontrarlas.",
    "Cómo ordenar por fecha las fotografías familiares":
      "El título recoge la forma de organizar las fotos. Le falta la recomendación de protegerlas del deterioro.",
    "Cómo conservar y digitalizar las fotografías familiares":
      "El título incluye la conservación, pero añade la digitalización, ausente del pasaje, y omite el orden por fecha.",
  },
};

const transferRevisions = new Map<string, Partial<ReviewTask>>([
  [
    "IP-T1",
    {
      title: "El huerto del grupo",
      options: [
        "El grupo aprovecha agua de lluvia para regar el huerto",
        "El grupo guarda agua de lluvia en depósitos cerrados",
        "El grupo riega el huerto al comienzo de la mañana",
        "El grupo recoge agua de lluvia para mantener llenos los depósitos",
      ],
      errors: {
        "El grupo guarda agua de lluvia en depósitos cerrados": "El depósito describe cómo se almacena el agua. Falta la finalidad de recogerla, que es regar el huerto.",
        "El grupo riega el huerto al comienzo de la mañana": "La hora indica cuándo se riega. Falta relacionar el riego con el aprovechamiento del agua de lluvia.",
        "El grupo recoge agua de lluvia para mantener llenos los depósitos": "Llenar los depósitos es parte del almacenamiento. El texto indica que el grupo recoge el agua para regar el huerto.",
      },
    },
  ],
  [
    "IP-T2",
    {
      title: "Talleres y vecinos",
      options: [
        "Los talleres ajustan su horario y comprueban cada mes cómo evoluciona el ruido",
        "Los vecinos reorganizan sus reuniones y resuelven las molestias del barrio",
        "Los grupos ajustan y revisan horarios para reducir conflictos por ruido",
        "Los grupos ajustan sus horarios para trasladar las actividades de ambos a la mañana",
      ],
      errors: {
        "Los talleres ajustan su horario y comprueban cada mes cómo evoluciona el ruido": "El acuerdo es revisar los horarios, no medir el ruido. La síntesis también debe incluir el cambio que hicieron los vecinos.",
        "Los vecinos reorganizan sus reuniones y resuelven las molestias del barrio": "El texto dice que persisten molestias y que los talleres también ajustaron sus horarios.",
        "Los grupos ajustan sus horarios para trasladar las actividades de ambos a la mañana": "Solo se dice que los talleres movieron sus cargas a la mañana. Los vecinos evitaron las horas de trabajo sin indicar a qué hora se reúnen.",
      },
    },
  ],
  [titleSynthesis.id, titleSynthesis],
]);

export const MAIN_IDEA_REVIEW = {
  ...IDEA_PRINCIPAL_ROUTE,
  transfer: IDEA_PRINCIPAL_ROUTE.transfer.map((task) =>
    ({ ...task, ...transferRevisions.get(task.id) }),
  ),
};
