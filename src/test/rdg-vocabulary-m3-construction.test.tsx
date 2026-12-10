import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ReadingReconstruct } from "@/components/games/ReadingGames";
import { LEVELS, type Level } from "@/lib/grammar";
import { checkReadingOrder, readingPool, type ReadingChallenge } from "@/lib/reading";

const subtopic = "Vocabulario en contexto";
const counts = { principiante: 10, intermedio: 15, avanzado: 25 };
const prefix = "m3-reading-vocabulario-en-contexto-construir-";
const oracle: Record<string, RegExp> = {
  banco: /asiento/,
  planta: /vegetal/,
  llave: /cerradura/,
  claro: /sin confusión/,
  corriente: /flujo de agua/,
  hoja: /parte verde/,
  raíz: /absorbe agua/,
  ambiguo: /más de una interpretación/,
  conciso: /pocas palabras/,
  implícito: /sin expresarse directamente/,
  contrastar: /semejanzas y diferencias/,
  respaldar: /apoyar una afirmación/,
  matizar: /precisiones o límites/,
  inferir: /deducir.+indicios/,
  pertinente: /relación apropiada/,
  coherente: /no se contradice/,
  literal: /sin metáforas/,
  provisional: /no es definitivo/,
  exhaustivo: /todos los aspectos/,
  polisemia: /varios significados relacionados/,
  connotación: /asociación subjetiva o cultural/,
  denotación: /directo y básico/,
  ambivalente: /opuestas a la vez/,
  subyacente: /fundamento.+no sea visible/,
  disonancia: /falta de armonía/,
  sesgo: /distorsionar/,
  extrapolar: /más allá/,
  operacionalizar: /cómo se observará o medirá/,
  circunscribir: /limitar el alcance/,
  contingente: /depende de circunstancias/,
  refutar: /no se sostiene/,
  dilucidar: /aclarar.+compleja/,
  taxativo: /categórico y sin reservas/,
  anacrónico: /fuera de su tiempo/,
  intertextual: /relaciones entre textos/,
  paráfrasis: /conserva el sentido original/,
};

type VocabularyConstruction = ReadingChallenge & {
  order: ReadingChallenge["order"] & { distractor: string };
};

function constructions(level: Level) {
  return readingPool(level, subtopic, "construir").filter(
    (item): item is VocabularyConstruction =>
      item.id.startsWith(prefix) &&
      "order" in item &&
      "distractor" in item.order &&
      typeof item.order.distractor === "string",
  );
}

function terms(passage: string) {
  return [...passage.matchAll(/^Término: «([^»]+)»$/gm)].map((match) => match[1]!);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("preserves the 50 identities and ties each card to its visible target instead of an ordinal cue", () => {
  for (const level of LEVELS) {
    const items = constructions(level);
    expect(items.map((item) => item.id)).toEqual(
      Array.from({ length: counts[level] }, (_, index) => prefix + level + "-" + (index + 1)),
    );
    expect(new Set(items.map((item) => item.passage)).size).toBe(items.length);
    for (const item of items) {
      const targets = terms(item.passage);
      expect(new Set(targets).size, item.id).toBe(3);
      expect(new Set(item.order.parts).size, item.id).toBe(3);
      expect(item.order.distractor).toBeTruthy();
      expect(item.order.parts).not.toContain(item.order.distractor);
      for (const [index, term] of targets.entries()) {
        const meaning = oracle[term];
        expect(meaning, term).toBeDefined();
        expect(
          item.order.parts.filter((card) => meaning!.test(card)),
          item.id,
        ).toEqual([item.order.parts[index]]);
        expect(item.order.parts[index]).not.toMatch(
          /^(identificar|contrastar|delimitar|fuente [ABC])\b/i,
        );
      }
      expect(checkReadingOrder(item.order.parts, [0, 1, 2])).toBe(true);
      expect(checkReadingOrder(item.order.parts, [1, 0, 2])).toBe(false);
    }
  }
});

it("separates the sources and lets the same meanings be solved in different card layouts", () => {
  const [item] = constructions("principiante");
  if (!item) throw new Error("Missing vocabulary exercise");
  const targets = terms(item.passage);
  const layouts = [];
  for (const random of [0, 0.99]) {
    vi.spyOn(Math, "random").mockReturnValue(random);
    const report = vi.fn();
    render(<ReadingReconstruct item={item} report={report} next={vi.fn()} isLast={false} />);
    for (const [index, letter] of ["A", "B", "C"].entries()) {
      expect(screen.getByRole("region", { name: "Fuente de lectura " + letter })).toHaveTextContent(
        "Término: «" + targets[index] + "»",
      );
    }
    const cards = screen
      .getAllByRole("button")
      .filter((button) => item.order.parts.some((card) => card === button.textContent));
    layouts.push(cards.map((button) => button.textContent));
    for (const term of targets) {
      fireEvent.click(screen.getByRole("button", { name: oracle[term] }));
    }
    expect(
      within(screen.getByLabelText("Tu secuencia de razonamiento")).getAllByRole("button"),
    ).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Comprobar secuencia" }));
    expect(report).toHaveBeenCalledWith(true, undefined);
    cleanup();
    vi.restoreAllMocks();
  }
  expect(layouts[0]).not.toEqual(layouts[1]);

  const report = vi.fn();
  render(<ReadingReconstruct item={item} report={report} next={vi.fn()} isLast={false} />);
  fireEvent.click(screen.getByRole("button", { name: item.order.distractor }));
  for (const term of targets.slice(1)) {
    fireEvent.click(screen.getByRole("button", { name: oracle[term] }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Comprobar secuencia" }));
  expect(report).toHaveBeenCalledWith(
    false,
    expect.objectContaining({
      correct: item.order.parts.join(" → "),
    }),
  );
});
