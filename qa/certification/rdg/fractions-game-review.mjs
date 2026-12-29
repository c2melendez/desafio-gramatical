import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mathM3R197CandidatePool } from "../../../src/lib/math-m3.ts";
import { FRACTIONS_REVIEW } from "../../../src/lib/rdg/arithmetic-pilots.ts";
import { buildBatches } from "./production-batches.mjs";

// Only visible operands enter the solution. The provider is not imported here.
export function solveVisible(text) {
  const shape = text.replace(/[0-9]+/g, "#");
  const nums = text.match(/\d+/g)?.map(Number) ?? [];
  assert.ok(nums.every((n) => Number.isSafeInteger(n) && n > 0));
  const [a, b, c, d, e, f] = nums;
  if (
    shape ===
      "De # semillas germinaron #. ¿Cuál es el numerador de la fracción irreducible que germinó?" &&
    nums.length === 2
  ) {
    let i = a,
      j = b;
    while (j) [i, j] = [j, i % j];
    return [i, b / i];
  }
  if (
    shape ===
      "Dos depósitos de # litros cada uno están llenos a #/# y #/#. ¿Cuántos litros más contiene el segundo?" &&
    nums.length === 5 &&
    e === c
  )
    return [a / c, (a * (d - b)) / c];
  if (
    shape ===
      "Un taller revisa #/# de # piezas y otro #/# de # piezas. ¿Cuántas piezas más revisa el primero?" &&
    nums.length === 6
  )
    return [(a * c) / b, (a * c * e - b * d * f) / (b * e)];
  if (
    shape === "Se mezclan #/# L y #/# L. ¿Cuántas porciones de #/# L se obtienen?" &&
    nums.length === 6 &&
    e === 1
  )
    return [(c * f) / d, ((a * d + b * c) * f) / (b * d)];
  if (
    shape === "De # metros se usa #/# del total y luego #/# del resto. ¿Cuántos metros quedan?" &&
    nums.length === 5
  )
    return [a - (a * b) / c, (a * (c - b) * (e - d)) / (c * e)];
  if (
    shape ===
      "Una finca dedica #/# de # m² a cultivos. De esa zona, #/# se dedica al maíz. ¿Cuántos metros cuadrados ocupa el maíz?" &&
    nums.length === 5
  )
    return [(c * a) / b, (c * a * d) / (b * e)];
  throw Error("unsupported stimulus");
}
export function checkVisible(q) {
  if (q.mode === "clasificar") {
    assert.equal(q.assertions.length, 3);
    for (const claim of q.assertions) {
      const m = /^(.+\?) Respuesta propuesta: (\d+)\.$/.exec(claim.text);
      assert.ok(m);
      const [, answer] = solveVisible(m[1]);
      assert.ok(Number.isSafeInteger(answer));
      assert.equal(claim.truth, Number(m[2]) === answer);
      assert.ok(q.assertionExplanations[claim.text]?.includes(String(answer)));
    }
  } else {
    const [start, end] = solveVisible(q.prompt);
    assert.equal(q.expected, String(end));
    const steps =
      q.mode === "construir" ? q.steps : [{ choices: q.options, answerIndex: q.answerIndex }];
    assert.equal(steps.length, q.mode === "construir" ? 2 : 1);
    for (const [i, step] of steps.entries()) {
      const initial = steps.length === 2 && i === 0;
      const key = initial ? start : end;
      assert.ok(Number.isSafeInteger(key));
      assert.equal(step.choices.length, 4);
      assert.equal(new Set(step.choices.map(Number)).size, 4);
      assert.equal(step.choices[step.answerIndex], String(key));
      for (const value of step.choices)
        if (value !== String(key))
          assert.ok((initial ? q.stepOptionExplanations : q.optionExplanations)[value]);
    }
  }
}
// The inventory pin covers declared hashes. Bind each hash to its actual
// rendered model and both Repaso nodes before trusting that inventory.
export function verifyFractionLinks(rows) {
  const { lessons, transfer } = FRACTIONS_REVIEW;
  const ids = new Set();
  const coverage = new Map(lessons.map((lesson) => [lesson.id, new Set()]));
  const transfers = new Set();
  const modes = ["quiz", "clasificar", "construir"];
  const levels = ["principiante", "intermedio", "avanzado"];
  // The practice route uses R197. A review model has the same ID but its
  // own hash. Check the predecessor separately, without activating the overlay.
  const practice = new Map();
  for (const level of levels) {
    for (const mode of modes) {
      const pool = mathM3R197CandidatePool("Aritmética", "Fracciones", level, mode);
      for (const item of pool) {
        assert.ok(!practice.has(item.id), "duplicate practice ID");
        practice.set(item.id, { item, level, mode });
      }
    }
  }
  for (const row of rows) {
    const { model, objective } = row;
    assert.ok(!ids.has(row.id), "duplicate fraction ID");
    ids.add(row.id);
    assert.equal(model.id, row.id, "fraction identity");
    assert.equal(model.subtopic, "Fracciones");
    assert.equal(row.status, "REVIEW");
    assert.equal(createHash("sha256").update(JSON.stringify(model)).digest("hex"),
      row.candidate_hash, "fraction content drift");
    assert.equal(model.family, objective, "fraction objective drift");
    const base = practice.get(row.id);
    assert.ok(base, "missing practice ID");
    assert.equal(model.topic, "Aritmética", "fraction practice topic");
    assert.equal(model.level, base.level, "fraction practice level");
    assert.equal(model.mode, base.mode, "fraction practice mode");
    assert.equal(createHash("sha256").update(JSON.stringify(base.item)).digest("hex"),
      row.previous_hash, "fraction practice drift");
    practice.delete(row.id);
    const guide = lessons.find((node) => node.id === row.lesson);
    const target = transfer.find((node) => node.id === row.transfer);
    assert.ok(guide?.objectiveIds.includes(objective), "fraction lesson drift");
    assert.ok(target?.objectiveIds.includes(objective), "fraction transfer drift");
    assert.ok(modes.includes(model.mode) && levels.includes(model.level));
    coverage.get(guide.id).add(model.mode + "/" + model.level);
    transfers.add(target.id);
  }
  assert.equal(practice.size, 0, "unmatched practice ID");
  assert.equal(ids.size, 450);
  assert.equal(transfers.size, transfer.length);
  for (const scopes of coverage.values()) {
    assert.equal(scopes.size, modes.length * levels.length, "fraction coverage gap");
  }
}

export function reviewFractions(rows) {
  verifyFractionLinks(rows);
  const tasks = [];
  for (const row of rows) {
    checkVisible(row.model);
    const visible =
      row.model.mode === "clasificar"
        ? row.model.assertions[0].text.split(" Respuesta propuesta")[0]
        : row.model.prompt;
    assert.throws(() => solveVisible(visible.replace("¿", "¿No ")));
    assert.throws(() => solveVisible(visible.replace(/[0-9]+/, "0")));
    const mutant = structuredClone(row.model);
    if (mutant.mode === "clasificar") mutant.assertions[0].truth = !mutant.assertions[0].truth;
    else if (mutant.mode === "quiz") mutant.answerIndex = (mutant.answerIndex + 1) % 4;
    else mutant.steps[0].answerIndex = (mutant.steps[0].answerIndex + 1) % 4;
    assert.throws(() => checkVisible(mutant));
    tasks.push({
      id: row.id,
      hash: row.candidate_hash,
      scope: "matematicas/Aritmética/Fracciones",
      family: row.objective,
      stage: "COMPLETE_CRITERIA",
      criteria: [..."ABCDEFGH"],
    });
  }
  const plan = buildBatches(tasks);
  assert.equal(plan.unique_ids, 450);
  const frozen = rows.map(({ id, previous_hash, candidate_hash, objective, lesson, transfer }) => [
    id,
    previous_hash,
    candidate_hash,
    objective,
    lesson,
    transfer,
  ]);
  return { plan, inventory: createHash("sha256").update(JSON.stringify(frozen)).digest("hex") };
}
