import {createHash} from "node:crypto";
import {expect,it} from "vitest";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
import {cellR212Repairs} from "@/lib/science-cell-r212-c-repair";
import {assessCellR212Successor} from "@/lib/science-cell-r212-oracle";
import proposal from "../../qa/certification/rdg/evidence/NATURALES-01-R226-construction-proposal.json";
const digest=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R212 resolves both decisions of each exact successor without supplying predecessor or generated key as oracle inputs",()=>{
 const repairs=SCIENCE_LEVELS.flatMap(cellR212Repairs),proof=new Map(proposal.records.map(r=>[r.id,r]));
 const records=repairs.map(({successor:q})=>{
  const observed=assessCellR212Successor(q),hash=digest(q);
  expect(proof.get(q.id)?.content_hash).toBe(hash);
  expect(observed.keys).toHaveLength(2);
  expect(observed.objectives.every(o=>["CE-01","CE-02","CE-03","CE-04"].includes(o))).toBe(true);
  for(const [k,step] of q.steps.entries()){
   for(const [j,choice] of step.choices.entries()){
    const feedback=q.causalFeedback?.stepOptionExplanations?.[k]?.[j]??"";
    expect(feedback).toContain("Regla:");
    expect(feedback).toContain(observed.keys[k]);
    expect(feedback).toContain(choice===observed.keys[k]?"Correcto.":"Elegiste «"+choice+"»");
   }
  }
  return {id:q.id,hash,objectives:observed.objectives,equivalence:observed.equivalence!==null,decisions:2,feedback_decisions:8,status:"ORACLE_RECONSTRUCTION_OBSERVED_NO_PASS"};
 });
 expect(records).toHaveLength(75);expect(new Set(records.map(x=>x.id)).size).toBe(75);
 expect(records.filter(x=>x.equivalence)).toHaveLength(38);
 console.log("ADM_R212_SUCCESSOR_ORACLE "+JSON.stringify({records,new_pass:0}));
});
it("R212 fails closed for changed observations, either wrong key, duplicate choices and changed difficulty",()=>{
 const q=SCIENCE_LEVELS.flatMap(cellR212Repairs).find(r=>r.changedStimulus)!.successor;
 expect(()=>assessCellR212Successor({...q,prompt:q.prompt.replace("Registro B: ","Registro B: No se observa que ")})).toThrow();
 expect(()=>assessCellR212Successor({...q,prompt:q.prompt.replace("Registro A: ","Registro A: No se observa que ")})).toThrow();
 for(const k of [0,1]){
  expect(()=>assessCellR212Successor({...q,steps:q.steps.map((s,i)=>i===k?{...s,answerIndex:(s.answerIndex+1)%4}:s)})).toThrow();
  expect(()=>assessCellR212Successor({...q,steps:q.steps.map((s,i)=>i===k?{...s,choices:s.choices.map((c,j)=>j===(s.answerIndex+1)%4?s.choices[s.answerIndex]:c)}:s)})).toThrow();
 }
 expect(()=>assessCellR212Successor({...q,level:SCIENCE_LEVELS.find(l=>l!==q.level)!})).toThrow();
});
