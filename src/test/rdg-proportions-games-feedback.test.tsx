import dossier from "../../qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion.json";
import { mathM3R197CandidatePool } from "@/lib/math-m3";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { MathPlaySession } from "@/routes/matematicas";
import type { MathModel } from "@/lib/math-m1";
import { emptyRotation, recordRotation, selectRotation } from "@/lib/rotation";
import { createProportionsPreviewProvider } from "../../qa/certification/rdg/proportions-game-preview";
import { projectProportionsGames } from "../../qa/certification/rdg/proportions-game-candidates.mjs";

const proportionsPreviewProvider = createProportionsPreviewProvider(
  projectProportionsGames().map(({ model }) => model),
);
const PreviewCard = proportionsPreviewProvider.Card;

it("verifica decisiones en el componente de ensayo y el feedback por decisión", () => {
  for (const row of projectProportionsGames()) {
    const model = proportionsPreviewProvider
      .pool("Aritmética", "Proporciones", "intermedio", row.model.mode)
      .find((x) => x.id === row.id) as typeof row.model;
    expect(model).toEqual(row.model);
    for (const correct of [true, false]) {
      const onResult = vi.fn();
      render(<PreviewCard item={model} onResult={onResult} onNext={() => {}} isLast={false} />);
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
      const feedback = screen.getByRole("region", { name: "Explicación del resultado" });
      expect(feedback).toHaveFocus();
      expect(feedback).toHaveTextContent(model.feedbackConcept);
      expect(feedback).toHaveTextContent(model.explanation);
      if (!correct) {
        expect(specificFeedback).toBeTruthy();
        expect(feedback).toHaveTextContent(specificFeedback!);
      }
      cleanup();
    }
  }
});

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

it("conserva 50 posiciones por modalidad, rota sin repetir y mide la exposición a las nuevas familias", () => {
  for (const mode of ["clasificar", "quiz", "construir"] as const) {
    const pool = proportionsPreviewProvider.pool("Aritmética", "Proporciones", "intermedio", mode);
    const live = mathM3R197CandidatePool("Aritmética", "Proporciones", "intermedio", mode);
    const records = dossier.records.filter((row) => row.mode === mode);
    const counts = new Map(records.map(({ id }) => [id, [0, 0, 0, 0, 0]]));
    const retries = new Map(records.map(({ id }) => [id, 0]));
    const objectives = new Set(
      pool.filter(({ id }) => counts.has(id)).map(({ operation }) => operation),
    );
    expect(objectives.size).toBe(5);
    expect(pool.map(({ id }) => id)).toEqual(live.map(({ id }) => id));
    expect(pool).toHaveLength(50);
    let firstWithoutCandidate = 0;
    for (let seed = 1; seed <= 500; seed++) {
      let state = emptyRotation();
      const random = randomFrom(seed);
      for (let session = 0; session < 5; session++) {
        const next = selectRotation(pool, state, 10, random);
        expect(next).toHaveLength(10);
        expect(next.every(({ id }) => !state.seen.includes(id))).toBe(true);
        if (session === 0 && next.every(({ id }) => !counts.has(id))) firstWithoutCandidate++;
        for (const { id } of next) {
          const tally = counts.get(id);
          if (tally) tally[session] = (tally[session] ?? 0) + 1;
          state = recordRotation(state, id, !tally);
        }
      }
      expect(state.seen).toHaveLength(50);
      const retry = new Set(selectRotation(pool, state, 10, random).map(({ id }) => id));
      for (const [id, count] of retries) {
        if (!state.last.includes(id)) {
          expect(retry.has(id)).toBe(true);
          retries.set(id, count + 1);
        }
      }
    }
    expect(firstWithoutCandidate).toBe(
      dossier.preview_observations.distribution.first_game_without_candidate_per_mode,
    );
    for (const row of records) {
      expect(counts.get(row.id)).toEqual(row.distribution.by_game);
      expect(retries.get(row.id)).toBe(row.distribution.retry_when_outside_previous_game);
    }
  }
});

it.each(["clasificar", "quiz", "construir"] as const)(
  "juega diez rondas de %s con el motor de Matemáticas sin escribir historial",
  async (mode) => {
    const before = { ...localStorage };
    const selection = { subtema: "Proporciones", modo: mode, nivel: "intermedio" } as const;
    const getPool = vi.spyOn(proportionsPreviewProvider, "pool");
    const preview = { pool: getPool, Card: PreviewCard, random: randomFrom(1) };
    const root = createRootRoute({
      component: () => <MathPlaySession selection={selection} preview={preview} />,
    });
    const router = createRouter({
      routeTree: root,
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);
    try {
      await screen.findByTestId("game-session-header");
      const pool = proportionsPreviewProvider.pool(
        "Aritmética",
        selection.subtema,
        selection.nivel,
        selection.modo,
      );
      const byPrompt = new Map(pool.map((item) => [item.prompt, item]));
      let candidatesPlayed = 0;
      const rounds = new Set<string>();
      for (let index = 0; index < 10; index++) {
        const heading = screen.getByRole("heading", { level: 2 });
        const item = byPrompt.get(heading.textContent ?? "") as MathModel;
        expect(item).toBeDefined();
        expect(rounds.has(item.id)).toBe(false);
        rounds.add(item.id);
        if (item.family.startsWith("proporciones-")) candidatesPlayed++;
        const answers =
          item.mode === "clasificar"
            ? item.assertions.map(({ truth }) => (truth ? "Verdadero" : "Falso"))
            : item.mode === "construir"
              ? item.steps.map((step) => step.choices[step.answerIndex])
              : [item.expected];
        for (const answer of answers) {
          fireEvent.click(screen.getByRole("button", { name: answer, exact: true }));
        }
        fireEvent.click(
          screen.getByRole("button", {
            name: index === 9 ? "Ver resultados" : "Continuar",
            exact: true,
          }),
        );
      }
      expect(candidatesPlayed).toBeGreaterThan(0);
      expect(screen.getByRole("heading", { name: "¡Reto matemático completado!" })).toBeVisible();
      expect(screen.getByText("10/10")).toBeVisible();
      expect({ ...localStorage }).toEqual(before);
      expect(getPool).toHaveBeenCalledWith("Aritmética", "Proporciones", "intermedio", mode);
    } finally {
      getPool.mockRestore();
      cleanup();
    }
  },
);
