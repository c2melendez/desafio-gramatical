import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R197CandidatePool} from "@/lib/math-m3";
import {mathProportionsActivationPool,PROPORTIONS_PREDECESSORS,PROPORTIONS_SUCCESSORS} from "@/lib/math-proportions-r244-activation";
// @ts-expect-error native JS
import {projectProportionsGames} from "../../qa/certification/rdg/proportions-game-candidates.mjs";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R244 serves exactly the fifteen reviewed Proportions successors without changing the R197 projection",()=>{
 const rows=projectProportionsGames();
 expect(rows).toHaveLength(15);
 expect([...PROPORTIONS_SUCCESSORS.keys()].sort()).toEqual(rows.map((r:{id:string})=>r.id).sort());
 for(const r of rows){
  expect(PROPORTIONS_PREDECESSORS[r.id]).toBe(r.previous_hash);
  expect(hash(PROPORTIONS_SUCCESSORS.get(r.id))).toBe(r.candidate_hash);
 }
 const base=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Proporciones",l,m)));
 const served=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathProportionsActivationPool("Aritmética","Proporciones",l,m)));
 expect(base).toHaveLength(450);expect(served).toHaveLength(450);
 expect(served.map(q=>q.id)).toEqual(base.map(q=>q.id));
 const changed=served.filter((q,i)=>hash(q)!==hash(base[i]));
 expect(changed).toHaveLength(15);
 for(const [i,q] of served.entries())if(!PROPORTIONS_SUCCESSORS.has(q.id))expect(hash(q)).toBe(hash(base[i]));
 for(const level of MATH_LEVELS)for(const mode of MATH_MODES)
  expect(mathProportionsActivationPool("Aritmética","Operaciones",level,mode)).toEqual(mathM3R197CandidatePool("Aritmética","Operaciones",level,mode));
 const route=readFileSync("src/routes/matematicas.tsx","utf8");
 expect(route).toContain("const pool=preview?.pool??mathProportionsActivationPool;");
 expect(route).toContain("PROPORTIONS_SUCCESSORS.has(item.id)?ProportionsCandidateCard:MathExerciseCard");
 console.log("ADM_PROPORCIONES_R244 "+JSON.stringify({served:450,successors:15,new_pass:0,activation_served:true}));
},120000);
