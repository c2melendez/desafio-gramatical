import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {assembleDossiers} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error native JS
import {executeOperationsB} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {operationsR223Receipts} from "../../qa/certification/rdg/operations-r223-adjudication.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R223 exact native dossiers; independent B and individual A,C,D,E,F,G,H; no automatic admission",async()=>{
 const f=read("qa/certification/rdg/continuity-v222.json").fronts[0],idx=await loadFront(f),models=new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m))).map(q=>[q.id,q]));
 const ctx={scope:f.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.10",dependencies:read(f.contract_path).dependency_hashes};
 const initial=assembleDossiers(idx,[],ctx),b=executeOperationsB(idx,models,initial,ctx),receipts=operationsR223Receipts(idx,models,ctx),d=assembleDossiers(idx,[...b.receipts,...receipts],ctx);
 expect(b.counts.verified).toBe(11);expect(d.counts.PRESERVE_NATIVE_LEDGER).toBe(439);expect(d.new_pass).toBe(0);
 for(const row of d.records.filter((x:{native_queue:string})=>x.native_queue==="REVISION_SEMANTICA"))console.log("ADM_R223_ID "+JSON.stringify({id:row.id,hash:row.content_sha256,decision:row.decision,pending:row.pending,criteria:row.criteria,model:models.get(row.id)}));
 console.log("ADM_R223 "+JSON.stringify({prior:439,candidates:11,ready:d.counts.SUBMIT_NATIVE_ADJUDICATION,counts:d.counts,new_pass:0}));
 const id=read("qa/certification/rdg/evidence/MAT-ARIT-01-R223-individual-review.json").records[0].id;
 const changed=new Map(models);changed.set(id,{...models.get(id)!,prompt:"alterado"});expect(()=>operationsR223Receipts(idx,changed,ctx)).toThrow(/changed identity/);
},120000);
