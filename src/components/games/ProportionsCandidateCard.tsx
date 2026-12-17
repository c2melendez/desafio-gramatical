// Served card for the fifteen activated Proportions successors. It preserves
// the native exercise card and only adds the candidate-specific feedback that
// the H evidence observed: concept, per-error cause and procedure.
import {useEffect,useRef,useState} from "react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import type {MathModel} from "@/lib/math-m1";
import type {ProportionsSuccessor} from "@/lib/math-proportions-r244-activation";

type CardProps = Parameters<typeof MathExerciseCard>[0];

function distinctErrors(item: ProportionsSuccessor, given: string) {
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

export function ProportionsCandidateCard({item,onResult,onNext,isLast}:Omit<CardProps,"item">&{item:MathModel}){
  const candidate=item as ProportionsSuccessor;
  const [result,setResult]=useState<{correct:boolean;given:string}>();
  const feedback=useRef<HTMLElement>(null);
  useEffect(()=>{if(result)feedback.current?.focus();},[result]);
  if(!result)return <MathExerciseCard item={item} isLast={isLast} onNext={onNext}
    onResult={(correct,given)=>{setResult({correct,given});onResult(correct,given);}}/>;
  return <div className="card-ink bg-card p-5">
    <section ref={feedback} tabIndex={-1} aria-label="Explicación del resultado" aria-live="polite"
      className={`space-y-2 rounded-lg border-2 p-4 ${result.correct?"bg-success-soft":"bg-destructive-soft"}`}>
      <h2 className="font-bold">{result.correct?"¡Correcto!":"Revisa tu respuesta."}</h2>
      <p>{item.prompt}</p>
      <p><strong>Concepto o regla:</strong> {candidate.feedbackConcept}</p>
      {!result.correct&&<ul>{distinctErrors(candidate,result.given).map(error=><li key={error}>{error}</li>)}</ul>}
      <p>{item.explanation}</p>
      <p><strong>Procedimiento:</strong> {item.formula}</p>
    </section>
    <button type="button" className="tile mt-3 w-full bg-primary text-primary-foreground" onClick={onNext}>
      {isLast?"Ver resultados":"Continuar"}
    </button>
  </div>;
}
