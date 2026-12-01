import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR59Candidate} from "@/lib/math-operations-r59-candidate";
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
it("R59: exactly 51 pending IDs receive a third decision, preserving both other judgments and their truth",()=>{
 const front=JSON.parse(readFileSync("qa/certification/rdg/continuity-v80.json","utf8")).fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const pass=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>JSON.parse(readFileSync(p,"utf8")).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const changed=[];
 for(const q of bank){
  const v=repairOperationR59Candidate(q);
  if(pass.has(q.id))expect(sha(v)).toBe(pass.get(q.id));
  if(v===q)continue;
  changed.push(q.id);
  expect(v.assertions.map(a=>a.truth)).toEqual(q.assertions.map(a=>a.truth));
  const differences=v.assertions.filter((a,i)=>a.text!==q.assertions[i].text);
  expect(differences).toHaveLength(1);
  expect(v.assertions.filter(a=>/^El resultado (solicitado|correcto|de la situación o expresión) es /.test(a.text))).toHaveLength(1);
  expect(v.assertionExplanations?.[differences[0].text]).toBeTruthy();
  expect(v.prompt).toBe(q.prompt);
  expect(v.expected).toBe(q.expected);
 }
 expect(changed).toHaveLength(51);
 expect(new Set(changed).size).toBe(51);
 console.log("R59_CANDIDATES "+JSON.stringify({changed,registered_preserved:pass.size,semantic_pass:0}));
});
