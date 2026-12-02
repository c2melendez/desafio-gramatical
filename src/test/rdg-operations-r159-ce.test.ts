import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,operationsR159Receipts,assembleDossiers} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
it("R159 native numeric C/E exact frozen review",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v144.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),b=executeOperationsB(idx,models,d,ctx),h=operationsR157Receipts(idx,models,ctx,d),prior=assembleDossiers(idx,[...old,...b.receipts,...h],ctx),ce=operationsR159Receipts(idx,models,ctx,prior);
 const ids=new Set(ce.map((r:{id:string})=>r.id));expect(ids.size).toBe(113);expect(ce.length).toBe(226);
 const next=assembleDossiers(idx,[...old,...b.receipts,...h,...ce],ctx);
 expect(next.records.filter((r:{native_queue:string;pending:string[]})=>r.native_queue==="REVISION_SEMANTICA"&&r.pending.join("")==="G")).toHaveLength(113);
 const changed=new Map(models),id=ce[0].id;changed.set(id,{...models.get(id)!,explanation:"Alterada"});expect(operationsR159Receipts(idx,changed,ctx,prior).some((r:{id:string})=>r.id===id)).toBe(false);
 console.log("ADM_R159_CE "+JSON.stringify({ids:ids.size,decisions:ce.length,only_G:113,new_pass:0}));
},120000);