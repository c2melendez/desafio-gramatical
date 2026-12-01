import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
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
