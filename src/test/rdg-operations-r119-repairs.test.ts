import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3CurrentPool} from "@/lib/math-m3";
import {R119_IDS,repairOperationR119Candidate} from "@/lib/math-operations-r119-candidate";
// @ts-expect-error native independent oracle
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R119 repairs every R113 insufficient F item, preserves 286 native records and independently reconstructs three keys and six decisions each",()=>{
 const e=read("qa/certification/rdg/evidence/MAT-ARIT-01-R113-R101-individual.json");
 expect(R119_IDS.slice().sort()).toEqual(e.records.filter((x:{activation_decision:string})=>x.activation_decision==="REPAIR_F").map((x:{id:string})=>x.id).sort());
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3CurrentPool("Aritmética","Operaciones",l,m))),projected=bank.map(repairOperationR119Candidate);
 const front=read("qa/certification/rdg/continuity-v117.json").fronts[0],pass=new Map(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 expect(pass.size).toBe(286);
 for(const q of projected)if(pass.has(q.id))expect(hash(q)).toBe(pass.get(q.id));
 const changed=projected.filter((q,i)=>hash(q)!==hash(bank[i]));expect(changed.length).toBe(3);
 const expected=[{key:15,mid:6*7+4*2,wrong:[(80-(6*7-4*2))/2,(80-50)/6,80-50],stepWrong:[34,42,8]},{key:11,mid:18-2*6,wrong:[(72-30)/6,(72-6)/(4-2),72-6],stepWrong:[30,-12,18]},{key:42,mid:(14-8)-4,wrong:[(30-54)/2,30+54,(30+54)/6],stepWrong:[10,-2,6]}];
 for(const q of changed){const x=expected[R119_IDS.indexOf(q.id)];expect(solveVisiblePrompt(q.prompt).value).toBe(String(x.key));expect(q.expected).toBe(String(x.key));expect(q.steps[0].choices[q.steps[0].answerIndex]).toBe(String(x.mid));expect(Object.keys(q.optionExplanations??{}).sort()).toEqual(x.wrong.map(String).sort());expect(Object.keys(q.stepOptionExplanations??{}).sort()).toEqual(x.stepWrong.map(String).sort());expect(pass.has(q.id)).toBe(false);console.log("ADM_R119_ID "+JSON.stringify({id:q.id,hash:hash(q),prompt:q.prompt,key:q.expected,step:String(x.mid),semantic_status:"REVIEW"}));}
 expect(new Set(changed.map(q=>q.prompt)).size).toBe(3);console.log("ADM_R119_REPAIRS "+JSON.stringify({repaired:3,preserved:286,new_pass:0}));
});
