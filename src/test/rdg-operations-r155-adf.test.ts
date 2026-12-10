import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR155Receipts,assembleDossiers} from "../../qa/certification/rdg/adjudication.mjs";
it("R155 completes A/D/F adjudications only for exact reviewed items and leaves other criteria open",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),front=read("qa/certification/rdg/continuity-v144.json").fronts[0],idx=await loadFront(front);
 const ctx={scope:front.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(front.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const rs=operationsR155Receipts(idx,models,ctx);
 const counts=Object.fromEntries(["A","D","F"].map(k=>[k,rs.filter((r:{criterion:string})=>r.criterion===k).length]));
 console.log("ADM_R155_ADJUDICATION "+JSON.stringify({ids:new Set(rs.map((r:{id:string})=>r.id)).size,criteria:counts,new_pass:0}));
 expect(counts).toEqual({A:144,D:144,F:146});expect(rs.length).toBe(434);
 expect(assembleDossiers(idx,rs,ctx).new_pass).toBe(0);
 const changed=new Map(models),id=rs[0].id,q=models.get(id)!;changed.set(id,{...q,prompt:q.prompt+" Alterado"});
 expect(operationsR155Receipts(idx,changed,ctx).some((r:{id:string})=>r.id===id)).toBe(false);
},120000);
