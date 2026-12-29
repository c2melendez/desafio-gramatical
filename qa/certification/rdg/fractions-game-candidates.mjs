// Private R197 overlay. Keep the live IDs, sessions and prior hashes intact.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  mathM3R197CandidatePool,
  mathStimulusSignature,
} from "../../../src/lib/math-m3.ts";
import { MATH_LEVELS, MATH_MODES } from "../../../src/lib/math-m1.ts";
import { FRACTIONS_REVIEW } from "../../../src/lib/rdg/arithmetic-pilots.ts";
const hash = (x) =>
  createHash("sha256").update(JSON.stringify(x)).digest("hex");

// Each decision specifies the correct quantity and three distinct error routes.
function design(f, n, s) {
  const k = s + 2,
    d = 2 * k + 1;
  if (f === 1) {
    const a = n * k,
      b = (2 * n + 1) * k;
    return [
      `De ${b} semillas germinaron ${a}. ¿Cuál es el numerador de la fracción irreducible que germinó?`,
      ["Máximo común divisor de ambas cantidades", k, a, b, b - a],
      [
        "La parte no es el divisor común.",
        "El total no divide la parte.",
        "La diferencia no divide ambas cantidades.",
      ],
      [n, 2 * n + 1, n + 1, a],
      [
        "Elegiste el denominador.",
        "Contaste las que no germinaron.",
        "No redujiste el numerador.",
      ],
      "Divide parte y total por su máximo común divisor.",
      `${a}/${b} = ${n}/${2 * n + 1}`,
    ];
  }
  if (f === 2) {
    const a = k,
      b = k + 2,
      x = a * n,
      y = b * n;
    return [
      `Dos depósitos de ${d * n} litros cada uno están llenos a ${a}/${d} y ${b}/${d}. ¿Cuántos litros más contiene el segundo?`,
      ["Litros que representa una parte de la capacidad", n, d, x, d * n],
      [
        "El denominador cuenta partes, no litros.",
        "Calculaste todo el primer contenido.",
        "Faltó dividir la capacidad.",
      ],
      [y - x, y, x, x + y],
      [
        "Diste solo el segundo volumen.",
        "Diste solo el primero.",
        "Sumaste en lugar de comparar.",
      ],
      "Con la misma capacidad, resta las partes y multiplica por los litros de cada parte.",
      `(${b} − ${a}) × ${n} = ${y - x} L`,
    ];
  }
  if (f === 3) {
    const a = (k + 1) * n,
      b = k * (n + 1),
      x = k * n,
      y = (k - 1) * (n + 1);
    return [
      `Un taller revisa ${k}/${k + 1} de ${a} piezas y otro ${k - 1}/${k} de ${b} piezas. ¿Cuántas piezas más revisa el primero?`,
      ["Piezas revisadas por el primer taller", x, n, a, y],
      [
        "Solo hallaste una parte.",
        "Usaste el lote completo.",
        "Usaste el segundo taller.",
      ],
      [x - y, x, y, x + y],
      [
        "Falta descontar el segundo conteo.",
        "Es el segundo conteo.",
        "Calculaste el total revisado.",
      ],
      "Aplica cada fracción a su propio lote antes de restar.",
      `${x} − ${y} = ${x - y} piezas`,
    ];
  }
  if (f === 4) {
    const a = n * k + 1,
      b = n + 2,
      x = a + k * b;
    return [
      `Se mezclan ${a}/${k * d} L y ${b}/${d} L. ¿Cuántas porciones de 1/${k * d} L se obtienen?`,
      ["Porciones que aporta el segundo volumen", k * b, b, d, k],
      [
        "Falta convertir a porciones más pequeñas.",
        "Usaste el denominador.",
        "Convertiste solo una unidad del numerador.",
      ],
      [x, a + b, a, k * b],
      [
        "Sumaste numeradores de unidades diferentes.",
        "Omitiste el segundo volumen.",
        "Omitiste el primero.",
      ],
      "Expresa los dos volúmenes en la unidad de la porción.",
      `${a} + ${k} × ${b} = ${x} porciones`,
    ];
  }
  if (f === 5) {
    const total = k * (k + 1) * n,
      x = (k - 1) * (k + 1) * n,
      y = k * (k - 1) * n;
    return [
      `De ${total} metros se usa 1/${k} del total y luego 1/${k + 1} del resto. ¿Cuántos metros quedan?`,
      ["Metros después del primer uso", x, total / k, total, total / (k + 1)],
      [
        "Es lo usado, no el resto.",
        "No descontaste el primer uso.",
        "Aplicaste la segunda fracción al total.",
      ],
      [y, x, x - total / (k + 1), x / (k + 1)],
      [
        "Omitiste el segundo uso.",
        "Usaste la base inicial dos veces.",
        "Calculaste solo el segundo uso.",
      ],
      "Cada consumo reduce la base del siguiente.",
      `${total} × ${k - 1}/${k} = ${x} m. Quedan ${x} × ${k}/${k + 1} = ${y} m`,
    ];
  }
  const total = d * k * n,
    x = (k - 1) * d * n,
    y = (k - 1) * (k + 1) * n;
  return [
    `Una finca dedica ${k - 1}/${k} de ${total} m² a cultivos. De esa zona, ${k + 1}/${d} se dedica al maíz. ¿Cuántos metros cuadrados ocupa el maíz?`,
    ["Área cultivada en metros cuadrados", x, total / k, total, total - x / d],
    [
      "Calculaste solo una parte.",
      "Tomaste toda la finca.",
      "Descontaste una fracción de la zona cultivada a la finca completa.",
    ],
    [y, x, (total / d) * (k + 1), x - y],
    [
      "Falta hallar la parte de maíz.",
      "Aplicaste la segunda fracción al área total.",
      "Elegiste los demás cultivos.",
    ],
    "Para hallar una fracción de otra, multiplica ambas por el total.",
    `${total} × ${k - 1}/${k} × ${k + 1}/${d} = ${y} m²`,
  ];
}
function choice(values, reasons, offset) {
  assert.equal(new Set(values).size, 4, JSON.stringify(values));
  assert.ok(values.every(Number.isSafeInteger));
  const choices = values.map(String);
  const j = offset % 4;
  return {
    choices: [...choices.slice(j), ...choices.slice(0, j)],
    answerIndex: (4 - j) % 4,
    feedback: Object.fromEntries(
      reasons.map((why, i) => [choices[i + 1], why]),
    ),
  };
}

export function projectFractionsGames(varyDivisor = false) {
  return projectArithmeticGames({varyDivisor,design,review:FRACTIONS_REVIEW,topic:"Fracciones"});
}

export function projectArithmeticGames({varyDivisor=false,design,review,topic,profile}) {
  const rows = [],
    seen = new Set();
  for (const [l, level] of MATH_LEVELS.entries())
    for (const [m, mode] of MATH_MODES.entries()) {
      const bank = mathM3R197CandidatePool(
        "Aritmética",
        topic,
        level,
        mode,
      );
      for (const [i, base] of bank.entries()) {
        const cfg = profile?.(l,m,i);
        const f = cfg?.family ?? 1 + (i % 6),
          objective = cfg?.objective ?? "FR-0" + f;
        const lesson = review.lessons.find((x) =>
          x.objectiveIds.includes(objective),
        );
        const transfer = review.transfer.find((x) =>
          x.objectiveIds.includes(objective),
        );
        assert.ok(lesson && transfer);
        // Only the first step of Construir FR-01 asks for a GCD.
        const divisors = [
          [4, 3, 6, 5, 8],
          [9, 6, 8, 12, 5, 14, 7, 15, 6],
          [12, 18, 15, 8, 21, 16, 9, 14, 20, 24, 25, 27],
        ];
        const s =
            varyDivisor && mode === "construir" && f === 1
              ? divisors[l][Math.floor(i / 6)] - 2
              : l + 1,
          n = cfg?.n ?? [8, 23, 57][l] + Math.floor(i / 6) * 3 + m;
        const [
          prompt,
          [label, ...step],
          stepWhy,
          result,
          why,
          feedbackConcept,
          formula,
        ] = design(f, n, s);
        const entropy = hash([base.id, prompt]);
        const first = choice(step, stepWhy, parseInt(entropy[0], 16));
        const last = choice(result, why, parseInt(entropy[1], 16));
        const assertions = [],
          assertionExplanations = {};
        if (mode === "clasificar")
          for (let j = 0; j < 3; j++) {
            // Different data for each decision, never the negation of a preceding claim.
            const [question, , , values, errors, rule, worked] = design(
              f,
              n + j * (cfg?.stride ?? [5, 9, 12][l] * 3),
              s,
            );
            const bit = parseInt(entropy[2 + j], 16);
            const idx = (cfg ? (cfg.pattern >> j) & 1 : bit % 2) === 0 ? 0 : 1 + (bit % 3);
            const text =
              question + " Respuesta propuesta: " + values[idx] + ".";
            assertions.push({ text, truth: idx === 0 });
            assertionExplanations[text] = [
              idx ? errors[idx - 1] : "",
              rule,
              worked,
            ]
              .filter(Boolean)
              .join(" ");
          }
        const model = {
          ...base,
          source: "GUIA-PRE-U-UNAH-2026:p6",
          family: objective,
          operation: lesson.title,
          prompt:
            mode === "clasificar"
              ? "Evalúa los tres casos independientes. Cada uno tiene sus propios datos."
              : prompt,
          expected: String(result[0]),
          formula,
          feedbackConcept,
          explanation: feedbackConcept + " " + formula + ".",
          assertions,
          assertionExplanations,
          options: last.choices,
          answerIndex: last.answerIndex,
          optionExplanations: last.feedback,
          stepOptionExplanations: first.feedback,
          steps: [
            { label, choices: first.choices, answerIndex: first.answerIndex },
            {
              label: "Resultado final",
              choices: last.choices,
              answerIndex: last.answerIndex,
            },
          ],
          oracle: {
            kind: topic,
            inputs: [f, n, s],
            answer: { n: result[0], d: 1 },
            intermediate: { n: step[0], d: 1 },
          },
        };
        if (mode === "clasificar") {
          model.prompt =
            "Evalúa cada respuesta con los datos de su propio caso.";
          model.explanation = Object.values(assertionExplanations).join(" ");
          model.formula =
            "Resultados por caso: " +
            assertions
              .map((_, j) => design(f, n + j * (cfg?.stride ?? [5, 9, 12][l] * 3), s)[3][0])
              .join(", ");
        }
        for (const text of mode === "clasificar"
          ? assertions.map((a) => a.text.split(" Respuesta propuesta")[0])
          : [prompt]) {
          const key = mathStimulusSignature({ prompt: text });
          assert.ok(!seen.has(key), key);
          seen.add(key);
        }
        rows.push({
          id: base.id,
          previous_hash: hash(base),
          candidate_hash: hash(model),
          objective,
          lesson: lesson.id,
          transfer: transfer.id,
          status: "REVIEW",
          model,
        });
      }
    }
  assert.equal(new Set(rows.map((r) => r.id)).size, 450);
  return rows;
}

// Keep the R2 provider reproducible for the bilateral screen. Vary the numeric
// rank independently of the UI permutation, as in proportions-price-repairs.
function additionalErrors([f, n, s], first) {
  const k = s + 2,
    d = 2 * k + 1;
  if (f === 1)
    return first
      ? [
          [1, "Uno divide ambas cantidades, pero hay un divisor común mayor."],
          [
            k - 1,
            "Restaste una unidad al divisor sin comprobar la divisibilidad.",
          ],
        ]
      : [
          [k, "Diste el divisor común en vez del numerador simplificado."],
          [1, "Dividiste la parte por sí misma, aunque no divide al total."],
          [n - 1, "Descontaste un grupo de semillas de más al dividir."],
        ];
  if (f === 2)
    return first
      ? [
          [
            2,
            "Contaste las partes de diferencia en vez de los litros por parte.",
          ],
          [
            k,
            "Usaste el numerador del primer depósito como volumen de una parte.",
          ],
          [2 * n, "Calculaste dos partes en lugar de una."],
        ]
      : [
          [n, "Calculaste el volumen de una sola parte."],
          [2, "Restaste los numeradores sin convertir la diferencia a litros."],
          [
            d,
            "Confundiste el número de partes de la capacidad con la diferencia en litros.",
          ],
        ];
  if (f === 3)
    return first
      ? [
          [k, "Contaste partes sin calcular las piezas de cada parte."],
          [
            k * (n + 1),
            "Aplicaste el numerador del primer taller al tamaño de parte del segundo.",
          ],
          [
            k * n + 1,
            "Incluiste una pieza adicional al contar los grupos completos.",
          ],
        ]
      : [
          [
            1,
            "Comparaste los numeradores sin tener en cuenta los tamaños de lote.",
          ],
          [k - 1, "Contaste las partes revisadas en el segundo taller."],
          [
            n - k,
            "Restaste los tamaños de lote en vez de las piezas revisadas.",
          ],
        ];
  if (f === 4)
    return first
      ? [
          [
            d * (n + 2),
            "Multiplicaste por el denominador original en vez del factor de conversión.",
          ],
          [k * d * (n + 2), "Tomaste el numerador por litros enteros."],
          [k * (n + 2) + 1, "Incluiste una porción del primer volumen."],
        ]
      : [
          [
            (n * k + 1 + n + 2) * k,
            "Convertiste también el primer volumen, ya expresado en porciones.",
          ],
          [
            n * k + 1 + d * (n + 2),
            "Convertiste el segundo numerador usando el denominador original.",
          ],
          [
            n * k + 1 + k * d * (n + 2),
            "Trataste el segundo numerador como litros enteros.",
          ],
        ];
  if (f === 5)
    return first
      ? [
          [
            k * k * n,
            "Aplicaste la fracción del segundo consumo en lugar de la primera.",
          ],
          [k * (k - 1) * n, "Descontaste ya los dos consumos."],
          [
            (k + 1) * (k + 1) * n,
            "Sumaste el primer uso en vez de descontarlo.",
          ],
        ]
      : [
          [
            k * (k + 1) * n,
            "Conservaste la longitud inicial sin descontar los usos.",
          ],
          [
            k * k * n,
            "Solo descontaste el segundo consumo sobre la longitud inicial.",
          ],
          [(k + 1) * n, "Diste la longitud del primer uso."],
        ];
  return first
    ? [
        [(k - 1) * (k + 1) * n, "Calculaste solo el área de maíz."],
        [
          (k - 1) * k * n,
          "Calculaste solo la superficie de los demás cultivos.",
        ],
        [
          d * k * n - n,
          "Restaste solo una de las subdivisiones del área sin cultivar.",
        ],
      ]
    : [
        [(k - 1) * n, "Calculaste una sola parte de la zona cultivada."],
        [k * n, "Dividiste toda la finca por el segundo denominador."],
        [d * k * n, "Usaste toda la finca sin aplicar las dos fracciones."],
      ];
}

export function projectRankedFractions(rows = projectFractionsGames()) {
  return rankArithmeticGames(rows,additionalErrors);
}
export function rankArithmeticGames(rows,errors,matchDigits=false){
  const groups = new Map();
  for (const { model: q } of rows) {
    if (q.mode === "clasificar") continue;
    const key = [q.level, q.mode, q.family].join("/");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(q.id);
  }
  return rows.map((row) => {
    const q = row.model;
    if (q.mode === "clasificar") return row;
    const peers = groups.get([q.level, q.mode, q.family].join("/"));
    function vary(step, first) {
      const reasons = first ? q.stepOptionExplanations : q.optionExplanations;
      const answer = Number(step.choices[step.answerIndex]);
      const pool = new Map(
        Object.entries(reasons).map(([v, why]) => [Number(v), why]),
      );
      for (const [v, why] of errors(q.oracle.inputs, first, answer))
        if (!pool.has(v) && v !== answer && v > 0) pool.set(v, why);
      const seed = (id) => hash([id, first, "rank"]);
      const index = [...peers]
        .sort((a, b) => seed(a).localeCompare(seed(b)))
        .indexOf(q.id);
      const ordered = [...pool].sort(([a], [b]) =>
        hash([first, a, q.id]).localeCompare(hash([first, b, q.id])),
      );
      const low = ordered.filter(([v]) => v < answer);
      const high = ordered.filter(([v]) => v > answer);
      const min = Math.max(0, 3 - high.length),
        max = Math.min(3, low.length);
      assert.ok(max > min);
      const count = min + (index % (max - min + 1));
      const selected = [...low.slice(0, count), ...high.slice(0, 3 - count)];
      if(matchDigits && !selected.some(([v])=>String(v).length===String(answer).length)){
        const alt=ordered.find(([v])=>String(v).length===String(answer).length);
        assert.ok(alt,q.id);
        const sameSide=selected.findIndex(([v])=>(v<answer)===(alt[0]<answer));
        selected[sameSide<0?0:sameSide]=alt;
      }
      // Never group distractors by size on screen.
      selected.sort(([a], [b]) =>
        hash([q.id, a]).localeCompare(hash([q.id, b])),
      );
      const next = choice(
        [answer, ...selected.map(([v]) => v)],
        selected.map(([, why]) => why),
        parseInt(hash([first, q.id])[0], 16),
      );
      const { feedback, ...options } = next;
      return [{ ...step, ...options }, feedback];
    }
    const [last, feedback] = vary(q.steps[1], false);
    const [first, start] =
      q.mode === "construir"
        ? vary(q.steps[0], true)
        : [q.steps[0], q.stepOptionExplanations];
    const model = {
      ...q,
      steps: [first, last],
      options: last.choices,
      answerIndex: last.answerIndex,
      optionExplanations: feedback,
      stepOptionExplanations: start,
    };
    return {
      ...row,
      r2_hash: row.candidate_hash,
      candidate_hash: hash(model),
      model,
    };
  });
}

// A unique digit count can reveal a quantity even after shuffling and rank
// balancing. Keep the frozen R3 projection available for replay.
export function projectVisibleFractions(rows = projectRankedFractions()) {
  return rows.map((row) => {
    const q = row.model;
    if (q.mode === "clasificar") return row;
    function adjust(step, first, reasons) {
      const answer = step.choices[step.answerIndex];
      if (step.choices.filter((v) => v.length === answer.length).length > 1)
        return [step, reasons];
      const [f, n, s] = q.oracle.inputs;
      const k = s + 2;
      const [, [, ...early], earlyWhy, late, lateWhy] = design(f, n, s);
      const errors = (first ? early : late)
        .slice(1)
        .map((v, i) => [v, (first ? earlyWhy : lateWhy)[i]]);
      errors.push(...additionalErrors(q.oracle.inputs, first));
      if (f === 3 && !first)
        errors.push(
          [n, "Usaste el tamaño de parte del primer lote en ambos talleres."],
          [n + 1, "Diste el tamaño de una parte del segundo lote."],
        );
      if (f === 2 && first)
        errors.push([
          n + 2,
          "Sumaste la diferencia de numeradores al volumen de una parte.",
        ]);
      if (f === 4 && !first)
        errors.push([
          2 * k * n + 1,
          "Al convertir el segundo volumen omitiste dos unidades de su numerador.",
        ]);
      const matching = errors.filter(
        ([v]) =>
          String(v).length === answer.length && v !== Number(answer) && v > 0,
      );
      assert.ok(matching.length, q.id);
      const [v, why] = matching[parseInt(hash(q.id)[1], 16) % matching.length];
      const indexes = step.choices
        .map((_, i) => i)
        .filter((i) => i !== step.answerIndex);
      const side = indexes.filter(
        (i) => Number(step.choices[i]) < Number(answer) === v < Number(answer),
      );
      const candidates = side.length ? side : indexes;
      const i = candidates[parseInt(hash(q.id)[2], 16) % candidates.length];
      const feedback = { ...reasons };
      delete feedback[step.choices[i]];
      feedback[v] = why;
      return [{ ...step, choices: step.choices.with(i, String(v)) }, feedback];
    }
    const [first, start] =
      q.mode === "construir"
        ? adjust(q.steps[0], true, q.stepOptionExplanations)
        : [q.steps[0], q.stepOptionExplanations];
    const [last, end] = adjust(q.steps[1], false, q.optionExplanations);
    if (first === q.steps[0] && last === q.steps[1]) return row;
    const model = {
      ...q,
      steps: [first, last],
      options: last.choices,
      optionExplanations: end,
      stepOptionExplanations: start,
    };
    return {
      ...row,
      r3_hash: row.candidate_hash,
      candidate_hash: hash(model),
      model,
    };
  });
}

// Preserve the frozen R4 projection and all unaffected row identities.
export function projectVariedFractions(rows = projectVisibleFractions()) {
  const varied = projectVisibleFractions(
    projectRankedFractions(projectFractionsGames(true)),
  );
  return rows.map((row, i) => {
    const successor = varied[i];
    assert.equal(row.id, successor.id);
    if (row.candidate_hash === successor.candidate_hash) return row;
    assert.equal(row.model.family, "FR-01");
    assert.equal(row.model.mode, "construir");
    return { ...successor, r4_hash: row.candidate_hash };
  });
}

// R6: the distractor is the reduced numerator of the complement, not a count.
export function projectFractionFeedback(rows = projectVariedFractions()) {
  const prior = "Contaste las que no germinaron.";
  function explain(prompt, value, reason) {
    if (!reason.startsWith(prior)) return reason;
    const [, total, part] = /^De (\d+) semillas germinaron (\d+)\./.exec(prompt).map(Number);
    let a = total, b = part;
    while (b) [a, b] = [b, a % b];
    const missing = total - part;
    assert.equal(Number(value), missing / a, "invalid complement numerator");
    const text = `De las ${total} semillas, ${missing} no germinaron. Al simplificar ${missing}/${total} obtienes ${value}/${total / a}. Se pide el numerador de las que sí germinaron, ${part / a}.`;
    return text + reason.slice(prior.length);
  }
  return rows.map((row) => {
    const q = row.model;
    if (q.family !== "FR-01") return row;
    const model = structuredClone(q);
    if (q.mode === "clasificar") {
      for (const { text } of q.assertions) {
        const reason = q.assertionExplanations[text];
        if (!reason.startsWith(prior)) continue;
        const [, value] = /Respuesta propuesta: (\d+)\.$/.exec(text);
        const revised = explain(text, value, reason);
        model.assertionExplanations[text] = revised;
        model.explanation = model.explanation.replace(reason, revised);
      }
    } else {
      for (const value of q.options) {
        const reason = q.optionExplanations[value];
        if (reason) model.optionExplanations[value] = explain(q.prompt, value, reason);
      }
    }
    const candidate_hash = hash(model);
    if (candidate_hash === row.candidate_hash) return row;
    return { ...row, r5_hash: row.candidate_hash, model, candidate_hash };
  });
}
