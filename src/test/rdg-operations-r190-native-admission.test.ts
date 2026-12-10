import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {assembleDossiers,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),sha=(b:Buffer|string)=>createHash("sha256").update(b).digest("hex");
it("R190 admits both unchanged published nested-arithmetic hashes with corrected OP-01 and preserves 437 prior PASS",async()=>{
 const f=read("qa/certification/rdg/continuity-v171.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const src="qa/certification/rdg/evidence/MAT-ARIT-01-R190-nested-observed.json",e=read(src),l=read("qa/certification/rdg/evidence/MAT-ARIT-01-R190-pass.json"),prior=read("qa/certification/rdg/evidence/MAT-ARIT-01-R161-G-individual.json"),ui=read("qa/certification/rdg/evidence/MAT-ARIT-01-R157-ui-receipts.json");
 const models=mathM3LivePool("Aritmética","Operaciones","avanzado","clasificar"),receipts=[];
 expect(e.local.conclusion).toBe("success");expect(e.bilateral.conclusion).toBe("success");expect(e.records).toHaveLength(2);
 for(const [path,h] of Object.entries(ui.git_blob_dependencies)){const b=readFileSync(path);expect(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")).toBe(h);}
 for(const r of l.records){
  const q=models.find(x=>x.id===r.id)!;const v=e.records.find((x:{id:string})=>x.id===r.id);
  expect(sha(JSON.stringify(q))).toBe(r.content_hash);expect(prior.records.find((x:{id:string})=>x.id===r.id).hash).toBe(r.content_hash);
  expect(ui.records.find((x:{id:string})=>x.id===r.id)).toMatchObject({content_sha256:r.content_hash,routes:8});
  expect(q.prompt).toBe(v.local.prompt);expect(q.assertions.map(a=>a.text)).toEqual(v.local.claims.map((a:{text:string})=>a.text));
  expect(q.assertions.map(a=>a.truth)).toEqual(v.local.claims.map((a:{truth:boolean})=>a.truth));
  expect(q.assertions.map(a=>q.assertionExplanations?.[a.text])).toEqual(v.local.claims.map((a:{feedback:string})=>a.feedback));
  const b=evaluateVisibleB(q);expect(b.status).toBe("VERIFIED");expect(b.decisions).toEqual(r.oraculo_independiente.computed);
  for(const k of ["contextualLocal","contextualBilateral"])expect(v.G[k]).toMatchObject({exact:[],compound:[]});expect(v.G.unresolved).toEqual([]);expect(v.G.max_family).toBeLessThanOrEqual(3);expect(v.G.appearances).toBeGreaterThan(0);
  for(const [k,value] of Object.entries(r.rubric)){const c=value as {score:number;reason:string};receipts.push({receipt_id:r.id+":r190:"+k,id:r.id,content_sha256:r.content_hash,repository:ctx.repository,scope:ctx.scope,criteria_revision:"7.10",dependencies:ctx.dependencies,criterion:k,kind:"INDIVIDUAL_CRITERION",score:c.score,reason:c.reason,source_ref:src,source_sha256:sha(readFileSync(src)),...(k==="B"?{oracle_status:"VERIFIED"}:{})});}
 }
 const d=assembleDossiers(idx,receipts,ctx);expect(admitReviewedRecords(idx,d,l.records,l.publication_evidence,ctx)).toMatchObject({new_pass:2,prior_pass:437,total_pass:439});
 const updated=read("qa/certification/rdg/continuity-v190.json").fronts[0],current=await loadFront(updated);expect(current.counts).toEqual({selected:450,registered_pass:439,reusable:439,revalidation:0,review:11,new_pass:0});
 expect(read("qa/certification/rdg/selections/MAT-ARIT-01-R4-04-R190.json").items.filter((x:{id:string})=>l.records.some((r:{id:string})=>r.id===x.id)).map((x:{objective_ids:string[]})=>x.objective_ids)).toEqual([["OP-01"],["OP-01"]]);
 console.log("ADM_R190_REGISTERED "+JSON.stringify({new_pass:2,reusable:439,remaining:11,global_minimum:439/40500}));
},120000);
