import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {MAIN_IDEA_RECONSTRUCT_CASES} from "@/lib/main-idea-reconstruct-cases";
import {mainIdeaReconstructionR214,repairMainIdeaReconstructionR214} from "@/lib/main-idea-r214-reconstruction";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R214 repairs 36 passage-bound causal explanations without activating drafts",()=>{
 const old=MAIN_IDEA_RECONSTRUCT_CASES,out=mainIdeaReconstructionR214();
 expect(out).toHaveLength(36);expect(new Set(out.map(q=>q.id)).size).toBe(36);
 let changes=0;
 for(const [i,q] of out.entries()){
  const p=old[i];expect(q.id).toBe(p.id);expect(q.level).toBe(p.level);expect(q.passage).toBe(p.passage);expect(q.reviewStatus).toBe("editorial-draft");
  expect(q.order.parts).toHaveLength(3);expect(new Set(q.order.parts).size).toBe(3);
  expect(q.order.explanation).not.toContain("presenta primero hechos");
  expect(q.order.explanation.length).toBeGreaterThan(90);expect(hash(q)).not.toBe(hash(p));
  changes+=q.order.parts.filter((v,j)=>v!==p.order.parts[j]).length;
  expect(()=>repairMainIdeaReconstructionR214({...p,passage:p.passage+" alterado"})).toThrow(/predecessor drift/);
  console.log("ADM_R214_RECONSTRUCTION_ID "+JSON.stringify({id:q.id,predecessor_sha256:hash(p),candidate_sha256:hash(q),semantic_status:"REVIEW"}));
 }
 expect(changes).toBe(4);expect(out[2].order.parts[2]).not.toContain("mariposas");
 expect(out[19].order.parts[1]).not.toContain("denominadores");
 expect(out[24].order.parts[1]).toContain("prácticas de atención médica");
 console.log("ADM_R214_RECONSTRUCTION "+JSON.stringify({repaired:36,changed_parts:changes,new_pass:0,activated:0}));
});
