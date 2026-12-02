import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
// @ts-expect-error native JS
import {currentCheckpoint,loadFront,readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const ledger="qa/certification/rdg/evidence/NATURALES-01-R210-pass.json";
it("R210 native index consumes canonical checkpoint, preserves Operations and admits exactly 375 individually decided Cell IDs",async()=>{
 const c=currentCheckpoint(),op=c.fronts.find((f:{block_id:string})=>f.block_id==="MAT-ARIT-01"),cell=c.fronts.find((f:{block_id:string})=>f.block_id==="NATURALES-01");
 expect(op.registered_pass).toBe(439);expect(cell.registered_pass).toBe(375);expect(cell.c09).toBe("OPEN");
 const [a,b]=await Promise.all([loadFront(op),loadFront(cell)]);
 expect(a.counts.reusable).toBe(439);
 expect(b.counts).toEqual({selected:375,registered_pass:375,reusable:375,revalidation:0,review:0,new_pass:0});
 expect(b.entries.every((r:{queue:string;reasons:string[];content_sha256:string;live_content_sha256:string})=>r.queue==="EVIDENCIA_VIGENTE"&&r.reasons.length===0&&r.content_sha256===r.live_content_sha256)).toBe(true);
 console.log("ADM_R210_REGISTERED "+JSON.stringify({operations:a.counts.reusable,cell:b.counts.reusable,total:a.counts.reusable+b.counts.reusable,global_minimum:(a.counts.reusable+b.counts.reusable)/40500,remaining_cell:75,c09:"OPEN"}));
},120000);
it("R210 fails closed on source mutation, incomplete decisions or fabricated publication",async()=>{
 const real=JSON.parse(readFileSync(ledger,"utf8"));
 const read=(changed:unknown)=>(p:string)=>p===ledger?Buffer.from(JSON.stringify(changed)):readFileSync(p);
 await expect(readNativeLedger(ledger,read({...real,publication_evidence:{...real.publication_evidence,production_ci:0}}))).rejects.toThrow(/publication/);
 await expect(readNativeLedger(ledger,read({...real,source_blob_pins:{...real.source_blob_pins,"qa/certification/rdg/cell-r209-admission.ts":"0".repeat(40)}}))).rejects.toThrow(/stale dossier/);
 await expect(readNativeLedger(ledger,read({...real,decisions:real.decisions.slice(1)}))).rejects.toThrow(/incomplete individual/);
 const decisions=[...real.decisions];decisions[0]={...decisions[0],content_hash:"0".repeat(64)};
 await expect(readNativeLedger(ledger,read({...real,decisions}))).rejects.toThrow(/invalid individual/);
},120000);
it("R210 rejects a missing canonical pointer instead of silently consulting an obsolete checkpoint",()=>{
 expect(()=>currentCheckpoint(()=>Buffer.from(JSON.stringify({rdg_continuity:{}})))).toThrow(/canonical/);
});
