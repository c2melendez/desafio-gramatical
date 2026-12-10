import {createHash} from "node:crypto";
import {expect,it} from "vitest";
// @ts-expect-error independent native JS reconciliation
import {reconcileSelectionBatch} from "../../qa/certification/rdg/reconcile-r99.mjs";
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const fixture=(scope:string)=>{
 const items=Array.from({length:450},(_,i)=>({id:scope+"-"+i,content_sha256:hash(scope+"-old-"+i),objective_ids:["O1"]}));
 const live=new Map(items.map(x=>[x.id,x.content_sha256]));
 const passed=new Set(items.slice(0,100).map(x=>x.id));
 const records=items.slice(100,400).map((x,i)=>({id:x.id,previous_sha256:x.content_sha256,candidate_sha256:hash(x.id+"-new"),activation_decision:i<270?"ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION":"REPAIR_BEFORE_ACTIVATION",oracle_status:"VERIFIED",semantic_status:"REVIEW",rubric:Object.fromEntries([..."ABCDEFGH"].map(k=>[k,{score:3,reason:"Synthetic contract test only"}])),local:{exact:[]},bilateral:{exact:[]},objectives:["O1"]}));
 const projected=new Map(live);for(const r of records.slice(0,270))projected.set(r.id,r.candidate_sha256);
 const manifests=Array.from({length:9},(_,i)=>({path:scope+"-"+i+".json",data:{items:items.slice(i*50,i*50+50)}}));
 const quota={selected:450,reviewed:300,eligible:270,revision:"R102"};
 return {manifests,records,live,projected,passed,quota};
};
const run=(f:ReturnType<typeof fixture>)=>reconcileSelectionBatch(f.manifests,f.records,f.live,f.projected,f.passed,f.quota);
it("R102: native successor manifests scale across three isolated synthetic 450-item fronts; zero academic credit",()=>{
 let changed=0;
 for(const scope of ["synthetic-mat","synthetic-esp","synthetic-nat"]){
  const f=fixture(scope),before=JSON.stringify(f.manifests),r=run(f);
  expect(r.changes).toHaveLength(270);expect(new Set(r.changes).size).toBe(270);
  expect(r.manifests).toHaveLength(9);expect(JSON.stringify(f.manifests)).toBe(before);
  expect(r.new_pass).toBe(0);expect(r.publication_authorized).toBe(false);
  for(const m of r.manifests)for(const x of m.data.items)expect(x.content_sha256).toBe(f.projected.get(x.id));
  changed+=r.changes.length;
 }
 expect(changed).toBe(810);
});
it("R102: reject insufficient rubric, unverified oracle, duplicate, stale predecessor, exact overlap, quota, mutation of PASS and hidden replacement",()=>{
 for(const mutate of [
  (f:ReturnType<typeof fixture>)=>{f.records[0].rubric.F.score=2;},
  (f:ReturnType<typeof fixture>)=>{f.records[0].oracle_status="UNVERIFIED";},
  (f:ReturnType<typeof fixture>)=>{f.records[1].id=f.records[0].id;},
  (f:ReturnType<typeof fixture>)=>{f.records[0].previous_sha256=hash("stale");},
  (f:ReturnType<typeof fixture>)=>{Object.assign(f.records[0].bilateral,{exact:["collision"]});},
  (f:ReturnType<typeof fixture>)=>{f.quota.eligible=269;},
  (f:ReturnType<typeof fixture>)=>{f.passed.add(f.records[0].id);},
  (f:ReturnType<typeof fixture>)=>{f.projected.set(f.records[299].id,hash("hidden"));},
  (f:ReturnType<typeof fixture>)=>{f.projected.set(f.records[0].id,hash("stale successor"));}
 ]){const f=fixture("negative");mutate(f);expect(()=>run(f)).toThrow();}
});
