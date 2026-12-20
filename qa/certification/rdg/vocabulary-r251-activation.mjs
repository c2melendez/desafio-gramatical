// R251 · Activación de los cinco sucesores base de Vocabulario en contexto en el
// pool Quiz servido. Los sucesores se instalan en readingPool después de componer
// M2/M3 sobre el pool semilla: las composiciones admitidas no cambian de huella.
// Este módulo observa la activación; no concede PASS ni registra admisión.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readingPool, readingSeedPool } from "../../../src/lib/reading.ts";
import { VOCABULARY_R251_SUCCESSORS } from "../../../src/lib/vocabulary-quiz-r251.ts";

export const SCOPE = "Vocabulario en contexto";
export const LEVELS = ["principiante", "intermedio", "avanzado"];
export const AUTHORITY = "ACTIVATED_REVIEW_NO_PASS";
export const ACTIVATION_PATH =
  "qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-activation.json";
export const BASE_SELECTION_PATH =
  "qa/certification/rdg/selections/ESPANOL-01-Vocabulario-en-contexto-R3-base-quiz-candidate.json";
export const R251_ACTIVE_IDS = Object.freeze(VOCABULARY_R251_SUCCESSORS.map((q) => q.id).sort());
const ACTIVE = new Set(R251_ACTIVE_IDS);
const sha = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

// Pool servido antes de R251: las cinco bases vuelven a su predecesora del pool
// semilla (las bases no reciben parches M2/M3). Las demás entradas son idénticas.
export function historicalReadingPool(level, subtopic, mode) {
  const served = readingPool(level, subtopic, mode);
  if (mode !== "quiz" || subtopic !== SCOPE) return served;
  const seed = new Map(readingSeedPool(level, subtopic, mode).map((q) => [q.id, q]));
  return served.map((q) => (ACTIVE.has(q.id) ? seed.get(q.id) : q));
}

export function observeR251Activation({
  impact = readJson("qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R251-impact.json"),
  selection = readJson(BASE_SELECTION_PATH),
} = {}) {
  const fail = (m) => {
    throw Error(m);
  };
  if (R251_ACTIVE_IDS.length !== 5 || new Set(R251_ACTIVE_IDS).size !== 5)
    fail("Cohorte R251 inválida");
  const expected = new Map(impact.base_successors.map((r) => [r.id, r]));
  const coincident = new Set(impact.coincident_roots.map((r) => r.id));
  const bases = [],
    unchanged = { base: 0, m2: 0, m3: 0 };
  for (const level of LEVELS) {
    const before = historicalReadingPool(level, SCOPE, "quiz"),
      after = readingPool(level, SCOPE, "quiz");
    if (before.length !== after.length) fail("Tamaño del pool alterado " + level);
    after.forEach((q, i) => {
      const p = before[i];
      if (!p || p.id !== q.id) fail("Orden o identidad alterados " + q.id);
      const changed = sha(p) !== sha(q);
      if (!ACTIVE.has(q.id)) {
        if (changed) fail("Cambio fuera de la cohorte " + q.id);
        unchanged[q.id.startsWith("m2-") ? "m2" : q.id.startsWith("m3-") ? "m3" : "base"]++;
        return;
      }
      const e = expected.get(q.id);
      if (!e || coincident.has(q.id)) fail("Sucesor no previsto " + q.id);
      if (sha(p) !== e.before_live_hash) fail("Predecesora no reproducida " + q.id);
      if (sha(q) !== e.after_live_hash || sha(q) !== e.r251_sha256)
        fail("Sucesor servido no coincide con R251 " + q.id);
      if (q.answer !== p.answer || q.question !== p.question)
        fail("Clave o pregunta alteradas " + q.id);
      bases.push({
        id: q.id,
        level,
        predecessor_sha256: sha(p),
        served_sha256: sha(q),
        key_index_preserved: true,
      });
    });
  }
  if (bases.length !== 5) fail("Cohorte servida incompleta");
  bases.sort((a, b) => a.id.localeCompare(b.id));
  const pins = new Map(selection.items.map((x) => [x.id, x]));
  for (const b of bases)
    if (pins.get(b.id)?.content_sha256 !== b.served_sha256)
      fail("Selección base no apunta al sucesor " + b.id);
  for (const id of coincident) {
    const pin = pins.get(id),
      r = impact.coincident_roots.find((x) => x.id === id);
    if (!pin || pin.content_sha256 !== r.before_live_hash) fail("Base coincidente alterada " + id);
  }
  return {
    schema_version: "1.0",
    authority: AUTHORITY,
    repository: "c2melendez/desafio-gramatical",
    scope: { area: "espanol", topic: "Comprensión lectora", subtopic: SCOPE, mode: "quiz" },
    method: "served_pool_override_after_seed_composition",
    impact_sha256: sha(impact),
    selection_path: BASE_SELECTION_PATH,
    selection_sha256: sha(selection),
    summary: {
      quiz_items: bases.length + unchanged.base + unchanged.m2 + unchanged.m3,
      activated: 5,
      coincident_not_activated: coincident.size,
      base_unchanged: unchanged.base,
      m2_unchanged: unchanged.m2,
      m3_unchanged: unchanged.m3,
      admitted_compositions_changed: 0,
      new_pass: 0,
      registered_pass: 36,
    },
    activated: bases,
    not_activated: [...coincident].sort(),
    decisions: { pass: 0, admission: false, ledger_updated: false, c09: "OPEN" },
    pending: [
      "H en la ruta servida publicada (Pages exacta) por ID y perfil para las cinco bases activadas",
      "Admisión individual por ID con evidencia de Pages exacta; el adaptador de admisión de Vocabulario solo acepta IDs m2/m3",
      "Resolver objective_ids de reading-avanzado-6-3--quiz (VC-01 en la selección, VC-03 en expedientes previos) antes de admitir",
      "Adjudicar las dos bases coincidentes intermedio-5 y avanzado-8",
      "Juegos, Repaso y Examen de avanzado-6 siguen con el pasaje anterior",
      "C09 OPEN; revisión docente PENDING; empírica NOT_RUN",
    ],
  };
}

export function verifyR251Activation(record, options) {
  const fresh = observeR251Activation(options);
  if (!record || record.authority !== AUTHORITY) throw Error("Autoridad de activación inválida");
  if (JSON.stringify(record) !== JSON.stringify(fresh))
    throw Error("Activación no coincide con el pool servido");
  if (
    record.summary.new_pass !== 0 ||
    record.decisions.pass !== 0 ||
    record.decisions.admission !== false
  )
    throw Error("PASS o admisión no permitidos");
  return record.summary;
}
