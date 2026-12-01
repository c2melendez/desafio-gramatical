import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
import {selectOperationsRotation,visibleDecisionFamily} from "@/lib/operations-rotation";
import {emptyRotation,recordRotation} from "@/lib/rotation";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[−–—]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\[/g,"(").replace(/\]/g,")").replace(/\s+/g,"");
const atoms=(s:string)=>(norm(s).match(/[\d()+*/\-√]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/-]/.test(x)&&x.replace(/\D/g,"").length>=2);
const shape=(s:string)=>s.replace(/\d+/g,"#");
type Q=ReturnType<typeof mathM3ActivePool>[number];
function stimuli(q:Q){
 if(q.mode!=="clasificar")return [q.prompt];
 const independent=q.modeOperation==="contrastar-expresiones-independientes-r36-candidate"||q.modeOperation==="contrastar-expresiones-independientes-r37-candidate";
 const claims=q.assertions.flatMap(a=>{
  const expr=/^(?:En otro cálculo, la expresión |La expresión )(.+) vale -?\d+(?:\/\d+)?\.$/.exec(a.text);
  if(expr)return [expr[1]];
  if(/^El valor correcto del paso |^El resultado /.test(a.text))return [];
  return [a.text.replace(/ El resultado es -?\d+\.$/,"")];
 });
 return independent?claims:[q.prompt,...claims];
}
it("R85 individual G: compare complete visible tasks and execute current live rotation by ID",()=>{
 const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((f:{block_id:string})=>f.block_id==="MAT-ARIT-01");
 const a=load("qa/certification/rdg/evidence/MAT-ARIT-01-R82-ACDEH-individual.json").records;
 const f=new Map<string,number>(load("qa/certification/rdg/evidence/MAT-ARIT-01-R78-f-observed.json").records.map((x:{id:string;F:{score:number}})=>[x.id,x.F.score]));
 const ready=a.filter((x:{id:string;rubric:Record<string,unknown>})=>[..."ACDEH"].every(k=>x.rubric[k])&&(f.get(x.id)??0)>=3);
 expect(ready.length).toBe(34);
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const frozen=new Map<string,string>(front.selection_paths.flatMap((p:string)=>load(p).items).map((x:{id:string;content_sha256:string})=>[x.id,x.content_sha256]));
 expect(bank.length).toBe(450);expect(new Set(bank.map(q=>q.id)).size).toBe(450);
 for(const q of bank)expect(sha(q)).toBe(frozen.get(q.id));
 const refs=bank.flatMap(q=>stimuli(q).map(t=>({id:q.id,text:t}))).concat([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(t=>({id:t.id,text:t.prompt})));
 const appearances=new Map<string,number>(),maxById=new Map<string,number>();
 let sessions=0;
 for(const level of MATH_LEVELS)for(const mode of MATH_MODES){
  const cell=bank.filter(q=>q.level===level&&q.mode===mode);
  for(let seed=1;seed<=12;seed++){
   let n=seed,history=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
   for(let s=0;s<8;s++){
    const chosen=selectOperationsRotation(cell,history,10,random);
    expect(chosen.length).toBe(10);expect(new Set(chosen.map(q=>q.id)).size).toBe(10);
    const families=new Map<string,number>(),visible=new Map<string,number>();
    for(const q of chosen){families.set(q.operation,(families.get(q.operation)??0)+1);const v=visibleDecisionFamily(q);if(v)visible.set(v,(visible.get(v)??0)+1);history=recordRotation(history,q.id,s%2===0);}
    expect(Math.max(...families.values())).toBeLessThanOrEqual(3);expect(Math.max(0,...visible.values())).toBeLessThanOrEqual(3);
    for(const q of chosen){appearances.set(q.id,(appearances.get(q.id)??0)+1);maxById.set(q.id,Math.max(maxById.get(q.id)??0,families.get(q.operation)??0));}
    sessions++;
   }
  }
 }
 expect(sessions).toBe(864);
 for(const row of ready){
  const q=bank.find(x=>x.id===row.id)!;
  expect(sha(q)).toBe(row.content_hash);
  const visible=stimuli(q),keys=[...new Set(visible.flatMap(atoms))];
  const exact=refs.filter(r=>r.id!==q.id&&(visible.some(t=>norm(t)===norm(r.text))||keys.some(k=>atoms(r.text).includes(k)))).map(r=>({id:r.id,stimulus:r.text}));
  const structural=[...new Set(refs.filter(r=>r.id!==q.id&&keys.some(k=>atoms(r.text).some(x=>shape(x)===shape(k)))).map(r=>r.id))];
  console.log("R85_LOCAL_G_ID "+JSON.stringify({id:q.id,hash:sha(q),operation:q.operation,level:q.level,stimuli:visible,exact,structural,appearances:appearances.get(q.id)??0,max_same_operation:maxById.get(q.id)??0,visibleFamily:visibleDecisionFamily(q),semantic_pass:0}));
 }
 console.log("R85_LOCAL_G "+JSON.stringify({scope:"MAT-ARIT-01",cohort:ready.length,active:bank.length,references:refs.length,sessions,semantic_pass:0}));
},120000);
