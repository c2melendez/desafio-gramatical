import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {projectR99Activation,R99_SELECTION} from "@/lib/math-operations-r99-activation";
import {verifyMathM3Record} from "@/lib/math-m3-guards";
import {selectOperationsRotation} from "@/lib/operations-rotation";
import {emptyRotation,recordRotation} from "@/lib/rotation";
// @ts-expect-error native independent JS reconciliation
import {reconcileR99Selections} from "../../qa/certification/rdg/reconcile-r99.mjs";
// @ts-expect-error native independent JS index
import {indexEvidence} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error independent exact visible oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
// @ts-expect-error independent causal oracle
import {adjudicateCausalAlternatives} from "../../qa/certification/rdg/review-r95-causal.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
it("R99: reconcile exactly 54 approved-for-projection successors with the native manifests; preserve all 227 certificates",()=>{
 const f=read("qa/certification/rdg/continuity-v80.json").fronts[0],e=read("qa/certification/rdg/evidence/MAT-ARIT-01-R99-adjudicated.json");
 const ledgers=f.ledger_paths.map((path:string)=>({path,data:read(path)}));
 const passed=new Set<string>(ledgers.flatMap((x:{data:{records:{id:string;semantic_status:string}[]}})=>x.data.records).filter((r:{semantic_status:string})=>r.semantic_status==="PASS_SEMANTIC").map((r:{id:string})=>r.id));
 const active=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m))),projected=active.map(projectR99Activation);
 const old=new Map(active.map(q=>[q.id,sha(q)])),future=new Map(projected.map(q=>[q.id,sha(q)])),byId=new Map(projected.map(q=>[q.id,q]));
 expect(R99_SELECTION).toHaveLength(54);expect(passed.size).toBe(227);
 for(const r of R99_SELECTION){const q=byId.get(r.id)!;expect(old.get(r.id)).toBe(r.previous_sha256);expect(sha(q)).toBe(r.candidate_sha256);expect(verifyMathM3Record(q,q.level)).toEqual([]);expect(solveVisiblePrompt(q.prompt).value).toBe(q.expected);expect(adjudicateCausalAlternatives(q).valid).toBe(true);}
 const manifests=f.selection_paths.map((path:string)=>({path,data:read(path)})),reconciled=reconcileR99Selections(manifests,e.records,old,future,passed);
 expect(reconciled.changes).toHaveLength(54);
 const dependencies=read(f.contract_path).dependency_hashes;
 const currentDependencies=Object.fromEntries(Object.keys(dependencies).map(path=>[path,createHash("sha256").update(readFileSync(path)).digest("hex")]));
 expect(currentDependencies).toEqual(dependencies);
 expect(e.sources.local.conclusion).toBe("success");
 const idx=indexEvidence({scope:f.scope,manifests:reconciled.manifests,ledgers,dependencies,currentDependencies,currentItems:future});
 expect(idx.counts).toEqual({selected:450,registered_pass:227,reusable:227,revalidation:0,review:223,new_pass:0});
 for(const id of passed)expect(future.get(id)).toBe(old.get(id));
 const retained=e.records.filter((r:{activation_decision:string})=>r.activation_decision==="REPAIR_BEFORE_ACTIVATION");
 expect(retained).toHaveLength(8);for(const r of retained)expect(future.get(r.id)).toBe(old.get(r.id));
 const tampered=e.records.map((r:{id:string;candidate_sha256:string})=>r.id===R99_SELECTION[0].id?{...r,candidate_sha256:"0".repeat(64)}:r);
 expect(()=>reconcileR99Selections(manifests,tampered,old,future,passed)).toThrow();
 let sessions=0;for(const level of MATH_LEVELS)for(const mode of MATH_MODES){const pool=projected.filter(q=>q.level===level&&q.mode===mode);for(let seed=1;seed<=12;seed++){let n=seed,h=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};for(let s=0;s<8;s++){const chosen=selectOperationsRotation(pool,h,10,random);expect(chosen.length).toBe(10);for(const q of chosen)h=recordRotation(h,q.id,s%2===0);sessions++;}}}
 expect(sessions).toBe(864);
 console.log("R99_ACTIVATION_RECONCILIATION "+JSON.stringify({reviewed:e.records.length,eligible:reconciled.changes.length,repair:retained.length,selected:idx.counts.selected,preserved:idx.counts.reusable,revalidation:idx.counts.revalidation,sessions,new_pass:0,publication_authorized:false}));
},120000);
