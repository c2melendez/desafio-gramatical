import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,operationsR159Receipts,assembleDossiers,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {operationsR166Receipts} from "../../qa/certification/rdg/operations-r161-admission.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {operationsR167Receipts} from "../../qa/certification/rdg/operations-r167-classification-ce.mjs";
// @ts-expect-error native JS
import {materializeR170Admission,R170_PUBLICATION} from "../../qa/certification/rdg/operations-r170-admission.mjs";
it("R170 admits only the 20 complete classification dossiers with published exact hashes",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v163.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),b=executeOperationsB(idx,models,d,ctx),h=operationsR157Receipts(idx,models,ctx,d),prior=assembleDossiers(idx,[...old,...b.receipts,...h],ctx),ce=operationsR159Receipts(idx,models,ctx,prior),g=operationsR166Receipts(idx,models,ctx),all=[...old,...b.receipts,...h,...ce,...g],before=assembleDossiers(idx,all,ctx),r=operationsR167Receipts(idx,models,ctx,before),after=assembleDossiers(idx,[...all,...r],ctx);
 const result=materializeR170Admission(idx,after,models,ctx);
 expect(result.summary).toEqual({prior_pass:417,new_pass:20,registered_pass:437,remaining:13});
 expect(admitReviewedRecords(idx,after,result.records,R170_PUBLICATION,ctx).new_pass).toBe(20);
 const mutant=structuredClone(result.records);mutant[0].content_hash="0".repeat(64);expect(()=>admitReviewedRecords(idx,after,mutant,R170_PUBLICATION,ctx)).toThrow();
 const ledger=read("qa/certification/rdg/evidence/MAT-ARIT-01-R171-pass.json");expect(ledger).toEqual(result);
 const current=await loadFront(read("qa/certification/rdg/continuity-v171.json").fronts[0]);
 expect(current.counts).toEqual({selected:450,registered_pass:437,reusable:437,revalidation:0,review:13,new_pass:0});
 expect(current.entries.filter((r:{ledger:string})=>r.ledger==="qa/certification/rdg/evidence/MAT-ARIT-01-R171-pass.json")).toHaveLength(20);
 const mutation=await loadFront(read("qa/certification/rdg/continuity-v171.json").fronts[0],(p:string)=>{if(p!=="qa/certification/rdg/evidence/MAT-ARIT-01-R171-pass.json")return readFileSync(p);const v=read(p);v.records[0].content_hash="0".repeat(64);return Buffer.from(JSON.stringify(v));});
 expect(mutation.counts.reusable).toBe(436);expect(mutation.counts.revalidation).toBe(1);
 console.log("ADM_R171_REGISTERED "+JSON.stringify({prior:417,new_pass:20,registered:437,reusable:437,remaining:13,global_minimum:437/40500}));
},120000);
