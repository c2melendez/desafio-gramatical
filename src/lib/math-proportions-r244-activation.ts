// R244 activation layer for the fifteen reviewed Proportions successors.
// Serves them at the route only: the R197 projection consumed by the native
// index keeps returning the predecessor bank, so frozen selections stay valid.
import {PROPORTIONS_SUCCESSOR_DATA} from "./rdg/proportions-successors";
import {mathM3R197CandidatePool} from "./math-m3";
import type {Level,Mode} from "./grammar";
import type {MathModel} from "./math-m1";

export type ProportionsSuccessor = MathModel & {feedbackConcept: string};

const records = PROPORTIONS_SUCCESSOR_DATA.records as unknown as ReadonlyArray<{
  id: string;
  previous_hash: string;
  candidate_hash: string;
  model: ProportionsSuccessor;
}>;

/** Predecessor hash pinned for every activated ID. */
export const PROPORTIONS_PREDECESSORS: Readonly<Record<string, string>> = Object.fromEntries(
  records.map(record => [record.id, record.previous_hash]),
);

/** Successor model served for every activated ID. */
export const PROPORTIONS_SUCCESSORS: ReadonlyMap<string, ProportionsSuccessor> = new Map(
  records.map(record => [record.id, record.model]),
);

/**
 * Route-level pool. Non-Proportions scopes are returned exactly as R197 serves
 * them; only the fifteen reviewed IDs are replaced.
 */
export function mathProportionsActivationPool(
  topic: string,
  subtopic: string,
  level: Level,
  mode: Mode,
): MathModel[] {
  const bank = mathM3R197CandidatePool(topic, subtopic, level, mode);
  if (subtopic !== "Proporciones") return bank;
  return bank.map(item => PROPORTIONS_SUCCESSORS.get(item.id) ?? item);
}
