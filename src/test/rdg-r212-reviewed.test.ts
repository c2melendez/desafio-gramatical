import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {assembleCellR212Reviewed} from "../../qa/certification/rdg/cell-r212-reviewed";
type ReviewedRow={criteria:Record<string,{status:string;score:number|null;oracle_status?:string}>;pending:string[];decision:string;semantic_status:string};
it("R212 individually adjudicates seven criteria for 75 exact candidates, leaving G open",()=>{
 const result=assembleCellR212Reviewed();
 expect(result.records).toHaveLength(75);
 expect(result.records.every((r:ReviewedRow)=>[..."ABCDEFH"].every(k=>r.criteria[k].status==="ASSESSED_SUFFICIENT"&&r.criteria[k].score===3)&&r.criteria.B.oracle_status==="VERIFIED"&&r.pending.join("")==="G"&&r.decision==="COMPLETE_CRITERIA"&&r.semantic_status==="REVIEW")).toBe(true);
 expect(result.new_pass).toBe(0);expect(result.publication_authorized).toBe(false);
 console.log("ADM_R212_REVIEWED "+JSON.stringify({ids:75,criteria:525,remaining_G:75,new_pass:0}));
});
it("rejects stale H, policy or causal source bytes",()=>{
 for(const path of ["qa/certification/rdg/evidence/NATURALES-01-R212-H-current.json","qa/certification/rdg/cell-r185-adjudication.ts","src/lib/science-cell-r177-feedback.ts"]){
  expect(()=>assembleCellR212Reviewed(((p:string)=>{const b=readFileSync(p);return p===path?Buffer.concat([b,Buffer.from("\n")]):b;}) as typeof readFileSync)).toThrow(/changed|stale/);
 }
});
