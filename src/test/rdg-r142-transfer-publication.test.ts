import {r142HistoricalDependency} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
import {buildCellCandidateDossiers} from "../../qa/certification/rdg/cell-r185-adjudication";
import {expect,it} from "vitest";import {createHash} from "node:crypto";import {readFileSync} from "node:fs";import {REVIEW_CANDIDATE_ROUTES} from "@/lib/rdg/reading-cell-candidates";
const sha=(s:unknown)=>createHash("sha256").update(JSON.stringify(s)).digest("hex"),blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
it("R142 publication candidate binds all seven transfers and both prior plans to executed R140 evidence",()=>{const e=JSON.parse(readFileSync("qa/certification/rdg/evidence/R142-reading-cell-publication-candidate.json","utf8"));expect(e.authority).toBe("P1_PUBLICATION_CANDIDATE_NO_RDG_READY");expect(e.source.run).toBe(46792905972);expect(e.source.conclusion).toBe("success");for(const [path,h] of Object.entries(e.git_blob_dependencies)){const revised=e.research_revision_r151?.current_plan_blobs?.[path];if(revised){expect(e.research_revision_r151.authority).toBe("DIDACTIC_PLAN_REVISION_NO_RDG_READY");expect(e.research_revision_r151.prior_plan_blobs[path]).toBe(h);expect(path.startsWith("qa/certification/rdg/plans/")).toBe(true);}const expected=revised??h;expect(blob(r142HistoricalDependency(path,expected,readFileSync(path)))).toBe(expected);}const tasks=REVIEW_CANDIDATE_ROUTES.flatMap(r=>r.transfer);expect(tasks).toHaveLength(7);expect(e.records).toHaveLength(7);for(const t of tasks){const row=e.records.find((x:{id:string})=>x.id===t.id);expect(row.content_hash).toBe(sha(t));expect(row.exact_local).toEqual([]);expect(row.exact_bilateral).toEqual([]);expect(row.near_local).toEqual([]);expect(row.near_bilateral).toEqual([]);}console.log("ADM_R142_TRANSFER_BOUND "+JSON.stringify({routes:2,transfers:7,rdg_ready:false,new_pass:0}));});
it("R204 binds current transfer and exact 375 eligible candidates to the successful bilateral comparison",()=>{
 const e=JSON.parse(readFileSync("qa/certification/rdg/evidence/R142-reading-cell-publication-candidate.json","utf8")).r204_current_bilateral;
 expect(e.authority).toBe("CURRENT_SCREEN_NO_RDG_READY_NO_PASS");expect(e.source).toMatchObject({repository:"c2melendez/academia-paa-phuma",run:46874155375,job:143435828586,conclusion:"success",play_checkout:e.render_observation.commit});
 expect(e.sim_live).toBe(1289);expect(e.cell_records).toHaveLength(450);expect(new Set(e.cell_records.map((r:{id:string})=>r.id)).size).toBe(450);
 const no=(v:{exact:string[],compound:string[],near:unknown[]})=>{expect(v.exact).toEqual([]);expect(v.compound).toEqual([]);expect(v.near).toEqual([]);};
 const tasks=REVIEW_CANDIDATE_ROUTES.flatMap(r=>r.transfer);expect(e.transfers).toHaveLength(tasks.length);
 for(const task of tasks){const r=e.transfers.find((x:{id:string})=>x.id===task.id);expect(r.hash).toBe(sha(task));no(r.local);no(r.bilateral);}
 const d=buildCellCandidateDossiers();expect(d.new_pass).toBe(0);expect(d.activation_authorized).toBe(false);
 for(const v of d.records){const r=e.cell_records.find((x:{id:string})=>x.id===v.id);expect(r.hash).toBe(v.candidate_sha256);no(r.reserved);no(r.bilateral);}
 const eligible=d.records.filter(x=>x.pending.length===0).map(x=>({id:x.id,hash:x.candidate_sha256,objective_ids:x.objectives}));
 expect(eligible).toHaveLength(375);expect(e.eligible).toEqual(eligible);
 console.log("ADM_R204_RDG_CURRENT "+JSON.stringify({transfers:tasks.length,cell:450,eligible:375,rdg_ready:false,new_pass:0}));
},120000);
