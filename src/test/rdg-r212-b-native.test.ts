import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {assembleCellR212B} from "../../qa/certification/rdg/cell-r212-b-admission";
it("adjudicates exact B receipts for all 75 successors but cannot promote them",()=>{
 const report=assembleCellR212B();
 expect(report.records).toHaveLength(75);
 expect(report.records.every((r:{criteria:{B:{status:string;oracle_status?:string;score:number|null}};pending:string[];decision:string;semantic_status:string})=>r.criteria.B.status==="ASSESSED_SUFFICIENT"&&r.criteria.B.oracle_status==="VERIFIED"&&r.criteria.B.score===3&&r.pending.join("")==="ACDEFGH"&&r.decision==="COMPLETE_CRITERIA"&&r.semantic_status==="REVIEW")).toBe(true);
 expect(report.new_pass).toBe(0);expect(report.publication_authorized).toBe(false);
 console.log("ADM_R212_B_NATIVE "+JSON.stringify({ids:report.records.length,verified_B:75,remaining_criteria:"ACDEFGH",new_pass:0}));
});
it("rejects changed observed receipts and stale oracle dependency",()=>{
 for(const target of ["qa/certification/rdg/evidence/NATURALES-01-R212-B-observed.json","src/lib/science-cell-r212-oracle.ts"]){
  expect(()=>assembleCellR212B(((p:string)=>{const b=readFileSync(p);return p===target?Buffer.concat([b,Buffer.from("\n")]):b;}) as typeof readFileSync)).toThrow(/changed/);
 }
});
