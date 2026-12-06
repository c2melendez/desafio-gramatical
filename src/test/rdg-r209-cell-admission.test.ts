import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {assertCellAdmissionIdentity,prepareCellAdmission} from "../../qa/certification/rdg/cell-r209-admission-r5";
it("R209 prepares exact native admission records for the published Cell projection without granting PASS",async()=>{
 const r=await prepareCellAdmission();
 expect(r.authority).toBe("NATIVE_ADMISSION_PROPOSAL_NO_PASS");
 expect(r.records).toHaveLength(375);expect(r.holds).toHaveLength(75);
 expect(new Set([...r.records,...r.holds].map(x=>x.id)).size).toBe(450);
 expect(r.records.every((v:{semantic_status:string;oracle_status:string;content_hash:string;live_content_sha256:string})=>v.semantic_status==="REVIEW"&&v.oracle_status==="VERIFIED"&&v.content_hash===v.live_content_sha256)).toBe(true);
 expect(r.new_pass).toBe(0);expect(r.c09).toBe("OPEN");
 expect(r.byModeObjective.clasificar["CE-01"]).toBe(0);
 console.log("ADM_R209_NATIVE_PROPOSAL "+JSON.stringify({proposals:r.records.length,holds:r.holds.length,byObjective:r.byObjective,byModeObjective:r.byModeObjective,pendingCriteria:r.holds.reduce((a:Record<string,number>,v)=>{for(const k of v.pending)a[k]=(a[k]??0)+1;return a;},{}),new_pass:r.new_pass,c09:r.c09}));
},120000);
it("R209 rejects stale content, incorrect B, incomplete criteria, and bilateral conflicts",()=>{
 const live={id:"test"},hash=createHash("sha256").update(JSON.stringify(live)).digest("hex");
 const row={id:"test",candidate_sha256:hash,pending:[] as string[],insufficient:[] as string[],decision:"SUBMIT_NATIVE_ADJUDICATION",criteria:Object.fromEntries([..."ABCDEFGH"].map(k=>[k,{score:3,status:"ASSESSED_SUFFICIENT",reason:"fixture",oracle_status:k==="B"?"VERIFIED":undefined}]))};
 const manifest={id:"test",content_sha256:hash},clean={exact:[] as string[],compound:[] as string[],near:[] as unknown[]},screen={id:"test",hash,local_compound_count:0,reserved:clean,bilateral:clean};
 expect(()=>assertCellAdmissionIdentity(row,manifest,live,screen)).not.toThrow();
 expect(()=>assertCellAdmissionIdentity(row,{...manifest,content_sha256:"0".repeat(64)},live,screen)).toThrow(/identity/);
 expect(()=>assertCellAdmissionIdentity({...row,pending:["C"]},manifest,live,screen)).toThrow(/incomplete/);
 expect(()=>assertCellAdmissionIdentity({...row,criteria:{...row.criteria,B:{...row.criteria.B,oracle_status:"FAILED"}}},manifest,live,screen)).toThrow(/incomplete/);
 expect(()=>assertCellAdmissionIdentity(row,manifest,live,{...screen,bilateral:{...clean,exact:["collision"]}})).toThrow(/bilateral/);
});
