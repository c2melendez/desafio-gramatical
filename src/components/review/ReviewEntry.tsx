import { lazy, type ReactNode } from "react";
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
    id: "inferencias",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Inferencias",
    Preview: reviewPreview("inferencias", () =>
      import("@/lib/rdg/inference-candidate").then((m) => m.INFERENCE_REVIEW),
    ),
  },
  {
    id: "lectura-critica",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lectura crítica",
    Preview: reviewPreview("lectura-critica", () =>
      import("@/lib/rdg/critical-candidate").then((m) => m.CRITICAL_REVIEW),
    ),
  },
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
    id: "proporciones",
    area: "matematicas",
    topic: "Aritmética",
    title: "Proporciones",
    Preview: reviewPreview("proporciones", () =>
      import("@/lib/rdg/proportions-candidate").then((m) => m.PROPORTIONS_REVIEW),
    ),
  },
  {
    id: "genetica",
    area: "naturales",
    topic: "Biología",
    title: "Genética",
    Preview: reviewPreview("genetica", () =>
      import("@/lib/rdg/genetics-candidate").then((m) => m.GENETICS_REVIEW),
    ),
  },
] as const;

export function reviewCandidateFor({ area, tema, subtema }: StudySelection) {
  return teacherReviewCandidates.find(
    (route) => route.area === area && route.topic === tema && route.title === subtema,
  );
}
