import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3CurrentPool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
// @ts-expect-error native JS index
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS assembler
import {assembleDossiers,operationsR113Receipts,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native independent oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R117 admits five published R114 hashes through native admission, preserves 281",async()=>{
 const prior=read("qa/certification/rdg/continuity-v114.json").fronts[0],next=read("qa/certification/rdg/continuity-v117.json").fronts[0],ledger=read("qa/certification/rdg/evidence/MAT-ARIT-01-R117-pass.json");
 const context={scope:prior.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.9",dependencies:read(prior.contract_path).dependency_hashes};
 const index=await loadFront(prior),d=assembleDossiers(index,operationsR113Receipts(context),context);
 expect(index.counts.reusable).toBe(281);expect(d.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(5);
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3CurrentPool("Aritmética","Operaciones",l,m)));
 for(const r of ledger.records){const q=bank.find(x=>x.id===r.id)!;expect(hash(q)).toBe(r.content_hash);expect(q.explanation).toBe(r.explicacion_verificada);expect(solveVisiblePrompt(q.prompt).value).toBe(r.respuesta_esperada);expect(q.expected).toBe(r.respuesta_esperada);
 for(const [v,reason] of Object.entries(q.optionExplanations??{}))expect(r.distractors["final:"+v]).toBe(reason);
 for(const [v,reason] of Object.entries(q.stepOptionExplanations??{}))expect(r.distractors["mid:"+v]).toBe(reason);}
 const p=ledger.publication_evidence,admission=admitReviewedRecords(index,d,ledger.records,p,context);
 expect(admission.new_pass).toBe(5);expect(admission.total_pass).toBe(286);
 expect((await loadFront(next)).counts).toEqual({selected:450,registered_pass:286,reusable:286,revalidation:0,review:164,new_pass:0});
 expect(()=>admitReviewedRecords(index,d,ledger.records,{...p,render_status:"BUILDING"},context)).toThrow();
 expect(()=>admitReviewedRecords(index,d,[{...ledger.records[0],content_hash:"0".repeat(64)}],p,context)).toThrow();
 console.log("ADM_R117_ADMISSION "+JSON.stringify({prior:281,new_pass:5,registered:286,reusable:286,remaining:164}));
});
