import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {MATH_LEVELS} from "@/lib/math-m1";
import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {evaluateVisibleB,classificationTargets} from "../../qa/certification/rdg/operations-b-executor.mjs";
// @ts-expect-error native JS
import {loadFront} from "../../qa/certification/rdg/incremental-index.mjs";
it("R154 resolves the remaining 28 exact visible classification IDs without generator metadata",async()=>{
 const f=JSON.parse(readFileSync("qa/certification/rdg/continuity-v144.json","utf8")).fronts[0],idx=await loadFront(f);
 const pending=new Set(idx.entries.filter((e:{queue:string})=>e.queue==="REVISION_SEMANTICA").map((e:{id:string})=>e.id));
 const rows=MATH_LEVELS.flatMap(l=>mathM3LivePool("Aritmética","Operaciones",l,"clasificar")).filter(q=>pending.has(q.id)&&classificationTargets(q.prompt));
 expect(rows).toHaveLength(28);
 const verified=rows.map(q=>({id:q.id,result:evaluateVisibleB(q)}));
 console.log("ADM_R154_CLASSIFICATION "+JSON.stringify({ids:rows.length,verified:verified.filter(x=>x.result.status==="VERIFIED").length,decisions:verified.reduce((n,x)=>n+(x.result.decisions?.length??0),0),blocked:verified.filter(x=>x.result.status!=="VERIFIED"),new_pass:0}));
 for(const q of rows){const r=evaluateVisibleB(q);expect(r.status).toBe("VERIFIED");expect(r.decisions).toHaveLength(3);
 expect(evaluateVisibleB({...q,oracle:{kind:"invalid",inputs:[],answer:{n:0,d:1},intermediate:{n:0,d:1}},expected:"wrong",seed:-1,operation:"wrong",steps:[]})).toEqual(r);
 for(let i=0;i<3;i++)expect(evaluateVisibleB({...q,assertions:q.assertions.map((a,j)=>i===j?{...a,truth:!a.truth}:a)}).status).toBe("REVIEW");
 const copied=q.assertions.map((a,i)=>i===1?{...q.assertions[0],text:q.assertions[0].text.replace(/[-−]?\d+(?:\/\d+)?\.$/,"999999.")}:a);
 expect(evaluateVisibleB({...q,assertions:copied}).status).toBe("REVIEW");
 }
},120000);
it("R154 rejects non-affine and malformed equalities",()=>{
 expect(classificationTargets("Completa la igualdad 2 × (3 − 1) + □ = □ × □. ¿Qué número sustituye □?")).toBeNull();
 expect(classificationTargets("Completa la igualdad 2 × (3 − 1) + □ = 7 × (3 + 4). ¿Qué número sustituye □?")).toBeNull();
 expect(()=>classificationTargets("Completa la igualdad 2 × (3 + 1) − 2 × 3 = 0 × □. ¿Qué número sustituye □?")).toThrow();
});
