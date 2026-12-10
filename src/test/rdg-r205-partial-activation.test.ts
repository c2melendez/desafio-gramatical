import {expect,it} from "vitest";import {readFileSync} from "node:fs";import {createHash} from "node:crypto";import {scienceR205LivePool} from "@/lib/science-cell-r205-activation";import {scienceM3Pool} from "@/lib/science-m3";import {SCIENCE_LEVELS,SCIENCE_MODES} from "@/lib/science-m1";import {buildCellCandidateDossiers} from "../../qa/certification/rdg/cell-r185-adjudication";
// @ts-expect-error native JS
import {selectFrozen} from "../../qa/certification/select-frozen.mjs";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
import {scopedReviewDependency} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8")),sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(q:unknown)=>sha(JSON.stringify(q));
it("R205 proves RDG dependencies and activates only 375 exact eligible successors",async()=>{
 const state=read("qa/certification/rdg/continuity-v205.json"),f=state.fronts.find((x:{block_id:string})=>x.block_id==="NATURALES-01"),m=read(f.selection_paths[0]),d=buildCellCandidateDossiers(),approved=d.records.filter(x=>x.pending.length===0);
 for(const front of state.fronts.filter((x:{block_id:string})=>x.block_id!=="MAT-ARIT-01")){const c=read(front.contract_path);expect(c.status).toBe("RDG_READY");expect(c.gate_evidence.tested_sha).toBe(c.gate_evidence.render_sha);expect(c.gate_evidence.ci).toBe("SUCCESS");for(const [path,digest] of Object.entries(c.dependency_hashes))expect(sha(scopedReviewDependency(front.block_id,path,digest))).toBe(digest);}
 const order=SCIENCE_LEVELS.flatMap(level=>SCIENCE_MODES.flatMap(mode=>scienceR205LivePool("Biología","Célula",level,mode).map(item=>({item,row:{...f.scope,mode,level}}))));const old=SCIENCE_LEVELS.flatMap(level=>SCIENCE_MODES.flatMap(mode=>scienceM3Pool("Biología","Célula",level,mode)));
 expect(order).toHaveLength(450);expect(m.items).toEqual(approved.map(x=>({id:x.id,content_sha256:x.candidate_sha256,objective_ids:x.objectives})));expect(selectFrozen(order,m,hash)).toHaveLength(375);
 const byId=new Map(m.items.map((x:{id:string,content_sha256:string})=>[x.id,x.content_sha256]));for(const [i,v] of order.entries()){expect(v.item.id).toBe(old[i].id);if(byId.has(v.item.id))expect(hash(v.item)).toBe(byId.get(v.item.id));else expect(hash(v.item)).toBe(hash(old[i]));}
 expect(order.filter((v,i)=>hash(v.item)!==hash(old[i]))).toHaveLength(375);const index=await loadFront(f);expect(index.counts).toEqual({selected:375,registered_pass:0,reusable:0,revalidation:0,review:375,new_pass:0});expect(f.c09).toBe("OPEN");expect(d.new_pass).toBe(0);console.log("ADM_R205_ACTIVE "+JSON.stringify({activated:375,preserved_draft:75,rdg_routes:2,new_pass:0,c09:"OPEN"}));
},120000);
