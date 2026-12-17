import { createHash } from "node:crypto";
import { m2ReadingPool } from "../../../src/lib/m2-reading.ts";
import { readingSeedPool as readingPool } from "../../../src/lib/reading.ts";

// Play #380 freezes these seven Quiz predecessors. Guide PHUMA 2026, PDF pp. 6 and 13.
// This QA projection preserves the active bank. It produces REVIEW successors only.
// R234: every option is tied to passage evidence and the explanation marks the key.
// R234: shared stimulus of reading-avanzado-6-3. The Quiz successor and its
// Juegos, Repaso and Examen siblings must show the same passage.
export const AVANZADO_6_PASSAGE =
  "En una investigación con 240 estudiantes, quienes eligieron tutorías voluntarias promediaban 75 puntos al inicio y 81 al final. Quienes no asistieron pasaron de 71 a 74. En un apartado sobre posibles confusores, el equipo anotó que los grupos ya tenían medias iniciales distintas y no se midieron todas las condiciones de estudio doméstico. Un boletín atribuyó los ocho puntos de diferencia final exclusivamente a las tutorías. Los autores del estudio rechazaron esa conclusión causal y mantuvieron abierta la comparación.";

const repairs = [
  {
    id: "reading-principiante-2-3--quiz",
    predecessor: "27d31e76c209d133821ab6d926584938f254662bb0a53c6765e365f6d4098776",
    objective: "VC-03",
    alternatives: [
      [
        "Una lista de los experimentos presentados en cada puesto.",
        "Los registros sirven para «calcular la asistencia total». Una lista de experimentos no da cantidades de visitas.",
      ],
      [
        "Una valoración de las actividades escrita por un visitante.",
        "El texto llama a esa valoración «una apreciación personal». No es un registro y no sirve para contar visitas.",
      ],
      [
        "Una relación de los puestos inscritos antes de la feria.",
        "El texto ya nombra los puestos: física, biología y reciclaje. Lo que falta de física es el número de visitas.",
      ],
      [
        "Las anotaciones que reúnen los conteos de visitas por puesto.",
        "Se publicaron los de reciclaje (60) y biología (45), pero no el de física. Sin los tres no se puede calcular la asistencia total.",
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
        "El pasaje no menciona qué se leyó en los clubes. Los instrumentos aparecen junto a los promedios en puntos.",
      ],
      [
        "Los procedimientos para asignar estudiantes a los clubes.",
        "La falta de asignación al azar se menciona como un límite aparte, después de los instrumentos.",
      ],
      [
        "Las herramientas utilizadas para medir el rendimiento lector.",
        "Los profesores los aplicaron para obtener los puntajes de cada centro. Como eran distintos, 72 y 70 puntos pueden no medir lo mismo.",
      ],
      [
        "Los reportes sobre cuántos estudiantes dejaron los clubes.",
        "El texto dice que las tasas de abandono no se reportaron. Los instrumentos, en cambio, sí se aplicaron.",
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
        "Ese seguimiento es el registro de consumos antes y después. La sensibilización se nombra como una campaña, no como una medición.",
      ],
      [
        "La promoción de hábitos de uso responsable del agua.",
        "La campaña de sensibilización buscó cambiar la conducta de quienes consumen agua: celebró que el ahorro «echó raíces» en los hábitos.",
      ],
      [
        "La instalación de mecanismos para reducir el uso de agua.",
        "Los dispositivos ahorradores son otro factor. El texto dice que «también» hubo campañas, así que no son lo mismo.",
      ],
      [
        "La comunicación del descenso de consumo una vez medido.",
        "Las campañas ocurrieron «durante el período», junto a los dispositivos y el clima, como posible causa del ahorro. No anunciaban un resultado ya medido.",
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
        "Los dos relatos orales sitúan el mismo acontecimiento en fechas diferentes. La curadora llama «discrepancia» a esa diferencia.",
      ],
      [
        "Una falta de documentos sobre la historia de la celebración.",
        "El museo sí recopiló documentos. La palabra se refiere a los dos relatos que no concuerdan.",
      ],
      [
        "Una coincidencia entre recuerdos recogidos por el museo.",
        "Es lo contrario: los testimonios no coinciden en la fecha, y por eso hace falta comparar registros.",
      ],
      [
        "Una pérdida de credibilidad demostrada en uno de los relatos.",
        "La curadora dice que una discrepancia no significa que los testimonios carezcan de valor. Esa idea es la de la columna de opinión.",
      ],
    ],
  },
  {
    id: "reading-avanzado-6-3--quiz",
    predecessor: "3adf45f62c2fa981111b5577e75e3f66e9928d998e03266a7895b23813359c96",
    objective: "VC-03",
    passage: AVANZADO_6_PASSAGE,
    alternatives: [
      [
        "Cambios de puntaje medidos al terminar el periodo de tutorías.",
        "Esos cambios (de 75 a 81 y de 71 a 74) son los resultados. Los confusores son lo que impide interpretarlos.",
      ],
      [
        "Criterios para medir de la misma manera a ambos grupos.",
        "El texto no dice que se midiera igual. Señala diferencias entre los grupos que no se controlaron.",
      ],
      [
        "Efectos que las tutorías tuvieron sobre el estudio en casa.",
        "Las condiciones de estudio doméstico no se midieron, así que el texto no puede atribuirles efectos de las tutorías.",
      ],
      [
        "Factores ajenos a las tutorías que pueden explicar la diferencia.",
        "Las medias iniciales distintas y el estudio en casa no medido podrían explicar parte de la diferencia final. Por eso los autores rechazaron la conclusión causal.",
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
        "Los avisos aumentaron al ampliar el sistema. El equipo advierte que más avisos no prueban más inundaciones reales.",
      ],
      [
        "La proporción de viviendas ubicadas cerca de la desembocadura.",
        "Las viviendas cerca de la desembocadura son un posible factor de riesgo, no la frecuencia de las inundaciones.",
      ],
      [
        "La frecuencia de las inundaciones que efectivamente ocurrieron.",
        "El equipo habla de «incidencia real» frente a los avisos y pide series históricas para conocer cuántas inundaciones hubo.",
      ],
      [
        "La intensidad con que llovió durante los años de observación.",
        "Los años de lluvias intensas son una posible causa. La incidencia que falta estudiar es la de las inundaciones, no la de la lluvia.",
      ],
    ],
  },
  {
    id: "reading-avanzado-8-3--quiz",
    predecessor: "b6e5c4e502321c9c847fa70fb4a1740440676d6562696a72883e12b1aadaa85d",
    objective: "VC-03",
    alternatives: [
      [
        "La cercanía en el tiempo entre la fuente y el suceso.",
        "El texto llama a eso «proximidad temporal», una cualidad del decreto. El resumen no tiene problemas de cercanía: le faltan autor y fecha.",
      ],
      [
        "El origen verificable: quién produjo la fuente y cuándo.",
        "El resumen es «anónimo» y «sin fecha»: no tiene datos para verificar quién lo hizo ni cuándo. Eso es carecer de datos de procedencia.",
      ],
      [
        "La coincidencia de la fuente con registros independientes.",
        "Contrastar con registros independientes es lo que hicieron los investigadores después, para todas las fuentes. No es lo que le falta al resumen.",
      ],
      [
        "El valor que el investigador le asigna a la fuente.",
        "Valorar una fuente es un juicio de los investigadores. La procedencia es un dato de la fuente que puede verificarse o no.",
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
    const key = "answer" in original ? original.answer : -1;
    if (key < 0 || key > 3) throw new Error("Vocabulary Quiz key missing: " + id);
    const explanation = alternatives
      .map(
        ([option, reason], index) =>
          `«${option}» ${index === key ? "Correcta" : "Incorrecta"}. ${reason}`,
      )
      .join(" ");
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

// R234: Juegos, Repaso and Examen share the avanzado-6 seed with the Quiz.
// Only the passage is aligned; question, options, key and claims stay as-is.
const siblingAlignments = [
  {
    id: "reading-avanzado-6-3--juegos",
    mode: "juegos",
    predecessor: "85ba35a6c8766c1cf52cc9fe7c9352d92852a19c40671420aa54d5c1d61ba773",
  },
  {
    id: "reading-avanzado-6-3--repaso",
    mode: "repaso",
    predecessor: "f75c826a78520c84e8075ee33492ec795d3c61ab1ebf29925e3aa16b3e983c84",
  },
  {
    id: "reading-avanzado-6-3--examen",
    mode: "examen",
    predecessor: "a4607162ecc32c6bee70e0510898b4c2f06958b42e5616e4ec537f450de4b032",
  },
] as const;

export function prepareAvanzado6SiblingAlignments(
  bank = siblingAlignments.flatMap(({ mode }) =>
    readingPool("avanzado", "Vocabulario en contexto", mode),
  ),
) {
  const byId = new Map(bank.map((item) => [item.id, item]));
  if (byId.size !== bank.length) throw new Error("Duplicate sibling predecessor ID");
  return siblingAlignments.map(({ id, mode, predecessor }) => {
    const original = byId.get(id);
    if (
      !original ||
      original.subtopic !== "Vocabulario en contexto" ||
      vocabularyQuizHash(original) !== predecessor
    ) {
      throw new Error("Vocabulary sibling predecessor drift: " + id);
    }
    const candidate = { ...original, passage: AVANZADO_6_PASSAGE };
    return {
      id,
      mode,
      predecessor_sha256: predecessor,
      candidate_sha256: vocabularyQuizHash(candidate),
      semantic_status: "REVIEW",
      candidate,
    };
  });
}

// R234: the M2 compositions avanzado-6 of Juegos, Repaso and Examen quote the
// avanzado-6 sibling as LECTURA A. They are regenerated with the real M2
// generator over the aligned base, so only LECTURA A may change.
const m2Alignments = [
  {
    id: "m2-reading-vocabulario-en-contexto-juegos-avanzado-6",
    mode: "juegos",
    predecessor: "5de84b298cef90b684dbb83aa38016e6bc6dd6f56997dee6da7e27ba2781044d",
  },
  {
    id: "m2-reading-vocabulario-en-contexto-repaso-avanzado-6",
    mode: "repaso",
    predecessor: "ef5abe73c6e60c5d2e820c6286d52813109ced78fc35a28f7bb0305cdc25ede0",
  },
  {
    id: "m2-reading-vocabulario-en-contexto-examen-avanzado-6",
    mode: "examen",
    predecessor: "11c36c7a4c9a4a7f808e9e3c213bce6e365b0f3d926e19a5659d36c7a6c1ea64",
  },
] as const;

export function prepareAvanzado6M2Alignments() {
  const siblings = new Map(
    prepareAvanzado6SiblingAlignments().map(({ id, candidate }) => [id, candidate]),
  );
  return m2Alignments.map(({ id, mode, predecessor }) => {
    const live = readingPool("avanzado", "Vocabulario en contexto", mode);
    const base = live.filter((item) => !/^m[23]-/.test(item.id));
    const original = live.find((item) => item.id === id);
    if (!original || vocabularyQuizHash(original) !== predecessor)
      throw new Error("Vocabulary M2 predecessor drift: " + id);
    const aligned = m2ReadingPool(
      "avanzado",
      "Vocabulario en contexto",
      mode,
      base.map((item) => siblings.get(item.id) ?? item),
    );
    const candidate = aligned.find((item) => item.id === id);
    const [, lecturaB] = original.passage.split("\n\nLECTURA B — ");
    if (
      !candidate ||
      !("sourceIds" in original) ||
      original.sourceIds[0] !== `reading-avanzado-6-3--${mode}` ||
      candidate.passage !== "LECTURA A — " + AVANZADO_6_PASSAGE + "\n\nLECTURA B — " + lecturaB ||
      JSON.stringify({ ...candidate, passage: original.passage }) !== JSON.stringify(original)
    ) {
      throw new Error("Vocabulary M2 alignment changed more than LECTURA A: " + id);
    }
    return {
      id,
      mode,
      predecessor_sha256: predecessor,
      candidate_sha256: vocabularyQuizHash(candidate),
      semantic_status: "REVIEW",
      candidate,
    };
  });
}
