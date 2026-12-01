import {it,expect} from "vitest";
import {scienceM3Pool} from "@/lib/science-m3";
import {SCIENCE_LEVELS} from "@/lib/science-m1";
const expected=["membrana plasmática","núcleo eucariota","ribosoma","mitocondria","cloroplasto","pared celular vegetal","citoplasma","procariota","vacuola central vegetal","retículo endoplasmático rugoso"];
it("R110: thirty real cell quiz successors keep keys, quotas and distinguish visible cases",()=>{
 const all=SCIENCE_LEVELS.flatMap(l=>scienceM3Pool("Biología","Célula",l,"quiz"));
 expect(all).toHaveLength(150);
 const rows=all.filter(q=>q.id.startsWith("science-m1-")&&q.index<10);
 expect(rows).toHaveLength(30);expect(new Set(rows.map(q=>q.prompt)).size).toBe(30);
 for(const q of rows){
  expect(q.concept).toBe(expected[q.index]);expect(q.options[q.answerIndex]).toBe(q.expected);
  expect(q.explanation).toContain(q.expected);
  for(const [i,option] of q.options.entries())if(i!==q.answerIndex)expect(q.explanation).toContain("«"+option+"»");
  expect(q.reviewStatus).toBe("editorial-draft");
  expect(q.prompt).not.toMatch(/Caso \d+\./);
 }
 console.log("ADM_R110_CELL "+JSON.stringify({active_successors:rows.length,distinct_stems:30,option_contrasts:90,semantic_status:"REVIEW",new_pass:0}));
});
