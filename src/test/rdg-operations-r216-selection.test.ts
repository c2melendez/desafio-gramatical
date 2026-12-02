import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {mathM3LivePool,mathM3R197CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const evidence="qa/certification/rdg/evidence/MAT-ARIT-01-R216-successor-selection.json";
type Signal = {exact:string[];compound:string[]};
type Receipt = {id:string;selection_path:string;predecessor_sha256:string;candidate_sha256:string;objective_ids:string[];mode:string;level:string;family:string;semantic_status:string;unresolved:unknown[];local_contextual:Signal;bilateral_contextual:Signal;appearances:number;max_family:number};
type SelectionItem = {id:string;content_sha256:string;objective_ids:string[];[key:string]:unknown};
function propose(e=read(evidence)){
 if(e.authority!=="OBSERVED_SUCCESSOR_IDENTITY_AND_DISTRIBUTION_NO_PASS"||e.source.run!==46874155375||e.source.job!==143435828586||e.source.conclusion!=="success"||e.records.length!==11||e.new_pass!==0)throw Error("source provenance");
 const f=read("qa/certification/rdg/continuity-v210.json").fronts[0];
 const old=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m))),next=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m)));
 const reviewed=new Map<string,Receipt>((e.records as Receipt[]).map(r=>[r.id,r]));
 if(reviewed.size!==11)throw Error("duplicate receipt");
 const pass=new Map<string,string>();
 for(const p of f.ledger_paths)for(const r of read(p).records)if(r.semantic_status==="PASS_SEMANTIC"){if(pass.has(r.id))throw Error("duplicate pass");pass.set(r.id,r.content_hash);}
 const seen=new Set<string>();
 const projected=f.selection_paths.map((path:string)=>{
  const m=read(path);
  return {path,manifest:{...m,items:(m.items as SelectionItem[]).map(v=>{
   const r=reviewed.get(v.id);const index=old.findIndex(q=>q.id===v.id);
   if(index<0||sha(old[index])!==v.content_sha256||next[index].id!==v.id||seen.has(v.id))throw Error("selection identity "+v.id);
   seen.add(v.id);
   if(!r){if(pass.get(v.id)!==v.content_sha256||sha(next[index])!==v.content_sha256)throw Error("preserve PASS "+v.id);return v;}
   if(pass.has(v.id)||r.selection_path!==path||r.predecessor_sha256!==v.content_sha256||r.candidate_sha256!==sha(next[index])||JSON.stringify(r.objective_ids)!==JSON.stringify(v.objective_ids)||r.mode!==next[index].mode||r.level!==next[index].level||r.family!==next[index].operation||r.semantic_status!=="REVIEW"||r.unresolved.length||r.local_contextual.exact.length||r.local_contextual.compound.length||r.bilateral_contextual.exact.length||r.bilateral_contextual.compound.length||r.appearances<=0||r.max_family>3||evaluateVisibleB(next[index]).status!=="VERIFIED")throw Error("successor receipt "+v.id);
   return {...v,content_sha256:r.candidate_sha256};
  })}};
 });
 if(seen.size!==450||pass.size!==439)throw Error("incomplete cohort");
 return {f,projected};
}
it("R216 projects all nine native manifests with 11 exact successors and preserves 439 PASS",async()=>{
 const {f,projected}=propose();
 const overrides=new Map(projected.map((p: {path:string;manifest:unknown})=>[p.path,Buffer.from(JSON.stringify(p.manifest))]));
 const readProjected=(p:string)=>overrides.get(p)??readFileSync(p);
 const idx=await loadFront(f,readProjected);
 // Existing production inventory deliberately remains old: new hashes must revalidate.
 expect(idx.counts.registered_pass).toBe(439);
 expect(idx.counts.reusable).toBe(439);
 expect(projected.flatMap((p: {manifest:{items:SelectionItem[]}})=>p.manifest.items)).toHaveLength(450);
 console.log("ADM_R216_OPERATIONS_SELECTION "+JSON.stringify({preserved:439,successors:11,manifests:9,new_pass:0}));
},120000);
it("R216 rejects successor hash drift and contextual duplicate before promotion",()=>{
 const e=read(evidence);e.records[0].candidate_sha256="0".repeat(64);expect(()=>propose(e)).toThrow(/successor receipt/);
 const c=read(evidence);c.records[0].bilateral_contextual.exact.push("duplicate");expect(()=>propose(c)).toThrow(/successor receipt/);
});
