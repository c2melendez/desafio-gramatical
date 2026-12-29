// @vitest-environment node
import {describe,expect,it} from "vitest";
import {certifyInference450,negativeTests,contrastReview,reviewInferences} from "../../qa/certification/rdg/inference-450-certification.mjs";

describe("Inferencias · certificación técnica 450",()=>{
 it("conserva 90/150/210 posiciones y 450 IDs únicos",()=>{
  const report=certifyInference450();
  expect(report.summary.positions).toBe(450);
  expect(report.summary.visible_tasks).toBe(450);
  expect(report.records.filter(r=>r.kind==="detective")).toHaveLength(150);
  expect(report.records.filter(r=>r.kind==="reconstruct")).toHaveLength(150);
  negativeTests();
  expect(reviewInferences().items).toHaveLength(450);
  expect(contrastReview()).toHaveLength(150);
  expect(report.summary.unique_ids).toBe(450);
  expect(report.summary.duplicate_ids).toBe(0);
  expect(report.summary.duplicate_hash_groups).toBe(0);
  expect(report.levels).toEqual({principiante:90,intermedio:150,avanzado:210});
  expect(report.modes).toEqual({clasificar:150,quiz:150,construir:150});
 });
 it("no atribuye PASS semántico ni C09 global",()=>{
  const report=certifyInference450();
  expect(report.summary.pass_semantic).toBe(0);
  expect(report.summary.review_no_pass).toBe(450);
  expect(report.summary.c09).toBe("OPEN");
 });
});
