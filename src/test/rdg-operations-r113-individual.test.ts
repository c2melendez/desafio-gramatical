import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3PublishedPool} from "@/lib/math-m3";
import {repairOperationR101Candidate,R101_IDS} from "@/lib/math-operations-r101-candidate";
// @ts-expect-error existing native JS assembler
import {assembleDossiers,operationsR113Receipts} from "../../qa/certification/rdg/adjudication.mjs";
// @ts-expect-error existing independent oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R113 maps 64 individual receipts to exact candidate hashes, rejects predecessor and holds three F repairs",()=>{
 const evidence=read("qa/certification/rdg/evidence/MAT-ARIT-01-R113-R101-individual.json"),front=read("qa/certification/rdg/continuity-v107.json").fronts[0];
 const context={scope:"MAT-ARIT-01",repository:"c2melendez/desafio-gramatical",criteria_revision:"7.9",dependencies:read(front.contract_path).dependency_hashes};
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3PublishedPool("Aritmética","Operaciones",l,m)));
 const certified=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC").map((q:{id:string;content_hash:string})=>[q.id,q.content_hash]));
 expect(certified.size).toBe(281);
 for(const q of bank)if(certified.has(q.id))expect(hash(q)).toBe(certified.get(q.id));
 const originals=bank.filter(q=>R101_IDS.includes(q.id)),candidates=originals.map(repairOperationR101Candidate);
 expect(candidates).toHaveLength(8);
 for(const q of candidates){const row=evidence.records.find((r:{id:string})=>r.id===q.id);expect(hash(q)).toBe(row.content_sha256);expect(q.prompt).toBe(row.prompt);expect(solveVisiblePrompt(q.prompt).value).toBe(row.key);expect(q.expected).toBe(row.key);expect(certified.has(q.id)).toBe(false);}
 const index=(rows:typeof originals)=>({entries:rows.map(q=>({id:q.id,content_sha256:hash(q),live_content_sha256:hash(q),queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]}))});
 const receipts=operationsR113Receipts(context);expect(receipts).toHaveLength(64);
 const before=assembleDossiers(index(originals),receipts,context);expect(before.counts.COMPLETE_CRITERIA).toBe(8);
 expect(before.records.every((r:{stale_receipts:unknown[]})=>r.stale_receipts.length===8)).toBe(true);
 const projected=assembleDossiers(index(candidates),receipts,context);
 expect(projected.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(5);expect(projected.counts.REPAIR).toBe(3);
 expect(projected.records.every((r:{semantic_status:string})=>r.semantic_status==="REVIEW")).toBe(true);
 expect(projected.new_pass).toBe(0);expect(projected.publication_authorized).toBe(false);
 const altered=assembleDossiers(index(candidates.map((q,i)=>i===0?{...q,prompt:q.prompt+"?"}:q)),receipts,context);
 expect(altered.records.find((r:{id:string})=>r.id===candidates[0].id).stale_receipts).toHaveLength(8);
 console.log("ADM_R113_INDIVIDUAL "+JSON.stringify({reviewed:8,receipts:64,eligible_projected:5,repair:3,preserved:certified.size,new_pass:0}));
});
