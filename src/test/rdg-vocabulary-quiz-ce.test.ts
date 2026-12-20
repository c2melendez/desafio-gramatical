import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { readingPool, readingSeedPool } from "@/lib/reading";
import { VOCABULARY_R251_SUCCESSORS } from "@/lib/vocabulary-quiz-r251";
import {
  AVANZADO_6_PASSAGE,
  prepareAvanzado6M2Alignments,
  prepareAvanzado6SiblingAlignments,
  prepareVocabularyQuizRepairs,
  vocabularyQuizHash,
} from "../../qa/certification/rdg/vocabulary-quiz-ce.ts";

// Reconstrucción editorial desde lo que ve el alumno. Las claves originales no se usan.
const witnesses = [
  {
    evidence: [
      "reciclaje recibió 60 visitas y el de biología 45",
      "No publicó el registro de física",
      "calcular la asistencia total",
    ],
    answer: "Las anotaciones que reúnen los conteos de visitas por puesto.",
  },
  {
    evidence: ["El promedio pasó de 60 a 72 puntos", "aplicaron instrumentos distintos"],
    answer: "Las herramientas utilizadas para medir el rendimiento lector.",
  },
  {
    evidence: ["campañas de sensibilización", "en los hábitos de consumo"],
    answer: "La promoción de hábitos de uso responsable del agua.",
  },
  {
    evidence: ["Dos relatos orales situaban el acontecimiento en fechas diferentes"],
    answer: "Una diferencia entre las fechas que dan dos testimonios.",
  },
  {
    evidence: [
      "posibles confusores",
      "no se midieron todas las condiciones de estudio doméstico",
      "rechazaron esa conclusión causal",
    ],
    answer: "Factores ajenos a las tutorías que pueden explicar la diferencia.",
  },
  {
    evidence: [
      "aumento equivalente de inundaciones reales",
      "la incidencia real todavía debía estudiarse",
    ],
    answer: "La frecuencia de las inundaciones que efectivamente ocurrieron.",
  },
  {
    evidence: [
      "resumen anónimo sin fecha",
      "verificar procedencia",
      "intereses institucionales del autor",
    ],
    answer: "El origen verificable: quién produjo la fuente y cuándo.",
  },
] as const;

const levels = ["principiante", "intermedio", "avanzado"] as const;
// R251 sirve cinco sucesores base; estas reparaciones parten de las predecesoras históricas.
const R251_IDS = new Set(VOCABULARY_R251_SUCCESSORS.map(({ id }) => id));
const live = () =>
  levels.flatMap((level) => {
    const seed = new Map(
      readingSeedPool(level, "Vocabulario en contexto", "quiz").map((q) => [q.id, q]),
    );
    return readingPool(level, "Vocabulario en contexto", "quiz").map((q) =>
      R251_IDS.has(q.id) ? seed.get(q.id)! : q,
    );
  });

describe("ADM C/E · Vocabulario en contexto", () => {
  it("reconstruye siete respuestas y confronta cada opción con el pasaje", () => {
    const original = live();
    const originalHashes = original.map(vocabularyQuizHash);
    const candidates = prepareVocabularyQuizRepairs(original);
    expect(candidates).toHaveLength(witnesses.length);
    expect(new Set(candidates.map(({ id }) => id)).size).toBe(witnesses.length);
    const originalDistractors: string[] = [];
    const repairedDistractors: string[] = [];

    for (const [index, witness] of witnesses.entries()) {
      const row = candidates[index]!;
      const predecessor = original.find(({ id }) => id === row.id)!;
      const { question, passage, options, answer, explanation } = row.candidate;
      if (!("question" in predecessor)) throw new Error("Se esperaba un reactivo de Quiz");
      expect(question).toBe(predecessor.question);
      if (row.id !== "reading-avanzado-6-3--quiz") {
        expect(passage).toBe(predecessor.passage);
      }
      for (const excerpt of witness.evidence)
        expect(passage.toLowerCase()).toContain(excerpt.toLowerCase());
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options.filter((option) => option === witness.answer)).toHaveLength(1);
      expect(options[answer]).toBe(witness.answer);
      for (const [index, option] of options.entries())
        expect(explanation).toContain(
          `«${option}» ${index === answer ? "Correcta" : "Incorrecta"}.`,
        );
      expect(explanation.match(/» Correcta\./g)).toHaveLength(1);
      // La clave no se delata por longitud.
      const longestDistractor = Math.max(
        ...options.filter((_, i) => i !== answer).map((o) => o.length),
      );
      expect(options[answer]!.length - longestDistractor).toBeLessThanOrEqual(3);
      originalDistractors.push(
        ...predecessor.options.filter((_, index) => index !== predecessor.answer),
      );
      repairedDistractors.push(...options.filter((_, index) => index !== answer));

      expect(vocabularyQuizHash(predecessor)).toBe(row.predecessor_sha256);
      expect(row.candidate_sha256).not.toBe(row.predecessor_sha256);
      expect(row.semantic_status).toBe("REVIEW");
      console.log(
        "ADM_VOCABULARY_CE " +
          JSON.stringify({
            id: row.id,
            predecessor_sha256: row.predecessor_sha256,
            candidate_sha256: row.candidate_sha256,
            objective: row.objective,
            semantic_status: row.semantic_status,
          }),
      );
    }

    expect(new Set(originalDistractors).size).toBe(3);
    expect(new Set(repairedDistractors).size).toBe(21);
    expect(original.map(vocabularyQuizHash)).toEqual(originalHashes);
    expect(live().map(vocabularyQuizHash)).toEqual(originalHashes);
  });

  it("mantiene la decisión avanzada sobre pistas distribuidas en el pasaje", () => {
    const row = prepareVocabularyQuizRepairs().find(
      ({ id }) => id === "reading-avanzado-6-3--quiz",
    )!;
    const { passage } = row.candidate;
    expect(row.objective).toBe("VC-03");
    expect(passage).not.toMatch(/llamó confusores|confusores son|confusores a las condiciones/i);
    expect(passage).toMatch(/media inicial más alta|promediaban 75 puntos al inicio/);
    expect(passage).toContain("no se midieron todas las condiciones de estudio doméstico");
    expect(passage).toContain("rechazaron esa conclusión causal");
  });

  it("rechaza contaminación de IDs y cambios en el estímulo o en la clave histórica", () => {
    const original = live();
    const { id } = prepareVocabularyQuizRepairs(original)[0]!;
    const target = original.find((item) => item.id === id)!;
    expect(() => prepareVocabularyQuizRepairs([...original, target])).toThrow(/Duplicate/);
    expect(() => prepareVocabularyQuizRepairs(original.filter((item) => item.id !== id))).toThrow(
      /drift/,
    );
    expect(() =>
      prepareVocabularyQuizRepairs(
        original.map((item) =>
          item.id === id ? { ...item, passage: item.passage + " Otro registro." } : item,
        ),
      ),
    ).toThrow(/drift/);
    expect(() =>
      prepareVocabularyQuizRepairs(
        original.map((item) =>
          item.id === id && "answer" in item ? { ...item, answer: (item.answer + 1) % 4 } : item,
        ),
      ),
    ).toThrow(/drift/);
  });

  it("R234 registra exactamente las huellas de los siete sucesores corregidos", () => {
    const file = JSON.parse(
      readFileSync(
        "qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-en-contexto-R2-successors-r234.json",
        "utf8",
      ),
    );
    const rows = prepareVocabularyQuizRepairs();
    expect(file.summary.new_pass).toBe(0);
    expect(
      file.records.map((r: { id: string; candidate_sha256: string }) => [r.id, r.candidate_sha256]),
    ).toEqual(rows.map((r) => [r.id, r.candidate_sha256]));
  });

  it("alinea Juegos, Repaso y Examen de avanzado-6 con el pasaje del Quiz", () => {
    const quiz = prepareVocabularyQuizRepairs().find(
      ({ id }) => id === "reading-avanzado-6-3--quiz",
    )!;
    expect(quiz.candidate.passage).toBe(AVANZADO_6_PASSAGE);
    const live = (["juegos", "repaso", "examen"] as const).flatMap((mode) =>
      readingPool("avanzado", "Vocabulario en contexto", mode),
    );
    const liveHashes = live.map(vocabularyQuizHash);
    const rows = prepareAvanzado6SiblingAlignments();
    expect(rows.map(({ id }) => id)).toEqual([
      "reading-avanzado-6-3--juegos",
      "reading-avanzado-6-3--repaso",
      "reading-avanzado-6-3--examen",
    ]);
    for (const row of rows) {
      const predecessor = live.find(({ id }) => id === row.id)!;
      expect(vocabularyQuizHash(predecessor)).toBe(row.predecessor_sha256);
      expect(row.candidate.passage).toBe(quiz.candidate.passage);
      // Solo cambia el pasaje.
      expect({ ...row.candidate, passage: predecessor.passage }).toEqual(predecessor);
      expect(row.candidate_sha256).not.toBe(row.predecessor_sha256);
      expect(row.semantic_status).toBe("REVIEW");
    }
    expect(live.map(vocabularyQuizHash)).toEqual(liveHashes);

    const file = JSON.parse(
      readFileSync(
        "qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-en-contexto-R2-successors-r234.json",
        "utf8",
      ),
    );
    expect(
      file.sibling_passage_alignment.records.map(
        (r: { id: string; predecessor_sha256: string; candidate_sha256: string }) => [
          r.id,
          r.predecessor_sha256,
          r.candidate_sha256,
        ],
      ),
    ).toEqual(rows.map((r) => [r.id, r.predecessor_sha256, r.candidate_sha256]));
    expect(() =>
      prepareAvanzado6SiblingAlignments(
        live.map((item) =>
          item.id === "reading-avanzado-6-3--repaso" ? { ...item, title: "Otro" } : item,
        ),
      ),
    ).toThrow(/drift/);
  });

  it("actualiza LECTURA A de las composiciones M2 avanzado-6 con el pasaje nuevo", () => {
    const rows = prepareAvanzado6M2Alignments();
    expect(rows.map(({ mode }) => mode)).toEqual(["juegos", "repaso", "examen"]);
    for (const row of rows) {
      const live = readingPool("avanzado", "Vocabulario en contexto", row.mode);
      const predecessor = live.find(({ id }) => id === row.id)!;
      expect(vocabularyQuizHash(predecessor)).toBe(row.predecessor_sha256);
      const [a, b] = row.candidate.passage.split("\n\nLECTURA B — ");
      expect(a).toBe("LECTURA A — " + AVANZADO_6_PASSAGE);
      expect(b).toBe(predecessor.passage.split("\n\nLECTURA B — ")[1]);
      expect(row.candidate.passage).not.toMatch(/llamó confusores/);
      expect({ ...row.candidate, passage: predecessor.passage }).toEqual(predecessor);
      expect(row.semantic_status).toBe("REVIEW");
    }
    const file = JSON.parse(
      readFileSync(
        "qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-en-contexto-R2-successors-r234.json",
        "utf8",
      ),
    );
    expect(
      file.m2_passage_alignment.records.map(
        (r: { id: string; predecessor_sha256: string; candidate_sha256: string }) => [
          r.id,
          r.predecessor_sha256,
          r.candidate_sha256,
        ],
      ),
    ).toEqual(rows.map((r) => [r.id, r.predecessor_sha256, r.candidate_sha256]));
  });
});

it('R237: orden privado por identidad sin pista de columnas ni activación',async()=>{
 const {default:assert}=await import("node:assert/strict");
 const {projectCompositions,reviewVocabularyOrder,verify}=await import('../../qa/certification/rdg/vocabulary-r237.mjs');
 const {shape}=await import('../../qa/certification/rdg/reading-composition-review.mjs');
 const read=(n:number)=>JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R'+n+'.json'));
 type Entry={id:string;candidate:{answer:number;options:string[];sourceIds:string[]}};
 const prior:Entry[]=projectCompositions(read(236));
 const rows:(Entry & {prior:string;candidate_sha256:string;active:boolean;semantic_status:string;observed:{omittable:string[]}})[]=await reviewVocabularyOrder(read(236));
 assert.deepEqual(rows.map(x=>[x.id,x.prior]),read(237).records.map((x:{id:string;candidate_sha256:string})=>[x.id,x.candidate_sha256]));
 for(const [count,total,changed,short] of [[2,15,12,6],[3,21,13,11]]){
  const group=rows.filter(x=>x.candidate.sourceIds.length===count);
  assert.equal(group.length,total);
  const signals=new Map(),after=new Set();
  let min=0;
  for(const row of group){
   const old=prior.find(x=>x.id===row.id)!.candidate,q=row.candidate;
   const signal=shape(old.options);
   if(signals.has(signal))assert.equal(signals.get(signal),old.answer);
   signals.set(signal,old.answer);
   after.add(shape(q.options));
   assert.deepEqual({...q,options:old.options},old);
   assert.deepEqual([...q.options].sort(),[...old.options].sort());
   assert.equal(q.options[q.answer],old.options[old.answer]);
   assert.equal(row.active,false);
   assert.equal(row.semantic_status,'REVIEW');
   assert.equal(row.observed.omittable.length,count===2?0:3);
   assert.throws(()=>verify({...q,answer:(q.answer+1)%4}));
   assert.throws(()=>verify({...q,passage:''}));
   const sizes=q.options.map(s=>s.trim().split(/\s+/).length);
   if(sizes.every((n,i)=>i===q.answer||n>sizes[q.answer]!))min++;
   const {id,prior:source,candidate_sha256,observed,semantic_status,active}=row;
   const metadata={id,prior:source,candidate_sha256,observed,semantic_status,active};
   console.log('ADM_R237_ORDER '+JSON.stringify(metadata));
  }
  assert.equal(signals.size,4);
  assert.equal(new Set(signals.values()).size,4);
  assert.equal(after.size,1);
  assert.equal(group.filter(x=>x.prior!==x.candidate_sha256).length,changed);
  assert.equal(min,short);
 }
});

it('R237: conserva anclas y orden al retirar extremos por palabras',async()=>{
 const {default:assert}=await import('node:assert/strict');
 const {reviewVocabularyOrder,reviewVocabularyWords,verifyVocabularyWords}=await import('../../qa/certification/rdg/vocabulary-r237.mjs');
 const {shape}=await import('../../qa/certification/rdg/reading-composition-review.mjs');
 const input=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json','utf8'));
 const old=await reviewVocabularyOrder(input),rows=await reviewVocabularyWords(input);
 assert.equal(rows.length,36);
 const seen=new Set();let changed=0;
 for(const [i,row] of rows.entries()){
  const q=row.candidate,prev=old[i].candidate;
  assert.equal(row.prior,old[i].candidate_sha256);
  assert.deepEqual({...q,options:prev.options},prev);
  assert.equal(q.options[q.answer],prev.options[prev.answer]);
  assert.equal(shape(q.options),shape(prev.options));
  assert.equal(row.semantic_status,'REVIEW');assert.equal(row.active,false);
  assert.equal(row.observed.omittable.length,q.sourceIds.length===2?0:3);
  const widths=new Set(q.options.map((s:string)=>s.trim().split(/\s+/u).length));
  assert.equal(widths.size,1);
  assert.equal(new Set(q.options.map((s:string)=>s.length)).size,1);
  assert.throws(()=>verifyVocabularyWords({...q,answer:(q.answer+1)%4}));
  assert.throws(()=>verifyVocabularyWords({...q,passage:''}));
  const options=q.options.slice();options[(q.answer+1)%4]=q.options[q.answer];
  assert.throws(()=>verifyVocabularyWords({...q,options}));
  seen.add(q.id);if(row.prior!==row.candidate_sha256)changed++;
  console.log('ADM_R237_WORDS '+JSON.stringify({id:q.id,prior:row.prior,hash:row.candidate_sha256,omittable:row.observed.omittable.length,new_pass:0}));
 }
 assert.equal(seen.size,36);assert.equal(changed,35);
});

it('R237: concordancia del huerto sin cambiar la figura ni las decisiones',async()=>{
 const {default:assert}=await import('node:assert/strict');
 const {reviewVocabularyWords,reviewOrchardAgreement}=await import('../../qa/certification/rdg/vocabulary-r237.mjs');
 const input=JSON.parse(readFileSync('qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json','utf8'));
 const rows=await reviewVocabularyWords(input);
 const touched=[];
 for(const row of rows){
  if(!row.candidate.sourceIds.includes('reading-principiante-1-3--quiz')){
   assert.throws(()=>reviewOrchardAgreement(row));
   continue;
  }
  const next=reviewOrchardAgreement(row);
  assert.equal(next.prior,row.candidate_sha256);
  assert.equal(next.candidate_sha256,vocabularyQuizHash(next.candidate));
  assert.deepEqual(next.candidate,{...row.candidate,passage:row.candidate.passage.replace(
   'esta actividad «sembraron curiosidad»','los experimentos «sembraron curiosidad»')});
  assert.notEqual(next.prior,next.candidate_sha256);
  assert.deepEqual(next.observed,row.observed);
  assert.equal(next.semantic_status,'REVIEW');
  assert.equal(next.active,false);
  assert.throws(()=>reviewOrchardAgreement(next));
  assert.throws(()=>reviewOrchardAgreement({...row,candidate_sha256:row.prior}));
  assert.throws(()=>reviewOrchardAgreement({...row,active:true}));
  touched.push(row.id);
  console.log('ADM_R237_HUERTO '+JSON.stringify({id:next.id,prior:next.prior,hash:next.candidate_sha256,new_pass:0}));
 }
 assert.deepEqual(touched.sort(),['m2','m3','m3'].map((m,i)=>m+'-reading-vocabulario-en-contexto-quiz-principiante-'+(i===1?1:2)));
});
