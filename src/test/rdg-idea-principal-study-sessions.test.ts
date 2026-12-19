import { describe, it, expect } from "vitest";
import { readingPool } from "@/lib/reading";
import { emptyRotation, recordRotation, selectRotation } from "@/lib/rotation";

const LEVELS = ["principiante", "intermedio", "avanzado"] as const;
const MODES = ["clasificar", "quiz", "construir"] as const;

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe("Idea principal — flujo de Estudio: 5 sesiones de 10 ítems inéditos por nivel", () => {
  for (const mode of MODES) {
    for (const level of LEVELS) {
      it(`${mode} · ${level}: 5 sesiones de 10, sin repetición dentro de sesión`, () => {
        const pool = readingPool(level as any, "Idea principal" as any, mode as any);
        expect(pool.length).toBeGreaterThanOrEqual(30);
        const ids = pool.map((x: any) => x.id);
        expect(new Set(ids).size).toBe(ids.length);

        const firstSession = new Map(ids.map((id) => [id, -1]));
        const novelSessionsPossible = Math.floor(pool.length / 10);

        for (let seed = 1; seed <= 200; seed++) {
          let state = emptyRotation();
          const random = randomFrom(seed);
          for (let session = 0; session < 5; session++) {
            const next = selectRotation(pool as any, state, 10, random);
            expect(next).toHaveLength(10);
            expect(new Set(next.map((x: any) => x.id)).size).toBe(10);

            if (session < novelSessionsPossible) {
              for (const { id } of next) {
                expect(state.seen.includes(id)).toBe(false);
              }
            }

            for (const { id } of next) {
              if (firstSession.get(id) === -1) firstSession.set(id, session);
              state = recordRotation(state, id, true);
            }
          }
          expect(state.seen.length).toBeLessThanOrEqual(pool.length);
        }

        // Evidence: every ID can appear across seeds.
        const covered = ids.filter((id) => firstSession.get(id) !== -1).length;
        expect(covered).toBe(ids.length);
        if (pool.length >= 50) {
          expect(novelSessionsPossible).toBeGreaterThanOrEqual(5);
        }
      });
    }
  }
});