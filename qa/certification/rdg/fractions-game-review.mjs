import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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
export function reviewFractions(rows) {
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
