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

function transferPrompts(source = path) {
  const route = JSON.parse(readFileSync(source, "utf8")).route_specs[0];
  return new Map<string, string>(
    route.transfer_tasks.map((task: { objective_ids: string[]; prompt: string }) => [
      task.objective_ids[0],
      task.prompt,
    ]),
  );
}

function compositionEvidence(prompt: string) {
  return (
    prompt.includes("Los depósitos A y B se usan como reserva de energía.") &&
    prompt.includes("No se midió la composición de A.") &&
    prompt.includes("triglicéridos en B y fosfolípidos en la envoltura C")
  );
}

function proteinEvidence(prompt: string) {
  const comparison = prompt.match(
    /igual duración se midieron (\d+) unidades de producto sin proteína, (\d+) con P y (\d+) con Q/,
  );
  if (!comparison) return false;
  const [control, withP, withQ] = comparison.slice(1).map(Number);
  return (
    withP > control &&
    withQ === control &&
    prompt.includes("el soporte con Q mantuvo su forma y el soporte sin Q se deformó")
  );
}

it("BM-01 exige distinguir función de reserva y composición conocida", () => {
  const prompt = transferPrompts().get("BM-01") ?? "";
  expect(compositionEvidence(prompt)).toBe(true);
  expect(compositionEvidence(prompt.replace("No se midió la composición de A.", ""))).toBe(false);
  expect(compositionEvidence(prompt.replace("fosfolípidos en la envoltura C", ""))).toBe(false);
});

it("BM-02 exige comparar con el control y separar transformación de forma", () => {
  const prompt = transferPrompts().get("BM-02") ?? "";
  expect(proteinEvidence(prompt)).toBe(true);
  expect(proteinEvidence(prompt.replace("12 con P", "4 con P"))).toBe(false);
  expect(proteinEvidence(prompt.replace("4 con Q", "12 con Q"))).toBe(false);
  expect(proteinEvidence(prompt.replace("y el soporte sin Q se deformó", ""))).toBe(false);
});
