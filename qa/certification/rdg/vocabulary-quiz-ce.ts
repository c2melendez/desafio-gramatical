import { createHash } from "node:crypto";
import { readingPool } from "../../../src/lib/reading.ts";

// Play #380 freezes these seven Quiz predecessors. Guide PHUMA 2026, PDF pp. 6 and 13.
// This QA projection preserves the active bank. It produces REVIEW successors only.
const repairs = [
  {
    id: "reading-principiante-2-3--quiz",
    predecessor: "27d31e76c209d133821ab6d926584938f254662bb0a53c6765e365f6d4098776",
    objective: "VC-03",
    alternatives: [
      [
        "Una lista de los experimentos presentados en cada puesto.",
        "La lista describiría actividades, pero el boletín necesita cantidades de visitas.",
      ],
      [
        "Una valoración de las actividades escrita por un visitante.",
        "La valoración del estudiante expresa interés y no permite calcular la asistencia.",
      ],
      [
        "Una relación de los puestos inscritos antes de la feria.",
        "La inscripción de puestos ocurre antes de que se cuenten las visitas que recibieron.",
      ],
      [
        "Las anotaciones que reúnen los conteos de visitas por puesto.",
        "El plural incluye los conteos publicados de reciclaje y biología y el de física que aún falta reunir. Todos sirven para calcular la asistencia.",
      ],
    ],
  },
  {
    id: "reading-intermedio-3-3--quiz",
    predecessor: "63e945765c6a0b5b92caa7ca7dc69b19dea3b8193c5c7a3d33b264ea34ba23c2",
    objective: "VC-03",
    alternatives: [
      [
        "Los libros elegidos para las sesiones de cada club.",
        "El pasaje habla de registrar puntajes y no identifica los materiales de lectura.",
      ],
      [
        "Los procedimientos para asignar estudiantes a los clubes.",
        "La asignación se menciona como un límite distinto del modo de obtener los puntajes.",
      ],
      [
        "Las herramientas utilizadas para medir el rendimiento lector.",
        "Los profesores las aplicaron para medir el desempeño. Si las herramientas difieren, los puntajes pueden no representar lo mismo.",
      ],
      [
        "Los métodos de enseñanza usados durante las reuniones.",
        "El contexto inmediato se refiere a cómo se midió el rendimiento de los grupos, no a cómo se dirigieron las reuniones.",
      ],
    ],
  },
  {
    id: "reading-intermedio-4-3--quiz",
    predecessor: "08422ace8ce0374b87d98d66c4299446c6931e9940abcc0906f1a240085939b5",
    objective: "VC-01",
    alternatives: [
      [
        "El seguimiento de cuánto cambió el consumo en cada sector.",
        "El municipio midió el consumo antes y después. Esa medición es distinta de la campaña dirigida a la población.",
      ],
      [
        "La promoción de hábitos de uso responsable del agua.",
        "La campaña vincula el ahorro con los hábitos de quienes consumen agua. Actúa sobre la conducta de las personas.",
      ],
      [
        "La instalación de mecanismos para reducir el uso de agua.",
        "El pasaje enumera por separado la instalación de dispositivos y las campañas.",
      ],
      [
        "La comunicación del descenso de consumo una vez medido.",
        "Informar un resultado corresponde a la publicación de cifras. La campaña acompaña el cambio de hábitos durante el período.",
      ],
    ],
  },
  {
    id: "reading-intermedio-5-3--quiz",
    predecessor: "74172887c2205fee078958035846a9c881380381a802beac0cbfec8d95e348c3",
    objective: "VC-02",
    alternatives: [
      [
        "Una diferencia entre las fechas que dan dos testimonios.",
        "Los relatos hablan de la misma celebración, pero la sitúan en fechas distintas.",
      ],
      [
        "Una falta de documentos sobre la historia de la celebración.",
        "Ya se recopilaron documentos. Lo que motiva su comparación es la diferencia entre los relatos orales.",
      ],
      [
        "Una coincidencia entre recuerdos recogidos por el museo.",
        "Los dos testimonios coinciden en el hecho, pero difieren en cuándo ocurrió, que es el punto discutido.",
      ],
      [
        "Una pérdida de credibilidad demostrada en uno de los relatos.",
        "La curadora aclara que la diferencia por sí sola no descalifica un testimonio.",
      ],
    ],
  },
  {
    id: "reading-avanzado-6-3--quiz",
    predecessor: "3adf45f62c2fa981111b5577e75e3f66e9928d998e03266a7895b23813359c96",
    objective: "VC-03",
    passage:
      "En una investigación con 240 estudiantes, quienes eligieron tutorías voluntarias promediaban 75 puntos al inicio y 81 al final. Quienes no asistieron pasaron de 71 a 74. En un apartado sobre posibles confusores, el equipo anotó que los grupos ya tenían medias iniciales distintas y no se midieron todas las condiciones de estudio doméstico. Un boletín atribuyó los ocho puntos de diferencia final exclusivamente a las tutorías. Los autores del estudio rechazaron esa conclusión causal y mantuvieron abierta la comparación.",
    alternatives: [
      [
        "Variaciones del puntaje registradas después de ofrecer tutorías.",
        "Esas variaciones son resultados observados. El término apunta a condiciones que ya podían afectar la interpretación del resultado.",
      ],
      [
        "Características usadas para medir de la misma manera ambos grupos.",
        "Medir de forma uniforme no corrige por sí solo las diferencias previas entre quienes asistieron y quienes no.",
      ],
      [
        "Efectos del estudio en casa que las tutorías produjeron durante el curso.",
        "El pasaje no estima efectos de las tutorías sobre el estudio en casa. Señala condiciones previas que no se midieron por completo.",
      ],
      [
        "Condiciones previas que pueden sesgar la estimación del efecto de las tutorías.",
        "La diferencia inicial y las condiciones domésticas impiden atribuir sin más toda la diferencia final a las tutorías.",
      ],
    ],
  },
  {
    id: "reading-avanzado-7-3--quiz",
    predecessor: "a68c79a7490341e58170841675e77baa9474305940e0451911e0ad1582bab5be",
    objective: "VC-03",
    alternatives: [
      [
        "La frecuencia con que el sistema emite avisos de inundación.",
        "Una mejor detección puede producir más avisos aun si la cantidad real de eventos se mantiene.",
      ],
      [
        "La proporción de viviendas ubicadas cerca de la desembocadura.",
        "La localización de viviendas puede influir en el riesgo, pero no mide cuántas veces ocurrió el evento.",
      ],
      [
        "La frecuencia de las inundaciones que efectivamente ocurrieron.",
        "El equipo separa los avisos registrados de los eventos reales y pide series comparables para estudiar estos últimos.",
      ],
      [
        "La intensidad con que llovió durante los años de observación.",
        "Las lluvias intensas son una condición posible. El término se refiere a la ocurrencia del evento, no a la magnitud de un factor.",
      ],
    ],
  },
  {
    id: "reading-avanzado-8-3--quiz",
    predecessor: "b6e5c4e502321c9c847fa70fb4a1740440676d6562696a72883e12b1aadaa85d",
    objective: "VC-03",
    alternatives: [
      [
        "La cercanía en el tiempo entre una fuente y el acontecimiento.",
        "La fecha aporta contexto, pero por sí sola no identifica quién produjo la fuente ni en qué circunstancias.",
      ],
      [
        "El origen comprobable de la fuente, incluida su autoría y su contexto.",
        "El resumen sin autor ni fecha impide rastrear ese origen. El decreto se interpreta considerando la institución que lo produjo.",
      ],
      [
        "La concordancia de una fuente con documentos independientes.",
        "La concordancia se comprueba al cotejar versiones. Ese paso evalúa lo que dicen después de situarlas en su contexto.",
      ],
      [
        "La posición que el investigador asigna a una fuente por su utilidad.",
        "La utilidad es un juicio de quien investiga. El origen depende de cómo y por quién fue producida la fuente.",
      ],
    ],
  },
] as const;

const levels = ["principiante", "intermedio", "avanzado"] as const;
export const vocabularyQuizHash = (item: unknown) =>
  createHash("sha256").update(JSON.stringify(item)).digest("hex");

export function prepareVocabularyQuizRepairs(
  bank = levels.flatMap((level) => readingPool(level, "Vocabulario en contexto", "quiz")),
) {
  const byId = new Map(bank.map((item) => [item.id, item]));
  if (byId.size !== bank.length) throw new Error("Duplicate Quiz predecessor ID");
  return repairs.map((repair) => {
    const { id, predecessor, objective, alternatives } = repair;
    const original = byId.get(id);
    if (
      !original ||
      original.subtopic !== "Vocabulario en contexto" ||
      !("question" in original) ||
      vocabularyQuizHash(original) !== predecessor
    ) {
      throw new Error("Vocabulary Quiz predecessor drift: " + id);
    }
    const [first, second, third, fourth] = alternatives;
    const options: [string, string, string, string] = [first[0], second[0], third[0], fourth[0]];
    const explanation = alternatives.map(([option, reason]) => `«${option}» ${reason}`).join(" ");
    const passage = "passage" in repair ? repair.passage : original.passage;
    const candidate = { ...original, passage, options, explanation };
    return {
      id,
      predecessor_sha256: predecessor,
      candidate_sha256: vocabularyQuizHash(candidate),
      objective,
      semantic_status: "REVIEW",
      candidate,
    };
  });
}
