import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {evaluateVisibleB,solveConstructionStep} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
it("R153 independently verifies both visible decisions of pending construction items",async()=>{
 const f=JSON.parse(readFileSync("qa/certification/rdg/continuity-v144.json","utf8")).fronts[0],idx=await loadFront(f);
 const pending=new Set(idx.entries.filter((e:{queue:string})=>e.queue==="REVISION_SEMANTICA").map((e:{id:string})=>e.id));
 const rows=MATH_LEVELS.flatMap(l=>mathM3LivePool("Aritmética","Operaciones",l,"construir")).filter(q=>pending.has(q.id));
 const results=rows.map(q=>({id:q.id,result:evaluateVisibleB(q)}));
 const verified=results.filter(r=>r.result.status==="VERIFIED");
 console.log("ADM_R153_CONSTRUCTION "+JSON.stringify({pending:rows.length,verified:verified.length,partial:results.filter(r=>r.result.status==="PARTIAL").length,review:results.filter(r=>r.result.status==="REVIEW").length,blocked:results.filter(r=>r.result.status!=="VERIFIED").map(r=>({id:r.id,reason:r.result.reason})),new_pass:0}));
 expect(rows.length).toBe(61);
 expect(verified.length).toBe(61);
 for(const q of rows){const r=evaluateVisibleB(q);expect(r.decisions).toHaveLength(2);expect(evaluateVisibleB({...q,oracle:{kind:"invalid",inputs:[],answer:{n:0,d:1},intermediate:{n:0,d:1}},expected:"wrong",seed:-1})).toEqual(r);
 for(const i of [0,1])expect(evaluateVisibleB({...q,steps:q.steps.map((s,j)=>i===j?{...s,answerIndex:(s.answerIndex+1)%4}:s)}).status).toBe("REVIEW");
 expect(evaluateVisibleB({...q,steps:q.steps.map((s,j)=>j===0?{...s,label:"Un paso sin evidencia"}:s)}).status).toBe("PARTIAL");
 }
},120000);
it("R153 rejects unrecognized groups instead of assuming distributivity",()=>{expect(()=>solveConstructionStep("Simplifica 2×3−2×4+5×3−6×4. ¿Cuál es el valor?","Identifica la diferencia común de los dos grupos")).toThrow();});
