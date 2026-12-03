import {createHash} from "node:crypto";
import {expect,it} from "vitest";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR212Repairs} from "@/lib/science-cell-r212-c-repair";
import {scienceR205LivePool} from "@/lib/science-cell-r205-activation";
import selection from "../../qa/certification/rdg/selections/NATURALES-01-R205.json";
import proposal from "../../qa/certification/rdg/evidence/NATURALES-01-R226-construction-proposal.json";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R226 joins actual 75 repaired candidates and G/H receipts without changing current 375",()=>{
 const repairs=SCIENCE_LEVELS.flatMap(cellR212Repairs),by=new Map(proposal.records.map(x=>[x.id,x]));
 const active=new Map(selection.items.map(x=>[x.id,x.content_sha256]));
 expect(repairs.length).toBe(75);expect(by.size).toBe(75);
 expect(proposal.authority).toBe("PREPARED_CANDIDATE_ONLY_NO_PASS");
 for(const r of repairs){
  const e=by.get(r.id)!;expect(e).toBeDefined();expect(active.has(r.id)).toBe(false);
  expect(hash(r.successor)).toBe(e.content_hash);expect(hash(r.predecessor)).toBe(e.predecessor_hash);
  expect(r.semantic_status).toBe("REVIEW");expect(e.decision).toBe("REVIEW");
  expect(e.G.held).toBe(0);expect(e.H.paths).toBe(16);
  expect(e.H.focus&&e.H.one_score&&e.H.no_early_feedback&&e.H.continuation).toBe(true);
 }
 const live=SCIENCE_LEVELS.flatMap(l=>(["clasificar","quiz","construir"] as const).flatMap(m=>scienceR205LivePool("Biología","Célula",l,m)));
 expect(live).toHaveLength(450);expect(new Set(live.map(q=>q.id)).size).toBe(450);
 expect(live.filter(q=>active.has(q.id)).every(q=>hash(q)===active.get(q.id))).toBe(true);
 expect(proposal.summary.new_pass).toBe(0);expect(proposal.summary.activated).toBe(0);
 console.log("ADM_R226_PREPARED "+JSON.stringify({existing:375,proposed:75,paths:1200,new_pass:0,activated:0}));
});
