import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3LivePool,mathM3R197CandidatePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
// @ts-expect-error native JS
import {evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R222 reconciles real runtime, exact successor manifests and 439 native PASS without regranting",async()=>{
 const front=read("qa/certification/rdg/continuity-v222.json").fronts[0];
 const previous=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3LivePool("Aritmética","Operaciones",l,m)));
 const current=MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>mathM3R197CandidatePool("Aritmética","Operaciones",l,m)));
 const expected=new Map<string,string>(front.selection_paths.flatMap((p:string)=>read(p).items).map((x:{id:string;content_sha256:string})=>[x.id,x.content_sha256]));
 expect(expected.size).toBe(450);
 const changed=current.filter((q,i)=>hash(q)!==hash(previous[i]));expect(changed).toHaveLength(11);
 for(const q of current)expect(hash(q)).toBe(expected.get(q.id));
 for(const q of changed)expect(evaluateVisibleB(q).status).toBe("VERIFIED");
 const idx=await loadFront(front);expect(idx.counts).toMatchObject({selected:450,registered_pass:439,reusable:439,revalidation:0,review:11,new_pass:0});
 const route=readFileSync("src/routes/matematicas.tsx","utf8");expect(route).toContain("const pool=preview?.pool??mathProportionsActivationPool;");expect(route).toContain("Object.hasOwn(R173_PREDECESSORS,item.id)?MathExerciseCardR181:PROPORTIONS_SUCCESSORS.has(item.id)?ProportionsCandidateCard:MathExerciseCard");
 console.log("ADM_OPERACIONES_R222 "+JSON.stringify({selected:450,preserved:439,successors:11,oracle_verified:11,semantic_pass:0,activation_proposed:true}));
},120000);
