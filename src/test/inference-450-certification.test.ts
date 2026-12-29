import {describe,expect,it} from "vitest";
import {execFileSync} from "node:child_process";

// Keep the shared DOM setup. Only the filesystem auditor needs native Node.
const {report,contrast,review,negative}=JSON.parse(execFileSync(process.execPath,[
 "--import","./scripts/ts-resolve.mjs","--input-type=module","-e",`
 import {certifyInference450,negativeTests,contrastReview,reviewInferences} from "./qa/certification/rdg/inference-450-certification.mjs";
 const {summary,levels,modes,records}=certifyInference450();
 console.log(JSON.stringify({report:{summary,levels,modes,records:records.map(({kind})=>({kind}))},
   contrast:contrastReview().length,review:reviewInferences().items.length,negative:negativeTests()}));
 `],{encoding:"utf8"}));

describe("Inferencias · certificación técnica 450",()=>{
 it("conserva 90/150/210 posiciones y 450 IDs únicos",()=>{
  expect(report.summary.positions).toBe(450);
  expect(report.summary.visible_tasks).toBe(450);
  expect(report.records.filter((r:{kind:string})=>r.kind==="detective")).toHaveLength(150);
  expect(report.records.filter((r:{kind:string})=>r.kind==="reconstruct")).toHaveLength(150);
  expect(Object.values(negative)).toEqual(["REJECTED","REJECTED","REJECTED"]);
  expect(review).toBe(450);
  expect(contrast).toBe(150);
  expect(report.summary.unique_ids).toBe(450);
  expect(report.summary.duplicate_ids).toBe(0);
  expect(report.summary.duplicate_hash_groups).toBe(0);
  expect(report.levels).toEqual({principiante:90,intermedio:150,avanzado:210});
  expect(report.modes).toEqual({clasificar:150,quiz:150,construir:150});
 });
 it("no atribuye PASS semántico ni C09 global",()=>{
  expect(report.summary.pass_semantic).toBe(0);
  expect(report.summary.review_no_pass).toBe(450);
  expect(report.summary.c09).toBe("OPEN");
 });
});
