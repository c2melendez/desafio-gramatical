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
    id: "fracciones",
    area: "matematicas",
    topic: "Aritmética",
    title: "Fracciones",
    Preview: reviewPreview(
      "fracciones",
      () => import("@/lib/rdg/arithmetic-pilots").then((m) => m.FRACTIONS_REVIEW),
      2,
    ),
  },
  {
    id: "porcentajes",
    area: "matematicas",
    topic: "Aritmética",
    title: "Porcentajes",
    Preview: reviewPreview(
      "porcentajes",
      () => import("@/lib/rdg/arithmetic-pilots").then((m) => m.PERCENTAGES_REVIEW),
      2,
    ),
  },
] as const;

export function reviewCandidateFor({ area, tema, subtema }: StudySelection) {
  return teacherReviewCandidates.find(
    (route) => route.area === area && route.topic === tema && route.title === subtema,
  );
}
