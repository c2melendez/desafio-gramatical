import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";import {mathM3LivePool} from "@/lib/math-m3";import {operationStepReason} from "@/lib/math-operations-distractors";
// @ts-expect-error native JS
import {adjudicateR156Alternatives} from "../../qa/certification/rdg/review-r95-causal.mjs";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
it("R156 reconstructs causal alternatives across exact pending numeric items, isolates any defects",async()=>{
 const f=JSON.parse(readFileSync("qa/certification/rdg/continuity-v144.json","utf8")).fronts[0],idx=await loadFront(f);
 const pending=new Set(idx.entries.filter((e:{queue:string})=>e.queue==="REVISION_SEMANTICA").map((e:{id:string})=>e.id));
 const rows=MATH_LEVELS.flatMap(l=>MATH_MODES.filter(m=>m!=="clasificar").flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))).filter(q=>pending.has(q.id));
 expect(rows).toHaveLength(116);
 const result=rows.map(q=>{
 const r=adjudicateR156Alternatives(q);
 const fallback=r.rows.filter((x:{kind:string})=>x.kind==="mid"&&!q.stepOptionExplanations);
 for(const x of fallback)if(x.match)expect(operationStepReason(q,x.option)).toBe(x.reason);
 return {...r,hash:idx.entries.find((e:{id:string})=>e.id===q.id).content_sha256};
 });
 for(const r of result)console.log("ADM_R156_CAUSAL_ID "+JSON.stringify(r));
 const totals={ids:result.length,decisions:result.reduce((n,r)=>n+r.rows.length,0),valid:result.filter(r=>r.valid).length,review:result.filter(r=>!r.valid).map(r=>r.id),new_pass:0};
 console.log("ADM_R156_CAUSAL "+JSON.stringify(totals));expect(totals.decisions).toBe(531);expect(totals.valid).toBeGreaterThan(100);
 const q=rows.find(q=>q.optionExplanations)!;const wrong=q.options.find((_,i)=>i!==q.answerIndex)!;
 expect(adjudicateR156Alternatives({...q,optionExplanations:{...q.optionExplanations,[wrong]:"Causa inventada"}}).valid).toBe(false);
},120000);
