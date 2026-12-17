import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { MATH_LEVELS, MATH_MODES } from "@/lib/math-m1";
import { mathM3R197CandidatePool } from "@/lib/math-m3";
import { createProportionsPreviewProvider } from "../../qa/certification/rdg/proportions-game-preview";
import dossier from "../../qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion-R244.json";
// @ts-expect-error native JS
import { projectProportionsGames } from "../../qa/certification/rdg/proportions-game-candidates.mjs";
const hash = (q: unknown) => createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R244 isolates the fifteen reviewed Proportions successors without changing the R197 projection", () => {
  const rows = projectProportionsGames();
  const { pool } = createProportionsPreviewProvider(rows.map(({ model }) => model));
  expect(rows).toHaveLength(15);
  expect(dossier.records).toHaveLength(15);
  for (const r of rows) {
    expect(dossier.records.find((d) => d.id === r.id)).toMatchObject({
      previous_live_hash: r.previous_hash,
      content_sha256: r.candidate_hash,
      semantic_status: "REVIEW",
    });
  }
  const base = MATH_LEVELS.flatMap((l) =>
    MATH_MODES.flatMap((m) => mathM3R197CandidatePool("Aritmética", "Proporciones", l, m)),
  );
  const served = MATH_LEVELS.flatMap((l) =>
    MATH_MODES.flatMap((m) => pool("Aritmética", "Proporciones", l, m)),
  );
  expect(base).toHaveLength(450);
  expect(served).toHaveLength(450);
  expect(served.map((q) => q.id)).toEqual(base.map((q) => q.id));
  const changed = served.filter((q, i) => hash(q) !== hash(base[i]));
  expect(changed).toHaveLength(15);
  for (const [i, q] of served.entries()) {
    const row = dossier.records.find((d) => d.id === q.id);
    if (row) expect(hash(base[i])).toBe(row.previous_live_hash);
    expect(hash(q)).toBe(row?.content_sha256 ?? hash(base[i]));
  }
  for (const level of MATH_LEVELS)
    for (const mode of MATH_MODES)
      expect(pool("Aritmética", "Operaciones", level, mode)).toEqual(
        mathM3R197CandidatePool("Aritmética", "Operaciones", level, mode),
      );
  const route = readFileSync("src/routes/matematicas.tsx", "utf8");
  expect(route).toContain("const pool=preview?.pool??mathM3R197CandidatePool;");
  expect(route).toContain(
    "Object.hasOwn(R173_PREDECESSORS,item.id)?MathExerciseCardR181:MathExerciseCard",
  );
  console.log(
    "ADM_PROPORCIONES_R244 " +
      JSON.stringify({ served: 450, successors: 15, new_pass: 0, activation_served: false }),
  );
}, 120000);
