import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

const path = "qa/certification/rdg/plans/NATURALES-01-Biomoleculas.json";

function validate(planPath: string) {
  const output = execFileSync(
    process.execPath,
    [
      "--import",
      "./scripts/ts-resolve.mjs",
      "qa/certification/rdg/validate.mjs",
      planPath,
      "--uni",
    ],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  return JSON.parse(output);
}

it("valida Biomoléculas como un diseño de ruta con tres perfiles", () => {
  expect(validate(path)).toMatchObject({
    block_id: "NATURALES-01",
    status: "PASS_STRUCTURAL",
    subtopics: 1,
    uni: [{ profiles: 3 }],
  });
});

it.each([
  { mutation: "página fuera de la fuente", error: /invalid source id\/hash\/page/ },
  { mutation: "objetivo sin transferencia", error: /missing transfer\/practice mapping/ },
])("rechaza $mutation", ({ mutation, error }) => {
  const plan = JSON.parse(readFileSync(path, "utf8"));
  const route = plan.route_specs[0];
  if (mutation === "página fuera de la fuente") route.sources[0].pages.push(999);
  else route.transfer_tasks.pop();
  const dir = mkdtempSync(join(tmpdir(), "adm-biomoleculas-"));
  try {
    const draft = join(dir, "plan.json");
    writeFileSync(draft, JSON.stringify(plan));
    expect(() => validate(draft)).toThrow(error);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
