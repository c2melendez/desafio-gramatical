import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { createProportionsPreviewProvider as preview } from "../../qa/certification/rdg/proportions-game-preview";
import {
  projectFractionsGames,
  projectRankedFractions,
  projectVisibleFractions,
  projectVariedFractions,
  projectFractionFeedback,
} from "../../qa/certification/rdg/fractions-game-candidates.mjs";
import { reviewFractions, verifyFractionLinks } from "../../qa/certification/rdg/fractions-game-review.mjs";
import type { ProportionsGameCandidate as Candidate } from "../../qa/certification/rdg/proportions-game-preview";

const rows = projectFractionsGames();
const models: Candidate[] = rows.map(
  ({ model }: { model: Candidate }) => model,
);
const { Card, pool } = preview(models);
it("Fracciones: preserva el inventario y rechaza una respuesta alterada por ID", () => {
  const { plan, inventory } = reviewFractions(rows);
  expect(inventory).toBe(
    "e8f48c0e1cfbd4103d588266abf75bb5b9c44ffbf7536c9471cd26ab92ee4aed",
  );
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
      pool(item.topic, item.subtopic, item.level, item.mode).find(
        (x) => x.id === item.id,
      ),
    ).toBe(item);
    for (const wrong of [false, true]) {
      const onResult = vi.fn();
      render(
        <Card
          item={item}
          onResult={onResult}
          onNext={() => {}}
          isLast={false}
        />,
      );
      const select = (name: string) =>
        fireEvent.click(screen.getByRole("button", { name, exact: true }));
      let cause: string | undefined;
      expect(
        screen.queryByRole("region", { name: "Explicación del resultado" }),
      ).toBeNull();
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
          const v =
            step.choices[(step.answerIndex + Number(wrong && i === 0)) % 4]!;
          if (i === 0)
            cause = (
              item.mode === "quiz"
                ? item.optionExplanations
                : item.stepOptionExplanations
            )?.[v];
          select(v);
        }
      }
      expect(onResult).toHaveBeenCalledExactlyOnceWith(
        !wrong,
        expect.any(String),
      );
      const explanation = screen.getByRole("region", {
        name: "Explicación del resultado",
      });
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

const prior = projectRankedFractions(rows);
const next = projectVisibleFractions(prior);
const ranked: Candidate[] = next.map((r: { model: Candidate }) => r.model);
const varied = projectVariedFractions(next);
const current: Candidate[] = varied.map((r: { model: Candidate }) => r.model);
const revised = projectFractionFeedback(varied);
const reviewModels: Candidate[] = revised.map((r: { model: Candidate }) => r.model);
const repaired = preview(reviewModels);

it("Fracciones: distingue el numerador del complemento y preserva cada decisión", () => {
  expect(reviewFractions(revised).inventory).toBe(
    "c91162e3e70f08e19be1fd45b303791f4a763731a219a263f375063d16e459dc",
  );
  const changed = { quiz: 0, construir: 0, clasificar: 0 };
  for (const [i, q] of reviewModels.entries()) {
    const old = current[i]!;
    if (q === old) continue;
    changed[q.mode]++;
    expect(revised[i].r5_hash).toBe(varied[i].candidate_hash);
    expect(q).toEqual({
      ...old, explanation: q.explanation, assertionExplanations: q.assertionExplanations,
      optionExplanations: q.optionExplanations,
    });
    const visible = q.mode === "clasificar" ? q.assertionExplanations : q.optionExplanations;
    expect(JSON.stringify(visible)).toContain("no germinaron. Al simplificar");
    expect(JSON.stringify(visible)).not.toContain("Contaste las que no germinaron.");
    expect(q.explanation).not.toContain("Contaste las que no germinaron.");
  }
  expect(changed).toEqual({ quiz: 16, construir: 16, clasificar: 11 });
  const quiz = structuredClone(varied.find((r: { model: Candidate }) =>
    r.model.mode === "quiz" && r.model.family === "FR-01"));
  quiz.model.optionExplanations[quiz.model.expected] = "Contaste las que no germinaron.";
  expect(() => projectFractionFeedback([quiz])).toThrow(/invalid complement numerator/);
});

function ranks(items: Candidate[]) {
  const groups = new Map<string, Set<number>>();
  for (const item of items) {
    if (item.mode === "clasificar") continue;
    for (const [i, step] of item.steps.entries()) {
      if (i === 0 && item.mode === "quiz") continue;
      const key = [item.family, item.level, item.mode, i].join("/");
      const set = groups.get(key) ?? new Set<number>();
      set.add(
        step.choices.filter(
          (x) => Number(x) < Number(step.choices[step.answerIndex]),
        ).length,
      );
      groups.set(key, set);
    }
  }
  expect(groups.size).toBe(54);
  for (const group of groups.values()) expect(group.size).toBeGreaterThan(1);
}
it("Fracciones: detecta el rango fijo de R2 y conserva los estímulos y las clasificaciones", () => {
  expect(() => ranks(models)).toThrow();
  ranks(ranked);
  expect(reviewFractions(next).inventory).toBe(
    "a8a210123bdc666c848a13fccdd9028c3bfa8141a2fcd784c0fafe1a9dc08d49",
  );
  expect(reviewFractions(prior).inventory).toBe(
    "c33062524902e33817206fec67ca9dd3a016835c89680bf3b8153c4b82f6bf9a",
  );
  for (const [i, q] of ranked.entries()) {
    const old = models[i]!;
    expect([q.id, q.prompt, q.expected, q.family]).toEqual([
      old.id,
      old.prompt,
      old.expected,
      old.family,
    ]);
    if (q.mode === "clasificar") expect(q).toBe(old);
    else expect(next[i].r2_hash).toBe(rows[i].candidate_hash);
  }
});

for (const mode of ["quiz", "clasificar", "construir"] as const)
  it(
    "Fracciones: selector, foco y causas por ID en " + mode,
    () => {
      const items = reviewModels.filter((q) => q.mode === mode);
      expect(items).toHaveLength(150);
      for (const item of items) {
        expect(
          repaired
            .pool(item.topic, item.subtopic, item.level, item.mode)
            .find((x) => x.id === item.id),
        ).toBe(item);
        const answers =
          mode === "clasificar"
            ? item.assertions.map((a) => (a.truth ? "Verdadero" : "Falso"))
            : mode === "quiz"
              ? [item.expected]
              : item.steps.map((s) => s.choices[s.answerIndex]!);
        for (let wrong = -1; wrong < answers.length; wrong++) {
          const result = vi.fn(),
            advance = vi.fn();
          const { container } = render(
            <repaired.Card
              item={item}
              onNext={advance}
              onResult={result}
              isLast={false}
            />,
          );
          const feedback = () =>
            container.querySelector('[aria-label="Explicación del resultado"]');
          let cause: string | undefined;
          for (const [i, value] of answers.entries()) {
            expect(feedback()).toBeNull();
            const target = Array.from(
              container.querySelectorAll("button"),
            ).find((b) => (b.textContent === value) === (wrong !== i))!;
            if (i === wrong)
              cause =
                mode === "clasificar"
                  ? item.assertionExplanations?.[item.assertions[i]!.text]
                  : (mode === "construir" && i === 0
                      ? item.stepOptionExplanations
                      : item.optionExplanations)?.[target.textContent!];
            fireEvent.click(target);
          }
          expect(result).toHaveBeenCalledExactlyOnceWith(
            wrong === -1,
            expect.any(String),
          );
          expect(feedback()).toHaveFocus();
          expect(feedback()).toHaveTextContent(item.feedbackConcept);
          expect(feedback()).not.toHaveTextContent(/undefined|NaN/);
          if (wrong !== -1) {
            expect(cause).toBeTruthy();
            expect(feedback()).toHaveTextContent(cause!);
          }
          fireEvent.click(container.querySelector("button")!);
          expect(advance).toHaveBeenCalledTimes(1);
          cleanup();
        }
      }
    },
    60000,
  );

it("Fracciones: elimina la longitud única de la respuesta sin tocar al resto", () => {
  let affected = 0;
  function cue(q: Candidate) {
    return (
      q.mode !== "clasificar" &&
      q.steps.some(
        (step, i) =>
          (i === 1 || q.mode === "construir") &&
          step.choices.filter(
            (v) => v.length === step.choices[step.answerIndex]!.length,
          ).length === 1,
      )
    );
  }
  for (const [i, q] of ranked.entries()) {
    expect(cue(q)).toBe(false);
    if (!cue(prior[i].model)) expect(next[i]).toBe(prior[i]);
    else {
      affected++;
      expect(next[i].r3_hash).toBe(prior[i].candidate_hash);
      expect(next[i].candidate_hash).not.toBe(prior[i].candidate_hash);
    }
  }
  expect(affected).toBe(84);
});

it("Fracciones: evita acertar el MCD por nivel en Construir", () => {
  function requireVariation(items: Candidate[]) {
    for (const level of ["principiante", "intermedio", "avanzado"]) {
      const group = items.filter(
        (q) =>
          q.level === level && q.mode === "construir" && q.family === "FR-01",
      );
      const keys = group.map(
        (q) => q.steps[0]!.choices[q.steps[0]!.answerIndex],
      );
      expect(new Set(keys).size).toBeGreaterThan(1);
    }
  }
  expect(() => requireVariation(ranked)).toThrow();
  requireVariation(current);
  ranks(current);
  expect(reviewFractions(varied).inventory).toBe(
    "3dfbb3cb270991afa9297f3dd86d588de7c4bdeb39e9af169e12342cdac41742",
  );
  for (const [i, q] of current.entries()) {
    if (q.mode !== "construir" || q.family !== "FR-01")
      expect(q).toBe(ranked[i]);
    else {
      expect(q.expected).toBe(ranked[i]!.expected);
      for (const step of q.steps)
        expect(
          step.choices.filter(
            (v) => v.length === step.choices[step.answerIndex]!.length,
          ).length,
        ).toBeGreaterThan(1);
    }
  }
});

it("Fracciones: bloquea contenido obsoleto, identidad duplicada y enlaces huérfanos", () => {
  const first = varied[0]!;
  const rest = varied.slice(1);
  const model = { ...first.model, feedbackConcept: first.model.feedbackConcept + "!" };
  expect(() => verifyFractionLinks([{ ...first, model }, ...rest])).toThrow(/content drift/);
  expect(() => verifyFractionLinks([
    { ...first, previous_hash: varied[1]!.previous_hash }, ...rest,
  ])).toThrow(/practice drift/);
  expect(() => verifyFractionLinks(rest)).toThrow(/unmatched practice ID/);
  expect(() => verifyFractionLinks([first, ...varied])).toThrow(/duplicate fraction ID/);
  expect(() => verifyFractionLinks([{ ...first, lesson: "FR-A0" }, ...rest])).toThrow(/lesson drift/);
  expect(() => verifyFractionLinks([{ ...first, transfer: "FR-T0" }, ...rest])).toThrow(/transfer drift/);
  expect(() => verifyFractionLinks([{ ...first, objective: "FR-00" }, ...rest])).toThrow(/objective drift/);
});
