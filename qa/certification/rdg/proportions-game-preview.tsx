import {natural} from "@/Natural";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { MathExerciseCard, operationChoiceOrder } from "@/components/games/MathExerciseCard";
import { mathM3R197CandidatePool } from "@/lib/math-m3";
import type { MathModel } from "@/lib/math-m1";

export type ProportionsGameCandidate = MathModel & { feedbackConcept: string };
type Candidate = ProportionsGameCandidate;
type CardProps = ComponentProps<typeof MathExerciseCard>;

function distinctErrors(item: Candidate, given: string) {
  if (item.mode === "clasificar") {
    const choices = given.split(" · ");
    return item.assertions.flatMap((claim, index) =>
      choices[index] === (claim.truth ? "Verdadero" : "Falso")
        ? []
        : [
            `«${claim.text}» es ${claim.truth ? "verdadera" : "falsa"}. ${item.assertionExplanations?.[claim.text]}`,
          ],
    );
  }
  if (item.mode === "construir") {
    const choices = given.split(" → ");
    return item.steps.flatMap((step, index) => {
      const answer = step.choices[step.answerIndex];
      if (choices[index] === answer) return [];
      const reasons = index === 0 ? item.stepOptionExplanations : item.optionExplanations;
      return [`${step.label}: ${reasons?.[choices[index]]} Valor correcto: ${answer}.`];
    });
  }
  return given === item.expected ? [] : [item.optionExplanations?.[given] ?? ""];
}

// Only presentation changes. Keep the original model for scoring evidence and causal feedback.
function shuffledChoice(choices: string[], answerIndex: number) {
  const order = operationChoiceOrder(choices.length);
  return { choices: order.map((i) => choices[i]), answerIndex: order.indexOf(answerIndex) };
}

function presentCandidate(item: Candidate): Candidate {
  if (item.mode === "quiz") {
    const { choices, answerIndex } = shuffledChoice(item.options, item.answerIndex);
    return { ...item, options: choices, answerIndex };
  }
  if (item.mode === "construir") {
    const steps = item.steps.map((step) => ({
      ...step,
      ...shuffledChoice(step.choices, step.answerIndex),
    })) as typeof item.steps;
    return { ...item, steps };
  }
  return item;
}

export function CandidateCard({
  item,
  onResult,
  onNext,
  isLast,
}: Omit<CardProps, "item"> & { item: Candidate }) {
  const [presented] = useState(() => presentCandidate(item));
  const [result, setResult] = useState<{ correct: boolean; given: string }>();
  const feedback = useRef<HTMLElement>(null);
  useEffect(() => {
    if (result) feedback.current?.focus();
  }, [result]);

  if (!result)
    return (
      <MathExerciseCard
        item={presented}
        isLast={isLast}
        onNext={onNext}
        onResult={(correct, given) => {
          setResult({ correct, given });
          onResult(correct, given);
        }}
      />
    );

  return (
    <div className="card-ink bg-card p-5">
      <section
        ref={feedback}
        tabIndex={-1}
        aria-label="Explicación del resultado"
        aria-live="polite"
        className={`space-y-2 rounded-lg border-2 p-4 ${result.correct ? "bg-success-soft" : "bg-destructive-soft"}`}
      >
        <h2 className="font-bold">{result.correct ? "¡Correcto!" : "Revisa tu respuesta."}</h2>
        <p>{natural(item.prompt)}</p>
        <p>
          <strong>Concepto o regla:</strong> {natural(item.feedbackConcept)}
        </p>
        {!result.correct && (
          <ul>
            {distinctErrors(item, result.given).map((error) => (
              <li key={error}>{natural(error)}</li>
            ))}
          </ul>
        )}
        <p>{natural(item.explanation)}</p>
        <p>
          <strong>Procedimiento:</strong> {natural(item.formula)}
        </p>
      </section>
      <button
        type="button"
        className="tile mt-3 w-full bg-primary text-primary-foreground"
        onClick={onNext}
      >
        {isLast ? "Ver resultados" : "Continuar"}
      </button>
    </div>
  );
}

export function createProportionsPreviewProvider(models: readonly Candidate[]) {
  const candidates = new Map(models.map((model) => [model.id, model]));
  return {
    pool(...args: Parameters<typeof mathM3R197CandidatePool>) {
      const pool = mathM3R197CandidatePool(...args);
      return pool.map((item) => candidates.get(item.id) ?? item);
    },
    Card(props: CardProps) {
      const candidate = candidates.get(props.item.id);
      return candidate === props.item ? (
        <CandidateCard {...props} item={candidate} />
      ) : (
        <MathExerciseCard {...props} />
      );
    },
  };
}
