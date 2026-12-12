import type { ReviewTask } from "./operations";
import { IDEA_PRINCIPAL_ROUTE } from "./reading-cell-candidates";

const titleSynthesis: ReviewTask = {
  id: "IP-T3",
  objectiveIds: ["IP-03"],
  title: "Una síntesis para el taller",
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

export const MAIN_IDEA_REVIEW = {
  ...IDEA_PRINCIPAL_ROUTE,
  transfer: IDEA_PRINCIPAL_ROUTE.transfer.map((task) =>
    task.id === titleSynthesis.id ? titleSynthesis : task,
  ),
};
