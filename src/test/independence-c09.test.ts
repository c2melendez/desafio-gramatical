import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
type Row = { id: string; content_hash: string; objective: string; level: string };

it("IH · contrato, transferencia, 450 identidades y recibo bilateral por nivel", () => {
  const state = read("qa/certification/batch-state.json");
  const checkpoint = read(state.rdg_continuity.current_checkpoint);
  const front = checkpoint.fronts.find((f: { scope: { subtopic: string } }) =>
    f.scope.subtopic === "Independencia");
  const validation = JSON.parse(execFileSync(process.execPath, [
    "--import", "./scripts/ts-resolve.mjs", "qa/certification/rdg/validate.mjs", front.plan_path, "--uni",
  ], { encoding: "utf8" }));
  expect(validation.status).toBe("PASS_STRUCTURAL");
  expect(validation.uni[0].profiles).toBe(3);
  const plan = read(front.plan_path).route_specs[0];
  const receipt = front.c09_integral_receipt;
  const records: Row[] = front.ledger_paths.flatMap((path: string) => {
    const ledger = read(path);
    return ledger.records ?? ledger.decisions;
  });
  const identities = records.map(q => [q.id, q.content_hash]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  expect(new Set(records.map(q => q.id)).size).toBe(450);
  expect(hash(JSON.stringify(identities))).toBe(receipt.play.games_index);
  expect(validation.sha256).toBe(receipt.play.plan_sha256);
  expect([front.rdg_status, front.c09, receipt.full_exam_enabled]).toEqual(["RDG_READY", "PASS", false]);
  const verify = (r: typeof receipt) => {
    if (r.paa.checkout !== r.paa.pages.marker || r.paa.checkout !== r.paa.ci.checkout ||
        r.paa.ci.conclusion !== "success" || r.paa.pages.conclusion !== "success") throw Error("E1");
    const ids = new Set(records.map(q => q.id));
    for (const q of [...r.practice, ...r.exam]) {
      if (ids.has(q.id) || !/^[34]{8}$/.test(q.criteria_scores) || q.oracle_status !== "VERIFIED") throw Error("ID");
      ids.add(q.id);
    }
    expect(ids.size).toBe(612);
    expect(r.coverage).toHaveLength(3);
    for (const [index, c] of r.coverage.entries()) {
      expect(c.objective).toBe(plan.objectives[index].id);
      expect(c.lesson).toBe('IH-A' + (index + 1));
      expect(plan.activities[index].objective_ids).toContain(c.objective);
      expect(plan.transfer_tasks[index].objective_ids).toContain(c.objective);
      expect(c.transfer).toBe("IH-T" + (index + 1));
      for (const [key, bank] of [["practice", "estudio"], ["exam", "simulacro"]]) {
        const counts = ["basico", "intermedio", "avanzado"].map(level =>
          r[key].filter((q: Row) => q.level === level && q.objective === c.objective).length);
        expect(counts.some(n => n > 0)).toBe(true);
        expect(counts).toEqual(c.profiles.find((p: { bank: string }) => p.bank === bank).counts);
      }
    }
  };
  verify(receipt);
  expect(() => verify({ ...receipt, paa: { ...receipt.paa, checkout: "obsolete" } })).toThrow("E1");
  expect(() => verify({ ...receipt, exam: [...receipt.exam, receipt.practice[0]] })).toThrow("ID");
});
