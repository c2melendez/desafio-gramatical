import { execFileSync } from "node:child_process";

const [workflow, expectedSha] = process.argv.slice(2);
const repository = process.env.GITHUB_REPOSITORY;
const attempts = Number.parseInt(process.env.STEM_CI_WAIT_ATTEMPTS ?? "30", 10);
const intervalSeconds = Number.parseFloat(process.env.STEM_CI_WAIT_SECONDS ?? "10");

if (!repository || !/^[^/]+\/[^/]+$/.test(repository)) {
  throw new Error("GITHUB_REPOSITORY ausente o inválido");
}
if (!workflow || !/^[A-Za-z0-9._-]+\.ya?ml$/.test(workflow)) {
  throw new Error("workflow inválido");
}
if (!expectedSha || !/^[0-9a-f]{40}$/.test(expectedSha)) {
  throw new Error("SHA esperado inválido");
}
if (!Number.isInteger(attempts) || attempts < 1 || attempts > 60) {
  throw new Error("STEM_CI_WAIT_ATTEMPTS fuera de 1..60");
}
if (!Number.isFinite(intervalSeconds) || intervalSeconds < 0 || intervalSeconds > 30) {
  throw new Error("STEM_CI_WAIT_SECONDS fuera de 0..30");
}

const endpoint =
  `repos/${repository}/actions/workflows/${workflow}/runs?event=push&head_sha=${expectedSha}&per_page=1`;
let last = "sin run exacto";

for (let attempt = 1; attempt <= attempts; attempt += 1) {
  let line = "";
  try {
    line = execFileSync(
      "gh",
      [
        "api",
        endpoint,
        "--jq",
        ".workflow_runs[0] | [.head_sha,.status,.conclusion] | join(\" \")",
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ).trim();
  } catch (error) {
    last = `consulta fallida: ${error.status ?? "UNKNOWN"}`;
  }

  if (line) {
    const [sha, status, conclusion] = line.split(/\s+/);
    last = `${sha ?? "UNKNOWN"} ${status ?? "UNKNOWN"} ${conclusion ?? "UNKNOWN"}`;

    if (sha && sha !== "null" && sha !== expectedSha) {
      throw new Error(`CI devolvió SHA distinto: ${last}`);
    }
    if (sha === expectedSha && status === "completed") {
      if (conclusion === "success") {
        console.log(`CI_EXACTO_VERDE ${last} intento=${attempt}`);
        process.exit(0);
      }
      throw new Error(`CI exacto terminó sin éxito: ${last}`);
    }
  }

  if (attempt < attempts && intervalSeconds > 0) {
    Atomics.wait(
      new Int32Array(new SharedArrayBuffer(4)),
      0,
      0,
      Math.round(intervalSeconds * 1000),
    );
  }
}

throw new Error(
  `CI exacto no alcanzó completed/success en ${attempts} intentos: ${last}`,
);
