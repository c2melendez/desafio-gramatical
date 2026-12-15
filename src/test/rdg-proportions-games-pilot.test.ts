import dossier from "../../qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion.json";
import { PROPORTIONS_REVIEW } from "@/lib/rdg/proportions-candidate";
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

it("traza el lote entre decisiones, enseñanza y transferencia sin reutilizar estímulos", () => {
  const { records, c09 } = dossier;
  const rows = projectProportionsGames();
  const lessons = PROPORTIONS_REVIEW.lessons;
  const transfers = PROPORTIONS_REVIEW.transfer;
  const expectedObjectives = lessons.map((lesson) => lesson.objectiveIds[0]);
  expect(Object.keys(c09.play.reverse)).toEqual(expectedObjectives);
  expect(records).toHaveLength(rows.length);
  const prompts = [
    ...rows.map(({ model }) => model.prompt),
    ...lessons.map((lesson) => lesson.prompt),
    ...transfers.map((task) => task.prompt),
  ];
  expect(new Set(prompts).size).toBe(prompts.length);
  expect(transfers.every((task) => !task.hint && !task.bridge)).toBe(true);
  for (const { id, candidate_hash, objective, lesson: lessonId, model } of rows) {
    const row = records.find((r) => r.id === id)!;
    const link = row.c09;
    expect(row.content_sha256).toBe(candidate_hash);
    expect(row.criteria.F.score).toBe(3);
    expect(row.criteria.G.score).toBe(3);
    expect(row.semantic_status).toBe("REVIEW");
    expect(row.pending).toEqual(["H"]);
    expect(link.lesson).toBe(lessonId);
    expect(lessons.find(({ id }) => id === link.lesson)?.objectiveIds).toEqual([objective]);
    expect(transfers.find(({ id }) => id === link.transfer)?.objectiveIds).toEqual([objective]);
    expect(c09.play.reverse[objective as keyof typeof c09.play.reverse].candidate_modes).toContain(
      model.mode,
    );
  }
  const liveOperations = (["clasificar", "quiz", "construir"] as const).flatMap((mode) =>
    (["principiante", "intermedio", "avanzado"] as const).flatMap((level) =>
      mathM3R197CandidatePool("Aritmética", "Proporciones", level, mode).map(
        ({ operation }) => operation,
      ),
    ),
  );
  expect(c09.play.reverse["PR-01"].live_ids).toBe(
    liveOperations.filter((op) => op === "razon-directa").length,
  );
  expect(c09.play.reverse["PR-07"].live_ids).toBe(
    liveOperations.filter((op) =>
      ["ajustar-cantidad-con-bonificacion", "escalado-de-cantidad-y-descuento"].includes(op),
    ).length,
  );
  for (const objective of expectedObjectives) {
    const group = rows.filter((row) => row.objective === objective);
    const reverse = c09.play.reverse[objective as keyof typeof c09.play.reverse];
    expect(reverse.candidate_modes).toEqual(group.map(({ model }) => model.mode));
    expect(group.length > 0 || reverse.live_ids > 0).toBe(true);
  }
  expect(c09.bilateral.status).toBe("PENDING");
  expect(dossier.new_pass).toBe(0);
});
