import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {expect,it} from "vitest";
// @ts-expect-error native JS
import {assertRdgContract} from "../../qa/certification/select-frozen.mjs";
// @ts-expect-error native JS
import {currentCheckpoint} from "../../qa/certification/rdg/incremental-index.mjs";
import {scopedReviewDependency} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
it("R5 successor contract binds published route and local C09, without rewriting historical R4 selections",()=>{
 const c=read("qa/certification/rdg/contracts/MAT-ARIT-01-R5.json"),prev=read(c.historical_selection_contract);
 expect(assertRdgContract({subtopic_scope:c.subtopic_scope,rdg_contract:c})).toEqual(c);
 expect(c.revision).toBe("5");expect(c.objective_ids).toEqual(prev.objective_ids);
 expect(c.route_sha256).toBe(sha(c.route_path));expect(c.data_sha256).toBe(sha(c.data_path));expect(c.plan_sha256).toBe(prev.plan_sha256);
 for(const [p,h] of Object.entries(c.dependency_hashes))expect(createHash("sha256").update(scopedReviewDependency(c.block_id,p,h)).digest("hex"),p).toBe(h);
 const g=c.gate_evidence;expect(g.tested_sha).toBe("5c72493596826ef43acc60d3c76d3f7a19941f33");expect(g.render_sha).toBe(g.tested_sha);
 expect(g).toMatchObject({ci_run:47055621591,ci:"SUCCESS",render:"LIVE",local_c09:{ids:450,nodes:50,missing:[],unsupported:[]},new_pass:0});
 const active=currentCheckpoint().fronts.find((x:{block_id:string})=>x.block_id===c.block_id);
 expect(active.contract_path).toBe(c.historical_selection_contract);expect(active.registered_pass).toBe(450);
 expect(c.c09_local).toBe("PASS");expect(c.c09_integral).toBe("OPEN");
 expect(c.teacher_status).toBe("PENDING");expect(c.empirical_status).toBe("NOT_RUN");
 console.log("ADM_R5_NATIVE_READY "+JSON.stringify({revision:c.revision,status:c.status,local_c09:c.c09_local,integral:c.c09_integral,historical_pass:450,new_pass:0}));
});
