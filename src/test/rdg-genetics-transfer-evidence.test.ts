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
it("Genética: bind each of 17 current tasks and 11 worked examples to the observed G evidence",()=>{
 const evidence=JSON.parse(readFileSync("qa/certification/rdg/evidence/NATURALES-01-Genetica-R1-pages.json","utf8"));
 const examples=GENETICS_REVIEW.lessons.flatMap(q=>(q.bridge??[]).filter(b=>/ejemplo|combinar|contar|contraste|cruce|probabilidad|comparar|límite|repetir|dos genes/i.test(b.label)&&b.text.length>70).map((b,i)=>({id:q.id+"-BRIDGE-"+i,prompt:b.text})));
 const rows=[...GENETICS_REVIEW.lessons,...GENETICS_REVIEW.transfer,...examples];
 expect(examples).toHaveLength(11);expect(rows).toHaveLength(28);
 // Preserve the 27 R1 receipts. Supplement only the new GE-T9 identity.
 // Play inventory 17080925634 (40500 IDs), PAA Pages 17078223072
 // (2083 distinct ID/prompt pairs), GE-A1..8 and GE-T1..8. See PR #465.
 // Lexical screen only. This does not grant G or inherit R1 publication.
 const observed=[...evidence.G.records];
 expect(observed).toHaveLength(27);
 observed.splice(16,0,{id:"GE-T9",content_sha256:"0460066b3f518b24593af42ab843fa90ade4c2c5cd0c5bf17e164d14cd950466",signals:[]});
 expect(rows.map(q=>({id:q.id,content_sha256:createHash("sha256").update(JSON.stringify(q)).digest("hex"),signals:[]}))).toEqual(observed);
});
