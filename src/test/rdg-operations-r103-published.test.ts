import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool,mathM3PublishedPool} from "@/lib/math-m3";
import {selectOperationsRotation,visibleDecisionFamily} from "@/lib/operations-rotation";
import {emptyRotation,recordRotation} from "@/lib/rotation";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
// @ts-expect-error independent native index
import {indexEvidence} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native A-H assembler
import {assembleDossiers,operationsR99Receipts} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error independent visible oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=(s:string)=>s.normalize("NFKC").replace(/[−–—]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"");
it("R103: exact published pool, immutable manifests and 54 native individual A-H submissions",()=>{
 const f=read("qa/certification/rdg/continuity-v103.json").fronts[0],e=read(f.r99_selection_path);
 const old=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const current=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3PublishedPool("Aritmética","Operaciones",l,m)));
 const changed=current.filter((q,i)=>sha(q)!==sha(old[i]));
 expect(changed).toHaveLength(54);expect(current).toHaveLength(450);
 const eligible=e.records.filter((x:{activation_decision:string})=>x.activation_decision==="ELIGIBLE_PENDING_FULL_CI_AND_PUBLICATION");
 expect(changed.map(q=>q.id).sort()).toEqual(eligible.map((x:{id:string})=>x.id).sort());
 const dependencies=read(f.contract_path).dependency_hashes;
 const currentDependencies=Object.fromEntries(Object.keys(dependencies).map(p=>[p,createHash("sha256").update(readFileSync(p)).digest("hex")]));
 const index=indexEvidence({scope:f.scope,manifests:f.selection_paths.map((path:string)=>({path,data:read(path)})),ledgers:f.ledger_paths.map((path:string)=>({path,data:read(path)})),dependencies,currentDependencies,currentItems:new Map(current.map(q=>[q.id,sha(q)]))});
 expect(index.counts).toEqual({selected:450,registered_pass:227,reusable:227,revalidation:0,review:223,new_pass:0});
 const context={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.9",dependencies};
 const receipts=operationsR99Receipts(context),d=assembleDossiers(index,receipts,context);
 expect(receipts).toHaveLength(432);expect(d.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(54);
 expect(d.records.filter((x:{decision:string})=>x.decision==="SUBMIT_NATIVE_ADJUDICATION").map((x:{id:string})=>x.id).sort()).toEqual(changed.map(q=>q.id).sort());
 for(const q of changed){
  expect(solveVisiblePrompt(q.prompt).value).toBe(q.expected);
  expect(current.filter(x=>x.id!==q.id&&norm(x.prompt)===norm(q.prompt))).toHaveLength(0);
  expect([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].filter(x=>norm(x.prompt)===norm(q.prompt))).toHaveLength(0);
 }
 let sessions=0;const appearances=new Set<string>();
 for(const l of MATH_LEVELS)for(const m of MATH_MODES){
  const pool=mathM3PublishedPool("Aritmética","Operaciones",l,m);
  for(let seed=1;seed<=12;seed++){let n=seed,h=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}; 
   for(let s=0;s<8;s++){const chosen=selectOperationsRotation(pool,h,10,random);expect(chosen).toHaveLength(10);expect(new Set(chosen.map(q=>q.id)).size).toBe(10);
    const families=new Map<string,number>(),visible=new Map<string,number>();
    for(const q of chosen){appearances.add(q.id);families.set(q.operation!,1+(families.get(q.operation!)??0));const v=visibleDecisionFamily(q);if(v)visible.set(v,1+(visible.get(v)??0));h=recordRotation(h,q.id,s%2===0);}
    expect(Math.max(...families.values())).toBeLessThanOrEqual(3);expect(Math.max(0,...visible.values())).toBeLessThanOrEqual(3);sessions++;
   }
  }
 }
 expect(sessions).toBe(864);expect(changed.every(q=>appearances.has(q.id))).toBe(true);
 console.log("R103_NATIVE "+JSON.stringify({activated:changed.length,receipts:receipts.length,native_submissions:d.counts.SUBMIT_NATIVE_ADJUDICATION,preserved:index.counts.reusable,sessions,new_pass:0}));
},120000);
