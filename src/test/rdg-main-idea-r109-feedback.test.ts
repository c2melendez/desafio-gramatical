import {it,expect} from "vitest";
import {MAIN_IDEA_CHOICE_CASES} from "@/lib/main-idea-choice-cases";
import {readingPool} from "@/lib/reading";
import {LEVELS} from "@/lib/grammar";
import {basicMainIdeaChoiceCandidates} from "@/lib/main-idea-basic-choice-repair";
import {intermediateMainIdeaChoiceCandidates} from "@/lib/main-idea-intermediate-choice-repair";
import {advancedMainIdeaChoiceCandidates} from "@/lib/main-idea-advanced-choice-repair";
const keys=[0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1,0,3,2,1];
it("R109: 36 live reading cases preserve keys and supply passage-specific causal feedback for 108 alternatives",()=>{
 const cases=MAIN_IDEA_CHOICE_CASES;
 const pool=LEVELS.flatMap(l=>readingPool(l,"Idea principal","quiz"));
 // La identidad viva es la fuente o su sucesor R243 revisado; nunca un ID ajeno ni duplicado.
 const projected=new Map([...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()].map(q=>[q.id,q]));
 expect(cases).toHaveLength(36);
 expect(new Set(cases.map(q=>q.id)).size).toBe(36);
 const reasons=new Set<string>();let reviewed=0;
 for(const [i,q] of cases.entries()){
  expect(q.answer).toBe(keys[i]);expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);
  const [live]=pool.filter(x=>x.id===q.id);
  expect(live).toBeTruthy();
  expect([q,projected.get(q.id)]).toContainEqual(live);
  expect(q.reviewStatus).toBe("editorial-draft");
  expect(q.explanation).toMatch(/^Idea central: .+ Alternativas descartadas: /);
  const chunks=q.explanation.split(" Alternativas descartadas: ")[1].split(/(?=«)/);
  expect(chunks).toHaveLength(3);
  for(const [j,o] of q.options.entries()){
   const found=chunks.filter(c=>c.startsWith("«"+o+"»: "));
   if(j===q.answer){expect(found).toHaveLength(0);continue;}
   expect(found).toHaveLength(1);
   const reason=found[0].slice(o.length+4).trim();
   expect(reason.length).toBeGreaterThan(20);reasons.add(reason);reviewed++;
  }
 }
 expect(reviewed).toBe(108);expect(reasons.size).toBe(108);
 expect(cases[26].options[3]).toBe("Los sensores nuevos podrían detectar más episodios.");
 console.log("ADM_R109_REPAIR "+JSON.stringify({active_ids:36,distractor_reasons:reviewed,unique_reasons:reasons.size,semantic_status:"REVIEW",new_pass:0}));
});
