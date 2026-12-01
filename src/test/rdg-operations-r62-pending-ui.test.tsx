import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {afterEach,expect,it,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {MathExerciseCard} from "@/components/games/MathExerciseCard";
import {MATH_LEVELS,MATH_MODES} from "@/lib/math-m1";
import {mathM3R50ActivationPool,mathM3ActivePool} from "@/lib/math-m3";
import {R79_IDS,repairOperationR79Candidate} from "@/lib/math-operations-r79-candidate";
import {operationStepReason} from "@/lib/math-operations-distractors";
// @ts-expect-error JS independent oracle used by CI and Vitest
import {auditSubdecisions} from "../../qa/certification/rdg/review-r62-subdecisions.mjs";
// @ts-expect-error JS exact rational parser
import {canonicalValue,evaluateVisibleExpression} from "../../qa/certification/rdg/visible-operation-oracle.mjs";
const load=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const sha=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const front=load("qa/certification/rdg/continuity-v80.json").fronts.find((x:{block_id:string})=>x.block_id==="MAT-ARIT-01");
const certified=new Set((front.r60_prior_ledger_paths??front.ledger_paths).flatMap((p:string)=>load(p).records).filter((x:{semantic_status:string})=>x.semantic_status==="PASS_SEMANTIC").map((x:{id:string})=>x.id));
const successor=new Set(load("qa/certification/rdg/evidence/MAT-ARIT-01-R56-individual-review.json").records.map((x:{id:string})=>x.id));
const selections=new Map<string,string>(front.selection_paths.flatMap((p:string)=>load(p).items).map((x:{id:string;content_sha256:string})=>[x.id,x.content_sha256]));
const repairs=new Map<string,{previous_sha256:string;candidate_sha256:string}>(load(front.r64_repair_path).records.map((x:{id:string;previous_sha256:string;candidate_sha256:string})=>[x.id,x]));
const partial=load("qa/certification/rdg/evidence/MAT-ARIT-01-R76-third-claim-review.json");
const partialById=new Map<string,{content_hash:string;subdecision:{visible:string;reconstructed:string;truth:boolean;feedback:string};semantic_status:string}>(partial.records.map((x:{id:string})=>[x.id,x]));
// Qualitative adjudication of the whole visible task, not a count of
// operators or the declared cognitive stage. A score below 3 blocks PASS.
const familyF:Record<string,{score:number;objectives:string[];reason:string}>={
 "resta-de-entero-negativo":{score:3,objectives:["OP-01"],reason:"Reconocer el opuesto al restar un entero negativo y aplicar la resta final; transferencia elemental de signos."},
 "cociente-con-agrupacion":{score:3,objectives:["OP-01"],reason:"Determinar el divisor completo antes de dividir; una agrupación y un cociente exacto."},
 "division-producto-izquierda-derecha":{score:3,objectives:["OP-01"],reason:"Decidir el orden entre división y producto de igual prioridad y aplicar la resta final."},
 "enteros-desplazamiento-signos":{score:3,objectives:["OP-01"],reason:"Traducir subir/bajar a desplazamientos orientados y conservar el signo en el cálculo independiente."},
 "precedencia-sin-parentesis":{score:3,objectives:["OP-01"],reason:"Distinguir suma y producto sin agrupación y reconocer un error de precedencia."},
 "presupuesto-dos-compras":{score:3,objectives:["OP-02","OP-01"],reason:"Interpretar dos gastos, uno multiplicativo, y determinar el saldo; verificar la expresión de transferencia separada."},
 "reconstruir-inventario-inicial":{score:3,objectives:["OP-02","OP-01"],reason:"Invertir entradas y salidas para reconstruir el estado inicial; distinguir resta de grupo y signo interior."},
 "cambio-contextual-inventario":{score:3,objectives:["OP-02","OP-01"],reason:"Modificar cantidad de cajas y contenido de cada caja restante, no el total original directamente."},
 "inventario-flujos-independientes":{score:3,objectives:["OP-02","OP-01"],reason:"Modelar dos flujos multiplicativos con signos opuestos; la transferencia tiene factores independientes, sin cancelación exigida."},
 "reparto-neto-exacto":{score:3,objectives:["OP-02","OP-01"],reason:"Calcular inventario neto antes del reparto y aplicar el divisor al grupo completo."},
 "raiz-producto-suma-resta":{score:3,objectives:["OP-01","OP-04"],reason:"Combinar raíz principal, multiplicación y operaciones de menor prioridad sin apoyo visual."},
 "factor-comun-diferencia-compuesta":{score:2,objectives:["OP-01","OP-03"],reason:"El resultado puede obtenerse calculando ambos productos. La afirmación no exige justificar factor común ni equivalencia; falta evidencia de estrategia avanzada."},
 "resta-anidada-distributiva":{score:3,objectives:["OP-01"],reason:"Agrupaciones anidadas, resta exterior y cambio de signo del producto; transferencia con diferencia interna negativa. No acredita por sí sola justificación distributiva OP-03."},
 "distributiva-signo-negativo":{score:2,objectives:["OP-01","OP-03"],reason:"El paso del estímulo apunta al término negativo, pero el nuevo cálculo permite evaluar productos sin justificar la transformación; el nivel avanzado completo queda pendiente."},
 "factor-comun-dos-grupos":{score:2,objectives:["OP-01","OP-03"],reason:"Reconocer diferencia común es útil, pero comprobar valores no obliga a explicar por qué se conserva la equivalencia ni a elegir una estrategia."},
 "diferencia-productos-no-identicos":{score:2,objectives:["OP-01"],reason:"Se evalúan dos productos con grupos distintos; no se solicita reconocer una cancelación inválida ni justificar una equivalencia. Reforzar decisión estratégica antes de certificar como avanzado."},
 "raiz-producto-cociente-agrupado":{score:3,objectives:["OP-01","OP-04"],reason:"Combinar dos ramas independientes, raíz principal y producto con signo exterior, cociente de una agrupación y suma final; requiere coordinar el procedimiento."}
};
afterEach(cleanup);
for(const level of MATH_LEVELS)it("R75 live per-ID UI and subdecision checks "+level,()=>{
 const bank=MATH_MODES.flatMap(m=>mathM3R50ActivationPool("Aritmética","Operaciones",level,m)).filter(q=>!certified.has(q.id)&&!successor.has(q.id));
 const live=new Map(MATH_MODES.flatMap(m=>mathM3ActivePool("Aritmética","Operaciones",level,m)).map(q=>[q.id,q]));
 let totalPaths=0,repaired=0,fallback=0;
 for(const old of bank){
  const audit=auditSubdecisions(old);
  const q=live.get(old.id);if(!q)throw Error("live ID missing "+old.id);
  const baseline=sha(old),candidate=sha(q),changed=baseline!==candidate,repair=repairs.get(old.id);
  expect(candidate,old.id+" current selection").toBe(selections.get(old.id));
  if(repair){expect(baseline).toBe(repair.previous_sha256);expect(candidate).toBe(repair.candidate_sha256);expect(changed).toBe(true);}
  else expect(changed).toBe(false);
  if(changed)repaired++;
  let routes=0;
  const report=vi.fn(),next=vi.fn();
  if(q.mode==="clasificar"){
   const decisions=q.assertions.map(a=>{
    const m=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(a.text);
    if(m){const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];return n===BigInt(m[2])*d;}
    const v=audit.claims.find((v:{text:string})=>v.text===a.text);
    if(!v)throw Error("unknown claim "+a.text);return v.truth as boolean;
   });
   expect(decisions).toEqual(q.assertions.map(a=>a.truth));
   if(changed){
    const reviewed=partialById.get(q.id);expect(reviewed?.semantic_status).toBe("REVIEW");expect(reviewed?.content_hash).toBe(candidate);
    const claim=q.assertions.find(a=>a.text.startsWith("En otro cálculo, la expresión "));if(!claim||!reviewed)throw Error("review scope "+q.id);
    const m=/^En otro cálculo, la expresión (.+) vale (-?\d+)\.$/.exec(claim.text);if(!m)throw Error("visible claim");
    const [n,d]=evaluateVisibleExpression(m[1]) as [bigint,bigint];expect(reviewed.subdecision.visible).toBe(claim.text);expect(d).toBe(1n);expect(String(n)).toBe(reviewed.subdecision.reconstructed);expect(claim.truth).toBe(reviewed.subdecision.truth);expect(q.assertionExplanations?.[claim.text]).toBe(reviewed.subdecision.feedback);
    const family=familyF[q.operation];if(!family)throw Error('missing F adjudication '+q.id);
    expect(q.assertions).toHaveLength(3);expect(q.prompt).toBe(old.prompt);
    console.log('R78_F_ID '+JSON.stringify({id:q.id,hash:candidate,level:q.level,operation:q.operation,prompt:q.prompt,claims:q.assertions.map(a=>a.text),objective_ids_proposed:family.objectives,F:{score:family.score,reason:family.reason},source:'PHUMA-UNAH-2026; plan MAT-ARIT-01-R4-candidate; pp. 6, 53, 55, 57, 60 impresas',status:'REVIEW',remaining:['A_H_COMPLETE','G_BILATERAL_DISTRIBUTION','PUBLICATION']}));
   }
   // For repaired claims verify all combinations, not just uniform inversion.
   for(const mask of (changed?[0,1,2,3,4,5,6,7]:[0,7])){
    render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
    const chosen=decisions.map((v,i)=>(mask&(1<<i)?!v:v)?"Verdadero":"Falso");
    for(let i=0;i<3;i++){expect(screen.getByText(q.assertions[i].text,{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));}
    expect(report).toHaveBeenCalledExactlyOnceWith(mask===0,chosen.join(" · "));
    const fb=screen.getByTestId("learning-feedback");
    if(mask===7||changed)for(const a of q.assertions){expect(q.assertionExplanations?.[a.text]).toBeTruthy();expect(fb).toHaveTextContent(q.assertionExplanations![a.text]);}
    fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();report.mockClear();next.mockClear();routes++;
   }
  }else{
   const lists=q.mode==="quiz"?[q.options]:q.steps.map(s=>s.choices);
   const keys=q.mode==="quiz"?[q.answerIndex]:q.steps.map(s=>s.answerIndex);
   const expected=q.mode==="quiz"?[audit.oracle.value]:[audit.oracle.step,audit.oracle.value];
   for(let j=0;j<lists.length;j++){const values=lists[j].map(canonicalValue);expect(new Set(values).size).toBe(4);expect(values[keys[j]]).toBe(expected[j]);}
   const cases=[keys,...keys.flatMap((k,j)=>lists[j].map((_,i)=>i).filter(i=>i!==k).map(i=>keys.map((key,p)=>p===j?i:key)))];
   for(const selection of cases){
    render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
    const values=selection.map((idx,j)=>lists[j][idx]);const ok=selection.every((idx,j)=>idx===keys[j]);
    for(const v of values)fireEvent.click(screen.getByRole("button",{name:v,exact:true}));
    expect(report).toHaveBeenCalledExactlyOnceWith(ok,values.join(" → "));
    const fb=screen.getByTestId("learning-feedback");expect(fb).toHaveTextContent(q.explanation);
    for(let j=0;j<selection.length;j++)if(selection[j]!==keys[j]){
     const wrong=values[j];const explicit=q.mode==="construir"&&j===0?q.stepOptionExplanations?.[wrong]:q.optionExplanations?.[wrong];
     const cause=explicit??(q.mode==="construir"&&j===0?operationStepReason(q,wrong):undefined);
     expect(cause,q.id+" "+wrong).toBeTruthy();expect(fb).toHaveTextContent(cause!);
     if(!explicit)fallback++;
    }
    fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();report.mockClear();next.mockClear();routes++;
   }
  }
  totalPaths+=routes;console.log("R75_LIVE_UI_ID "+JSON.stringify({id:q.id,baseline:sha(old),candidate:sha(q),routes,changed,semantic_pass:0}));
 }
 const counts={principiante:56,intermedio:79,avanzado:122};
 expect(bank).toHaveLength(counts[level]);
 expect(repaired).toBe(bank.filter(q=>repairs.has(q.id)).length);
 expect(partialById.size).toBe(repairs.size);
 expect(partial.authority).toBe("PARTIAL_REVIEW_NO_PASS_NO_LEDGER");
 console.log("R75_LIVE_UI_SUMMARY "+JSON.stringify({level,ids:bank.length,paths:totalPaths,repair_candidates:repaired,fallback,semantic_pass:0}));
},120000);

it("R79 isolated equivalence successors: polynomial identity oracle, hashes, all response paths",()=>{
 const active=mathM3ActivePool("Aritmética","Operaciones","avanzado","clasificar");
 const eligible=new Set(R79_IDS);expect(eligible.size).toBe(12);
 const found=active.filter(q=>eligible.has(q.id));expect(found).toHaveLength(12);
 // Individual F reassessment of the isolated R79 successors, bound to the
 // exact new visible stimulus. Universal equivalence needs a transformation
 // or a counterexample; a single confirming substitution cannot prove it.
 const fReview:Record<string,{left:string;right:string;reason:string}> = {
 "2-0":{left:"(□+4)×7−(□−3)×7",right:"(4−3)×7",reason:"Distinguir la resta de un grupo completo de la resta de constantes; un contraejemplo o la distribución refuta la identidad universal."},
 "2-1":{left:"9×(□−2)−6×(□−2)",right:"3×(□−2)",reason:"Reconocer y conservar el factor algebraico completo; combinar coeficientes sin sustituir una incógnita concreta."},
 "2-2":{left:"(□+5)×8−(□+1)×8",right:"4×8",reason:"Extraer el factor constante y justificar la cancelación de la variable al restar dos expresiones."},
 "3-0":{left:"−5×(□−7)+5×□",right:"35",reason:"Distribuir un coeficiente negativo y distinguir términos opuestos de la constante que permanece."},
 "3-1":{left:"4×(3−□)−12",right:"−4×□",reason:"Distribuir sobre una diferencia y reconocer que solo se cancela la constante, no el término variable."},
 "3-2":{left:"−6×(□+2)+6×□",right:"12",reason:"Refutar la pérdida de signo al distribuir un coeficiente negativo; la cancelación de la variable no cambia el signo de la constante."},
 "3-3":{left:"(□+2)×(□−3)+(□+4)×(□−3)",right:"(2×□+6)×(□−3)",reason:"Factorizar dos productos con factores variables y combinar los términos semejantes del factor restante."},
 "3-4":{left:"7×(□−4)+2×(□−4)−3×(□−4)",right:"6×(□−4)",reason:"Conservar el factor común en tres términos y combinar coeficientes con sus signos."},
 "3-5":{left:"(□+2)×(□−1)−(□+2)×(□+1)",right:"0",reason:"Distinguir factores diferentes, extraer el factor común y refutar una cancelación que no es válida para todo entero."},
 "3-6":{left:"5×(□−4)−3×(□+4)",right:"2×□−32",reason:"Distribuir la resta sobre el segundo producto y combinar separadamente los términos variables y constantes."},
 "3-7":{left:"(□+3)×(□−3)−□×□",right:"−9",reason:"Reconocer un producto de conjugados y cancelar los términos cuadráticos y lineales para establecer una identidad."},
 "3-8":{left:"8×(□−2)−5×(□+2)",right:"3×(□−2)",reason:"Refutar una factorización inválida de paréntesis diferentes mediante distribución o contraejemplo; conservar los términos constantes."}
 };
 expect(Object.keys(fReview)).toHaveLength(12);
 // Bound the degree structurally: multiplication adds degrees, sums take
 // the maximum, unary signs preserve degree. No division or roots admitted.
 const degree=(s:string)=>{
  const tokens=s.replace(/−/g,"-").match(/\d+|[□()+×-]/g)??[];
  if(tokens.join("")!==s.replace(/−/g,"-"))throw Error("unsupported polynomial");
  let i=0;
  const atom=():number=>{const t=tokens[i++];if(t==="+"||t==="-")return atom();if(t==="("){const d=sum();if(tokens[i++]!==")")throw Error("missing group");return d;}if(t==="□")return 1;if(t&&/^\d+$/.test(t))return 0;throw Error("invalid atom");};
  const product=():number=>{let d=atom();while(tokens[i]==="×"){i++;d+=atom();}return d;};
  const sum=():number=>{let d=product();while(tokens[i]==="+"||tokens[i]==="-"){i++;d=Math.max(d,product());}return d;};
  const d=sum();if(i!==tokens.length)throw Error("trailing tokens");return d;
 };
 const identity=(left:string,right:string)=>{
  for(const s of [left,right])expect(degree(s)).toBeLessThanOrEqual(2);
  const points=[0n,1n,-1n].map(n=>{
   const a=evaluateVisibleExpression(left,[n,1n]) as [bigint,bigint];
   const b=evaluateVisibleExpression(right,[n,1n]) as [bigint,bigint];
   return {x:String(n),left:String(a[0]),right:String(b[0]),equal:a[0]*b[1]===b[0]*a[1]};
  });
  return {truth:points.every(p=>p.equal),points};
 };
 expect(identity("(□+1)×(□−1)","□×□−1").truth).toBe(true);
 expect(identity("□×□","□").truth).toBe(false);
 expect(()=>identity("□×(□−1)×(□+1)","0")).toThrow();
 for(const old of found){
  const q=repairOperationR79Candidate(old),previous=sha(old),candidate=sha(q);
  expect(previous).toBe(selections.get(old.id));expect(candidate).not.toBe(previous);
  expect(q.id).toBe(old.id);expect(q.prompt).toBe(old.prompt);
  const changed=q.assertions.map((a,i)=>a.text!==old.assertions[i].text?i:-1).filter(i=>i>=0);expect(changed).toHaveLength(1);
  const index=changed[0],claim=q.assertions[index];
  const m=/^En otro cálculo, la expresión (.+) es equivalente a (.+) para todo entero □\.$/.exec(claim.text);
  if(!m)throw Error("unrecognized R79 claim "+q.id);
  const proof=identity(m[1],m[2]);expect(proof.truth).toBe(claim.truth);
  const key=/^math-m(2|3)-aritmetica-operaciones-clasificar-avanzado-(\d+)$/.exec(q.id);
  if(!key)throw Error("unexpected F reassessment ID "+q.id);
  const f=fReview[key[1]+"-"+key[2]];
  if(!f)throw Error("missing individual F reassessment "+q.id);
  expect([m[1],m[2]]).toEqual([f.left,f.right]);
  expect(f.reason.length).toBeGreaterThan(40);
  const predecessor=partialById.get(q.id);
  expect(predecessor?.content_hash).toBe(previous);
  console.log("R80_CANDIDATE_F_ID "+JSON.stringify({id:q.id,previous_sha256:previous,candidate_sha256:candidate,level:q.level,objective_ids_proposed:["OP-03"],claim:claim.text,F:{score:3,reason:f.reason},authority:"CANDIDATE_F_REVIEW_ONLY",semantic_status:"REVIEW",activation:false,remaining:["A_H_COMPLETE","G_CURRENT_BILATERAL_DISTRIBUTION","NEW_MANIFEST","PUBLICATION"]}));
  expect(q.assertions.map(a=>a.truth)).toEqual(old.assertions.map(a=>a.truth));
  expect(q.assertionExplanations?.[claim.text]).toBeTruthy();
  for(let mask=0;mask<8;mask++){
   const report=vi.fn(),next=vi.fn();
   render(<MathExerciseCard item={q} onResult={report} onNext={next} isLast={false}/>);
   const chosen=q.assertions.map((a,i)=>(mask&(1<<i)?!a.truth:a.truth)?"Verdadero":"Falso");
   for(let i=0;i<3;i++){expect(screen.getByText(q.assertions[i].text,{exact:true})).toBeTruthy();fireEvent.click(screen.getByRole("button",{name:chosen[i],exact:true}));}
   expect(report).toHaveBeenCalledExactlyOnceWith(mask===0,chosen.join(" · "));
   expect(screen.getByTestId("learning-feedback")).toHaveTextContent(q.assertionExplanations![claim.text]);
   fireEvent.click(screen.getByRole("button",{name:"Continuar"}));expect(next).toHaveBeenCalledTimes(1);cleanup();
  }
  console.log("R79_CANDIDATE "+JSON.stringify({id:q.id,previous_sha256:previous,candidate_sha256:candidate,claim:claim.text,proof,feedback:q.assertionExplanations![claim.text],ui_paths:8,status:"REVIEW",activation:false}));
 }
 expect(active.filter(q=>!eligible.has(q.id)).every(q=>repairOperationR79Candidate(q)===q)).toBe(true);
},60000);
