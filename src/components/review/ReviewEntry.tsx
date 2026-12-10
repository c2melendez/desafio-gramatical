import { lazy, type ReactNode } from "react";
import type { ReviewRoute } from "./SharedReview";

function reviewPreview(load: () => Promise<ReviewRoute>) {
  return lazy(async () => {
    const [{ SharedReview }, route] = await Promise.all([import("./SharedReview"), load()]);
    return {
      default: function TeacherReviewPreview({ back }: { back: ReactNode }) {
        return <SharedReview route={route} back={back} />;
      },
    };
  });
}

export const teacherReviewCandidates = [
  { id: "inferencias", title: "Inferencias", Preview: reviewPreview(() => import("@/lib/rdg/inference-candidate").then(m => m.INFERENCE_REVIEW)) },
  { id: "lectura-critica", title: "Lectura crítica", Preview: reviewPreview(() => import("@/lib/rdg/critical-candidate").then(m => m.CRITICAL_REVIEW)) },
  { id: "proporciones", title: "Proporciones", Preview: reviewPreview(() => import("@/lib/rdg/proportions-candidate").then(m => m.PROPORTIONS_REVIEW)) },
  { id: "genetica", title: "Genética", Preview: reviewPreview(() => import("@/lib/rdg/genetics-candidate").then(m => m.GENETICS_REVIEW)) },
] as const;
