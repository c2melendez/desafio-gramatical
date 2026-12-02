import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,operationsR159Receipts,assembleDossiers,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {operationsR161Receipts,materializeR161Admission,R161_PUBLICATION} from "../../qa/certification/rdg/operations-r161-admission.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
it("R161 submits only the exact 113 complete A-H dossiers to native admission",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v144.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),b=executeOperationsB(idx,models,d,ctx),h=operationsR157Receipts(idx,models,ctx,d),prior=assembleDossiers(idx,[...old,...b.receipts,...h],ctx),ce=operationsR159Receipts(idx,models,ctx,prior),g=operationsR161Receipts(idx,models,ctx),next=assembleDossiers(idx,[...old,...b.receipts,...h,...ce,...g],ctx);
 expect(g).toHaveLength(116);expect(next.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(113);
 const ledger=materializeR161Admission(idx,next,models,ctx);
 expect(ledger.summary).toEqual({prior_pass:304,new_pass:113,registered_pass:417,remaining:33});
 expect(()=>admitReviewedRecords(idx,next,ledger.records,{...R161_PUBLICATION,render_status:"BUILDING"},ctx)).toThrow();
 expect(()=>admitReviewedRecords(idx,next,[{...ledger.records[0],content_hash:"0".repeat(64)}],R161_PUBLICATION,ctx)).toThrow();
 const changed=new Map(models),id=g[0].id;changed.set(id,{...models.get(id)!,prompt:"Alterado"});expect(operationsR161Receipts(idx,changed,ctx).some((r:{id:string})=>r.id===id)).toBe(false);
 console.log("ADM_R161_NATIVE_TEST "+JSON.stringify(ledger.summary));
},120000);