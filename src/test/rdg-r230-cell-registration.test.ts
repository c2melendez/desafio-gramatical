import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {currentCheckpoint,loadFront,loadOperationalFront,readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const ledger="qa/certification/rdg/evidence/NATURALES-01-R230-pass.json";
it("R230 records 75 exact new published PASS and preserves the previous 375 through the same native admission",async()=>{
 const front=JSON.parse(readFileSync("qa/certification/rdg/continuity-v230.json","utf8")).fronts.find((x:{block_id:string})=>x.block_id==="NATURALES-01");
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

it("operational Célula index reconciles nine published CE01 hashes without inheriting historical R229 PASS",async()=>{
 const front=JSON.parse(readFileSync("qa/certification/rdg/continuity-v230.json","utf8")).fronts.find((x:{block_id:string})=>x.block_id==="NATURALES-01");
 const locations=new Map(),models=new Map();
 const current=await loadOperationalFront(front,locations,models);
 expect(current.counts).toEqual({selected:450,registered_pass:450,reusable:441,revalidation:9,review:0,new_pass:0});
 const changed=current.entries.filter((e:{queue:string})=>e.queue==="REVALIDACION");
 expect(changed).toHaveLength(9);
 expect(changed.every((e:{id:string;reasons:string[];content_sha256:string;live_content_sha256:string})=>/^science-m1-biologia-celula-clasificar-(principiante|intermedio|avanzado)-[012]$/.test(e.id)&&e.reasons.includes("LIVE_CONTENT_CHANGED")&&e.content_sha256!==e.live_content_sha256)).toBe(true);
 expect(locations.size).toBe(450);expect(models.size).toBe(450);
},120000);

it("R231 replaces nine predecessors using observed dossiers and keeps exactly 450 current positions",async()=>{
 const front=currentCheckpoint().fronts.find((x:{block_id:string})=>x.block_id==="NATURALES-01");
 const receipt="qa/certification/rdg/evidence/NATURALES-01-CE01-pass.json";
 expect(front.ce01_admission_path).toBe(receipt);
 const result=await loadFront(front);
 expect(result.counts).toEqual({selected:450,registered_pass:450,reusable:450,revalidation:0,review:0,new_pass:0});
 const data=JSON.parse(readFileSync(receipt,"utf8"));
 const rows=result.entries.filter((e:{ledger:string})=>e.ledger===receipt);
 expect(rows).toHaveLength(9);
 for(const x of data.lineage){
  const row=rows.find((e:{id:string})=>e.id===x.id);
  expect(row?.content_sha256).toBe(x.successor);expect(row?.live_content_sha256).toBe(x.successor);expect(row?.content_sha256).not.toBe(x.previous);
 }
 const read=(p:string)=>p===receipt?Buffer.from(JSON.stringify({...data,decisions:data.decisions.slice(1)})):readFileSync(p);
 await expect(loadFront(front,read)).rejects.toThrow(/changed CE01 receipt/);
 console.log("ADM_R231_NATIVE_SUCCESSOR_REGISTRATION "+JSON.stringify({prior_current:441,replaced:9,registered:450,net_positions:0,c09:"OPEN"}));
},120000);
