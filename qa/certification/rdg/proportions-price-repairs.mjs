// Private QA projection only. Preserve every R197 ID and all 15 R244 models.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import dossier from "./evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion-R244.json" with { type: "json" };
import { mathM3R197CandidatePool, mathStimulusSignature } from "../../../src/lib/math-m3.ts";
import { MATH_LEVELS, MATH_MODES } from "../../../src/lib/math-m1.ts";
import { PROPORTIONS_REVIEW } from "../../../src/lib/rdg/proportions-candidate.ts";
import { projectProportionsGames } from "./proportions-game-candidates.mjs";

const hash = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const index = (id, part) => parseInt(hash([id, part]).slice(0, 8), 16);
const money = (cents) => {
  assert.ok(Number.isSafeInteger(cents) && cents > 0);
  return (cents / 100).toFixed(2);
};
const rational = (cents) => {
  let n = cents,
    d = 100;
  for (const k of [2, 2, 5, 5])
    if (n % k === 0) {
      n /= k;
      d /= k;
    }
  return { n, d };
};
function alternatives(correct, errors, seed) {
  const reasons = new Map();
  for (const [value, why] of errors) {
    if (value > 0 && value !== correct && !reasons.has(money(value)))
      reasons.set(money(value), why);
    if (reasons.size === 3) break;
  }
  assert.equal(reasons.size, 3);
  const choices = [...reasons.keys()],
    answerIndex = seed % 4;
  choices.splice(answerIndex, 0, money(correct));
  return { choices, answerIndex, reasons: Object.fromEntries(reasons) };
}

// Vary numeric rank independently of button order. Keep the original
// errors first within each side of the solution when they fit.
function rankedErrors(correct, errors, id, part) {
  const below = index(id, part + "-rank") % 4;
  const distinct = new Map();
  for (const [amount, cause] of errors)
    if (amount > 0 && amount !== correct && !distinct.has(amount)) distinct.set(amount, cause);
  const pool = [...distinct];
  // A unique whole (or fractional) value can reveal the answer too.
  // Prefer a feasible neighbouring rank over inventing impossible amounts.
  const sameFormat = ([value]) => Boolean(value % 100) === Boolean(correct % 100);
  for (let offset = 0; offset < 4; offset++) {
    const low = (below + offset) % 4;
    const smaller = pool.filter(([v]) => v < correct);
    const larger = pool.filter(([v]) => v > correct);
    if (smaller.length < low || larger.length < 3 - low) continue;
    const selected = [...smaller.slice(0, low), ...larger.slice(0, 3 - low)];
    if (!selected.some(sameFormat)) {
      if (low && smaller.some(sameFormat)) selected[low - 1] = smaller.find(sameFormat);
      else if (low < 3 && larger.some(sameFormat)) selected[2] = larger.find(sameFormat);
      else continue;
    }
    return selected;
  }
  assert.fail(id + " " + part);
}

function repair(base, seen) {
  const { level, id } = base;
  const [units, total, requested] = base.prompt.match(/\d+/g).map(Number);
  assert.ok(total % units === 0 && requested > units, id);
  const unit = (total * 100) / units;
  const gifts = level === "intermedio" ? 1 + (index(id, "gift") % Math.min(3, requested - 1)) : 0;
  const percent = level === "avanzado" ? [10, 15, 20, 25][index(id, "discount") % 4] : 0;
  let count = Math.max(requested, units + gifts + 1);
  // Resolve equal purchases by changing the mathematical data, never by a label.
  const key = () => [level, unit * (100 - percent), count - gifts].join("/");
  while (seen.has(key()) || (percent && count * (100 - percent) === units * 100)) count++;
  seen.add(key());
  const paid = count - gifts,
    rate = (unit * (100 - percent)) / 100,
    result = paid * rate;
  const condition = gifts
    ? `De las ${count} unidades del pedido, ${gifts === 1 ? "una se entrega gratis" : gifts + " se entregan gratis"}.`
    : percent
      ? `Se piden ${count} unidades con un descuento del ${percent} % sobre el precio de cada una.`
      : `Se piden ${count} unidades al mismo precio unitario.`;
  const context = ["cuadernos", "marcadores", "carpetas", "pinceles", "libretas", "borradores"][
    index(id, "context") % 6
  ];
  const prompt = [
    `Una tienda vende ${units} ${context} por L ${total}. ${condition} ¿Cuánto se paga en total, en lempiras?`,
    `Una papelería ofrece ${units} ${context} a un costo total de L ${total}. ${condition} ¿Cuál será el importe de la factura en lempiras?`,
    `La escuela cotiza ${units} ${context} por L ${total} en total. ${condition} ¿Qué monto en lempiras necesita para pagar el pedido?`,
  ][index(id, "setting") % 3];
  const feedbackConcept = gifts
    ? "Las unidades de cortesía cuentan para la entrega. Solo se paga por las demás."
    : percent
      ? "El porcentaje que se paga es la diferencia entre el 100 % y el descuento."
      : "A precio constante, el costo por unidad se conserva al cambiar el tamaño del pedido.";
  const calculation = gifts
    ? `Se cobran ${count} − ${gifts} = ${paid} unidades.`
    : percent
      ? `Se paga el ${100 - percent} % del precio por unidad. L ${money(unit)} × ${100 - percent}/100 = L ${money(rate)}.`
      : `Se cobran las ${paid} unidades del pedido.`;
  const explanation = `El precio inicial por unidad es L ${total} ÷ ${units} = L ${money(unit)}. ${calculation} El total es ${paid} × L ${money(rate)} = L ${money(result)}.`;
  const errors = [
    ...(percent
      ? [
          [unit * count, "Usaste el precio anterior a la rebaja."],
          [(unit - rate) * count, "Calculaste el ahorro en vez del importe que pagas."],
          [result + rate, "Incluiste una unidad adicional."],
        ]
      : gifts
        ? [
            [unit * count, "Cobraste también las unidades de cortesía."],
            [gifts * unit, "Valoraste las unidades gratuitas en lugar de las cobradas."],
            [
              unit * (count + gifts),
              "Sumaste las unidades gratuitas al pedido. Ya estaban incluidas.",
            ],
          ]
        : [
            [total * 100 * count, "Aplicaste el precio del lote entero a cada unidad."],
            [(count - units) * unit, "Calculaste solo lo que cuestan las unidades adicionales."],
            [unit, "Calculaste el precio de una sola unidad."],
          ]),
    [total * 100, "Conservaste el costo del lote inicial. Comprueba la cantidad facturada."],
    [(paid + 1) * rate, "Contaste una unidad de más al multiplicar."],
    [(paid + 2) * rate, "Incluiste dos unidades adicionales."],
  ];
  const billing = base.mode === "clasificar" ? errors : rankedErrors(result, [
    ...errors,
    [result - 100, "Falta un lempira en el total. Revisa el producto del precio por las unidades cobradas."],
    [result + 100, "Sumaste un lempira de más al importe. Revisa el producto del precio por las unidades cobradas."],
    [result - rate, "Omitiste una unidad al calcular el importe."],
    [result - 2 * rate, "Calculaste el importe de dos unidades menos de las cobradas."],
    [Math.round((result * units) / (units + 1)), "Al obtener el precio unitario contaste una unidad de más en el lote de referencia."],
    [Math.round((result * units) / (units + 2)), "Dividiste el costo del lote entre dos unidades más de las que contiene."],
    [result * 2, "Contaste dos veces el importe del pedido."],
    [result + unit, "Agregaste al importe una unidad a precio original."],
    [(paid + units) * rate, "Incluiste también el lote de referencia en las unidades cobradas."],
  ], id, "bill");
  const final = alternatives(result, billing, index(id, "bill"));
  const unitErrors = [
      ...(percent
        ? [
            [unit, "Falta descontar la rebaja."],
            [unit - rate, "Hallaste el ahorro por unidad."],
          ]
        : []),
      [total * 100, "Ese es el importe del lote completo."],
      [
        (total - units) * 100,
        "Restaste cantidades con unidades distintas. Divide el importe entre las unidades.",
      ],
      [total * units * 100, "Multiplicaste por el tamaño del lote en vez de dividir."],
      [unit * 2, "Calculaste el precio inicial de un par."],
      [unit * 3, "Calculaste el precio inicial de tres unidades."],
      [unit * 5, "Calculaste el precio inicial de cinco unidades."],
  ];
  const pricing = base.mode !== "construir" ? unitErrors : rankedErrors(rate, [
    ...unitErrors,
    [rate - 100, "Tu precio por unidad queda un lempira por debajo del valor calculado. Comprueba la división y la condición del pedido."],
    [rate + 100, "Tu precio por unidad supera en un lempira el valor calculado. Comprueba la división y la condición del pedido."],
    ...[1, 2, 3, 4].map((extra) => [
      Math.round((rate * units) / (units + extra)),
      `Dividiste el importe del lote entre ${units + extra} unidades. El lote tiene ${units}.`,
    ]),
    [rate * 2, "Calculaste el importe de dos unidades cobradas."],
    [rate * 3, "Calculaste el importe de tres unidades cobradas."],
  ], id, "rate");
  const first = alternatives(rate, pricing, index(id, "rate"));
  const mask = index(id, "claims") % 8;
  const reasons = {};
  const claim = (bit, label, value, wrong, why) => {
    const truth = Boolean(mask & (1 << bit)),
      text = label + money(truth ? value : wrong) + ".";
    reasons[text] = why;
    return { text, truth };
  };
  let extra = 2 + (index(id, "extra") % 5);
  while ([units, count, paid].includes(extra)) extra++;
  const incorrectRate = unit + (index(id, "rate-error") % 2 ? 100 : -100);
  const incorrectBill = Number(
    final.choices[(final.answerIndex + 1 + (index(id, "bill-error") % 3)) % 4],
  );
  const assertions = [
    claim(
      0,
      "Antes de cualquier promoción, cada unidad cuesta L ",
      unit,
      incorrectRate,
      `Divide L ${total} entre ${units} para obtener el valor de una unidad.`,
    ),
    claim(1, "El importe del pedido es L ", result, Math.round(incorrectBill * 100), explanation),
    claim(
      2,
      `Si se compraran aparte ${extra} unidades sin promoción, costarían L `,
      extra * unit,
      (extra + (index(id, "extra-error") % 2 ? 1 : -1)) * unit,
      `Para esa compra aparte, multiplica ${extra} por el precio inicial de L ${money(unit)}.`,
    ),
  ];
  const model = {
    ...base,
    prompt,
    expected: money(result),
    feedbackConcept,
    explanation,
    formula: `(${total} ÷ ${units})${percent ? " × " + (100 - percent) + "/100" : ""} × ${gifts ? "(" + count + " − " + gifts + ")" : count} = ${money(result)}`,
    oracle: {
      kind: "Proporciones",
      inputs: [units * (percent ? 100 : 1), total * (percent ? 100 - percent : 1), paid],
      answer: rational(result),
      intermediate: rational(rate),
    },
    options: final.choices,
    answerIndex: final.answerIndex,
    optionExplanations: final.reasons,
    stepOptionExplanations: first.reasons,
    assertions,
    assertionExplanations: reasons,
    steps: [
      {
        label: "Precio de una unidad cobrada, con la rebaja si corresponde",
        choices: first.choices,
        answerIndex: first.answerIndex,
      },
      { label: "Total que se paga", choices: final.choices, answerIndex: final.answerIndex },
    ],
  };
  const objective = level === "principiante" ? "PR-01" : "PR-07";
  const lesson = PROPORTIONS_REVIEW.lessons.find((x) => x.objectiveIds.includes(objective));
  const transfer = PROPORTIONS_REVIEW.transfer.find((x) => x.objectiveIds.includes(objective));
  assert.ok(lesson?.bridge.length && transfer?.prompt);
  return {
    id,
    previous_hash: hash(base),
    candidate_hash: hash(model),
    objective,
    lesson: lesson.id,
    transfer: transfer.id,
    status: "REVIEW",
    model,
  };
}

export function projectPriceRepairs() {
  const pins = dossier.records;
  const staged = new Map(projectProportionsGames().map((r) => [r.id, r]));
  const seen = new Set(),
    rows = [];
  for (const level of MATH_LEVELS)
    for (const mode of MATH_MODES) {
      const pool = mathM3R197CandidatePool("Aritmética", "Proporciones", level, mode);
      for (const base of pool) {
        const existing = staged.get(base.id);
        if (!existing) {
          rows.push(repair(base, seen));
          continue;
        }
        const pin = pins.find((r) => r.id === base.id);
        assert.equal(hash(base), pin.previous_live_hash);
        assert.equal(hash(existing.model), pin.content_sha256);
        rows.push({ ...existing, transfer: pin.c09.transfer });
      }
    }
  assert.equal(seen.size, 435);
  assert.equal(new Set(rows.map((r) => r.id)).size, 450);
  assert.equal(new Set(rows.map((r) => mathStimulusSignature(r.model))).size, 450);
  // Freeze ID, predecessor, content, objective, lesson and transfer in provider order.
  const lineage = rows.map(({ model, ...record }) => record);
  assert.equal(
    hash(lineage),
    "52d8e3dc2a55ba56cde1682fea8148b11248c7ec9e388ca722332dc7b4fd76a6",
    "price projection drift",
  );
  return rows;
}
