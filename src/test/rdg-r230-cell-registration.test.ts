import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {currentCheckpoint,loadFront,readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const ledger="qa/certification/rdg/evidence/NATURALES-01-R230-pass.json";
it("R230 records 75 exact new published PASS and preserves the previous 375 through the same native admission",async()=>{
 const front=currentCheckpoint().fronts.find((x:{block_id:string})=>x.block_id==="NATURALES-01");
 expect(front.registered_pass).toBe(450);expect(front.c09).toBe("OPEN");
 const result=await loadFront(front);
 expect(result.counts).toEqual({selected:450,registered_pass:450,reusable:450,revalidation:0,review:0,new_pass:0});
 const native=await readNativeLedger(ledger);
 expect(native.records).toHaveLength(75);
 expect(native.records.every((x:{semantic_status:string;oracle_status:string})=>x.semantic_status==="PASS_SEMANTIC"&&x.oracle_status==="VERIFIED")).toBe(true);
 console.log("ADM_R230_NATIVE_REGISTRATION "+JSON.stringify({prior:375,new_pass:75,registered:450,c09:"OPEN"}));
},120000);
it("R230 refuses fabricated publication or an altered explicit ID decision",async()=>{
 const data=JSON.parse(readFileSync(ledger,"utf8"));
 const read=(changed:unknown)=>(p:string)=>p===ledger?Buffer.from(JSON.stringify(changed)):readFileSync(p);
 await expect(readNativeLedger(ledger,read({...data,publication_evidence:{...data.publication_evidence,production_ci:0}}))).rejects.toThrow(/production publication/);
 await expect(readNativeLedger(ledger,read({...data,decisions:data.decisions.slice(1)}))).rejects.toThrow(/incomplete individual/);
},120000);
