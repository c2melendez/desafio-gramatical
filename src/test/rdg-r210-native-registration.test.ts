import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
// @ts-expect-error native JS
import {currentCheckpoint,loadFront,readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const ledger="qa/certification/rdg/evidence/NATURALES-01-R210-pass.json";
type IndexedEntry={id:string;queue:string;reasons:string[];content_sha256:string;live_content_sha256:string};
type Decision={id:string;semantic_status:string;content_hash:string};
const preserved=async(paths:string[],entries:IndexedEntry[],expected:number)=>{
 const records:Decision[]=(await Promise.all(paths.map(p=>readNativeLedger(p)))).flatMap(d=>d.records.filter((r:Decision)=>r.semantic_status==="PASS_SEMANTIC"));
 expect(records).toHaveLength(expected);expect(new Set(records.map(r=>r.id)).size).toBe(expected);
 const byId=new Map(entries.map(r=>[r.id,r]));
 for(const r of records)expect(byId.get(r.id),r.id).toMatchObject({queue:"EVIDENCIA_VIGENTE",reasons:[],content_sha256:r.content_hash,live_content_sha256:r.content_hash});
};
it("R210 preserves exact historical admissions while the canonical checkpoint advances",async()=>{
 const c=currentCheckpoint(),op=c.fronts.find((f:{block_id:string})=>f.block_id==="MAT-ARIT-01"),cell=c.fronts.find((f:{block_id:string})=>f.block_id==="NATURALES-01");
 const historical=JSON.parse(readFileSync("qa/certification/rdg/continuity-v210.json","utf8")).fronts;
 const oldOp=historical.find((f:{block_id:string})=>f.block_id==="MAT-ARIT-01");
 const oldCell=historical.find((f:{block_id:string})=>f.block_id==="NATURALES-01");
 expect(oldOp.registered_pass).toBe(439);expect(oldCell.registered_pass).toBe(375);
 const [a,b]=await Promise.all([loadFront(op),loadFront(cell)]);
 await preserved(oldOp.ledger_paths,a.entries,439);
 // Historical R210 stays reproducible on its own frozen checkout projection.
 const historicCell=await loadFront(oldCell);
 await preserved(oldCell.ledger_paths,historicCell.entries,375);
 // Canonical R231 supersedes exactly nine identities; assert the original
 // ledger remains intact and every other R210 decision is still current.
 const receipt=JSON.parse(readFileSync(cell.ce01_admission_path,"utf8"));
 const replaced=new Map<string,{id:string;previous:string;successor:string}>(receipt.lineage.map((x:{id:string;previous:string;successor:string})=>[x.id,x]));
 expect(replaced.size).toBe(9);
 const oldRecords:Decision[]=(await readNativeLedger(ledger)).records;
 const current=new Map<string,IndexedEntry>(b.entries.map((x:IndexedEntry)=>[x.id,x]));
 expect(oldRecords).toHaveLength(375);
 for(const row of oldRecords){
  const v=replaced.get(row.id);
  if(v){expect(v.previous).toBe(row.content_hash);expect(v.successor).not.toBe(row.content_hash);}
  const digest=v?.successor??row.content_hash;
  expect(current.get(row.id),row.id).toMatchObject({queue:"EVIDENCIA_VIGENTE",reasons:[],content_sha256:digest,live_content_sha256:digest});
 }
 for(const [front,index] of [[op,a],[cell,b]]){
  expect(index.counts.registered_pass).toBe(front.registered_pass);
  expect(index.counts.reusable).toBe(front.registered_pass);
  expect(index.counts.revalidation).toBe(0);
  expect(index.counts.selected).toBe(front.selected);
  expect(index.entries.filter((r:IndexedEntry)=>r.queue==="EVIDENCIA_VIGENTE").every((r:IndexedEntry)=>r.reasons.length===0&&r.content_sha256===r.live_content_sha256)).toBe(true);
 }
 console.log("ADM_R210_REGISTERED "+JSON.stringify({operations:a.counts.reusable,cell:b.counts.reusable,total:a.counts.reusable+b.counts.reusable,global_minimum:(a.counts.reusable+b.counts.reusable)/40500,remaining_cell:450-b.counts.reusable,c09:cell.c09}));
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
