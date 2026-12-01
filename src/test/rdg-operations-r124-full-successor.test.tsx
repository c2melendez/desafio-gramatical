import {expect,it,afterEach,vi} from "vitest";
import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {mathM3CurrentPool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {repairOperationR119Candidate,R119_IDS} from "@/lib/math-operations-r119-candidate";
import {repairOperationR123Candidate,R123_IDS} from "@/lib/math-operations-r123-candidate";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
import {selectOperationsRotation,visibleDecisionFamily} from "@/lib/operations-rotation";
import {emptyRotation,recordRotation} from "@/lib/rotation";
const sha=(v:unknown)=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const norm=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[−–—]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\[/g,"(").replace(/\]/g,")").replace(/\s+/g,"");
const atoms=(s:string)=>(norm(s).match(/[\d□()+*/\-√=]+/g)??[]).filter(x=>/\d/.test(x)&&/[+*/=-]/.test(x)&&x.replace(/\D/g,"").length>=2);
const shape=(s:string)=>s.replace(/\d+/g,"#");
type Q=ReturnType<typeof mathM3CurrentPool>[number];
const fields=(q:Q)=>[q.prompt,...(q.mode==="clasificar"?q.assertions.flatMap(a=>{
 const transfer=/^En otro cálculo, la expresión (.+) vale -?\d+\.$/.exec(a.text);
 const identity=/^En otro cálculo, la expresión (.+) equivale para todo entero □ a (.+)\.$/.exec(a.text);
 return transfer?[transfer[1]]:identity?[identity[1]+" = "+identity[2]]:/^La expresión /.test(a.text)?[a.text.replace(/ vale -?\d+(?:\/\d+)?\.$/,"")]:[];
}):[])];
afterEach(cleanup);
it("R124: execute 144 UI paths, screen all 18 successors in current bank and preserve 286 PASS",()=>{
 const f=read("qa/certification/rdg/continuity-v117.json").fronts[0];
 const passed=new Map<string,string>(f.ledger_paths.flatMap((p:string)=>read(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string;content_hash:string})=>[x.id,x.content_hash]));
 const old=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3CurrentPool("Aritmética","Operaciones",l,m)));
 const base=old;
 const bank=base.map(q=>repairOperationR123Candidate(repairOperationR119Candidate(q)));
 const changed=bank.filter((q,i)=>sha(q)!==sha(base[i]));
 expect(changed.length).toBe(18);expect(new Set(changed.map(q=>q.id))).toEqual(new Set([...R119_IDS,...R123_IDS]));
 for(const q of bank)if(passed.has(q.id))expect(sha(q)).toBe(passed.get(q.id));
 let paths=0;
 for(const q of changed.filter(q=>R119_IDS.includes(q.id))){
  const lists=q.mode==="quiz"?[q.options]:q.steps.map(s=>s.choices),keys=q.mode==="quiz"?[q.answerIndex]:q.steps.map(s=>s.answerIndex);
  let ui=0;
  for(const picks of lists.reduce<number[][]>((acc,opts)=>acc.flatMap(a=>opts.map((_,i)=>[...a,i])),[[]])){
   const report=vi.fn(),next=vi.fn(),values=picks.map((i,j)=>lists[j][i]);render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   for(const value of values)fireEvent.click(screen.getByRole("button",{name:value,exact:true}));
   expect(report).toHaveBeenCalledExactlyOnceWith(picks.every((x,i)=>x===keys[i]),values.join(" → "));
   const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
   for(let j=0;j<picks.length;j++)if(picks[j]!==keys[j]){const reason=(q.mode==="construir"&&j===0?q.stepOptionExplanations:q.optionExplanations)?.[values[j]];expect(reason).toBeTruthy();expect(fb).toHaveTextContent(reason!);}
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();paths++;ui++;
  }
  console.log("ADM_R124_H_ID "+JSON.stringify({id:q.id,hash:sha(q),prompt:q.prompt,ui_paths:ui,semantic_status:"REVIEW"}));
 }
 expect(paths).toBe(24);
 for(const q of changed.filter(q=>R123_IDS.includes(q.id))){
  let ui=0;
  for(let mask=0;mask<8;mask++){
   const report=vi.fn(),next=vi.fn();render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   const chosen=q.assertions.map((_,i)=>Boolean(mask&(1<<i)));
   for(const pick of chosen)fireEvent.click(screen.getByRole("button",{name:pick?"Verdadero":"Falso",exact:true}));
   expect(report).toHaveBeenCalledExactlyOnceWith(chosen.every((v,i)=>v===q.assertions[i].truth),chosen.map(v=>v?"Verdadero":"Falso").join(" · "));
   const fb=screen.getByTestId("learning-feedback");for(const a of q.assertions)expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();paths++;ui++;
  }
  console.log("ADM_R124_H_ID "+JSON.stringify({id:q.id,hash:sha(q),prompt:q.prompt,ui_paths:ui,semantic_status:"REVIEW"}));
 }
 expect(paths).toBe(144);
 const refs=bank.flatMap(q=>fields(q).map(text=>({id:q.id,text,scope:"game",family:q.operation}))).concat([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(q=>({id:q.id,text:q.prompt,scope:"repaso",family:undefined})));
 const appearances=new Map<string,number>(),maxById=new Map<string,number>();let sessions=0;
 for(const l of MATH_LEVELS)for(const m of MATH_MODES){
  const pool=bank.filter(q=>q.level===l&&q.mode===m);
  for(let seed=1;seed<=12;seed++){let n=seed,h=emptyRotation();const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
   for(let s=0;s<8;s++){
    const chosen=selectOperationsRotation(pool,h,10,random);expect(chosen.length).toBe(10);expect(new Set(chosen.map(q=>q.id)).size).toBe(10);
    const families=new Map<string,number>(),visible=new Map<string,number>();
    for(const q of chosen){families.set(q.operation!,1+(families.get(q.operation!)??0));const v=visibleDecisionFamily(q);if(v)visible.set(v,1+(visible.get(v)??0));h=recordRotation(h,q.id,s%2===0);}
    expect(Math.max(...families.values())).toBeLessThanOrEqual(3);expect(Math.max(0,...visible.values())).toBeLessThanOrEqual(3);
    for(const q of chosen){appearances.set(q.id,1+(appearances.get(q.id)??0));maxById.set(q.id,Math.max(maxById.get(q.id)??0,families.get(q.operation!)??0));}sessions++;
   }
  }
 }
 expect(sessions).toBe(864);
 const rows=changed.map(q=>{const own=fields(q),expr=[...new Set(own.flatMap(atoms))];
 const exact=refs.filter(x=>x.id!==q.id&&(own.some(t=>norm(t)===norm(x.text))||expr.some(e=>atoms(x.text).includes(e)))).map(x=>({id:x.id,scope:x.scope,text:x.text}));
 const structural=refs.filter(x=>x.id!==q.id&&expr.some(e=>atoms(x.text).some(v=>shape(v)===shape(e)))).map(x=>({id:x.id,scope:x.scope,family:x.family}));
 const result={id:q.id,hash:sha(q),family:q.operation,mode:q.mode,prompt:q.prompt,fields:own,exact,structural:[...new Map(structural.map(x=>[x.id,x])).values()],appearances:appearances.get(q.id)??0,max_same_operation:maxById.get(q.id)??0,semantic_status:"REVIEW"};
 expect(result.appearances).toBeGreaterThan(0);console.log("ADM_R124_G_ID "+JSON.stringify(result));return result;});
 console.log("ADM_R124_SUMMARY "+JSON.stringify({ids:rows.length,ui_paths:paths,sessions,preserved:passed.size,exact:rows.filter(x=>x.exact.length).length,structural:rows.filter(x=>x.structural.length).length,new_pass:0}));
},120000);
