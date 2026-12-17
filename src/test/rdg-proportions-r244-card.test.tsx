import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CandidateCard } from "../../qa/certification/rdg/proportions-game-preview";
import { projectProportionsGames } from "../../qa/certification/rdg/proportions-game-candidates.mjs";

it("R244 permuta cada decisión de forma independiente sin alterar el modelo ni el feedback", () => {
  let paths = 0;
  for (const { model } of projectProportionsGames()) {
    if (model.mode === "clasificar") continue;
    const before = JSON.stringify(model);
    const steps =
      model.mode === "construir"
        ? model.steps
        : [{ choices: model.options, answerIndex: model.answerIndex }];
    for (const miss of [-1, ...steps.map((_: unknown, i: number) => i)]) {
      const onResult = vi.fn();
      const random = vi.spyOn(Math, "random").mockReturnValue(0.999);
      try {
        // Fisher–Yates: rotate the first decision left, leave the second untouched.
        for (let i = 1; i < steps[0].choices.length; i++) random.mockReturnValueOnce(0);
        render(<CandidateCard item={model} onResult={onResult} onNext={() => {}} isLast={false} />);
        const given = [];
        let cause;
        for (const [index, step] of steps.entries()) {
          const options = step.choices;
          const order = index === 0 ? [...options.slice(1), options[0]] : options;
          expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(order);
          const choice = options[(step.answerIndex + Number(index === miss)) % options.length];
          given.push(choice);
          if (index === miss)
            cause = (
              model.mode === "construir" && index === 0
                ? model.stepOptionExplanations
                : model.optionExplanations
            )[choice];
          fireEvent.click(screen.getByRole("button", { name: choice, exact: true }));
        }
        expect(onResult).toHaveBeenCalledExactlyOnceWith(miss === -1, given.join(" → "));
        const feedback = screen.getByRole("region", { name: "Explicación del resultado" });
        expect(feedback).toHaveFocus();
        expect(feedback).toHaveTextContent(model.feedbackConcept);
        if (miss !== -1) {
          expect(cause).toBeTruthy();
          expect(feedback).toHaveTextContent(cause);
        }
        expect(JSON.stringify(model)).toBe(before);
        paths++;
      } finally {
        random.mockRestore();
        cleanup();
      }
    }
  }
  expect(paths).toBe(25);
});
