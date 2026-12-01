import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {mathM3Pool,mathM3R38CandidatePool} from "@/lib/math-m3";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {R41_IDS,repairOperationR41Candidate} from "@/lib/math-operations-r41-candidate";
import {solveR41} from "@/lib/math-operations-r41-visible-oracle";
import {verifyMathM3Cell} from "@/lib/math-m3-guards";
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
afterEach(cleanup);
it("R41: 11 contextual successors, nine decision families, distinct combinations, all visible keys and feedback",()=>{
 const prior=mathM3R38CandidatePool("Aritmética","Operaciones","intermedio","clasificar");
 const next=prior.map(repairOperationR41Candidate);
 expect(verifyMathM3Cell(next,"intermedio")).toEqual([]);
 const combos=new Set<string>(),prompts=new Set<string>(),shapes=new Set<string>();
 let changed=0,claims=0,feedbackPaths=0;
 for(let k=0;k<prior.length;k++){
  const x=prior[k],y=next[k];
  if(!R41_IDS.includes(x.id)){expect(y).toBe(x);continue;}
  changed++;expect(y.id).toBe(x.id);expect(hash(y)).not.toBe(hash(x));
  expect(y.assertions.map(q=>q.truth)).toEqual(x.assertions.map(q=>q.truth));
  const adjudication=y.assertions.map(q=>{
   const v=solveR41(q.text);
   expect(v.truth).toBe(q.truth);
   expect(prompts.has(v.prompt)).toBe(false);prompts.add(v.prompt);shapes.add(v.shape);
   expect(solveR41(v.prompt+" El resultado es "+v.value+".").truth).toBe(true);
   expect(solveR41(v.prompt+" El resultado es "+(v.value+1)+".").truth).toBe(false);
   const reason=y.assertionExplanations![q.text];
   expect(reason).toContain("El resultado correcto es "+v.value+".");
   if(!q.truth)expect(reason).toContain("La afirmación no coincide.");
   claims++;return {...v,text:q.text,reason};
  });
  const combo=adjudication.map(q=>q.shape).sort().join("|");
  expect(new Set(adjudication.map(q=>q.shape)).size).toBe(3);
  expect(combos.has(combo)).toBe(false);combos.add(combo);
  for(const invert of [false,true]){
   const report=vi.fn();render(<MathExerciseCard item={y} onResult={report} onNext={vi.fn()} isLast={false}/>);
   const chosen=adjudication.map(q=>(invert?!q.truth:q.truth)?"Verdadero":"Falso");
   for(let i=0;i<3;i++){
    expect(screen.getByText(y.assertions[i].text,{exact:true})).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));
   }
   expect(report).toHaveBeenCalledExactlyOnceWith(!invert,chosen.join(" · "));
   const fb=screen.getByTestId("learning-feedback");
   for(const q of adjudication){expect(fb).toHaveTextContent(q.reason);feedbackPaths++;}
   cleanup();
  }
  console.log("RDG_R41_CANDIDATE "+JSON.stringify({id:y.id,prior:hash(x),candidate:hash(y),objective:"OP-02",adjudication,semantic_status:"REVIEW"}));
 }
 expect({changed,claims,feedbackPaths,families:shapes.size,combinations:combos.size}).toEqual({changed:11,claims:33,feedbackPaths:66,families:9,combinations:11});
 const bank=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3Pool("Aritmética","Operaciones",l,m)));
 const state=JSON.parse(readFileSync("qa/certification/batch-state.json","utf8")).rdg_continuity;
 const pass=(state.r60_prior_ledger_paths??state.v79_semantic_pass_paths).flatMap((p:string)=>JSON.parse(readFileSync(p,"utf8")).records).filter((q:{semantic_status:string})=>q.semantic_status==="PASS_SEMANTIC");
 expect(pass.length).toBeGreaterThanOrEqual(141);expect(pass).toHaveLength(state.r60_prior_ledger_paths?147:state.semantic_pass_ids);
 for(const f of pass){expect(hash(bank.find(q=>q.id===f.id))).toBe(f.content_hash);expect(R41_IDS.includes(f.id)).toBe(false);}
 for(const q of next.filter(x=>R41_IDS.includes(x.id)))expect(hash(bank.find(x=>x.id===q.id))).not.toBe(hash(q));
 console.log("RDG_R41_SUMMARY "+JSON.stringify({changed,claims,feedbackPaths,families:shapes.size,combinations:combos.size,preservedPass:pass.length,newPass:0}));
},90000);
it("R41 rejects invalid or ambiguous oracle inputs and responds to visible changed conditions",()=>{
 expect(()=>solveR41("De 12 fichas se guardan 2 y se reparte el resto por igual entre 0 personas. Se busca la cantidad por persona. El resultado es 5.")).toThrow();
 expect(()=>solveR41("Sin condición. El resultado es 5.")).toThrow();
 const text="En (12+5)×4, aumenta el segundo sumando en 2 y disminuye el factor en 1. El resultado es 57.";
 expect(solveR41(text).truth).toBe(true);
 expect(solveR41(text.replace("sumando en 2","sumando en 3")).truth).toBe(false);
});
