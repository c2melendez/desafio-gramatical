import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR63Candidate} from "@/lib/math-operations-r63-candidate";
import {repairOperationR91Candidate} from "@/lib/math-operations-r91-candidate";
import {repairOperationR93Candidate} from "@/lib/math-operations-r93-candidate";
import {selectOperationsRotation,visibleDecisionFamily} from "@/lib/operations-rotation";
import {emptyRotation,recordRotation} from "@/lib/rotation";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
// @ts-expect-error independent visible expression solver
import {solveVisiblePrompt} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const norm=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[−–—]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\[/g,"(").replace(/\]/g,")").replace(/\s+/g,"");
const atoms=(s:string)=>(norm(s).match(/[\d□()+*/\-√=]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/=\-]/.test(x)&&x.replace(/\D/g,"").length>=2);
const shape=(s:string)=>s.replace(/\d+/g,"#");
type Q=ReturnType<typeof mathM3ActivePool>[number];
const fields=(q:Q)=>[q.prompt,...(q.mode==="clasificar"?q.assertions.flatMap(a=>{
 const transfer=/^En otro cálculo, la expresión (.+) vale -?\d+\.$/.exec(a.text);
 const identity=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(a.text);
 return transfer?[transfer[1]]:identity?[identity[1]+" = "+identity[2]]:/^La expresión /.test(a.text)?[a.text.replace(/ vale -?\d+(?:\/\d+)?\.$/,"")]:[];
}):[])];
it("R97: projected 450 exact models, 77 repaired IDs, actual rotation and local semantic identity signals",()=>{
 const front=read("qa/certification/rdg/continuity-v80.json").fronts[0];
 const passed=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 const active=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const bank=active.map(q=>repairOperationR91Candidate(repairOperationR93Candidate(repairOperationR63Candidate(q))));
 const changed=bank.filter((q,i)=>sha(q)!==sha(active[i]));expect(changed.length).toBe(77);expect(bank.length).toBe(450);
 expect(new Set(bank.map(q=>q.id)).size).toBe(450);
 for(const q of bank)if(passed.has(q.id))expect(sha(q)).toBe(passed.get(q.id));
 const references=bank.flatMap(q=>fields(q).map(text=>({id:q.id,text,scope:"game",family:q.operation}))).concat([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(q=>({id:q.id,text:q.prompt,scope:"repaso",family:undefined})));
 const appearances=new Map<string,number>(),maxById=new Map<string,number>();let sessions=0;
 for(const level of MATH_LEVELS)for(const mode of MATH_MODES){
  const pool=bank.filter(q=>q.level===level&&q.mode===mode);
  for(let seed=1;seed<=12;seed++){
   let n=seed,history=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
   for(let s=0;s<8;s++){
    const chosen=selectOperationsRotation(pool,history,10,random);
    expect(chosen.length).toBe(10);expect(new Set(chosen.map(q=>q.id)).size).toBe(10);
    const families=new Map<string,number>(),visible=new Map<string,number>();
    for(const q of chosen){families.set(q.operation!,1+(families.get(q.operation!)??0));const v=visibleDecisionFamily(q);if(v)visible.set(v,1+(visible.get(v)??0));history=recordRotation(history,q.id,s%2===0);}
    expect(Math.max(...families.values())).toBeLessThanOrEqual(3);expect(Math.max(0,...visible.values())).toBeLessThanOrEqual(3);
    for(const q of chosen){appearances.set(q.id,1+(appearances.get(q.id)??0));maxById.set(q.id,Math.max(maxById.get(q.id)??0,families.get(q.operation!)??0));}
    sessions++;
   }
  }
 }
 expect(sessions).toBe(864);
 const reviews=changed.map(q=>{
  const own=fields(q),expr=[...new Set(own.flatMap(atoms))];
  const exact=references.filter(x=>x.id!==q.id&&(own.some(t=>norm(t)===norm(x.text))||expr.some(e=>atoms(x.text).includes(e)))).map(x=>({id:x.id,scope:x.scope,text:x.text}));
  const structural=references.filter(x=>x.id!==q.id&&expr.some(e=>atoms(x.text).some(v=>shape(v)===shape(e)))).map(x=>({id:x.id,scope:x.scope,family:x.family}));
  const sameKey=bank.filter(x=>x.id!==q.id&&x.level===q.level&&x.mode===q.mode&&x.operation===q.operation&&x.expected===q.expected).map(x=>x.id);
  const r={id:q.id,hash:sha(q),family:q.operation,mode:q.mode,prompt:q.prompt,fields:own,exact,structural:[...new Map(structural.map(x=>[x.id,x])).values()],same_family_key:sameKey,appearances:appearances.get(q.id)??0,max_same_operation:maxById.get(q.id)??0,semantic_status:"REVIEW"};
  expect(r.appearances).toBeGreaterThan(0);
  if(q.mode!=="clasificar")expect(solveVisiblePrompt(q.prompt).value).toBe(q.expected);
  console.log("R97_G_ID "+JSON.stringify(r));return r;
 });
 console.log("R97_G_SUMMARY "+JSON.stringify({ids:reviews.length,projected:bank.length,preserved:passed.size,sessions,exact:reviews.filter(r=>r.exact.length).length,structural:reviews.filter(r=>r.structural.length).length,same_family_key:reviews.filter(r=>r.same_family_key.length).length,new_pass:0}));
},120000);
