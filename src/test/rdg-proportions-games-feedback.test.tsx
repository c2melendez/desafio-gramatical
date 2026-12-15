import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { MathExerciseCard } from "@/components/games/MathExerciseCard";
import { projectProportionsGames } from "../../qa/certification/rdg/proportions-game-candidates.mjs";

it("verifica decisiones en el componente vigente y el feedback específico del candidato", () => {
  for (const { model } of projectProportionsGames()) {
    for (const correct of [true, false]) {
      const onResult = vi.fn();
      render(
        <MathExerciseCard item={model} onResult={onResult} onNext={() => {}} isLast={false} />,
      );
      let specificFeedback: string | undefined;
      if (model.mode === "clasificar") {
        for (const [index, claim] of model.assertions.entries()) {
          const wrong = !correct && index === 1;
          fireEvent.click(
            screen.getByRole("button", {
              name: claim.truth !== wrong ? "Verdadero" : "Falso",
              exact: true,
            }),
          );
          if (wrong) specificFeedback = model.assertionExplanations[claim.text];
        }
      } else {
        const steps =
          model.mode === "construir"
            ? model.steps
            : [{ choices: model.options, answerIndex: model.answerIndex }];
        for (const [index, step] of steps.entries()) {
          const wrong = !correct && index === 0;
          const value =
            step.choices[wrong ? (step.answerIndex + 1) % step.choices.length : step.answerIndex];
          fireEvent.click(screen.getByRole("button", { name: value, exact: true }));
          if (wrong)
            specificFeedback = (
              model.mode === "construir" ? model.stepOptionExplanations : model.optionExplanations
            )[value];
        }
      }
      expect(onResult).toHaveBeenCalledExactlyOnceWith(correct, expect.any(String));
      expect(model.feedbackConcept).toBeTruthy();
      if (!correct) {
        expect(specificFeedback).toBeTruthy();
        const feedback = screen.getByRole("region", { name: "Explicación del resultado" });
        expect(feedback).toHaveTextContent(model.explanation);
        if (model.mode === "quiz") expect(feedback).toHaveTextContent(specificFeedback!);
      }
      cleanup();
    }
  }
});
