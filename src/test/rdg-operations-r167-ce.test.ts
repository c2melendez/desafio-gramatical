import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,operationsR159Receipts,assembleDossiers} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {operationsR166Receipts} from "../../qa/certification/rdg/operations-r161-admission.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {operationsR167Receipts,R167_SOURCE} from "../../qa/certification/rdg/operations-r167-classification-ce.mjs";
it("R167 consumes exact individual C/E reviews and reports native admission candidates",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v163.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),b=executeOperationsB(idx,models,d,ctx),h=operationsR157Receipts(idx,models,ctx,d),prior=assembleDossiers(idx,[...old,...b.receipts,...h],ctx),ce=operationsR159Receipts(idx,models,ctx,prior),g=operationsR166Receipts(idx,models,ctx),all=[...old,...b.receipts,...h,...ce,...g],before=assembleDossiers(idx,all,ctx),r=operationsR167Receipts(idx,models,ctx,before),after=assembleDossiers(idx,[...all,...r],ctx);
 expect(idx.counts.reusable).toBe(417);expect(r.filter((x:{criterion:string})=>x.criterion==="C")).toHaveLength(20);expect(r.filter((x:{criterion:string})=>x.criterion==="E")).toHaveLength(28);
 expect(()=>operationsR167Receipts(idx,models,ctx,before,(p:string)=>{if(p!==R167_SOURCE)return readFileSync(p);const e=read(p);const q=e.records[0];q.feedback[q.assertions[0].text]="mutated feedback";return Buffer.from(JSON.stringify(e));})).toThrow("R167 reviewed visible content differs");
 const pending=after.records.filter((x:{native_queue:string})=>x.native_queue==="REVISION_SEMANTICA").map((x:{id:string;decision:string;pending:string[];insufficient:string[];conflicts:string[]})=>({id:x.id,decision:x.decision,pending:x.pending,insufficient:x.insufficient,conflicts:x.conflicts}));
 console.log("ADM_R167_CE "+JSON.stringify({C:20,E:28,preserved:417,counts:after.counts,pending,new_pass:0}));
},120000);
