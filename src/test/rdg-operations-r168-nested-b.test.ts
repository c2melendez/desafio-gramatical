import {expect,it} from "vitest";import {mathM3LivePool} from "@/lib/math-m3";
// @ts-expect-error native JS
import {evaluateVisibleB} from "../../qa/certification/rdg/operations-b-executor.mjs";
it("R168 reconstructs both mixed nested classifications without generator metadata",()=>{
 const ids=["math-m2-aritmetica-operaciones-clasificar-avanzado-4","math-m2-aritmetica-operaciones-clasificar-avanzado-5"];
 const rows=mathM3LivePool("Aritmética","Operaciones","avanzado","clasificar").filter(q=>ids.includes(q.id));
 expect(rows).toHaveLength(2);
 const expected:Record<string,Record<string,string>>={[ids[0]]:{step:"10",value:"84","independent-expression":"64"},[ids[1]]:{step:"10",value:"88","independent-expression":"67"}};
 for(const q of rows){
  const r=evaluateVisibleB(q);expect(r.status).toBe("VERIFIED");expect(Object.fromEntries(r.decisions.map((d:{target:string;value:string})=>[d.target,d.value]))).toEqual(expected[q.id]);
  expect(evaluateVisibleB({...q,oracle:{kind:"invalid",inputs:[],answer:{n:0,d:1},intermediate:{n:0,d:1}},expected:"wrong",operation:"wrong",steps:[]})).toEqual(r);
  for(let i=0;i<3;i++)expect(evaluateVisibleB({...q,assertions:q.assertions.map((a,j)=>i===j?{...a,truth:!a.truth}:a)}).status).toBe("REVIEW");
  const wrong=q.assertions.map(a=>a.text.startsWith("En otro cálculo")?{...a,text:a.text.replace(/vale \d+\.$/,"vale 999.")}:a);expect(evaluateVisibleB({...q,assertions:wrong}).status).toBe("REVIEW");
 }
 console.log("ADM_R168_B "+JSON.stringify({ids:rows.length,decisions:6,new_pass:0}));
});
