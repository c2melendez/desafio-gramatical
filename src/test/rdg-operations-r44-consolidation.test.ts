import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
type RubricEntry={score:number;reason:string};
type PassRecord={id:string;content_hash:string;semantic_status:string};
it("R44: six adjudications preserve active identities, independent results, A-H and unique union",()=>{
 const l=load("qa/certification/rdg/evidence/MAT-ARIT-01-R44-pass.json"),s=load("qa/certification/batch-state.json").rdg_continuity;
 const bank=MATH_LEVELS.flatMap(level=>MATH_MODES.flatMap(mode=>mathM3ActivePool("Aritmética","Operaciones",level,mode)));
 const contract=load(s.rdg_contract_path);
 expect(l.records).toHaveLength(6);
 for(const r of l.records){
  const q=bank.find(x=>x.id===r.id)!;expect(hash(q)).toBe(r.content_hash);
  const [a,b,c,d]=q.prompt.match(/\d+/g)!.map(Number);
  const v=q.level==="principiante"?a*c/b-d:(a-c)*b+(a-c)*d;
  expect(Number(q.expected)).toBe(v);expect(r.respuesta_esperada).toBe(String(v));expect(q.options[q.answerIndex]).toBe(String(v));
  expect(Object.keys(r.rubric).sort().join("")).toBe("ABCDEFGH");expect(Object.values(r.rubric).every((x:RubricEntry)=>x.score>=3&&x.reason.length>0)).toBe(true);
  expect(r.oracle_status).toBe("VERIFIED");expect(r.reason_codes).toEqual([]);expect(r.dependency_hashes).toEqual(contract.dependency_hashes);
  expect(r.teacher_status).toBe("PENDING");expect(r.empirical_status).toBe("NOT_RUN");
 }
 const all=s.v79_semantic_pass_paths.flatMap((p:string)=>load(p).records.filter((r:PassRecord)=>r.semantic_status==="PASS_SEMANTIC"));
 expect(all.length).toBe(s.semantic_pass_ids);expect(all.length).toBeGreaterThanOrEqual(147);expect(new Set(all.map((r:PassRecord)=>r.id)).size).toBe(all.length);
 for(const r of all)expect(hash(bank.find(q=>q.id===r.id))).toBe(r.content_hash);
 console.log("RDG_R44_CONSOLIDATION "+JSON.stringify({new_pass:6,total:all.length,remaining:450-all.length}));
});
