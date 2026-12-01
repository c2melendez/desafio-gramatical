import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {mathM3ActivePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {OPERATIONS_ROUTE} from "@/lib/rdg/operations";
// @ts-expect-error independent exact arithmetic oracle
import {independentSubdecisions} from "../../qa/certification/rdg/review-r62-subdecisions.mjs";
// @ts-expect-error independent exact expression parser
import {canonicalValue,evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=(t:string)=>t.normalize("NFKC").replace(/[−–—]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"").toLowerCase();
const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
const ledger=load(front.r64_repair_path).records;
const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",l,m)));
const selections=new Map<string,{id:string;content_sha256:string;objective_ids:string[]}>(front.selection_paths.flatMap((p:string)=>load(p).items).map((x:{id:string})=>[x.id,x]));
const references=bank.flatMap(q=>[{id:q.id,text:q.prompt},...q.assertions.map(a=>({id:q.id,text:a.text}))]).concat([...OPERATIONS_ROUTE.lessons,...OPERATIONS_ROUTE.transfer].map(t=>({id:t.id,text:t.prompt})));
const resultClaim=/^El resultado (solicitado|correcto|de la situación o expresión) es /;
const frac=(n:bigint,d:bigint)=>d===1n?String(n):n+"/"+d;
afterEach(cleanup);
for(const level of MATH_LEVELS)it("R68 "+level+" all claims, eight decision paths and exact evidence",()=>{
 const rows=ledger.filter((f:{id:string})=>f.id.includes("-"+level+"-"));
 let routes=0;
 for(const f of rows){
  const q=bank.find(x=>x.id===f.id);if(!q)throw Error("missing "+f.id);
  expect(q.mode).toBe("clasificar");expect(sha(q)).toBe(f.candidate_sha256);expect(selections.get(q.id)?.content_sha256).toBe(f.candidate_sha256);
  const oracle=independentSubdecisions(q);
  const claims=q.assertions.map(a=>{
   const separate=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(a.text);
   let computed:string,target:string,declared:string;
   if(separate){const [n,d]=evaluateVisibleExpression(separate[1]) as [bigint,bigint];computed=frac(n,d);target="independent-expression";declared=canonicalValue(separate[2]);}
   else{
    target=a.text.startsWith("El valor correcto del paso «")?"step":resultClaim.test(a.text)?"value":"aux";
    // Only supported historical templates are allowed; fail closed on unknown claims.
    if(target==="aux"&&!/^(El producto de los valores absolutos|El cociente antes de sumar|El factor después del cambio|Para deshacer el retiro|El producto común que se cancela|El segundo paréntesis|El valor completo del lado derecho|El producto que aparece con signos opuestos|La raíz cuadrada principal del radical)/.test(a.text))throw Error("unsupported claim "+q.id+" "+a.text);
    const m=/([-−]?\d+(?:\/\d+)?)\.$/.exec(a.text);if(!m||oracle[target]===null)throw Error("unsupported claim value "+q.id);
    computed=oracle[target];declared=canonicalValue(m[1]);
   }
   expect(computed===declared,q.id+" "+a.text).toBe(a.truth);
   const feedback=q.assertionExplanations?.[a.text];expect(feedback?.trim()).toBeTruthy();
   return {text:a.text,target,computed,declared,truth:a.truth,feedback};
  });
  expect(new Set(claims.map(x=>x.target)).size).toBe(3);
  expect(claims.filter(x=>x.target==="independent-expression")).toHaveLength(1);
  for(let mask=0;mask<8;mask++){
   const report=vi.fn(),next=vi.fn();render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   const choices=claims.map((a,i)=>((mask>>i)&1)?!a.truth:a.truth).map(v=>v?"Verdadero":"Falso");
   for(let i=0;i<3;i++){
    expect(screen.getByText(claims[i].text,{exact:true})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:choices[i],exact:true}));
    if(i<2){expect(report).not.toHaveBeenCalled();expect(screen.queryByTestId("learning-feedback")).not.toBeInTheDocument();}
   }
   expect(report).toHaveBeenCalledExactlyOnceWith(mask===0,choices.join(" · "));
   for(const a of claims)expect(screen.getByTestId("learning-feedback")).toHaveTextContent(a.feedback!);
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();routes++;
  }
  const signals=[...new Set(references.filter(x=>x.id!==q.id&&[q.prompt,...q.assertions.map(a=>a.text)].map(norm).includes(norm(x.text))).map(x=>x.id))];
  console.log("R68_INDIVIDUAL "+JSON.stringify({id:q.id,content_hash:sha(q),objective_ids:selections.get(q.id)?.objective_ids,level:q.level,operation:q.operation,prompt:q.prompt,claims,ui_paths:8,exact_visible_matches:signals,semantic_status:"REVIEW",reason_codes:["G_SEMANTIC_AND_BILATERAL_ADJUDICATION_PENDING","F_DEPTH_ADJUDICATION_PENDING","FINAL_PUBLICATION_EVIDENCE_PENDING"]}));
 }
 expect(rows.length).toBe({principiante:15,intermedio:18,avanzado:18}[level]);expect(routes).toBe(rows.length*8);
 console.log("R68_COHORT "+JSON.stringify({level,items:rows.length,claims:rows.length*3,ui_paths:routes,new_pass:0}));
},120000);
