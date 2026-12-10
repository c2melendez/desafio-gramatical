import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {assembleDossiers,admitReviewedRecords} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {executeOperationsB,evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {operationsR223Receipts} from "../../qa/certification/rdg/operations-r223-adjudication.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R224 native explicit admissions for all 11 exact published successors; 450 preserved, C09 separate",async()=>{
 const f=read("qa/certification/rdg/continuity-v222.json").fronts[0],idx=await loadFront(f),models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const initial=assembleDossiers(idx,[],ctx),b=executeOperationsB(idx,models,initial,ctx),receipts=operationsR223Receipts(idx,models,ctx),d=assembleDossiers(idx,[...b.receipts,...receipts],ctx);
 const ledger=read("qa/certification/rdg/evidence/MAT-ARIT-01-R224-pass.json"),proof=ledger.publication_evidence;
 expect(proof).toMatchObject({published_sha:"d289de9a15f96f434570436fbb6dc8221f8deebc",production_ci:47022296840,production_ci_status:"SUCCESS",render_deploy:"dep-dc8dflpsrm7s73cgdqk0",render_status:"LIVE_WHEN_OBSERVED",review_head:"ab4881bc6955ff9accee3787c1bee65d6c42ef1c",pr_ci:47023011648,pr_ci_status:"SUCCESS"});
 expect(ledger.records).toHaveLength(11);
 for(const row of ledger.records){const q=models.get(row.id);expect(q).toBeDefined();const result=evaluateVisibleB(q);expect(result.status).toBe("VERIFIED");expect(result.decisions).toEqual(row.oraculo_independiente.computed);}
 expect(admitReviewedRecords(idx,d,ledger.records,proof,ctx)).toMatchObject({new_pass:11,prior_pass:439,total_pass:450});
 expect(()=>admitReviewedRecords(idx,d,ledger.records,{...proof,production_ci_status:"FAILURE"},ctx)).toThrow(/publication proof/);
 const current=read("qa/certification/rdg/continuity-v224.json").fronts[0],loaded=await loadFront(current);
 expect(loaded.counts).toMatchObject({selected:450,registered_pass:450,reusable:450,revalidation:0,review:0});
 expect(current.c09).toBe("OPEN");
 console.log("ADM_R224_REGISTERED "+JSON.stringify({prior_pass:439,new_pass:11,total_pass:450,remaining:0,c09:"OPEN"}));
},120000);
