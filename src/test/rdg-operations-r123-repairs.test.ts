import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3CurrentPool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR123Candidate,R123_IDS} from "@/lib/math-operations-r123-candidate";
// @ts-expect-error independent native oracle
import {evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const hash=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
it("R123: entire R91 cohort, unique symbolic structures, independent exact truth and 286 preserved hashes",()=>{
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3CurrentPool("Aritmética","Operaciones",l,m))),next=bank.map(repairOperationR123Candidate);
 const f=read("qa/certification/rdg/continuity-v117.json").fronts[0],pass=new Map<string,string>(f.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 expect(pass.size).toBe(286);for(const q of next)if(pass.has(q.id))expect(hash(q)).toBe(pass.get(q.id));
 const changed=next.filter((q,i)=>hash(q)!==hash(bank[i]));expect(changed).toHaveLength(15);expect(changed.map(q=>q.id).sort()).toEqual(R123_IDS.slice().sort());
 const shapes=new Set<string>();let checked=0;
 for(const q of changed){const previous=bank.find(x=>x.id===q.id)!;expect(q.prompt).toBe(previous.prompt);expect(q.expected).toBe(previous.expected);expect(q.assertions.map(x=>x.truth)).toEqual(previous.assertions.map(x=>x.truth));expect(pass.has(q.id)).toBe(false);
 for(const a of q.assertions){const m=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(a.text);if(!m)continue;
 const shape=m[1].replace(/\d+/g,"#");expect(shapes.has(shape)).toBe(false);shapes.add(shape);
 const vals=[-3n,0n,1n,2n,7n].map(n=>{const l=evaluateVisibleExpression(m[1],[n,1n]),r=evaluateVisibleExpression(m[2],[n,1n]);return l[0]*r[1]-r[0]*l[1]});
 expect(vals.every(x=>x===0n)).toBe(a.truth);
 expect(q.assertionExplanations?.[a.text]?.length).toBeGreaterThan(50);checked++;}
 console.log("ADM_R123_ID "+JSON.stringify({id:q.id,hash:hash(q),assertions:q.assertions.map(a=>a.text),semantic_status:"REVIEW"}));}
 expect(checked).toBe(12);expect(shapes.size).toBe(12);console.log("ADM_R123_REPAIR "+JSON.stringify({repaired:15,distinct_structures:12,feedback_repairs:3,preserved:286,new_pass:0}));
});
