import {expect,it} from "vitest";
import {buildCellCandidateDossiers} from "../../qa/certification/rdg/cell-r185-adjudication";
it("R185 emits 450 exact candidate dossiers via the native A-H assembler without granting PASS",()=>{
 const r=buildCellCandidateDossiers();expect(r.records).toHaveLength(450);expect(r.new_pass).toBe(0);expect(r.activation_authorized).toBe(false);
 for(const x of r.records){expect(x.criteria.B.oracle_status).toBe("VERIFIED");expect(x.semantic_status).toBe("REVIEW");expect(x.activation_status).toBe("CANDIDATE_ONLY");expect(x.pending).not.toContain("F");expect(x.pending).not.toContain("E");if(x.mode==="quiz"&&!x.literal_cues.length)expect(x.criteria.C.score).toBe(3);if(x.criteria.G.status==="ASSESSED_SUFFICIENT")expect(x.pending).not.toContain("G");else expect(x.pending).toContain("G");expect(x.pending).toContain("H");expect(x.candidate_sha256).not.toBe(x.predecessor_sha256);expect(x.criteria.A.score).toBe(3);expect(x.criteria.D.score).toBe(3);}
 const counts=Object.fromEntries([..."ABCDEFGH"].map(k=>[k,r.records.filter((x)=>x.criteria[k].status==="ASSESSED_SUFFICIENT").length]));
 expect(counts.A).toBe(450);expect(counts.B).toBe(450);expect(counts.D).toBe(450);expect(counts.E).toBe(450);expect(counts.F).toBe(450);expect(counts.G).toBe(450);expect(r.records.filter(x=>x.criteria.G.reason?.includes("R193: solo explicación/feedback"))).toHaveLength(21);expect(r.records.filter(x=>x.pending.length===1&&x.pending[0]==="H")).toHaveLength(300);expect(r.criteria_revision).toBe("7.11");
 expect(r.records.reduce((n:number,x)=>n+x.decision_count,0)).toBe(1050);
 for(const x of r.records)console.log("ADM_R185_CELL_ID "+JSON.stringify({id:x.id,hash:x.candidate_sha256,objectives:x.objectives,criteria:Object.fromEntries(Object.entries(x.criteria).map(([k,v])=>[k,{status:v.status,score:v.score,reason:v.reason}])),pending:x.pending,semantic_status:x.semantic_status}));
 console.log("ADM_R185_CELL "+JSON.stringify({ids:450,decisions:1050,criteria:counts,new_pass:0,activation_authorized:false}));
},120000);
