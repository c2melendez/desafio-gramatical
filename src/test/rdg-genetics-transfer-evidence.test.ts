import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GENETICS_REVIEW } from "@/lib/rdg/genetics-candidate";

describe("GE-T1 traces the expression of a gene", () => {
  it("uses the observed sequence to separate the template, messenger and product", () => {
    const transfer = GENETICS_REVIEW.transfer.find(({ id }) => id === "GE-T1");
    expect(transfer?.objectiveIds).toEqual(["GE-01"]);
    expect(transfer?.prompt).toMatch(/gen permanece en su cromosoma/i);
    expect(transfer?.prompt).toMatch(/copia temporal de su información llega a un ribosoma/i);
    expect(transfer?.prompt).toMatch(/antes de que aparezca la proteína/i);

    // The visible order rules out the retained template and the later product.
    expect(transfer?.answer).toBe("ARN mensajero");
    expect(transfer?.options).toEqual([
      "ARN mensajero",
      "ADN del gen",
      "Proteína recién sintetizada",
      "Cromosoma que contiene el gen",
    ]);
    expect(transfer?.explanation).toMatch(/transcripci[oó]n.*traducci[oó]n/i);
    expect(transfer?.errors).toEqual({
      "ADN del gen": expect.stringMatching(/plantilla.*permanece/i),
      "Proteína recién sintetizada": expect.stringMatching(/aparece después/i),
      "Cromosoma que contiene el gen": expect.stringMatching(/cromosoma permanece/i),
    });
  });
});

it("GE-02 uses the eligible group as the denominator after conditioning", () => {
  const lesson = GENETICS_REVIEW.lessons.find(({ id }) => id === "GE-A2");
  const example = lesson?.bridge?.find(({ label }) => label === "Contar copias y personas");
  const homozygousDominant = 4;
  const heterozygous = 3;
  const homozygousRecessive = 2;
  const eligible = homozygousDominant + heterozygous;
  const total = eligible + homozygousRecessive;

  expect(example?.text).toContain(`el denominador pasa de ${total} a ${eligible}`);
  expect(example?.text).toContain(`${heterozygous}/${eligible}`);

  const plan = JSON.parse(
    readFileSync("qa/certification/rdg/plans/NATURALES-01-Genetica.json", "utf8"),
  );
  expect(plan.route_specs[0].worked_examples).toContain(`Contar copias y personas: ${example?.text}`);
});

import {createHash} from "node:crypto";
it("Genética: bind each of 16 current tasks and 11 worked examples to the observed G evidence",()=>{
 const evidence=JSON.parse(readFileSync("qa/certification/rdg/evidence/NATURALES-01-Genetica-R1-pages.json","utf8"));
 const examples=GENETICS_REVIEW.lessons.flatMap(q=>(q.bridge??[]).filter(b=>/ejemplo|combinar|contar|contraste|cruce|probabilidad|comparar|límite|repetir|dos genes/i.test(b.label)&&b.text.length>70).map((b,i)=>({id:q.id+"-BRIDGE-"+i,prompt:b.text})));
 const rows=[...GENETICS_REVIEW.lessons,...GENETICS_REVIEW.transfer,...examples];
 expect(examples).toHaveLength(11);expect(rows).toHaveLength(27);
 expect(rows.map(q=>({id:q.id,content_sha256:createHash("sha256").update(JSON.stringify(q)).digest("hex"),signals:[]}))).toEqual(evidence.G.records);
});

import {GE_T9,GE_T9_PLAN,GENETICS_TRANSFER_CANDIDATE} from "@/lib/rdg/genetics-transfer-candidate";
it("keeps GE-T9 separate from the 27 published R1 records",()=>{
 expect(GENETICS_TRANSFER_CANDIDATE.transfer).toEqual([...GENETICS_REVIEW.transfer,GE_T9]);
 expect(GE_T9_PLAN.objective_ids).toEqual(["GE-02"]);
 const [total,upper,mixed]=GE_T9.prompt.match(/\d+/g)!.map(Number);
 expect(GE_T9_PLAN.solution).toBe(String(2*total-2*upper-mixed));
 // Incremental lexical screen, Play 17080925634 and PAA 17078223072, PR #465.
 expect(createHash("sha256").update(JSON.stringify(GE_T9)).digest("hex")).toBe("0460066b3f518b24593af42ab843fa90ade4c2c5cd0c5bf17e164d14cd950466");
});
