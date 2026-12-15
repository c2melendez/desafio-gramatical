import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

describe("STEM ADM · revisión realmente servida por Pages", () => {
  const workflow = readFileSync(".github/workflows/pages-docente.yml", "utf8");
  const pageUrl = "https://c2melendez.github.io/desafio-gramatical/";

  function executeMarker(
    sequence: Array<[number, string]>,
    expectedSha = sha,
    url = pageUrl,
  ) {
    const step = workflow.split("      - name: Verificar SHA servido por GitHub Pages\n")[1];
    const body = step?.split("        run: |\n")[1]?.match(/^(?: {10}[^\n]*\n?)+/);
    if (!body) throw new Error("Falta el control ejecutable del marcador Pages");
    const script = body[0].split("\n").map((line) => line.slice(10)).join("\n");
    const root = mkdtempSync(join(tmpdir(), "stem-pages-marker-"));
    const state = join(root, "state");
    const fakeCurl = join(root, "curl");
    const fakeSleep = join(root, "sleep");
    try {
      writeFileSync(state, "0");
      writeFileSync(fakeCurl, [
        "#!/usr/bin/env node",
        'import { readFileSync, writeFileSync } from "node:fs";',
        "const state = process.env.FAKE_MARKER_STATE;",
        'const index = Number(readFileSync(state, "utf8"));',
        "writeFileSync(state, String(index + 1));",
        "const sequence = JSON.parse(process.env.FAKE_MARKER_SEQUENCE);",
        "const expected = process.env.PAGES_URL.replace(/\\/$/, '') + '/revision-docente.txt?sha=' + process.env.RELEASE_SHA;",
        "if (process.argv.at(-1) !== expected) process.exit(99);",
        "const [status, body] = sequence[Math.min(index, sequence.length - 1)];",
        "console.log(body);",
        "process.exit(status);",
        "",
      ].join("\n"));
      writeFileSync(fakeSleep, "#!/bin/sh\nexit 0\n");
      chmodSync(fakeCurl, 0o755);
      chmodSync(fakeSleep, 0o755);
      const result = spawnSync("bash", ["-c", script], {
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: root + delimiter + process.env.PATH,
          RELEASE_SHA: expectedSha,
          PAGES_URL: url,
          FAKE_MARKER_STATE: state,
          FAKE_MARKER_SEQUENCE: JSON.stringify(sequence),
        },
      });
      return { ...result, calls: Number(readFileSync(state, "utf8")) };
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }

  it("ejecuta el control después del despliegue e incluye sus dependencias en el filtro PR", () => {
    expect(workflow.indexOf("uses: actions/deploy-pages@v4")).toBeGreaterThan(-1);
    expect(workflow.indexOf("name: Verificar SHA servido por GitHub Pages")).toBeGreaterThan(
      workflow.indexOf("uses: actions/deploy-pages@v4"),
    );
    expect(workflow).toContain("      - 'scripts/wait-exact-ci.mjs'");
    expect(workflow).toContain("      - 'src/test/wait-exact-ci.test.ts'");
  });

  it("acepta únicamente el marcador del SHA exacto", () => {
    const result = executeMarker([[0, sha]]);
    expect(result.status).toBe(0);
    expect(result.calls).toBe(1);
    expect(result.stdout).toContain("PAGES_SHA_VERIFICADO " + sha + " intento=1");
  });

  it("recupera una revisión antigua o un error HTTP transitorio", () => {
    const result = executeMarker([[0, otherSha], [22, ""], [0, sha]]);
    expect(result.status).toBe(0);
    expect(result.calls).toBe(3);
  });

  it("rechaza una revisión antigua persistente y limita las consultas", () => {
    const result = executeMarker([[0, otherSha]]);
    expect(result.status).not.toBe(0);
    expect(result.calls).toBe(12);
    expect(result.stdout).not.toContain("PAGES_SHA_VERIFICADO");
  });

  it("rechaza un marcador con contenido adicional", () => {
    const result = executeMarker([[0, sha + "\nextra"]]);
    expect(result.status).not.toBe(0);
    expect(result.calls).toBe(12);
  });

  it("rechaza SHA inválido o URL no HTTPS antes de consultar", () => {
    for (const result of [
      executeMarker([[0, sha]], "bad"),
      executeMarker([[0, sha]], sha, "http://example.org/"),
    ]) {
      expect(result.status).not.toBe(0);
      expect(result.calls).toBe(0);
    }
  });
});
