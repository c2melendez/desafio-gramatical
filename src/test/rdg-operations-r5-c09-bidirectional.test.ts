import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {expect,it} from "vitest";
import {CHAPTERS,R5_LESSONS,R5_TRANSFER,R5_EXAMPLES} from "@/lib/rdg/operations-r5";
// @ts-expect-error native JS
import {readNativeLedger} from "../../qa/certification/rdg/incremental-index.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const blob=(p:string)=>{const b=readFileSync(p);return createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};
type Admission={id:string;operation:string;objective_ids:string[];semantic_status:string;content_hash:string};
type Selection={id:string;objective_ids:string[];content_sha256:string};
it("C09 R5 verifies both directions of actual 450 native records, including chapter and mixed-objective links",async()=>{
 const m=read("qa/certification/rdg/evidence/MAT-ARIT-01-R5-C09-bidirectional.json");
 expect(m.authority).toBe("R5_C09_LOCAL_MAPPING_CANDIDATE_NO_NEW_PASS");
 expect(m.new_pass).toBe(0);expect(m.c09).toBe("OPEN_PENDING_EXECUTION");
 expect(blob(m.historical_mapping.path)).toBe(m.historical_mapping.git_blob);
 const previous=JSON.parse(readFileSync(m.historical_mapping.path,"utf8").match(/const links:Record<string,string\[\]>=({[\s\S]*?})\s*;/)![1]) as Record<string,string[]>;
 const links=m.links as Record<string,string[]>;
 expect(Object.keys(links).sort()).toEqual(Object.keys(previous).sort());
 for(const [family,nodes] of Object.entries(previous)){
  expect(links[family]).toEqual([...new Set([...nodes,...(m.additions[family]?.nodes??[])])]);
 }
 const nodes=new Map<string,Set<string>>();
 for(const c of CHAPTERS){nodes.set(c.id,new Set([c.id]));for(const title of c.examples){const set=nodes.get(title)??new Set<string>();set.add(c.id);nodes.set(title,set);}}
 for(const q of [...R5_LESSONS,...R5_TRANSFER])nodes.set(q.id,new Set(q.objectiveIds));
 expect(nodes.size).toBe(50);expect(R5_EXAMPLES.every(q=>nodes.has(q.title))).toBe(true);
 const front=read("qa/certification/rdg/continuity-v224.json").fronts.find((f:{block_id:string})=>f.block_id===m.scope);
 const selection:Selection[]=front.selection_paths.flatMap((p:string)=>read(p).items);
 const selected=new Map(selection.map(s=>[s.id,s]));
 const records:Admission[]=(await Promise.all((front.ledger_paths as string[]).map(p=>readNativeLedger(p)))).flatMap(d=>d.records.filter((r:Admission)=>r.semantic_status==="PASS_SEMANTIC"));
 expect(records.length).toBe(450);expect(new Set(records.map(r=>r.id)).size).toBe(450);expect(selected.size).toBe(450);
 const reverse=new Map<string,Set<string>>([...nodes.keys()].map(n=>[n,new Set<string>()]));
 const missing:Array<{id:string;operation:string;objectives:string[]}>=[],counts:Record<string,number>={};
 for(const r of records){
  const s=selected.get(r.id);
  expect(s?.content_sha256,r.id).toBe(r.content_hash);
  expect([...s!.objective_ids].sort()).toEqual([...r.objective_ids].sort());
  const path=links[r.operation]??[],covered=new Set<string>();
  for(const n of path){expect(nodes.has(n),n).toBe(true);reverse.get(n)!.add(r.id);for(const o of nodes.get(n)!)covered.add(o);}
  const gaps=r.objective_ids.filter(o=>!covered.has(o));
  if(gaps.length)missing.push({id:r.id,operation:r.operation,objectives:gaps});
  for(const o of r.objective_ids)counts[o]=(counts[o]??0)+1;
 }
 const unsupported=[...reverse].filter(([,ids])=>!ids.size).map(([n])=>n);
 const summary={authority:"C09_LOCAL_LINKS_EXECUTED_NO_NEW_PASS",scope:m.scope,ids:records.length,nodes:nodes.size,objectives:counts,missing,unsupported,new_pass:0,bilateral:"OPEN"};
 console.log("ADM_R5_C09_BIDIRECTIONAL "+JSON.stringify(summary));
 expect(missing).toEqual([]);expect(unsupported).toEqual([]);
},120000);
