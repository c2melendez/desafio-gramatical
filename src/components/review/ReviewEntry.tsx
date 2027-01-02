import { lazy, type ReactNode } from "react";
import { arithmeticReviewEntries } from "@/lib/rdg/arithmetic-review-entries";
import type { StudySelection } from "@/lib/study-context";
import type { ReviewRoute } from "./SharedReview";

function reviewPreview(id: string, load: () => Promise<ReviewRoute>, revision = 1) {
  return lazy(async () => {
    const [{ SharedReview }, route] = await Promise.all([import("./SharedReview"), load()]);
    return {
      default: function TeacherReviewPreview({
        back,
        context = "teacher",
      }: {
        back: ReactNode;
        context?: "teacher" | "student";
      }) {
        return (
          <SharedReview
            route={route}
            back={back}
            progressKey={"rdg:" + context + "-preview:" + id + ":r" + revision}
          />
        );
      },
    };
  });
}

export const teacherReviewCandidates = [
  {
    id: "vocabulario-en-contexto",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Vocabulario en contexto",
    Preview: reviewPreview(
      "vocabulario-en-contexto",
      () => import("@/lib/rdg/vocabulary-candidate").then((m) => m.VOCABULARY_REVIEW),
      2,
    ),
  },
  {
    id: "inferencias",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Inferencias",
    Preview: reviewPreview(
      "inferencias",
      () => import("@/lib/rdg/inference-candidate").then((m) => m.INFERENCE_REVIEW),
    ),
  },
  {
    id: "lectura-critica",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lectura crítica",
    Preview: reviewPreview(
      "lectura-critica",
      () => import("@/lib/rdg/critical-candidate").then((m) => m.CRITICAL_REVIEW),
    ),
  },
  ...arithmeticReviewEntries.map(({ load, ...entry }) => ({ ...entry, Preview: reviewPreview(entry.id, load, 2) })),
  {
    id: "mcd-y-mcm",
    area: "matematicas",
    topic: "Aritmética",
    title: "MCD y MCM",
    Preview: reviewPreview(
      "mcd-y-mcm",
      () => import("@/lib/rdg/factors-candidate").then((m) => m.FACTORS_REVIEW),
    ),
  },
  {
    id: "potencias",
    area: "matematicas",
    topic: "Aritmética",
    title: "Potencias",
    Preview: reviewPreview(
      "potencias",
      () => import("@/lib/rdg/powers-candidate").then((m) => m.POWERS_REVIEW),
    ),
  },
  {
    id: "tablas-y-graficas",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Tablas y gráficas",
    Preview: reviewPreview(
      "tablas-y-graficas",
      () => import("@/lib/rdg/tables-candidate").then((m) => m.TABLES_REVIEW),
    ),
  },
  {
    id: "dispersion-de-datos",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Dispersión de datos",
    Preview: reviewPreview(
      "dispersion-de-datos",
      () => import("@/lib/rdg/dispersion-candidate").then((m) => m.DISPERSION_REVIEW),
    ),
  },
  {
    id: "probabilidad",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Probabilidad",
    Preview: reviewPreview(
      "probabilidad",
      () => import("@/lib/rdg/probability-candidate").then((m) => m.PROBABILITY_REVIEW),
    ),
  },
  {
    id: "promedios",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Promedios",
    Preview: reviewPreview(
      "promedios",
      () => import("@/lib/rdg/averages-candidate").then((m) => m.AVERAGES_REVIEW),
    ),
  },
  {
    id: "biomoleculas",
    area: "naturales",
    topic: "Biología",
    title: "Biomoléculas",
    Preview: reviewPreview(
      "biomoleculas",
      () => import("@/lib/rdg/biomolecules-candidate").then((m) => m.BIOMOLECULES_REVIEW),
    ),
  },
  {
    id: "genetica",
    area: "naturales",
    topic: "Biología",
    title: "Genética",
    Preview: reviewPreview(
      "genetica",
      () => import("@/lib/rdg/genetics-candidate").then((m) => m.GENETICS_REVIEW),
    ),
  },
  {
    id: "independencia",
    area: "sociales",
    topic: "Historia de Honduras",
    title: "Independencia",
    Preview: reviewPreview(
      "independencia",
      () => import("@/lib/rdg/independence-candidate").then((m) => m.INDEPENDENCE_REVIEW),
    ),
  },
  {
    id: "conectores",
    area: "espanol",
    topic: "Redacción",
    title: "Conectores",
    Preview: reviewPreview(
      "conectores",
      () => import("@/lib/rdg/connectors-candidate").then((m) => m.CONNECTORS_REVIEW),
    ),
  },
  {
    id: "correccion",
    area: "espanol",
    topic: "Redacción",
    title: "Corrección",
    Preview: reviewPreview(
      "correccion",
      () => import("@/lib/rdg/correction-candidate").then((m) => m.CORRECTION_REVIEW),
    ),
  },
  {
    id: "adequacy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Adecuación y referente",
    Preview: reviewPreview(
      "adequacy",
      () => import("@/lib/rdg/adequacy-candidate").then((m) => m.ADEQUACY_REVIEW),
    ),
  },
  {
    id: "hypernymy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Hiperonimia",
    Preview: reviewPreview(
      "hypernymy",
      () => import("@/lib/rdg/hypernymy-candidate").then((m) => m.HYPERNYMY_REVIEW),
    ),
  },
  {
    id: "homonymy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Homonimia y polisemia",
    Preview: reviewPreview(
      "homonymy",
      () => import("@/lib/rdg/homonymy-candidate").then((m) => m.HOMONYMY_REVIEW),
    ),
  },
  {
    id: "morphosyntax",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Morfosintaxis",
    Preview: reviewPreview(
      "morphosyntax",
      () => import("@/lib/rdg/morphosyntax-candidate").then((m) => m.MORPHOSYNTAX_REVIEW),
    ),
  },
  {
    id: "cohesion",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Cohesión y coherencia",
    Preview: reviewPreview(
      "cohesion",
      () => import("@/lib/rdg/cohesion-candidate").then((m) => m.COHESION_REVIEW),
    ),
  },
  {
    id: "synonyms",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Sinónimos y antónimos",
    Preview: reviewPreview(
      "synonyms",
      () => import("@/lib/rdg/synonyms-candidate").then((m) => m.SYNONYMS_REVIEW),
    ),
  },
  {
    id: "categories",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Categorías gramaticales",
    Preview: reviewPreview(
      "categories",
      () => import("@/lib/rdg/categories-candidate").then((m) => m.CATEGORIES_REVIEW),
    ),
  },
  {
    id: "textanalysis",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Análisis de textos",
    Preview: reviewPreview(
      "textanalysis",
      () => import("@/lib/rdg/textanalysis-candidate").then((m) => m.TEXT_ANALYSIS_REVIEW),
    ),
  },
  {
    id: "comparative",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lectura comparada",
    Preview: reviewPreview(
      "comparative",
      () => import("@/lib/rdg/comparative-candidate").then((m) => m.COMPARATIVE_REVIEW),
    ),
  },
  {
    id: "figurative",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lenguaje figurado",
    Preview: reviewPreview(
      "figurative",
      () => import("@/lib/rdg/figurative-candidate").then((m) => m.FIGURATIVE_REVIEW),
    ),
  },
  {
    id: "generalization",
    area: "espanol",
    topic: "Redacción",
    title: "Generalización e integración",
    Preview: reviewPreview(
      "generalization",
      () => import("@/lib/rdg/generalization-candidate").then((m) => m.GENERALIZATION_REVIEW),
    ),
  },
  {
    id: "elision",
    area: "espanol",
    topic: "Redacción",
    title: "Elisión y adición",
    Preview: reviewPreview(
      "elision",
      () => import("@/lib/rdg/elision-candidate").then((m) => m.ELISION_REVIEW),
    ),
  },
  {
    id: "organizacion",
    area: "espanol",
    topic: "Redacción",
    title: "Organización textual",
    Preview: reviewPreview(
      "organizacion",
      () => import("@/lib/rdg/organization-candidate").then((m) => m.ORGANIZATION_REVIEW),
    ),
  },
] as const;

export function reviewCandidateFor({ area, tema, subtema }: StudySelection) {
  return teacherReviewCandidates.find(
    (route) => route.area === area && route.topic === tema && route.title === subtema,
  );
}
