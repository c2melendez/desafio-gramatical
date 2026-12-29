import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";
import { CONNECTORS_REVIEW } from "../lib/rdg/connectors-candidate";

it("CN-PC-01 · el puente distingue ejemplificación de suma y conserva la transferencia autónoma", () => {
  const bridge = CONNECTORS_REVIEW.lessons[2].bridge?.map(step => step.text).join(" ");
  expect(bridge).toContain("Por ejemplo,");
  expect(bridge).toContain("Además,");
  for (const q of CONNECTORS_REVIEW.transfer) {
    expect(q.bridge).toBeUndefined();
    expect(q.hint).toBeUndefined();
  }
  const result = JSON.parse(execFileSync(process.execPath, [
    "--import", "./scripts/ts-resolve.mjs", "qa/certification/rdg/validate.mjs",
    "qa/certification/rdg/plans/ESPANOL-03-Conectores-R1.json", "--uni",
  ], { encoding: "utf8" }));
  expect(result.status).toBe("PASS_STRUCTURAL");
  expect(result.uni[0].profiles).toBe(3);
}, 30000);
