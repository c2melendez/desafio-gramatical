// Candidate projection for review only. The student provider continues to use R197.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { mathM3R197CandidatePool, mathStimulusSignature } from "../../../src/lib/math-m3.ts";
import { PROPORTIONS_REVIEW } from "../../../src/lib/rdg/proportions-candidate.ts";

const topic = "Aritmética",
  subtopic = "Proporciones",
  level = "intermedio";
const modes = ["clasificar", "quiz", "construir"];
const digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

const families = [
  {
    objective: "PR-02",
    operation: "escala-plano-a-distancia-real",
    variants: [
      [600, 7],
      [800, 9],
      [300, 16],
    ],
    design: ([scale, cm]) => {
      const real = scale * cm;
      return {
        prompt: `En un croquis de un sendero, la escala es 1:${scale}. El tramo dibujado mide ${cm} cm. ¿Cuántos metros mide el tramo real?`,
        step: ["Distancia real antes de convertir, en centímetros", real, [scale, cm, real / 10]],
        stepReasons: [
          "Usaste la escala de un centímetro dibujado para todo el tramo.",
          "Conservaste los centímetros del dibujo sin aplicar la escala.",
          "Dividiste entre diez antes de expresar la longitud real en centímetros.",
        ],
        rule: [
          "Para obtener la longitud real en centímetros, se multiplica la longitud dibujada por el denominador de la escala.",
          true,
          "La escala 1:n representa n centímetros reales por cada centímetro dibujado.",
        ],
        result: real / 100,
        errors: [
          [real, "Conservaste la distancia en centímetros."],
          [real / 10, "Para pasar de centímetros a metros hay que dividir entre 100."],
          [scale / 100, "Convertiste la distancia que representa un centímetro del plano."],
        ],
        formula: `(${cm} × ${scale}) ÷ 100 = ${real / 100}`,
        explanation: `Multiplica la longitud dibujada por la escala: ${real} cm. Divide entre 100 para expresar la distancia en metros.`,
      };
    },
  },
  {
    objective: "PR-03",
    operation: "proporcionalidad-inversa-trabajo-fijo",
    variants: [
      [4, 12, 6],
      [6, 14, 7],
      [8, 15, 10],
    ],
    design: ([initial, hours, next]) => {
      const work = initial * hours,
        result = work / next;
      return {
        prompt: `Un equipo de ${initial} personas limpia un depósito en ${hours} horas. Si cada persona trabaja al mismo ritmo y no hay interferencia, ¿cuántas horas requiere el mismo trabajo con ${next} personas?`,
        step: ["Trabajo fijo, en horas-persona", work, [next * hours, initial + hours, hours]],
        result,
        stepReasons: [
          "Calculaste el trabajo del nuevo equipo suponiendo que tarda las horas del equipo original.",
          "Sumaste personas y horas. El trabajo se calcula como su producto.",
          "Anotaste horas de trabajo de un equipo sin contar el número de personas.",
        ],
        rule: [
          "Si aumenta el número de personas y el trabajo es el mismo, el tiempo requerido aumenta.",
          false,
          "Con productividad constante y sin interferencia, más personas reducen el tiempo para el mismo trabajo.",
        ],
        errors: [
          [hours, "Usaste el tiempo anterior, correspondiente al primer equipo."],
          [work, "Diste horas-persona sin dividir el trabajo entre el nuevo equipo."],
          [
            hours + next - initial,
            "Sumaste al tiempo la diferencia de personas. La duración disminuye al aumentar el equipo.",
          ],
        ],
        formula: `(${initial} × ${hours}) ÷ ${next} = ${result}`,
        explanation: `El trabajo permanece fijo en ${work} horas-persona. Dividirlo entre ${next} personas da ${result} horas.`,
      };
    },
  },
  {
    objective: "PR-04",
    operation: "reparto-en-razon",
    variants: [
      [72, 5, 7],
      [88, 3, 8],
      [90, 4, 6],
    ],
    design: ([total, first, second]) => {
      const one = total / (first + second),
        result = one * second;
      return {
        prompt: `Se reparten ${total} semillas entre el vivero Norte y el vivero Sur en razón ${first}:${second}, en ese orden. ¿Cuántas recibe el vivero Sur?`,
        step: [
          "Número de semillas por cada parte de la razón",
          one,
          [total, one * first, first + second],
        ],
        result,
        stepReasons: [
          "Tomaste el total como valor de una sola parte.",
          "Usaste el número de semillas asignadas al vivero Norte.",
          "Contaste las partes de la razón. Divide las semillas entre ese número.",
        ],
        rule: [
          "Para hallar el valor de una parte se usan las partes de ambos viveros.",
          true,
          "El total corresponde a la suma de ambas partes de la razón.",
        ],
        errors: [
          [one * first, "Calculaste la parte del vivero Norte."],
          [one, "Diste el valor de una parte; el vivero Sur recibe varias."],
          [total, "Asignaste al vivero Sur todas las semillas."],
        ],
        formula: `[${total} ÷ (${first} + ${second})] × ${second} = ${result}`,
        explanation: `Entre ambos viveros hay ${first + second} partes, con ${one} semillas por parte. Multiplica por las ${second} partes del vivero Sur.`,
      };
    },
  },
  {
    objective: "PR-05",
    operation: "combinacion-de-tasas-por-tramos",
    variants: [
      [14, 3, 9, 4],
      [17, 4, 12, 5],
      [19, 5, 11, 6],
    ],
    design: ([fast, time1, slow, time2]) => {
      const segment = fast * time1,
        result = segment + slow * time2;
      return {
        prompt: `Una estación filtra ${fast} litros por minuto durante ${time1} minutos y después filtra ${slow} litros por minuto durante ${time2} minutos. ¿Cuántos litros filtra en total?`,
        step: [
          "Litros filtrados durante el primer tramo",
          segment,
          [slow * time1, fast * time2, fast * (time1 + time2)],
        ],
        result,
        stepReasons: [
          "Aplicaste la tasa del segundo tramo al tiempo del primero.",
          "Usaste la duración del segundo tramo con la tasa del primero.",
          "Aplicaste la tasa del primer tramo durante todo el tiempo.",
        ],
        rule: [
          "Se puede aplicar la primera tasa a toda la duración del filtrado.",
          false,
          "La tasa cambia. Cada duración se multiplica por la tasa de su propio tramo.",
        ],
        errors: [
          [segment, "Contaste solo los litros del primer tramo."],
          [fast * (time1 + time2), "Mantuviste la primera tasa durante todo el tiempo."],
          [slow * (time1 + time2), "Aplicaste la segunda tasa también al primer tramo."],
        ],
        formula: `(${fast} × ${time1}) + (${slow} × ${time2}) = ${result}`,
        explanation: `El primer tramo aporta ${segment} litros y el segundo ${slow * time2}. Suma ambos volúmenes.`,
      };
    },
  },
  {
    objective: "PR-06",
    operation: "consolidacion-de-mezclas-por-aportes",
    variants: [
      [42, 2, 5, 36, 1, 3],
      [48, 1, 5, 28, 3, 4],
      [60, 2, 3, 21, 1, 6],
    ],
    design: ([v1, a, b, v2, c, d]) => {
      const first = (v1 * a) / (a + b),
        second = (v2 * c) / (c + d),
        result = first + second;
      return {
        prompt: `Se combinan ${v1} L de una mezcla de pigmento y agua en razón ${a}:${b} con ${v2} L de otra mezcla de pigmento y agua en razón ${c}:${d}. ¿Cuántos litros de pigmento hay en total?`,
        step: ["Litros de pigmento de la primera mezcla", first, [v1 - first, second, v1]],
        result,
        stepReasons: [
          "Calculaste el agua de la primera mezcla, que complementa al pigmento.",
          "Calculaste el pigmento de la segunda mezcla.",
          "Usaste el volumen completo de la primera mezcla sin separar el agua.",
        ],
        rule: [
          "Para calcular cuánto pigmento hay en la primera mezcla se utiliza la suma de las partes de pigmento y agua de esa mezcla.",
          true,
          "La fracción de pigmento divide sus partes entre el total de partes de la primera mezcla.",
        ],
        errors: [
          [first, "Contaste solo el pigmento de la primera mezcla."],
          [second, "Contaste solo el pigmento de la segunda mezcla."],
          [v1 + v2, "Sumaste los volúmenes completos; ambos contienen agua."],
        ],
        formula: `${v1} × ${a}/(${a}+${b}) + ${v2} × ${c}/(${c}+${d}) = ${result}`,
        explanation: `El pigmento de cada mezcla se calcula usando sus propias partes: ${first} L de la primera y ${second} L de la segunda. Suma los aportes.`,
      };
    },
  },
];

function choices(correct, distractors, offset) {
  const results = [correct, ...distractors];
  assert.ok(
    results.every(Number.isSafeInteger) && new Set(results).size === 4,
    JSON.stringify(results),
  );
  const answers = results.map(String),
    index = offset % answers.length;
  return {
    choices: [...answers.slice(index), ...answers.slice(0, index)],
    answerIndex: (answers.length - index) % answers.length,
  };
}

export function projectProportionsGames() {
  const all = [],
    observed = new Set();
  const active = ["principiante", level, "avanzado"].flatMap((l) =>
    modes.flatMap((mode) => mathM3R197CandidatePool(topic, subtopic, l, mode)),
  );
  const visible = new Set(
    [...active, ...PROPORTIONS_REVIEW.lessons, ...PROPORTIONS_REVIEW.transfer].map(
      mathStimulusSignature,
    ),
  );
  for (const [modeIndex, mode] of modes.entries()) {
    const previous = active.filter((q) => q.level === level && q.mode === mode);
    for (const [index, family] of families.entries()) {
      const id = `math-m3-aritmetica-proporciones-${mode}-intermedio-${10 + index}`;
      const base = previous.find((q) => q.id === id);
      assert.equal(base?.operation, "ajustar-cantidad-con-bonificacion", id);
      const inputs = family.variants[modeIndex];
      const spec = family.design(inputs);
      const offset = index + modeIndex;
      const [label, intermediate, stepErrors] = spec.step;
      const first = choices(intermediate, stepErrors, offset + 1);
      const final = choices(
        spec.result,
        spec.errors.map(([value]) => value),
        offset,
      );
      const claim = (value, truth) => ({ text: `El resultado solicitado es ${value}.`, truth });
      const correctClaim = claim(spec.result, true);
      const wrongClaims = spec.errors.slice(0, 2).map(([value]) => claim(value, false));
      const [ruleText, ruleTruth, ruleReason] = spec.rule;
      const finalIsCorrect = index % 3 !== 0;
      const middleIsCorrect = index !== 2 && index !== 3;
      const finalClaim = finalIsCorrect ? correctClaim : wrongClaims[0];
      const middleClaim = {
        text: `${label}: ${middleIsCorrect ? intermediate : stepErrors[0]}.`,
        truth: middleIsCorrect,
      };
      const ruleClaim = { text: ruleText, truth: ruleTruth };
      const classify = mode === "clasificar";
      const assertions = classify
        ? [finalClaim, middleClaim, ruleClaim]
        : [correctClaim, ...wrongClaims];
      const rotation = offset % assertions.length;
      const ordered = [...assertions.slice(rotation), ...assertions.slice(0, rotation)];
      const oracle = {
        kind: family.operation,
        inputs,
        answer: { n: spec.result, d: 1 },
        intermediate: { n: intermediate, d: 1 },
      };
      const optionExplanations = Object.fromEntries([
        [String(spec.result), spec.explanation],
        ...spec.errors.map(([value, why]) => [String(value), why]),
      ]);
      const model = {
        id,
        topic,
        subtopic,
        level,
        mode,
        seed: base.seed,
        reviewStatus: "editorial-draft",
        family: `proporciones-${family.operation}`,
        operation: family.operation,
        cognitiveStage: 2,
        source: "GUIA-PRE-U-UNAH-2026:p6",
        visualRequirement: "none",
        prompt: spec.prompt,
        expected: String(spec.result),
        formula: spec.formula,
        explanation: spec.explanation,
        feedbackConcept: ruleReason,
        oracle,
        options: final.choices,
        answerIndex: final.answerIndex,
        assertions: ordered,
        optionExplanations,
        assertionExplanations: Object.fromEntries([
          [
            classify ? finalClaim.text : correctClaim.text,
            classify && !finalIsCorrect ? spec.errors[0][1] : spec.explanation,
          ],
          ...(classify
            ? [
                [middleClaim.text, middleIsCorrect ? spec.explanation : spec.stepReasons[0]],
                [ruleClaim.text, ruleReason],
              ]
            : wrongClaims.map((a, i) => [a.text, spec.errors[i][1]])),
        ]),
        stepOptionExplanations: Object.fromEntries(
          mode === "construir"
            ? [
                [String(intermediate), spec.explanation],
                ...stepErrors.map((value, i) => [String(value), spec.stepReasons[i]]),
              ]
            : first.choices.map((value) => [value, spec.explanation]),
        ),
        steps: [
          { label, ...first },
          { label: "Resultado final", ...final },
        ],
      };
      const fingerprint = mathStimulusSignature(model);
      assert.ok(!visible.has(fingerprint) && !observed.has(fingerprint), id);
      observed.add(fingerprint);
      const lesson = PROPORTIONS_REVIEW.lessons.find((q) =>
        q.objectiveIds.includes(family.objective),
      );
      assert.ok(lesson, id);
      all.push({
        id,
        previous_hash: digest(base),
        candidate_hash: digest(model),
        objective: family.objective,
        lesson: lesson.id,
        status: "REVIEW",
        model,
      });
    }
  }
  assert.equal(all.length, 15);
  return all;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = projectProportionsGames();
  console.log(
    JSON.stringify(
      {
        bank: "PLAY",
        scope: "Proporciones",
        status: "REVIEW",
        new_pass: 0,
        rows: rows.map(({ model, ...metadata }) => ({
          ...metadata,
          mode: model.mode,
          level: model.level,
        })),
      },
      null,
      2,
    ),
  );
}
