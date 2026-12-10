import {expect,it,afterEach,vi} from "vitest";
import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3ActivePool} from "@/lib/math-m3";
import {verifyMathM3Record} from "@/lib/math-m3-guards";
import {repairOperationR91Candidate,R91_IDS} from "@/lib/math-operations-r91-candidate";
// @ts-expect-error independent rational parser
import {evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const sha=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
afterEach(cleanup);
it("R91: repair 12 advanced equivalence decisions and 3 feedback defects, preserve all PASS, independently exercise every classification route",()=>{
 const front=read("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
 const passed=new Map<string,string>(front.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 const prev=new Map<string,string>(read(front.r64_repair_path).records.map((x:{id:string;candidate_sha256:string})=>[x.id,x.candidate_sha256]));
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
 const rows=[];let ui=0,strategic=0,feedback=0;
 for(const old of bank){
  const q=repairOperationR91Candidate(old);
  if(passed.has(old.id))expect(sha(q)).toBe(passed.get(old.id));
  if(q===old)continue;
  expect(R91_IDS).toContain(q.id);expect(passed.has(q.id)).toBe(false);expect(sha(old)).toBe(prev.get(q.id));expect(sha(q)).not.toBe(sha(old));
  expect(q.prompt).toBe(old.prompt);expect(q.expected).toBe(old.expected);expect(q.assertions.map(a=>a.truth)).toEqual(old.assertions.map(a=>a.truth));expect(verifyMathM3Record(q,q.level)).toEqual([]);
  const claim=q.assertions.find(a=>a.text.includes(" equivale para todo entero □ a "));
  if(claim){
   const m=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(claim.text);expect(m).not.toBeNull();
   const [left,right]=m!.slice(1); // expressions have only constant-times-variable terms, so affine coefficients suffice.
   const evalAt=(s:string,x:bigint)=>{const [n,d]=evaluateVisibleExpression(s,[x,1n]) as [bigint,bigint];expect(d).toBe(1n);return n;};
   const a=evalAt(left,0n),b=evalAt(left,1n)-a,c=evalAt(right,0n),d=evalAt(right,1n)-c;
   for(const x of [-11n,-2n,2n,19n]){expect(evalAt(left,x)).toBe(a+b*x);expect(evalAt(right,x)).toBe(c+d*x);}
   expect(a===c&&b===d).toBe(claim.truth);expect(q.assertionExplanations?.[claim.text]).toContain("equivalencia");
   strategic++;
  }else{expect(q.assertions).toEqual(old.assertions);feedback++;}
  for(let mask=0;mask<8;mask++){
   const report=vi.fn(),next=vi.fn();render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   const chosen=q.assertions.map((_,i)=>Boolean(mask&(1<<i)));
   for(const pick of chosen)fireEvent.click(screen.getByRole("button",{name:pick?"Verdadero":"Falso",exact:true}));
   expect(report).toHaveBeenCalledExactlyOnceWith(chosen.every((v,i)=>v===q.assertions[i].truth),chosen.map(v=>v?"Verdadero":"Falso").join(" · "));
   const fb=screen.getByTestId("learning-feedback");
   for(const a of q.assertions)expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();ui++;
  }
  rows.push({id:q.id,previous_sha256:sha(old),candidate_sha256:sha(q),prompt:q.prompt,claims:q.assertions.map(a=>({...a,feedback:q.assertionExplanations?.[a.text]})),semantic_status:"REVIEW",activation_authorized:false});
 }
 expect(rows).toHaveLength(15);expect(strategic).toBe(12);expect(feedback).toBe(3);expect(ui).toBe(120);
 for(const x of rows)console.log("R91_REPAIR_ID "+JSON.stringify(x));
 console.log("R91_REPAIR_SUMMARY "+JSON.stringify({repaired:rows.length,strategic,feedback,ui_paths:ui,preserved:passed.size,new_pass:0}));
},120000);
