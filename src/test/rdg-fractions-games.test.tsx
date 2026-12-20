import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { createProportionsPreviewProvider as preview } from "../../qa/certification/rdg/proportions-game-preview";
import { projectFractionsGames } from "../../qa/certification/rdg/fractions-game-candidates.mjs";
import { reviewFractions } from "../../qa/certification/rdg/fractions-game-review.mjs";
import type { ProportionsGameCandidate as Candidate } from "../../qa/certification/rdg/proportions-game-preview";

const rows = projectFractionsGames();
const models: Candidate[] = rows.map(({ model }: { model: Candidate }) => model);
const { Card, pool } = preview(models);
it("Fracciones: preserva el inventario y rechaza una respuesta alterada por ID", () => {
  const { plan, inventory } = reviewFractions(rows);
  expect(inventory).toBe("e8f48c0e1cfbd4103d588266abf75bb5b9c44ffbf7536c9471cd26ab92ee4aed");
  expect(plan.new_pass).toBe(0);
  expect(plan.batches).toHaveLength(6);
  const patterns = new Set(
    models
      .filter((x) => x.mode === "clasificar")
      .map((x) => x.assertions.map((a) => a.truth).join()),
  );
  expect(patterns.size).toBe(8);
});
it("Fracciones: muestra la causa después de decidir, por objetivo, nivel y modo", () => {
  const scopes = new Set<string>();
  for (const item of models) {
    const scope = [item.family, item.level, item.mode].join("/");
    if (scopes.has(scope)) continue;
    scopes.add(scope);
    expect(
      pool(item.topic, item.subtopic, item.level, item.mode).find((x) => x.id === item.id),
    ).toBe(item);
    for (const wrong of [false, true]) {
      const onResult = vi.fn();
      render(<Card item={item} onResult={onResult} onNext={() => {}} isLast={false} />);
      const select = (name: string) =>
        fireEvent.click(screen.getByRole("button", { name, exact: true }));
      let cause: string | undefined;
      expect(screen.queryByRole("region", { name: "Explicación del resultado" })).toBeNull();
      if (item.mode === "clasificar") {
        for (const [i, a] of item.assertions.entries()) {
          select(a.truth !== (wrong && i === 1) ? "Verdadero" : "Falso");
          if (i === 1) cause = item.assertionExplanations?.[a.text];
        }
      } else {
        const steps =
          item.mode === "quiz"
            ? [{ choices: item.options, answerIndex: item.answerIndex }]
            : item.steps;
        for (const [i, step] of steps.entries()) {
          const v = step.choices[(step.answerIndex + Number(wrong && i === 0)) % 4]!;
          if (i === 0)
            cause = (
              item.mode === "quiz" ? item.optionExplanations : item.stepOptionExplanations
            )?.[v];
          select(v);
        }
      }
      expect(onResult).toHaveBeenCalledExactlyOnceWith(!wrong, expect.any(String));
      const explanation = screen.getByRole("region", { name: "Explicación del resultado" });
      expect(explanation).toHaveFocus();
      expect(explanation).toHaveTextContent(item.feedbackConcept);
      if (wrong) {
        expect(cause).toBeTruthy();
        expect(explanation).toHaveTextContent(cause!);
      }
      cleanup();
    }
  }
  expect(scopes.size).toBe(54);
}, 60000);
