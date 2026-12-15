import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { projectProportionsGames } from "../../qa/certification/rdg/proportions-game-candidates.mjs";
import { mathM3R197CandidatePool } from "@/lib/math-m3";

const solve: Record<string, (values: number[]) => [number, number]> = {
  "PR-02": ([base, scale, length]) => [length * (scale / base), (length * scale) / base / 100],
  "PR-03": ([workers, hours, newWorkers]) => [workers * hours, (workers * hours) / newWorkers],
  "PR-04": ([total, first, second]) => [
    total / (first + second),
    (total * second) / (first + second),
  ],
  "PR-05": ([rate1, time1, rate2, time2]) => [rate1 * time1, rate1 * time1 + rate2 * time2],
  "PR-06": ([v1, a, b, v2, c, d]) => [v1 / (1 + b / a), v1 / (1 + b / a) + v2 / (1 + d / c)],
};

it("links the five missing Proporciones objectives in all play modes, with reproducible visible decisions", () => {
  const rows = projectProportionsGames();
  const manifest = JSON.parse(
    readFileSync(
      "qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-candidates.json",
      "utf8",
    ),
  );
  expect(
    rows.map(({ model, ...metadata }) => ({ ...metadata, mode: model.mode, level: model.level })),
  ).toEqual(manifest.rows);
  expect(new Set(rows.map((r) => r.id)).size).toBe(15);
  expect(new Set(rows.map((r) => `${r.objective}/${r.model.mode}`)).size).toBe(15);
  const classification = rows.filter(({ model }) => model.mode === "clasificar");
  expect(
    new Set(classification.map(({ model }) => model.assertions.filter((a) => a.truth).length)),
  ).toEqual(new Set([0, 2, 3]));
  for (const { model, objective, lesson, id, status, previous_hash, candidate_hash } of rows) {
    const values = Array.from(model.prompt.matchAll(/\d+/g), (m) => Number(m[0]));
    const [step, result] = solve[objective](values);
    expect(lesson).toBe(objective.replace("PR-0", "PR-A"));
    expect(status).toBe("REVIEW");
    expect(previous_hash).not.toBe(candidate_hash);
    expect(model.id).toBe(id);
    expect(model.options.map(Number).filter((x) => x === result)).toHaveLength(1);
    expect(Number(model.options[model.answerIndex])).toBe(result);
    expect(Number(model.steps[0].choices[model.steps[0].answerIndex])).toBe(step);
    expect(model.steps[1].choices[model.steps[1].answerIndex]).toBe(String(result));
    for (const claim of model.assertions.filter((x) => x.text.startsWith("El resultado"))) {
      const value = Number(claim.text.slice("El resultado solicitado es ".length, -1));
      expect(claim.truth).toBe(value === result);
    }
    if (model.mode === "clasificar") {
      const label = model.steps[0].label;
      const middle = model.assertions.find((claim) => claim.text.startsWith(label + ":"));
      expect(middle).toBeDefined();
      expect(middle?.truth).toBe(Number(middle?.text.slice(label.length + 1, -1)) === step);
      const rule = model.assertions.find(
        (claim) => claim !== middle && !claim.text.startsWith("El resultado"),
      );
      expect(rule?.truth).toBe(["PR-02", "PR-04", "PR-06"].includes(objective));
      expect(
        model.assertions.filter((claim) => claim.text.startsWith("El resultado")),
      ).toHaveLength(1);
    }
    if (model.mode === "construir") {
      const steps = model.steps[0];
      expect(
        new Set(
          steps.choices
            .filter((_, i) => i !== steps.answerIndex)
            .map((choice) => model.stepOptionExplanations[choice]),
        ).size,
      ).toBe(3);
    }
    for (const choice of model.options) expect(model.optionExplanations[choice]).toBeTruthy();
    const live = mathM3R197CandidatePool(model.topic, model.subtopic, model.level, model.mode);
    expect(live).toHaveLength(50);
    expect(live.find((q) => q.id === id)?.operation).toBe("ajustar-cantidad-con-bonificacion");
  }
});
