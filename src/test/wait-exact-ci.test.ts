import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const helper = "scripts/wait-exact-ci.mjs";
const sha = "7a28940e2bfcb6ac5db866354b5f338e2a490e75";
const otherSha = "0".repeat(40);
const repository = "c2melendez/desafio-gramatical";

type Run = {
  id: number;
  run_attempt: number;
  head_sha: string;
  head_branch: string;
  event: string;
  head_repository: { full_name: string };
  path: string;
  workflow_id: number;
  status: string;
  conclusion: string | null;
};

function run(overrides: Record<string, unknown> = {}): Run {
  return {
    id: 501,
    run_attempt: 1,
    head_sha: sha,
    head_branch: "main",
    event: "push",
    head_repository: { full_name: repository },
    path: ".github/workflows/ci.yml",
    workflow_id: 123,
    status: "completed",
    conclusion: "success",
    ...overrides,
  } as Run;
}

const m4 = "M4 - navegadores reales y privacidad de solicitudes";

function job(name: string, overrides: Record<string, unknown> = {}) {
  return {
    id: name === "preflight" ? 11 : name === "verificar" ? 12 : 13,
    name,
    run_id: 501,
    run_attempt: 1,
    head_sha: sha,
    status: "completed",
    conclusion: "success",
    ...overrides,
  };
}

function jobsPage(jobs: unknown[], totalCount = jobs.length) {
  return { total_count: totalCount, jobs };
}

function execute(
  sequence: Array<Run | null>,
  attempts = sequence.length,
  options: { jobs?: unknown; event?: Record<string, unknown>; env?: Record<string, string> } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "stem-ci-race-"));
  try {
    const state = join(root, "state");
    const fakeGh = join(root, "gh-script.mjs");
    const eventPath = join(root, "event.json");
    writeFileSync(state, "0");
    writeFileSync(eventPath, JSON.stringify({ workflow_run: options.event ?? {} }));
    const fakeGhScript = join(root, "gh-script.mjs");
    writeFileSync(
      fakeGhScript,
      `import { readFileSync, writeFileSync } from "node:fs";
const sequence = JSON.parse(process.env.FAKE_GH_RUNS);
const endpoint = process.argv.find((arg) => arg.startsWith("repos/")) ?? "";
if (endpoint.includes("/jobs?")) {
  console.log(process.env.FAKE_GH_JOBS ?? "");
  process.exit(0);
}
const state = process.env.FAKE_GH_STATE;
const index = Number(readFileSync(state, "utf8"));
writeFileSync(state, String(index + 1));
const run = sequence[Math.min(index, sequence.length - 1)];
console.log(JSON.stringify(run ? { total_count: 1, workflow_runs: [run] } : { total_count: 0, workflow_runs: [] }));
`,
    );
    writeFileSync(fakeGh, `import { readFileSync, writeFileSync } from "node:fs";
const sequence = JSON.parse(process.env.FAKE_GH_RUNS);
const endpoint = process.argv.find((arg) => arg.startsWith("repos/")) ?? "";
if (endpoint.includes("/jobs?")) {
  console.log(process.env.FAKE_GH_JOBS ?? "");
  process.exit(0);
}
const state = process.env.FAKE_GH_STATE;
const index = Number(readFileSync(state, "utf8"));
writeFileSync(state, String(index + 1));
const run = sequence[Math.min(index, sequence.length - 1)];
console.log(JSON.stringify(run ? { total_count: 1, workflow_runs: [run] } : { total_count: 0, workflow_runs: [] }));
`);
    chmodSync(fakeGh, 0o755);

    const result = spawnSync(process.execPath, [helper, "ci.yml", sha], {
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: root + delimiter + process.env.PATH,
        GITHUB_JOB: "fixture",
        GITHUB_REPOSITORY: repository,
        STEM_CI_WAIT_ATTEMPTS: String(attempts),
        STEM_CI_WAIT_SECONDS: "0",
        FAKE_GH_RUNS: JSON.stringify(sequence),
        FAKE_GH_JOBS: options.jobs === undefined ? JSON.stringify(jobsPage([job("preflight"), job("verificar"), job(m4)])) : typeof options.jobs === "string" ? options.jobs : JSON.stringify(options.jobs),
        FAKE_GH_STATE: state,
        GITHUB_EVENT_NAME: options.env?.GITHUB_EVENT_NAME ?? "push",
        GITHUB_EVENT_PATH: eventPath,
        ...options.env,
        GH_PATH: fakeGh,
      },
    });
    return { ...result, calls: Number(readFileSync(state, "utf8")) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("STEM ADM · espera acotada del CI exacto para Pages", () => {
  it("recupera la carrera cuando el CI del mismo SHA termina verde y acredita sus trabajos", () => {
    const result = execute([
      null,
      run({ status: "in_progress", conclusion: null }),
      run(),
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`CI_EXACTO_VERDE ${sha} completed success intento=3`);
    expect(result.stdout).toContain(`"run":501`);
    expect(result.stdout).toContain(`"attempt":1`);
    expect(result.stdout).toContain(`"name":"verificar","id":12`);
    expect(result.stdout).toContain(`"name":"${m4}","id":13`);
    expect(result.calls).toBe(3);
  });

  it("falla cerrado si el CI exacto termina rojo", () => {
    const result = execute([run({ conclusion: "failure" })]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CI exacto terminó sin éxito");
  });

  it("falla cerrado al agotar la espera acotada", () => {
    const result = execute([run({ status: "in_progress", conclusion: null })], 3);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("no alcanzó completed/success en 3 intentos");
    expect(result.calls).toBe(3);
  });

  it("falla cerrado ante un SHA distinto", () => {
    const result = execute([run({ head_sha: otherSha })]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CI devolvió SHA distinto");
  });

  it("rechaza productor de otro evento, rama, repositorio o workflow", () => {
    for (const bad of [
      run({ event: "pull_request" }),
      run({ head_branch: "feature" }),
      run({ head_repository: { full_name: "other/repo" } }),
      run({ path: ".github/workflows/deploy.yml" }),
    ]) {
      const result = execute([bad]);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("identidad de productor distinta");
    }
    const unattempted = execute([run({ run_attempt: 0 })]);
    expect(unattempted.status).not.toBe(0);
    expect(unattempted.stderr).toContain("sin identidad verificable");
  });

  it("rechaza trabajos ausentes, duplicados, no exitosos o de otro intento o checkout", () => {
    const cases: Array<[unknown, RegExp]> = [
      [jobsPage([job("preflight")]), /trabajo requerido verificar/],
      [jobsPage([job("preflight"), job("verificar"), job("verificar", { id: 15 })]), /trabajo requerido verificar/],
      [jobsPage([job("preflight"), job("verificar", { conclusion: "failure" })]), /trabajo ajeno o no exitoso/],
      [jobsPage([job("preflight"), job("verificar", { run_attempt: 2 })]), /trabajo ajeno o no exitoso/],
      [jobsPage([job("preflight"), job("verificar", { head_sha: otherSha })]), /trabajo ajeno o no exitoso/],
      [jobsPage([job("preflight"), job("verificar"), job("navegador_m4", { conclusion: "skipped" })]), /trabajo ajeno o no exitoso/],
      [jobsPage([job("preflight"), job("verificar")]), /trabajo requerido M4/],
      [jobsPage([job("preflight"), job("verificar"), job(m4, { id: 12 })]), /identificador de trabajo duplicado/],
      [jobsPage([job("preflight"), job("verificar"), job(m4), job(m4, { id: 14 })]), /trabajo requerido M4/],
      [jobsPage([job("preflight"), job("verificar")], 3), /inventario de trabajos incompleto/],
      ["no-json", /trabajos con formato inválido/],
      ["", /trabajos con formato inválido/],
    ];
    for (const [jobs, message] of cases) {
      const result = execute([run()], 1, { jobs });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(message);
    }
  });

  it("exige que el evento workflow_run autorizado sea la misma ejecución, intento y checkout", () => {
    const trigger = {
      id: 501,
      run_attempt: 1,
      head_sha: sha,
      workflow_id: 123,
      conclusion: "success",
      event: "push",
      head_branch: "main",
      head_repository: { full_name: repository },
      path: ".github/workflows/ci.yml",
    };
    const ok = execute([run()], 1, { event: trigger, env: { GITHUB_EVENT_NAME: "workflow_run" } });
    expect(ok.status).toBe(0);
    for (const bad of [
      { ...trigger, id: 502 },
      { ...trigger, run_attempt: 2 },
      { ...trigger, head_sha: otherSha },
      { ...trigger, conclusion: "failure" },
      { ...trigger, event: "pull_request" },
      { ...trigger, head_branch: "feature" },
      { ...trigger, head_repository: { full_name: "other/repo" } },
      { ...trigger, path: ".github/workflows/deploy.yml" },
    ]) {
      const result = execute([run()], 1, { event: bad, env: { GITHUB_EVENT_NAME: "workflow_run" } });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("evento workflow_run");
    }
    const missing = execute([run()], 1, { env: { GITHUB_EVENT_NAME: "workflow_run", GITHUB_EVENT_PATH: "" } });
    expect(missing.status).not.toBe(0);
    expect(missing.stderr).toContain("Falta el evento workflow_run");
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
    expect(workflow).toContain('node scripts/wait-exact-ci.mjs ci.yml "$RELEASE_SHA"');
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

it("rechaza ZIP ajeno, ausente, vencido, duplicado o alterado antes de consumir M0", () => {
  const code = `
    import {verifyM0Archive} from "./scripts/wait-exact-ci.mjs";
    import assert from "node:assert/strict";
    const run = {id: 42, run_attempt: 1, head_sha: "${sha}"};
    const a = {name: "m0-auditoria", expired: false, id: 8, digest: "sha256:"+"a".repeat(64),
      workflow_run: {id: 42, head_sha: run.head_sha, head_branch: "main"}};
    let reads = 0;
    const check = (artifacts, r=run) => verifyM0Archive(r, {total_count:artifacts.length, artifacts},
      () => { reads++; return Buffer.from("alterado"); });
    for (const rows of [[], [a,a], [{...a,expired:true}], [{...a,workflow_run:{...a.workflow_run,id:43}}],
      [{...a,workflow_run:{...a.workflow_run,head_sha:"${otherSha}"}}]]) {
      assert.throws(()=>check(rows), /artefacto/);
    }
    assert.throws(()=>check([a], {...run,run_attempt:2}), /artefacto/);
    assert.equal(reads,0);
    assert.throws(()=>check([a]), /digest/);
    assert.equal(reads,1);
    const {execFileSync} = await import("node:child_process");
    const {createHash} = await import("node:crypto");
    for (const invalid of ['{"stage":{"ok":false,"ok":true}}','{"ms":1e999}','{"ok":NaN}']) {
      const bytes = execFileSync("python3", ["-c", [
        "import io,sys,zipfile", "out=io.BytesIO()",
        "with zipfile.ZipFile(out,'w') as z:",
        " z.writestr('m0-evidence.json',sys.stdin.buffer.read())",
        " z.writestr('m0-verification.json','{}')",
        " z.writestr('m0-stem-overlap.json','{}')",
        "sys.stdout.buffer.write(out.getvalue())"
      ].join(String.fromCharCode(10))], {input:invalid});
      const digest="sha256:"+createHash("sha256").update(bytes).digest("hex");
      const list={total_count:1,artifacts:[{...a,digest}]};
      assert.throws(()=>verifyM0Archive(run,list,()=>bytes), /ambiguous M0|non-finite M0/);
    }
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], {encoding:"utf8"});
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
});
