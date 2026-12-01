import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3R50ActivationPool,mathM3Pool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES,MATH_TOPICS} from "@/lib/math-m1";
import {verifyMathM3Cell} from "@/lib/math-m3-guards";
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R56 activates exactly 46 replacements, preserves all other math content and matches live selections",()=>{
 const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const oldLedger=load("qa/certification/rdg/evidence/MAT-ARIT-01-R46-pass.json").records;
 const candidate=new Map<string,string>(oldLedger.map((q:{id:string;content_hash:string})=>[q.id,q.content_hash]));
 const changed=new Set<string>(),live=new Map<string,string>();
 for(const t of MATH_TOPICS)for(const s of t.subtopics)for(const l of MATH_LEVELS)for(const m of MATH_MODES){
  const old=mathM3Pool(t.name,s,l,m),next=mathM3R50ActivationPool(t.name,s,l,m);
  expect(next.length).toBe(old.length);expect(verifyMathM3Cell(next,l)).toEqual([]);
  for(let i=0;i<old.length;i++){expect(next[i].id).toBe(old[i].id);const h=sha(next[i]);
   if(h!==sha(old[i])){expect(candidate.get(next[i].id)).toBe(h);changed.add(next[i].id);}
   if(s==="Operaciones")live.set(next[i].id,h);
  }
 }
 expect(changed.size).toBe(46);expect(live.size).toBe(450);
 const selections=(front.r64_previous_selection_paths??front.selection_paths).flatMap((p:string)=>load(p).items);
 expect(selections).toHaveLength(450);
 expect(new Set(selections.map((x:{id:string})=>x.id)).size).toBe(450);
 for(const x of selections)expect(live.get(x.id)).toBe(x.content_sha256);
 const historicalPaths=[...front.r60_prior_ledger_paths,"qa/certification/rdg/evidence/MAT-ARIT-01-R60-pass.json"];
 const passes=historicalPaths.flatMap((p:string)=>load(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC");
 expect(passes).toHaveLength(193);expect(new Set(passes.map((x:{id:string})=>x.id)).size).toBe(193);
 for(const x of passes)expect(live.get(x.id)).toBe(x.content_hash);
},90000);
