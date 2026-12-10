import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,operationsReceipts,operationsR157Receipts,assembleDossiers} from "../../qa/certification/rdg/adjudication.mjs";
it("R157 imports only exact pending UI evidence with intact component dependencies",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v144.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const old=[...operationsReceipts(ctx),...operationsR155Receipts(idx,models,ctx)],d=assembleDossiers(idx,old,ctx),rs=operationsR157Receipts(idx,models,ctx,d);
 expect(rs).toHaveLength(144);expect(new Set(rs.map((r:{id:string})=>r.id)).size).toBe(144);
 expect(assembleDossiers(idx,[...old,...rs],ctx).new_pass).toBe(0);
 const changed=new Map(models),id=rs[0].id;changed.set(id,{...models.get(id)!,prompt:"Alterado"});expect(operationsR157Receipts(idx,changed,ctx,d).some((r:{id:string})=>r.id===id)).toBe(false);
 expect(()=>operationsR157Receipts(idx,models,ctx,d,(p:string)=>p.endsWith("LearningFeedback.tsx")?Buffer.from("changed"):readFileSync(p))).toThrow(/stale UI dependency/);
 console.log("ADM_R157_H "+JSON.stringify({ids:rs.length,new_pass:0}));
},120000);
