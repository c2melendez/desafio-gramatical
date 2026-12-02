import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,operationsR159Receipts,assembleDossiers,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {operationsR161Receipts,materializeR161Admission,R161_PUBLICATION} from "../../qa/certification/rdg/operations-r161-admission.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
it("R163 persists exactly the 113 emitted native records and advances real index to 417",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v144.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),b=executeOperationsB(idx,models,d,ctx),h=operationsR157Receipts(idx,models,ctx,d),prior=assembleDossiers(idx,[...old,...b.receipts,...h],ctx),ce=operationsR159Receipts(idx,models,ctx,prior),g=operationsR161Receipts(idx,models,ctx),next=assembleDossiers(idx,[...old,...b.receipts,...h,...ce,...g],ctx);
 const ledger=read("qa/certification/rdg/evidence/MAT-ARIT-01-R163-pass.json"),reconstructed=materializeR161Admission(idx,next,models,ctx);
 expect(ledger).toEqual(reconstructed);
 expect(admitReviewedRecords(idx,next,ledger.records,R161_PUBLICATION,ctx).new_pass).toBe(113);
 const current=await loadFront(read("qa/certification/rdg/continuity-v163.json").fronts[0]);
 expect(current.counts).toEqual({selected:450,registered_pass:417,reusable:417,revalidation:0,review:33,new_pass:0});
 expect(current.entries.filter((r:{ledger:string})=>r.ledger==="qa/certification/rdg/evidence/MAT-ARIT-01-R163-pass.json")).toHaveLength(113);
 const mutation=await loadFront(read("qa/certification/rdg/continuity-v163.json").fronts[0],(p:string)=>{if(p!=="qa/certification/rdg/evidence/MAT-ARIT-01-R163-pass.json")return readFileSync(p);const v=read(p);v.records[0].content_hash="0".repeat(64);return Buffer.from(JSON.stringify(v));});
 expect(mutation.counts.reusable).toBe(416);expect(mutation.counts.revalidation).toBe(1);
 console.log("ADM_R163_REGISTERED "+JSON.stringify({prior:304,new_pass:113,registered:417,reusable:417,remaining:33,global_minimum:417/40500}));
},120000);
