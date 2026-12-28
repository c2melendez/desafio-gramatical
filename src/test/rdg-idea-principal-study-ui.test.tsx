import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "@/routeTree.gen";
import { sourceColumns } from "@/lib/vocabulary-source-check";
import { readingPool } from "@/lib/reading";
import { EVIDENCE_LABEL } from "@/lib/reading";
import type { EvidenceTag } from "@/lib/reading";
import { clearHistory, loadHistory } from "@/lib/grammar";
import type { Level, Mode } from "@/lib/grammar";

const LEVEL: Level = "principiante";
const MODES: Mode[] = ["clasificar", "quiz", "construir"];

type StudyItem = {
  id: string;
  sourceContrast?: { options: readonly string[] };
  options?: readonly string[];
  answer?: number;
  order?: { parts: readonly string[] };
  claims?: readonly { tag: EvidenceTag }[];
};

beforeEach(() => {
  localStorage.clear();
  clearHistory();
});
afterEach(() => cleanup());

async function mountMode(mode: Mode) {
  const history = createMemoryHistory({
    initialEntries: [`/lectura?modo=${mode}&nivel=${LEVEL}`],
  });
  const router = createRouter({ routeTree, history, context: { queryClient: new QueryClient() } });
  await router.load();
  render(<RouterProvider router={router} />);
}

function findCurrentItem(pool: StudyItem[]): StudyItem {
  const btnTexts = Array.from(document.querySelectorAll("button")).map((b) => b.textContent?.trim() ?? "");
  // Option-text match (quiz/clasificar): require >= 2 hits.
  let best: StudyItem | null = null;
  let bestCount = 0;
  for (const x of pool) {
    const opts = x.sourceContrast ? x.sourceContrast.options : x.options;
    if (!Array.isArray(opts)) continue;
    const count = opts.filter((o: string) => btnTexts.includes(String(o).trim())).length;
    if (count > bestCount) {
      bestCount = count;
      best = x;
    }
  }
  if (best && bestCount >= 2) return best;
  // Reconstruct: match by order.parts (>= 1 hit).
  let bestP: StudyItem | null = null;
  let bestPCount = 0;
  for (const x of pool) {
    if (!Array.isArray(x.order?.parts)) continue;
    const count = x.order.parts.filter((p: string) => btnTexts.includes(String(p).trim())).length;
    if (count > bestPCount) {
      bestPCount = count;
      bestP = x;
    }
  }
  if (bestP && bestPCount >= 1) return bestP;
  return pool[0];
}

describe("Idea principal — Estudio: partida completa, historial y reanudación", () => {
  for (const mode of MODES) {
    it(`${mode}: 10 rondas, guarda historial y avanza la rotación (reanudación)`, async () => {
      const pool = readingPool(LEVEL, "Idea principal", mode) as unknown as StudyItem[];

      await mountMode(mode);
      await screen.findByTestId("game-session-header");

      for (let i = 0; i < 10; i++) {
        await waitFor(() => expect(screen.getByText(`${i + 1}/10`)).toBeInTheDocument());
        const confirm = screen.queryByRole("button", { name: "Confirmar las tres elecciones" });
        if (mode === "quiz" && confirm) {
          const radios = screen.getAllByRole("radio") as HTMLInputElement[];
          expect(radios).toHaveLength(6);
          const sources = pool.filter((row) => row.sourceContrast && radios[0].name === row.id + "-0");
          expect(sources).toHaveLength(1);
          const [source] = sources;
          const expected = sourceColumns(source.sourceContrast!.options[source.answer!]);
          expected.forEach((text, column) => {
            expect(confirm).toBeDisabled();
            const field = radios.filter((r) => r.name === source.id + "-" + column);
            expect(field).toHaveLength(2);
            const answer = field.find((r) => r.labels?.[0].textContent?.trim() === text);
            expect(answer).toBeDefined();
            fireEvent.click(answer!);
          });
          expect(confirm).toBeEnabled();
          fireEvent.click(confirm);
          for (const radio of radios) expect(radio).toBeDisabled();
        }
        const item = findCurrentItem(pool);

        if (mode === "clasificar") {
          const groups = screen.getAllByRole("group", { name: /Clasificación/ });
          item.claims?.forEach((claim, idx: number) => {
            const group = groups[idx];
            const btn = Array.from(group.querySelectorAll("button")).find(
              (b) => b.textContent === EVIDENCE_LABEL[claim.tag],
            );
            if (btn) fireEvent.click(btn);
          });
          fireEvent.click(screen.getByRole("button", { name: "Comprobar las tres afirmaciones" }));
        } else if (mode === "quiz") {
          const correct = (item.sourceContrast?.options ?? item.options)?.[item.answer ?? 0];
          const btn = screen.getAllByRole("button").find((b) => b.textContent?.trim() === String(correct).trim());
          expect(btn).toBeDefined();
          fireEvent.click(btn!);
          expect(screen.getByTestId("learning-feedback")).toBeVisible();
        } else {
          const solution: readonly string[] = item.order?.parts ?? [];
          for (const part of solution) {
            const btn =
              screen.getAllByRole("button").find((b) => b.textContent?.trim() === part.trim()) ??
              screen.getAllByRole("button").find((b) => b.textContent?.trim().includes(part.trim()));
            if (btn) fireEvent.click(btn);
          }
          const check = screen.queryByRole("button", { name: "Comprobar secuencia" });
          if (check) fireEvent.click(check);
        }

        const nextLabel = i === 9 ? "Ver resultados →" : "Siguiente →";
        await waitFor(() => expect(screen.getByRole("button", { name: nextLabel })).toBeInTheDocument());
        fireEvent.click(screen.getByRole("button", { name: nextLabel }));
      }

      await waitFor(() =>
        expect(screen.getByRole("heading", { name: /Reto de lectura completado/i })).toBeVisible(),
      );

      const history = loadHistory();
      expect(history.length).toBe(1);
      expect(history[0].subtopic).toBe("Idea principal");
      expect(history[0].total).toBe(10);

      const rotKeys = Object.keys(localStorage).filter((k) => k.includes("rotation") && k.includes("Idea"));
      expect(rotKeys.length).toBeGreaterThan(0);
      const raw = JSON.parse(localStorage.getItem(rotKeys[0])!);
      expect(raw.seen.length).toBeGreaterThanOrEqual(10);
    });
  }
});