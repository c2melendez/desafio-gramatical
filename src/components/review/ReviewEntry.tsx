import { lazy, type ReactNode } from "react";
import type { ReviewRoute } from "./SharedReview";

function reviewPreview(id: string, load: () => Promise<ReviewRoute>) {
  return lazy(async () => {
    const [{ SharedReview }, route] = await Promise.all([import("./SharedReview"), load()]);
    return {
      default: function TeacherReviewPreview({ back }: { back: ReactNode }) {
        return <SharedReview route={route} back={back} progressKey={"rdg:teacher-preview:" + id + ":r1"} />;
      },
    };
  });
}

export const teacherReviewCandidates = [
  { id: "inferencias", title: "Inferencias", Preview: reviewPreview("inferencias", () => import("@/lib/rdg/inference-candidate").then(m => m.INFERENCE_REVIEW)) },
  { id: "lectura-critica", title: "Lectura crítica", Preview: reviewPreview("lectura-critica", () => import("@/lib/rdg/critical-candidate").then(m => m.CRITICAL_REVIEW)) },
  { id: "proporciones", title: "Proporciones", Preview: reviewPreview("proporciones", () => import("@/lib/rdg/proportions-candidate").then(m => m.PROPORTIONS_REVIEW)) },
  { id: "genetica", title: "Genética", Preview: reviewPreview("genetica", () => import("@/lib/rdg/genetics-candidate").then(m => m.GENETICS_REVIEW)) },
] as const;
