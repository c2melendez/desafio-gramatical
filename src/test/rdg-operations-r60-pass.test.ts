import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {resolveR38Assertion} from "@/lib/math-operations-r38-visible-oracle";
import {solveR41} from "@/lib/math-operations-r41-visible-oracle";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
it("R60 checks all 46 adjudications against published active content and preserved historical union",()=>{
 const front=read("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const ledger=read("qa/certification/rdg/evidence/MAT-ARIT-01-R60-pass.json");
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const prior=front.r60_prior_ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC");
 const union=[...prior,...ledger.records];
 expect(prior).toHaveLength(147);expect(ledger.records).toHaveLength(46);expect(new Set(union.map((x:{id:string})=>x.id)).size).toBe(193);
 for(const x of union)expect(sha(bank.find(q=>q.id===x.id))).toBe(x.content_hash);
 for(const x of ledger.records){
  const q=bank.find(z=>z.id===x.id)!;
  expect(x.semantic_status).toBe("PASS_SEMANTIC");expect(x.oracle_status).toBe("VERIFIED");expect(x.reason_codes).toEqual([]);
  expect(Object.keys(x.rubric).sort().join("")).toBe("ABCDEFGH");
  for(const v of Object.values(x.rubric) as {score:number;reason:string}[])expect(v.score>=3&&v.score<=4&&v.reason.trim().length>0).toBe(true);
  expect(x.publication_evidence.published_sha).toBe("bc3dc0a7b46315746db55719cea8e248ea679437");
  expect(x.publication_evidence.production_ci_status).toBe("SUCCESS");expect(x.publication_evidence.render_status).toBe("LIVE_WHEN_OBSERVED");
  expect(x.teacher_status).toBe("PENDING");expect(x.empirical_status).toBe("NOT_RUN");
  for(const a of q.assertions)expect((a.text.startsWith("La expresión ")?resolveR38Assertion(a.text):solveR41(a.text)).truth).toBe(a.truth);
 }
 console.log("R60_LEDGER "+JSON.stringify({prior:prior.length,added:ledger.records.length,total:union.length,remaining:450-union.length}));
});