import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3PublishedPool,mathM3CurrentPool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {R114_SELECTION} from "@/lib/math-operations-r114-activation";
// @ts-expect-error native JS index
import {loadFront,loadRepairGroups,prioritizePending} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS assembler
import {assembleDossiers,operationsR113Receipts} from "../../qa/certification/rdg/adjudication.mjs";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R114 activates exactly five real reviewed hashes, preserves 281 PASS and queues five native admissions",async()=>{
 const old=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3PublishedPool("Aritmética","Operaciones",l,m)));
 const live=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3CurrentPool("Aritmética","Operaciones",l,m)));
 expect(live).toHaveLength(450);const changed=live.filter((q,i)=>hash(q)!==hash(old[i]));
 expect(changed.map(q=>q.id).sort()).toEqual(R114_SELECTION.map(q=>q.id).sort());
 for(const s of R114_SELECTION){expect(hash(old.find(q=>q.id===s.id))).toBe(s.previous_sha256);expect(hash(live.find(q=>q.id===s.id))).toBe(s.candidate_sha256);}
 const f=read("qa/certification/rdg/continuity-v114.json").fronts[0];
 const index=await loadFront(f);
 expect(index.counts).toEqual({selected:450,registered_pass:281,reusable:281,revalidation:0,review:169,new_pass:0});
 const ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.9",dependencies:read(f.contract_path).dependency_hashes};
 const d=assembleDossiers(index,operationsR113Receipts(ctx),ctx);
 expect(d.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(5);
 const queue=prioritizePending(index,loadRepairGroups(f));
 for(const s of R114_SELECTION)expect(queue.entries.find((x:{id:string})=>x.id===s.id).action).toBe("ADJUDICAR_SUCESOR");
 expect(d.new_pass).toBe(0);
 console.log("ADM_R114_ACTIVATION "+JSON.stringify({activated:5,eligible:5,preserved:281,new_pass:0}));
});
