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
