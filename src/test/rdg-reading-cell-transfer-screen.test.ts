import {expect,it} from "vitest";
import {LEVELS,type Mode} from "@/lib/grammar";
import {readingPool} from "@/lib/reading";
import {scienceM3Pool} from "@/lib/science-m3";
import {CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";
import {MAIN_IDEA_REVIEW} from "@/lib/rdg/main-idea-review";
import {createHash} from "node:crypto";
const modes:Mode[]=["clasificar","quiz","construir"];
const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/[“”«»]/g,'"').replace(/\s+/g," ").trim();
const hash=(s:string)=>createHash("sha256").update(norm(s)).digest("hex");
const visible=(q:unknown)=>{const r=q as Record<string,unknown>;return ["prompt","passage","question"].flatMap(k=>typeof r[k]==="string"?[r[k] as string]:[]).filter(Boolean);};
it("R70: local exact stimulus screen on two real game pools, not semantic adjudication",()=>{
 const pools=[LEVELS.flatMap(l=>modes.flatMap(m=>readingPool(l,"Idea principal",m))),LEVELS.flatMap(l=>modes.flatMap(m=>scienceM3Pool("Biología","Célula",l,m)))];
 for(const [i,route] of [MAIN_IDEA_REVIEW,CELULA_ROUTE].entries()){
  const bank=pools[i];expect(bank.length).toBeGreaterThan(0);
  const map=new Map<string,Set<string>>();
  for(const q of bank)for(const t of visible(q)){const h=hash(t);if(!map.has(h))map.set(h,new Set());map.get(h)!.add(q.id);}
  expect(map.size).toBeGreaterThan(0);
  const records=route.transfer.map(t=>({id:t.id,stimulus_sha256:hash(t.prompt),exact_local_matches:[...(map.get(hash(t.prompt))??[])],guided_exact_matches:route.lessons.filter(a=>hash(a.prompt)===hash(t.prompt)).map(a=>a.id)}));
  expect(records.every(r=>r.exact_local_matches.length===0&&r.guided_exact_matches.length===0)).toBe(true);
  console.log("R70_REVIEW_TRANSFER_SCREEN "+JSON.stringify({route:route.id,bank_records:bank.length,visible_hashes:map.size,records,authority:"EXACT_LOCAL_SCREEN_ONLY",semantic_status:"REVIEW",bilateral:"PENDING",rdg_ready:false}));
 }
});
