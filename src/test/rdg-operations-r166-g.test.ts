import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {operationsR166Receipts,R166_SOURCE} from "../../qa/certification/rdg/operations-r161-admission.mjs";
it("R166 consumes exactly 28 independently verified classification G decisions, preserving 417",async()=>{
 const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),f=read("qa/certification/rdg/continuity-v163.json").fronts[0],idx=await loadFront(f),ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const g=operationsR166Receipts(idx,models,ctx);
 expect(g).toHaveLength(28);expect(new Set(g.map((r:{id:string})=>r.id)).size).toBe(28);expect(g.every((r:{criterion:string;score:number})=>r.criterion==="G"&&r.score===3)).toBe(true);
 expect(idx.counts.reusable).toBe(417);expect(idx.counts.review).toBe(33);
 const first=g[0].id,changed=new Map(models);changed.delete(first);expect(operationsR166Receipts(idx,changed,ctx)).toHaveLength(27);
 expect(()=>operationsR166Receipts(idx,models,ctx,(p:string)=>{if(p!==R166_SOURCE)return readFileSync(p);const e=read(p);e.records.find((r:{id:string})=>r.id===first).decisionEvidence.duplicate.push("mutant");return Buffer.from(JSON.stringify(e));})).toThrow("R166 evidence mismatch");
 console.log("ADM_R166_G "+JSON.stringify({criteria:g.length,preserved:417,remaining:33,new_pass:0}));
},120000);
