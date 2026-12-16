import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

const path = "qa/certification/rdg/plans/BLANDAS-01-Pensamiento-critico.json";

function validate(planPath: string) {
  const output = execFileSync(
    process.execPath,
    ["--import", "./scripts/ts-resolve.mjs", "qa/certification/rdg/validate.mjs", planPath, "--uni"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  return JSON.parse(output);
}

it("valida aislada la ruta de Pensamiento crítico con tres perfiles", () => {
  expect(validate(path)).toMatchObject({
    block_id: "BLANDAS-01",
    status: "PASS_STRUCTURAL",
    subtopics: 1,
    uni: [{ profiles: 3 }],
  });
});

it("rechaza atribuir a PHUMA una operación anclada solo en la guía PAA", () => {
  const plan = JSON.parse(readFileSync(path, "utf8"));
  plan.route_specs[0].objectives[0].classification = "PHUMA";
  const dir = mkdtempSync(join(tmpdir(), "adm-pensamiento-critico-"));
  try {
    const draft = join(dir, "plan.json");
    writeFileSync(draft, JSON.stringify(plan));
    expect(() => validate(draft)).toThrow(/PHUMA requires primary source/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
