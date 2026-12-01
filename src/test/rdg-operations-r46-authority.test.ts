import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {mathM3Pool,mathM3R38CandidatePool} from "@/lib/math-m3";
import {repairOperationR41Candidate} from "@/lib/math-operations-r41-candidate";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R46 candidate evidence cannot impersonate active semantic or publication evidence",()=>{
 const base="qa/certification/rdg/evidence/MAT-ARIT-01-R46-";
 const ledger=load(base+"pass.json"),scope=load(base+"candidate-scope.json");
 const state=load("qa/certification/rdg/continuity-v80.json");
 const expected=new Map<string,string>(scope.ids.map((x:{id:string;hash:string})=>[x.id,x.hash]));
 expect(expected.size).toBe(46);
 expect(ledger.records).toHaveLength(46);
 expect(new Set(ledger.records.map((x:{id:string})=>x.id)).size).toBe(46);
 expect(ledger.publication_evidence).toBeNull();
 expect(ledger.summary.new_pass).toBe(0);
 for(const x of ledger.records){
  expect(x.content_hash).toBe(expected.get(x.id));
  expect(x.live_content_sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(x.content_hash).not.toBe(x.live_content_sha256);
  expect(x.activation_required).toBe(true);
  expect(x.semantic_status).toBe("REVIEW");
  expect(x.promotion_candidate).toBe(false);
  expect(x.publication_evidence).toBeNull();
  expect(x.evidence_fingerprint.production_ci).toBeNull();
  expect(x.evidence_fingerprint.published_sha).toBeNull();
  expect(x.rubric.G.score).toBeLessThan(3);
 }
 const front=state.fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 expect(front.ledger_paths).not.toContain(base+"pass.json");
});

it("R47 activation preflight: frozen candidate and live hashes reconcile against existing PASS",()=>{
 const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
 const state=load("qa/certification/rdg/continuity-v80.json");
 const front=state.fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const records=load("qa/certification/rdg/evidence/MAT-ARIT-01-R46-pass.json").records;
 const active=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3Pool("Aritmética","Operaciones",l,m)));
 const proposed=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R38CandidatePool("Aritmética","Operaciones",l,m).map(repairOperationR41Candidate)));
 const old=new Map(active.map(q=>[q.id,sha(q)]));
 const successors=new Map(proposed.map(q=>[q.id,sha(q)]));
 expect(old.size).toBe(450);expect(successors.size).toBe(450);
 const scope=new Set(records.map((x:{id:string})=>x.id));
 for(const x of records){expect(old.get(x.id)).toBe(x.live_content_sha256);expect(successors.get(x.id)).toBe(x.content_hash);}
 for(const [id,hash] of old)if(!scope.has(id))expect(successors.get(id)).toBe(hash);
 const pass=(front.r60_prior_ledger_paths??front.ledger_paths).flatMap((p:string)=>load(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC");
 expect(pass).toHaveLength(front.r60_prior_ledger_paths?147:front.registered_pass);
 const changed=pass.filter((x:{id:string;content_hash:string})=>successors.get(x.id)!==x.content_hash);
 for(const x of pass)expect(old.get(x.id)).toBe(x.content_hash);
 console.log("R47_PASS_REVALIDATION_REQUIRED "+JSON.stringify(changed.map((x:{id:string})=>x.id)));
});
