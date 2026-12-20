import { cleanup, fireEvent, render } from "@testing-library/react";
import { vi, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { emptyRotation, parseRotation, recordRotation, selectRotation } from "@/lib/rotation";
import { mathM3R197CandidatePool } from "@/lib/math-m3";
import { MATH_LEVELS, MATH_MODES } from "@/lib/math-m1";
import {
  createProportionsPreviewProvider,
  type ProportionsGameCandidate,
} from "../../qa/certification/rdg/proportions-game-preview";
// @ts-expect-error Native Node ESM projection has no TS declarations.
import { projectPriceRepairs } from "../../qa/certification/rdg/proportions-price-repairs.mjs";

const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const rows: Array<{
  id: string;
  previous_hash: string;
  candidate_hash: string;
  objective: string;
  status: string;
  model: ProportionsGameCandidate;
}> = projectPriceRepairs();
const candidates = rows.map(({ model }) => model);
const preview = createProportionsPreviewProvider(candidates);
const repaired = rows.filter((r) => r.objective === "PR-01" || r.objective === "PR-07");

// Independent reference uses only the quantities in the visible text.
// Compute the undiscounted bill first, then deduct gifts or the rebate.
function solve(text: string) {
  const [size, cost, count, change] = text.match(/\d+/g)!.map(Number) as [
    number,
    number,
    number,
    number,
  ];
  const gift = text.includes("gratis") ? (text.includes("una se entrega") ? 1 : change) : 0;
  const percent = text.includes("%") ? change : 0;
  const full = (count * cost) / size;
  const total = full - (gift * cost) / size - (full * percent) / 100;
  return {
    total: total.toFixed(2),
    price: (cost / size).toFixed(2),
    rate: (total / (count - gift)).toFixed(2),
  };
}

function verify(model: ProportionsGameCandidate) {
  const { total, price, rate } = solve(model.prompt);
  const extra = Number(model.assertions[2]!.text.match(/\d+/)![0]);
  for (const [i, expected] of [price, total, (extra * Number(price)).toFixed(2)].entries()) {
    const claim = model.assertions[i]!;
    expect(claim.truth).toBe(claim.text.endsWith("L " + expected + "."));
    expect(model.assertionExplanations?.[claim.text]).toBeTruthy();
  }
  expect(model.expected).toBe(total);
  expect(model.options[model.answerIndex]).toBe(total);
  for (const [i, step] of model.steps.entries()) {
    expect(new Set(step.choices).size).toBe(4);
    expect(step.choices[step.answerIndex]).toBe(i === 0 ? rate : total);
    const reasons = i === 0 ? model.stepOptionExplanations : model.optionExplanations;
    step.choices.forEach((x, j) => {
      if (j !== step.answerIndex) expect(reasons?.[x]).toBeTruthy();
    });
  }
}

it("preserves all predecessors and routes 435 repairs plus the frozen 15 into the isolated selector", () => {
  expect(repaired).toHaveLength(435);
  const hashes = new Map(rows.map((r) => [r.id, r]));
  for (const level of MATH_LEVELS)
    for (const mode of MATH_MODES) {
      const old = mathM3R197CandidatePool("Aritmética", "Proporciones", level, mode);
      const next = preview.pool("Aritmética", "Proporciones", level, mode);
      expect(next.map((q) => q.id)).toEqual(old.map((q) => q.id));
      for (const [i, q] of next.entries()) {
        const pin = hashes.get(q.id)!;
        expect(pin.previous_hash).toBe(hash(old[i]));
        expect(pin.candidate_hash).toBe(hash(q));
        expect(pin.status).toBe("REVIEW");
      }
    }
  const patterns = new Set<string>(),
    positions = new Set<string>();
  for (const { model } of repaired) {
    verify(model);
    if (model.mode === "clasificar")
      patterns.add(model.assertions.map((a) => Number(a.truth)).join(""));
    if (model.mode === "construir") positions.add(model.steps.map((s) => s.answerIndex).join(""));
  }
  expect(patterns.size).toBe(8);
  expect(positions.size).toBe(16);
  const q = structuredClone(repaired[0]!.model);
  q.answerIndex = (q.answerIndex + 1) % 4;
  expect(() => verify(q)).toThrow();
  const changed = structuredClone(repaired[1]!.model);
  changed.assertions[0]!.truth = !changed.assertions[0]!.truth;
  expect(() => verify(changed)).toThrow();
});

for (const level of MATH_LEVELS)
  it(
    "checks the actual review card after a correct and an incorrect path at " + level,
    () => {
      for (const { model } of repaired.filter((r) => r.model.level === level))
        for (const ok of [true, false]) {
          const result = vi.fn();
          const { container } = render(
            <preview.Card item={model} onNext={() => {}} onResult={result} isLast={false} />,
          );
          const answers =
            model.mode === "clasificar"
              ? model.assertions.map((a) => (a.truth ? "Verdadero" : "Falso"))
              : model.mode === "construir"
                ? model.steps.map((s) => s.choices[s.answerIndex])
                : [model.expected];
          for (const [i, value] of answers.entries()) {
            const buttons = Array.from(container.querySelectorAll("button"));
            const target = buttons.find((b) => (b.textContent === value) === (ok || i !== 0));
            expect(target).toBeTruthy();
            fireEvent.click(target!);
          }
          expect(result).toHaveBeenCalledExactlyOnceWith(ok, expect.any(String));
          const feedback = container.querySelector('[aria-label="Explicación del resultado"]');
          expect(feedback).toHaveFocus();
          expect(feedback).toHaveTextContent(model.feedbackConcept);
          expect(feedback).not.toHaveTextContent(/undefined|NaN/);
          if (!ok) expect(feedback?.querySelector("li")?.textContent?.trim()).toBeTruthy();
          cleanup();
        }
    },
    60000,
  );

function checkRanks(models: ProportionsGameCandidate[]) {
  const groups = new Map<string, Set<number>>();
  for (const item of models) {
    if (item.mode === "clasificar") continue;
    for (const [step, data] of item.steps.entries()) {
      if (step === 0 && item.mode === "quiz") continue;
      const key = [item.level, item.mode, step].join("/");
      const values = data.choices.map(Number);
      const target = values[data.answerIndex]!;
      const ranks = groups.get(key) ?? new Set<number>();
      ranks.add(values.filter((v) => v < target).length);
      groups.set(key, ranks);
      expect(values.filter((v) => Number.isInteger(v) === Number.isInteger(target)).length)
        .toBeGreaterThan(1);
    }
  }
  expect(groups.size).toBe(9);
  for (const ranks of groups.values()) expect(ranks.size).toBe(4);
}

it("rejects a fixed numeric rank even when button positions vary", () => {
  const models = repaired.map(({ model }) => model);
  checkRanks(models);
  const mutant = structuredClone(models);
  for (const item of mutant) {
    if (item.mode !== "quiz" || item.level !== "principiante") continue;
    const step = item.steps[1]!;
    step.choices = step.choices.map((_, i) => String(1 + ((4 + i - step.answerIndex) % 4)));
    item.options = step.choices;
  }
  expect(() => checkRanks(mutant)).toThrow();
});

it("preserves exposure, correction and ten-round selection for all 450 reviewed identities", () => {
  const pins = new Map(rows.map((r) => [r.id, r]));
  const ids = (pool: readonly { id: string }[]) => pool.map((q) => q.id);
  const observed = new Set<string>();
  for (const level of MATH_LEVELS) {
    for (const mode of MATH_MODES) {
      const active = mathM3R197CandidatePool("Aritmética", "Proporciones", level, mode);
      const staged = preview.pool("Aritmética", "Proporciones", level, mode);
      const size = { principiante: 30, intermedio: 50, avanzado: 70 }[level];
      const verifyPool = (bank: typeof staged) => {
        expect(bank).toHaveLength(size);
        expect(ids(bank)).toEqual(ids(active));
        bank.forEach((q, i) => {
          const pin = pins.get(q.id)!;
          expect(hash(active[i])).toBe(pin.previous_hash);
          expect(hash(q)).toBe(pin.candidate_hash);
          expect(pin.candidate_hash).not.toBe(pin.previous_hash);
        });
      };
      verifyPool(staged);
      // A missing preview item silently falls back to the active item with the same ID.
      const incomplete = createProportionsPreviewProvider(
        candidates.filter((q) => q.id !== active[0]!.id),
      ).pool("Aritmética", "Proporciones", level, mode);
      expect(ids(incomplete)).toEqual(ids(active));
      expect(() => verifyPool(incomplete)).toThrow();
      expect(() => verifyPool(staged.slice(1))).toThrow();
      expect(() => selectRotation([...staged, staged[0]!], emptyRotation(), 10)).toThrow();
      for (const draw of [0.01, 0.43, 0.91]) {
        let history = emptyRotation();
        const pick = (pool: typeof staged) => selectRotation(pool, history, 10, () => draw);
        for (let game = 0; game < size / 10; game++) {
          const initial = structuredClone(history);
          const group = pick(staged);
          expect(group).toHaveLength(10);
          expect(ids(group)).toEqual(ids(pick(active)));
          expect(history).toEqual(initial);
          for (const q of group) {
            expect(history.seen).not.toContain(q.id);
            observed.add(q.id);
            history = recordRotation(history, q.id, game !== 0 || q !== group[0]);
          }
          expect(parseRotation(JSON.stringify(history), ids(active))).toEqual(history);
        }
        expect(history.seen).toHaveLength(size);
        const retry = pick(staged);
        expect(retry[0]!.id).toBe(history.incorrect[0]);
        expect(retry.every((q) => !history.last.includes(q.id))).toBe(true);
        expect(recordRotation(history, retry[0]!.id, true).incorrect).toEqual([]);
      }
    }
  }
  expect(observed).toEqual(new Set(pins.keys()));
});
