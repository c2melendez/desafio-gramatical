import { expect, it } from "vitest";
import { READING_SUBTOPICS, readingPool, readingSeedPool } from "@/lib/reading";

const levels = ["principiante", "intermedio", "avanzado"] as const;
const labels = ["A", "B", "C"] as const;

it("equilibra las alternativas M3 de Lectura sin cambiar las claves de sus tres fuentes", () => {
  const counts = [0, 0, 0];
  for (const subtopic of READING_SUBTOPICS) {
    for (const [index, level] of levels.entries()) {
      const pool = readingPool(level, subtopic, "quiz");
      // Las composiciones M3 se arman sobre el pool semilla; R251 sirve después
      // cinco bases de Vocabulario sin recomponer M2/M3.
      const byId = new Map(readingSeedPool(level, subtopic, "quiz").map((item) => [item.id, item]));
      for (const item of pool.filter((candidate) => candidate.id.startsWith("m3-reading-"))) {
        const clauses = item.options.map((option) =>
          option.match(/^Fuente A: (.+); Fuente B: (.+); Fuente C: (.+)$/s)?.slice(1),
        );
        expect(clauses.every(Boolean), item.id).toBe(true);
        expect(new Set(item.options).size, item.id).toBe(4);
        for (const [column, label] of labels.entries()) {
          const source = byId.get(item.sourceIds[column]);
          expect(source, `${item.id} · ${label}`).toBeDefined();
          const key = source!.options[source!.answer];
          expect(clauses[item.answer]?.[column], `${item.id} · ${label}`).toBe(key);
          expect(
            clauses.filter((row) => row?.[column] === key),
            `${item.id} · ${label}`,
          ).toHaveLength(2);
        }
        counts[index]++;
      }
    }
  }
  expect(counts).toEqual([70, 105, 175]);
});
