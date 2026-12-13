import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ReviewActivity, SharedReview } from "@/components/review/SharedReview";
import { LEVELS, type Mode } from "@/lib/grammar";
import { VOCABULARY_REVIEW } from "@/lib/rdg/vocabulary-candidate";
import { readingPool } from "@/lib/reading";
import plan from "../../qa/certification/rdg/plans/ESPANOL-01-Vocabulario-en-contexto.json";

afterEach(cleanup);

const oracle = {
  "VC-A1": ["Pérdida", "cinco frascos se rompieron"],
  "VC-A2": ["Breve", "apenas informó la hora"],
  "VC-A3": ["Nivel del edificio", "escalera hasta el tercer piso"],
  "VC-A4": [
    "La intervención se puede deshacer donde se conserva el barniz original",
    "allí se puede retirar la capa añadida",
  ],
  "VC-A5": ["Como fecha posible, pendiente de comprobación", "falta cotejar el libro de obras"],
  "VC-T1": ["Cambiar la fecha", "fijó una nueva fecha"],
  "VC-T2": ["A intervalos", "el agua salía unos minutos y luego se detenía"],
  "VC-T3": ["Grupo organizado para colaborar", "Se turnaron para prestar linternas"],
  "VC-T4": [
    "Las correas de los relojes de la serie L pueden sustituirse entre sí",
    "entre los relojes de la serie L",
  ],
  "VC-T5": [
    "Guardar semillas es una posibilidad que aún requiere pruebas",
    "todavía no se analizaron los residuos",
  ],
};

it("checks vocabulary choices against the passage and announces all feedback", () => {
  for (const task of [...VOCABULARY_REVIEW.lessons, ...VOCABULARY_REVIEW.transfer]) {
    const [answer, cue] = oracle[task.id as keyof typeof oracle];
    expect(task.prompt).toContain(cue);
    expect(task.answer).toBe(answer);
    expect(new Set(task.options).size).toBe(4);
    for (const option of task.options) {
      render(<ReviewActivity task={task} transfer={task.id.startsWith("VC-T")} />);
      const choices = within(screen.getByRole("group", { name: "Respuestas" }));
      fireEvent.click(choices.getByRole("button", { name: option }));
      fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
      const feedback = screen.getByRole("status");
      expect(feedback).toHaveFocus();
      expect(feedback).toHaveTextContent(task.explanation);
      if (option === answer) expect(feedback).toHaveTextContent("¡Bien razonado!");
      else {
        const message = task.errors[option];
        if (!message) throw new Error("Missing feedback for " + task.id);
        expect(feedback).toHaveTextContent(message);
      }
      cleanup();
    }
  }
});

it("offers optional examples and hints and removes them from every transfer", () => {
  const back = "/?subtema=Vocabulario%20en%20contexto";
  render(<SharedReview route={VOCABULARY_REVIEW} back={<a href={back}>Volver a los juegos</a>} />);
  expect(screen.getByRole("link", { name: "Volver a los juegos" })).toHaveAttribute("href", back);
  for (const task of VOCABULARY_REVIEW.lessons) {
    const [foundation, example] = task.bridge ?? [];
    if (!foundation || !example || !task.hint) throw new Error("Missing support for " + task.id);
    const organizer = screen.getByRole("region", { name: "Organizador de razonamiento" });
    expect(organizer).toHaveTextContent(foundation.text);
    expect(organizer).not.toHaveTextContent(example.text);
    expect(screen.getByText(task.prompt)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Revelar siguiente paso" }));
    expect(organizer).toHaveTextContent(example.text);
    fireEvent.click(screen.getByRole("button", { name: "Necesito una pista" }));
    expect(screen.getByText(task.hint)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Transferencia" }));
  for (const [index, task] of VOCABULARY_REVIEW.transfer.entries()) {
    expect(screen.getByText(task.prompt)).toBeVisible();
    expect(screen.queryByRole("region", { name: "Organizador de razonamiento" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Necesito una pista" })).toBeNull();
    if (index < VOCABULARY_REVIEW.transfer.length - 1) {
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    }
  }
});

it("aligns the plan to the implemented exercises and screens exact Play matches", () => {
  const [route] = plan.route_specs;
  if (!route) throw new Error("Missing vocabulary route in the plan");
  expect(route.scope.subtopic).toBe(VOCABULARY_REVIEW.title);
  expect(route.activities.map((task) => task.id)).toEqual(
    VOCABULARY_REVIEW.lessons.map((task) => task.id),
  );
  expect(
    route.transfer_tasks.map((task) => [task.prompt, task.solution, task.objective_ids]),
  ).toEqual(
    VOCABULARY_REVIEW.transfer.map((task) => [task.prompt, task.answer, task.objectiveIds]),
  );

  const modes: Mode[] = ["clasificar", "quiz", "construir"];
  const bank = LEVELS.flatMap((level) =>
    modes.flatMap((mode) => readingPool(level, "Vocabulario en contexto", mode)),
  );
  expect(bank).toHaveLength(450);
  const normalize = (value: string) =>
    value.normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g, " ").trim();
  const bankTexts = new Set(
    bank
      .flatMap((task) => [
        "prompt" in task ? task.prompt : undefined,
        "question" in task ? task.question : undefined,
        task.passage,
      ])
      .filter((field): field is string => typeof field === "string" && !!field.trim())
      .map(normalize),
  );
  expect(bankTexts.size).toBeGreaterThan(0);
  const candidateTexts = [
    ...VOCABULARY_REVIEW.lessons.map((task) => task.prompt),
    ...VOCABULARY_REVIEW.lessons.map((task) => {
      const example = task.bridge?.[1];
      if (!example) throw new Error("Missing example for " + task.id);
      return example.text;
    }),
    ...VOCABULARY_REVIEW.transfer.map((task) => task.prompt),
  ].map(normalize);
  expect(new Set(candidateTexts).size).toBe(candidateTexts.length);
  for (const candidate of candidateTexts) expect(bankTexts.has(candidate)).toBe(false);
});

it("presenta la situación sin anticipar la estrategia de transferencia", () => {
  const titles = ["El aviso del concierto", "El suministro de agua", "Después del apagón", "El manual de los relojes", "Dos documentos sobre una vasija"];
  expect(VOCABULARY_REVIEW.transfer).toHaveLength(titles.length);
  for (const [index, task] of VOCABULARY_REVIEW.transfer.entries()) {
    render(<ReviewActivity task={task} transfer />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(titles[index]);
    expect(screen.getByText(task.prompt)).toBeVisible();
    cleanup();
  }
});
