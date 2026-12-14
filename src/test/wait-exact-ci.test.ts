import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const helper = "scripts/wait-exact-ci.mjs";
const sha = "7a28940e2bfcb6ac5db866354b5f338e2a490e75";
const otherSha = "0".repeat(40);

function execute(sequence, attempts = sequence.length) {
  const root = mkdtempSync(join(tmpdir(), "stem-ci-race-"));
  const state = join(root, "state");
  const fakeGh = join(root, "gh");
  writeFileSync(state, "0");
  writeFileSync(
    fakeGh,
    `#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
const sequence = JSON.parse(process.env.FAKE_GH_SEQUENCE);
const state = process.env.FAKE_GH_STATE;
const index = Number(readFileSync(state, "utf8"));
writeFileSync(state, String(index + 1));
console.log(sequence[Math.min(index, sequence.length - 1)]);
`,
  );
  chmodSync(fakeGh, 0o755);

  const result = spawnSync(process.execPath, [helper, "ci.yml", sha], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: root + delimiter + process.env.PATH,
      GITHUB_REPOSITORY: "c2melendez/desafio-gramatical",
      STEM_CI_WAIT_ATTEMPTS: String(attempts),
      STEM_CI_WAIT_SECONDS: "0",
      FAKE_GH_SEQUENCE: JSON.stringify(sequence),
      FAKE_GH_STATE: state,
    },
  });
  return { ...result, calls: Number(readFileSync(state, "utf8")) };
}

describe("STEM ADM · espera acotada del CI exacto para Pages", () => {
  it("recupera la carrera cuando el CI del mismo SHA termina verde", () => {
    const result = execute([
      "",
      `${sha} in_progress null`,
      `${sha} completed success`,
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`CI_EXACTO_VERDE ${sha} completed success intento=3`);
    expect(result.calls).toBe(3);
  });

  it("falla cerrado si el CI exacto termina rojo", () => {
    const result = execute([`${sha} completed failure`]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CI exacto terminó sin éxito");
  });

  it("falla cerrado al agotar la espera acotada", () => {
    const result = execute([`${sha} in_progress null`], 3);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("no alcanzó completed/success en 3 intentos");
    expect(result.calls).toBe(3);
  });

  it("falla cerrado ante un SHA distinto", () => {
    const result = execute([`${otherSha} completed success`]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CI devolvió SHA distinto");
  });
});
