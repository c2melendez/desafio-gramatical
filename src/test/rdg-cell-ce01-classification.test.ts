import {createElement} from "react";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {ScienceExerciseCard} from "@/components/games/ScienceExerciseCard";
import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {SCIENCE_LEVELS,type ScienceItem} from "@/lib/science-m1";
import {cellR147Classification} from "@/lib/science-cell-r147-candidate";
import {assessCellR147} from "@/lib/science-cell-r147-oracle";
import {cellCE01ClassificationCandidates} from "@/lib/science-cell-ce01-classification";
import selection from "../../qa/certification/rdg/selections/NATURALES-01-R205.json";
const digest=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
// Reviewed, complete visible observations; a substring match cannot establish B.
const witness=[
 [["un ciliado aislado ingiere alimento y expulsa residuos sin órganos","unidad estructural y funcional","necesidad de tejidos para toda función vital"],["en una cámara se sigue una bacteria individual hasta que aparecen dos descendientes","procedencia de células nuevas a partir de otras células","formación de células sin progenitor"],["una partícula con cubierta proteica se multiplica solamente en células susceptibles y no tiene citoplasma propio","entidad acelular dependiente de hospedero","organismo celular con metabolismo propio"]],
 [["un cultivo de protistas individuales mantiene intercambio de sustancias y cada unidad responde al medio aunque no haya tejidos","unidad estructural y funcional","dependencia obligatoria de órganos diferenciados"],["se marcan dos células iniciales con señales distintas y se observa la separación de sus descendientes conservando la señal correspondiente","procedencia de células nuevas a partir de otras células","aparición de células independientes de las unidades iniciales"],["una preparación sin células conserva partículas con genoma pero no aumenta su número; al añadir células susceptibles se producen partículas nuevas sin ribosomas propios","entidad acelular dependiente de hospedero","multiplicación por división de unidades celulares propias"]],
 [["en un medio adecuado un protista aislado conserva movimiento dirigido e intercambio; un extracto sin unidades intactas no mantiene ambas funciones coordinadas","unidad estructural y funcional","suficiencia de componentes aislados para toda actividad coordinada"],["dos cámaras cerradas contienen igual número inicial de células; solo en una se registran sucesivas divisiones y se puede asociar cada unidad final a una inicial","procedencia de células nuevas a partir de otras células","prueba de origen espontáneo por el aumento de recuento"],["una fracción conserva partículas con cápside y genoma sin ribosomas; produce descendencia solo en cultivos susceptibles con maquinaria de traducción funcional","entidad acelular dependiente de hospedero","organización celular con traducción propia"]]
];
// CE-01 causal explanation adjudication: exact reviewed clauses, scoped to the
// nine frozen observations. A change must be reviewed, not inferred from the key.
// Anchor: RDG NATURALES-01-R205 CE-01; UNAH PRE-U 2026 p.7 (printed).
const causalWitness=[
 ["La actividad del organismo se realiza en una sola célula, sin tejidos.","El seguimiento registra la célula inicial y sus descendientes por división.","La ausencia de citoplasma y la dependencia de hospedero son incompatibles con organización celular propia."],
 ["Las funciones observadas pertenecen a cada unidad celular; no requieren órganos.","La señal y el seguimiento de las divisiones permiten relacionar descendientes y progenitoras.","La producción de partículas requiere maquinaria de las células susceptibles; no es división celular."],
 ["El contraste apoya que la unidad celular organizada integra funciones, sin afirmar que toda función requiera células intactas.","La observación del linaje, no el recuento aislado, sustenta la procedencia celular.","La falta de ribosomas y la necesidad de traducción hospedera sustentan organización acelular dependiente."]
];
const parse=(q:ScienceItem)=>/^Tres registros independientes de (observación celular|cambios experimentales|comparación experimental): A\) (.+); B\) (.+); C\) (.+)\. Clasifica cada atribución como verdadera o falsa\.$/.exec(q.prompt);
function assess(q:ScienceItem,old:ScienceItem,stage:number,caseIndex:number){
 const p=parse(q),prior=parse(old);expect(p&&prior).toBeTruthy();
 expect(p![1]).toBe(prior![1]);expect(p![3]).toBe(prior![3]);expect(p![4]).toBe(prior![4]);
 expect(q.level).toBe(SCIENCE_LEVELS[stage]);expect(q.mode).toBe("clasificar");expect(q.subtopic).toBe("Célula");
 const [observation,valid,invalid]=witness[stage][caseIndex];expect(p![2]).toBe(observation);
 expect(q.assertions).toHaveLength(3);
 const m=/^Registro A: la función o rasgo indicado corresponde a (.+)\.$/.exec(q.assertions[0].text);expect(m).toBeTruthy();
 expect([valid,invalid]).toContain(m![1]);const truth=m![1]===valid;
 expect(q.assertions[0].truth).toBe(truth);
 const retained=assessCellR147(old).decisions.slice(1);
 expect(q.assertions.slice(1)).toEqual(old.assertions.slice(1));
 const truths=[truth,...retained.map(x=>x.truth)];expect(truths.some(Boolean)&&truths.some(x=>!x)).toBe(true);
 expect(q.expected).toBe(truths.map(x=>x?"Verdadero":"Falso").join(" · "));
 const expectedFeedback="Registro A: "+(truth?"Verdadero. ":"Falso. ")+causalWitness[stage][caseIndex]+" "+(truth?"La atribución coincide.":"La atribución propuesta no explica la evidencia; corresponde a "+valid+".")+" "+retained.map(x=>x.feedback).join(" ");
 expect(q.explanation).toBe(expectedFeedback);

 return {id:q.id,content_hash:digest(q),objective_ids:["CE-01",...new Set(retained.map(x=>x.objective))],truth};
}
it("CE-01: nine isolated successors cover functional unit, lineage and acellular limit at every level",()=>{
 const selected=new Map(selection.items.map(q=>[q.id,q.content_sha256]));
 const records=SCIENCE_LEVELS.flatMap((level,stage)=>{
  const old=cellR147Classification(level),rows=cellCE01ClassificationCandidates(level);
  expect(rows).toHaveLength(3);
  const by=new Map(rows.map(q=>[q.id,q.successor]));
  const projected=old.map(q=>by.get(q.id)??q);
  expect(projected).toHaveLength(old.length);expect(new Set(projected.map(q=>q.prompt)).size).toBe(old.length);
  const coverage=new Set(rows.flatMap((r,i)=>assess(r.successor,r.predecessor,stage,i).objective_ids));
  for(const q of old.filter(q=>!by.has(q.id)))for(const objective of assessCellR147(q).objectives)coverage.add(objective);
  expect([...coverage].sort()).toEqual(["CE-01","CE-02","CE-03","CE-04"]);
  return rows.map((r,i)=>{
   expect(selected.get(r.id)).toBe(digest(r.predecessor));expect(digest(r.successor)).not.toBe(digest(r.predecessor));
   expect(r.semantic_status).toBe("REVIEW");return assess(r.successor,r.predecessor,stage,i);
  });
 });
 expect(records).toHaveLength(9);expect(new Set(records.map(r=>r.id)).size).toBe(9);
 console.log("ADM_CE01_CLASSIFICATION_CANDIDATES "+JSON.stringify({records,new_pass:0,activated:0}));
});
it("CE-01 rejects altered visible case, key, retained attribution and level",()=>{
 const r=cellCE01ClassificationCandidates(SCIENCE_LEVELS[0])[0],q=r.successor;
 expect(()=>assess({...q,prompt:q.prompt.replace("ciliado aislado","organelo aislado")},r.predecessor,0,0)).toThrow();
 expect(()=>assess({...q,assertions:q.assertions.map((a,i)=>i===0?{...a,truth:!a.truth}:a)},r.predecessor,0,0)).toThrow();
 expect(()=>assess({...q,assertions:q.assertions.map((a,i)=>i===1?{...a,text:"Registro B: alterado."}:a)},r.predecessor,0,0)).toThrow();
 expect(()=>assess({...q,level:SCIENCE_LEVELS[1]},r.predecessor,0,0)).toThrow();
});

it("CE-01 fails closed on every contradicted observation even when its original fragment remains",()=>{
 for(const [stage,level] of SCIENCE_LEVELS.entries()){
  for(const [caseIndex,r] of cellCE01ClassificationCandidates(level).entries()){
   const q=r.successor,visible=witness[stage][caseIndex][0];
   for(const changed of ["no se observó que "+visible,visible+" (registro desmentido por control independiente)"]){
    const altered={...q,prompt:q.prompt.replace(visible,changed)};
    expect(altered.prompt).not.toBe(q.prompt);
    expect(()=>assess(altered,r.predecessor,stage,caseIndex)).toThrow();
   }
  }
 }
});

// Exact observed nine-row excerpt from CI 47102496294/job 144239579380,
// artifact 15717030904: zero reserved/bilateral matches; all 26 local
// comparisons share two observations, with no identical triple/exact/compound.
const observedCE01=[["science-m1-biologia-celula-clasificar-principiante-0","1e159b335a558ce3739d8668e73e3b3758d4fa5c45719b494024ed17a2a4e7bd",2],["science-m1-biologia-celula-clasificar-principiante-1","1620d9da4f56a58a315e8a4838f5db8615039b6536570164be25fb28b99fb25e",3],["science-m1-biologia-celula-clasificar-principiante-2","7d13a627f680da1e55948a7c8c92e96d03711d5ddaf761246e2c63f841987db9",3],["science-m1-biologia-celula-clasificar-intermedio-0","49fdac8583872d3a6eb7223b90af85651f6c025fe14a8dbd5f8059d798b15e97",1],["science-m1-biologia-celula-clasificar-intermedio-1","eb5c5b7ed4f7ba20d9bc0b0ae9b8b31acfaed8ff8c6c2d63e2a2081bf1968648",4],["science-m1-biologia-celula-clasificar-intermedio-2","0bb735a274978912fa26b21cfe52c26f8b734aae3151c3f1811ed41e815993dc",2],["science-m1-biologia-celula-clasificar-avanzado-0","85cd626b3fc71db5437c273a511aebc95a33a275afef4c017900dbbab28bc4d1",1],["science-m1-biologia-celula-clasificar-avanzado-1","9f4a2b72c57b5db217129666c79750b8ba10ebc335e0aba19f221d8b261ca96b",5],["science-m1-biologia-celula-clasificar-avanzado-2","c1c20dd843fb8e8f0ef2583b0fb153dccbe287138114816e3362872239ba2fde",5]] as const;
it("CE-01 adjudicates the controlled three-observation variation and exercises all eight response paths per exact successor",()=>{
 const byId=new Map<string,{hash:string;near:number}>(observedCE01.map(([id,hash,near])=>[id,{hash,near}]));
 const unique=new Set<string>(),firsts=new Set<string>();let paths=0,near=0;
 for(const [stage,level] of SCIENCE_LEVELS.entries()){
  const old=cellR147Classification(level),rows=cellCE01ClassificationCandidates(level);
  const successors=new Map(rows.map(r=>[r.id,r.successor]));
  const projected=old.map(q=>successors.get(q.id)??q);
  const triples=projected.map(q=>JSON.stringify(parse(q)!.slice(2).sort()));
  expect(new Set(triples).size).toBe(projected.length);
  for(const [i,r] of rows.entries()){
   const q=r.successor,receipt=byId.get(q.id)!;
   expect(receipt.hash).toBe(digest(q));
   const witness=assess(q,r.predecessor,stage,i),retained=assessCellR147(r.predecessor).decisions.slice(1);
   const first=parse(q)![2];
   // CE-01 is a distinct substantive decision, not a new cosmetic label.
   expect(firsts.has(first)).toBe(false);firsts.add(first);
   expect(projected.filter(peer=>peer.id!==q.id).every(peer=>!parse(peer)!.slice(2).includes(first))).toBe(true);
   expect(witness.objective_ids).toContain("CE-01");
   const truth=[witness.truth,...retained.map(d=>d.truth)];
   for(let mask=0;mask<8;mask++){
    const chosen=truth.map((_,j)=>Boolean(mask&(1<<j))),events:boolean[]=[];let continued=0;
    const view=render(createElement(ScienceExerciseCard,{item:q,onResult:(ok:boolean)=>events.push(ok),onNext:()=>{continued++},isLast:false}));
    try{
     expect(screen.getByRole("heading",{name:q.prompt})).toHaveFocus();
     for(const [j,value] of chosen.entries()){
      expect(screen.queryByTestId("learning-feedback")).toBeNull();
      fireEvent.click(screen.getByRole("button",{name:value?"Verdadero":"Falso",exact:true}));
      if(j<2){expect(events).toEqual([]);expect(screen.getByRole("group",{name:"Afirmación "+(j+2)+" de 3"})).toHaveFocus();}
     }
     const correct=chosen.every((x,j)=>x===truth[j]);
     expect(events).toEqual([correct]);expect(screen.getByRole("group",{name:"Resultado y continuación"})).toHaveFocus();
     expect(screen.getByTestId("learning-feedback").textContent).toContain(q.explanation);
     fireEvent.click(screen.getByRole("button",{name:"Continuar",exact:true}));expect(continued).toBe(1);
     expect(events).toEqual([correct]);paths++;
    }finally{view.unmount();cleanup();}
   }
   unique.add(q.id);near+=receipt.near;
   console.log("ADM_CE01_INDIVIDUAL "+JSON.stringify({id:q.id,hash:digest(q),objective_ids:witness.objective_ids,B:{status:"VERIFIED",decisions:truth},G:{local_controlled:receipt.near,distinct_third:true,bilateral:0,reserved:0,source_run:47102496294},H:{paths:8,focus:true,one_score:true,no_early_feedback:true,continuation:true},semantic_status:"REVIEW",new_pass:0}));
  }
 }
 expect(unique.size).toBe(9);expect(paths).toBe(72);expect(near).toBe(26);
});

it("CE-01 rejects causal-feedback substitution, contradiction and missing correction for every successor",()=>{
 for(const [stage,level] of SCIENCE_LEVELS.entries()){
  for(const [i,r] of cellCE01ClassificationCandidates(level).entries()){
   const q=r.successor,clause=causalWitness[stage][i];
   expect(q.explanation).toContain(clause);
   for(const alteredClause of ["La respuesta se obtiene por descarte.", "No es cierto que "+clause, causalWitness[stage][(i+1)%3]]){
    const altered={...q,explanation:q.explanation.replace(clause,alteredClause)};
    expect(altered.explanation).not.toBe(q.explanation);
    expect(()=>assess(altered,r.predecessor,stage,i)).toThrow();
   }
   const correction=q.assertions[0].truth?"La atribución coincide.":"La atribución propuesta no explica la evidencia; corresponde a "+witness[stage][i][1]+".";
   expect(q.explanation).toContain(correction);
   const omitted={...q,explanation:q.explanation.replace(correction,"")};
   expect(()=>assess(omitted,r.predecessor,stage,i)).toThrow();
  }
 }
});

/** M2: use the native assembler, with explicit individual A-H decisions.
 * The predecessor remains selected and its historical PASS is not copied.
 * Prior successful CI 47122975612 / 144311611535 established B, G and H for
 * these exact candidate hashes; the same checks run in this candidate suite.
 * No ledger mutation, activation or publication authorization is emitted.
 */
it("CE-01 native successor dossiers: adjudicate nine repaired frozen identities without transferring predecessor PASS",async()=>{
 const {readFileSync}=await import("node:fs");
 const {cellCE01HeldRepair,scienceCE01FullCandidatePool}=await import("@/lib/science-cell-ce01-provider");
 const repaired=cellCE01HeldRepair();
 const {assembleDossiers}=await import("../../qa/certification/rdg/adjudication.mjs");
 const sha=(b:Buffer)=>createHash("sha256").update(b).digest("hex");
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 const planPath="qa/certification/rdg/plans/NATURALES-01-Celula.json";
 const oldPath="qa/certification/rdg/evidence/NATURALES-01-R210-pass.json";
 const sourcePath="src/test/rdg-cell-ce01-classification.test.ts";
 const pins:Record<string,string>={
  [planPath]:"37840c8f9b1a3ce9317c487acdbdab7684d1cf80",
  [oldPath]:"81e2826a8a5d24d0660753e5b8b83d47d1b3e16c",
  "qa/certification/rdg/selections/NATURALES-01-R205.json":"8f560f89e19a8cf180efdc6357cd9888c452e869",
  "qa/certification/rdg/contracts/NATURALES-01-R205.json":"0d26fe09890bda3a3b280ed1913058beefe5a799",
  "docs/fuentes_certificacion_paa_phuma_v6.json":"4f0553ab30025b3ca958340eea5caa9d7a74dc01",
  "src/lib/science-cell-ce01-classification.ts":"4a6d605d0fb8003267b1e1c47c84668da063872d",
  "src/lib/science-cell-r147-oracle.ts":"2a68330e9bab8115ab9bd2ff040bfb2e2c238e66",
  "src/lib/science-cell-r147-candidate.ts":"925fa8b2db4deb8540986a24cec1e70f3b2eac47",
  "src/components/games/ScienceExerciseCard.tsx":"a2c4a4cc96b506185f741df957b446b66a0324fc",
  "src/components/games/LearningFeedback.tsx":"259bbe3134bc95b91bc6059b08bb73a71b0883af",
  "qa/certification/rdg/adjudication.mjs":"b3f71ec18b2299094229e87221bb2a2013380262"
 };
 const dependencies:Record<string,string>={};
 for(const [p,pin] of Object.entries(pins)){
  const b=readFileSync(p);expect(blob(b),p).toBe(pin);dependencies[p]=sha(b);
 }
 dependencies[sourcePath]=sha(readFileSync(sourcePath));
 const plan=JSON.parse(readFileSync(planPath,"utf8")).route_specs[0];
 expect(plan.objectives.map((o:{id:string})=>o.id)).toEqual(["CE-01","CE-02","CE-03","CE-04"]);
 expect(plan.sources[0].pages).toContain(8);
 const prior=JSON.parse(readFileSync(oldPath,"utf8"));
 expect(prior.status).toBe("NATIVE_PUBLISHED_SEMANTIC_ADMISSION");
 const predecessors=new Map<string,{content_hash:string;decision:string}>(prior.decisions.map((x:{id:string;content_hash:string;decision:string})=>[x.id,x]));
 const observed=new Map(currentCE01Pairs.map(q=>[q.id,{hash:q.hash,near:q.peers.length}]));
 // Independent case-specific disciplinary judgments, not difficulty labels.
 const rationale=[
  ["Reconoce en un ciliado actividad vital sin órganos ni tejidos.","Reconoce relación progenitora-descendientes observada en una bacteria.","Reconoce ausencia de citoplasma y dependencia de hospedero como límite acelular."],
  ["Relaciona dos funciones simultáneas de cada protista con ausencia de tejidos.","Distingue linajes por dos marcas y continuidad de descendientes; no exige técnica molecular adicional.","Contrasta ausencia de producción sin células con producción al añadir hospedero y falta de ribosomas."],
  ["Compara protista intacto y extracto, discrimina actividad coordinada de capacidad de componentes aislados.","Distingue recuento de evidencia de linaje al comparar cámaras con igual cantidad inicial.","Relaciona cápside/genoma, ausencia de ribosomas y traducción hospedera funcional para discriminar reproducción celular."]
 ];
 const context={scope:"NATURALES-01",repository:"c2melendez/desafio-gramatical",criteria_revision:"7.11",dependencies};
 const entries:{id:string;content_sha256:string;live_content_sha256:string;queue:string;reasons:string[]}[]=[];
 const receipts:{receipt_id:string;id:string;content_sha256:string;repository:string;scope:string;criteria_revision:string;dependencies:Record<string,string>;criterion:string;kind:string;reason:string;source_ref:string;source_sha256:string;score:number;oracle_status?:string}[]=[];
 const lineage:{id:string;previous:string;successor:string;objective_ids:string[]}[]=[];
 for(const [stage,level] of SCIENCE_LEVELS.entries()){
  const baseline=cellR147Classification(level),candidates=cellCE01ClassificationCandidates(level);
  const projected=scienceCE01FullCandidatePool("Biología","Célula",level,"clasificar");
  expect(projected.map(x=>x.expected)).toEqual(baseline.map(x=>x.expected));
  expect(new Set(projected.map(x=>JSON.stringify(parse(x)!.slice(2).sort()))).size).toBe(baseline.length);
  for(const [i,r] of candidates.entries()){
   const q=r.id===repaired.id?repaired.successor:r.successor,pred=predecessors.get(r.id)!,proof=observed.get(r.id)!;
   const check=assess(r.successor,r.predecessor,stage,i),hash=digest(q);
   if(r.id===repaired.id){const {explanation:before,...old}=r.successor,{explanation:after,...fixed}=q;expect(fixed).toEqual(old);expect(after).toContain("la marca por sí sola no describe el mecanismo de división");expect(after).not.toContain("seguimiento de las divisiones");}
   expect(pred.decision).toBe("PASS_SEMANTIC");
   expect(pred.content_hash).toBe(digest(r.predecessor));
   expect(proof.hash).toBe(hash);expect(hash).not.toBe(pred.content_hash);
   expect(q.topic).toBe("Biología");expect(q.id).toBe(r.id);
   expect(q.assertions.map(x=>x.text).every((t,j)=>t.startsWith("Registro "+String.fromCharCode(65+j)+":"))).toBe(true);
   expect(q.formula).toContain(witness[stage][i][0]+" → "+witness[stage][i][1]);
   expect(q.formula).not.toContain(parse(r.predecessor)![2]);
   const retained=assessCellR147(r.predecessor).decisions.slice(1);
   const reasons:Record<string,string>={
    A:"Guía PHUMA 2026 p. física 8, plan R205 CE-01 y "+retained.map(x=>x.objective).join("/")+". "+rationale[stage][i],
    B:"Testigo visible CE-01 independiente y reconstrucción R147 de B/C: "+[check.truth,...retained.map(x=>x.truth)].join(", ")+". CI 47135406006, job 144356015345.",
    C:"Atribución contrastada "+witness[stage][i][1]+" frente a "+witness[stage][i][2]+"; B/C conservan contraste disciplinar "+retained.map(x=>x.concept).join("/")+"; secuencia V/F y distribución anterior intactas.",
    D:"Tres registros separados A/B/C, enunciado completo y atribuciones inequívocas; evidencia A: "+witness[stage][i][0]+".",
    E:(r.id===repaired.id?"La conservación de las señales permite relacionar los descendientes observados con sus progenitoras; la marca por sí sola no describe el mecanismo de división.":causalWitness[stage][i])+" La explicación explícita de B/C se coteja con R147. CI 47135406006: negativos de sustitución, contradicción y omisión.",
    F:rationale[stage][i]+" Conserva las dos decisiones R147 del nivel. Perfil cualitativo del plan; no equivalencia psicométrica.",
    G:"Consolidación controlada: "+proof.near+" señales locales de dos registros compartidos, no triple idéntico; nueva decisión CE-01 y cuota/rotación preservadas. CI bilateral 47137906755/job 144364984627 (37 estímulos R2) sin colisión con Repaso ni Estudio/Simulacro.",
    H:"Tres atribuciones textuales, controles V/F, ocho trayectorias por ID, foco, una puntuación, feedback diferido y continuación observados en CI 47135406006; sin pretensión de aval docente ni prueba física."
   };
   entries.push({id:q.id,content_sha256:hash,live_content_sha256:hash,queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]});
   for(const k of "ABCDEFGH"){
    receipts.push({receipt_id:q.id+":CE01-current:"+k,id:q.id,content_sha256:hash,repository:context.repository,scope:context.scope,criteria_revision:context.criteria_revision,dependencies,criterion:k,kind:"INDIVIDUAL_CRITERION",reason:reasons[k],source_ref:sourcePath,source_sha256:dependencies[sourcePath],score:3,...(k==="B"?{oracle_status:"VERIFIED"}:{})});
   }
   lineage.push({id:q.id,previous:pred.content_hash,successor:hash,objective_ids:check.objective_ids});
  }
 }
 const dossier=assembleDossiers({entries},receipts,context);
 expect(dossier.records).toHaveLength(9);
 expect(dossier.counts.SUBMIT_NATIVE_ADJUDICATION).toBe(9);
 expect(dossier.records.every((x:{decision:string})=>x.decision==="SUBMIT_NATIVE_ADJUDICATION")).toBe(true);
 expect(dossier.new_pass).toBe(0);expect(dossier.publication_authorized).toBe(false);
 console.log("ADM_CE01_NATIVE_DOSSIER "+JSON.stringify({source_run:47135406006,source_job:144356015345,bilateral_run:47137906755,bilateral_job:144364984627,lineage,dossier}));
});

it("CE01 projects only the eight observed complete successors into the exact current 450-item R229 inventory",async()=>{
 const {SCIENCE_MODES}=await import("@/lib/science-m1");
 const {scienceR229CandidatePool}=await import("@/lib/science-cell-r229-provider");
 const {scienceCE01CandidatePool,CE01_APPROVED_PROJECTION,CE01_HELD_ID,CE01_REVIEW_RECEIPT}=await import("@/lib/science-cell-ce01-provider");
 const by=new Map<string,{previous:string;successor:string}>(CE01_APPROVED_PROJECTION.map(x=>[x.id,x]));
 const ids=new Set<string>();let changed=0,retained=0;
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const base=scienceR229CandidatePool("Biología","Célula",level,mode),projected=scienceCE01CandidatePool("Biología","Célula",level,mode);
  expect(projected.map(q=>q.id)).toEqual(base.map(q=>q.id));
  for(const [i,q] of projected.entries()){
   expect(ids.has(q.id)).toBe(false);ids.add(q.id);
   const receipt=by.get(q.id);
   if(receipt){expect(digest(base[i])).toBe(receipt.previous);expect(digest(q)).toBe(receipt.successor);expect(mode).toBe("clasificar");changed++;}
   else {expect(digest(q)).toBe(digest(base[i]));retained++;}
   if(q.id===CE01_HELD_ID)expect(q).toEqual(base[i]);
  }
  expect(scienceCE01CandidatePool("Biología","Genética",level,mode)).toEqual(scienceR229CandidatePool("Biología","Genética",level,mode));
 }
 expect(ids.size).toBe(450);expect(changed).toBe(8);expect(retained).toBe(442);expect(CE01_REVIEW_RECEIPT.new_pass).toBe(0);
 console.log("ADM_CE01_PROJECTED_SELECTION "+JSON.stringify({positions:ids.size,changed,retained,held:CE01_HELD_ID,activated:0,new_pass:0}));
});
it("CE01 held case repairs E only; the eight approved hashes remain intact and the exception is not selected",async()=>{
 const {cellCE01HeldRepair,CE01_APPROVED_PROJECTION}=await import("@/lib/science-cell-ce01-provider");
 const r=cellCE01HeldRepair();
 const {explanation:old,...before}=r.previous,{explanation:fixed,...after}=r.successor;
 expect(after).toEqual(before);
 expect(old).toContain("seguimiento de las divisiones");
 expect(fixed).not.toContain("seguimiento de las divisiones");
 expect(fixed).toContain("la marca por sí sola no describe el mecanismo de división");
 expect(fixed).toContain("Registro B:");expect(fixed).toContain("Registro C:");
 expect(digest(r.previous)).toBe("eb5c5b7ed4f7ba20d9bc0b0ae9b8b31acfaed8ff8c6c2d63e2a2081bf1968648");
 expect(digest(r.successor)).not.toBe(digest(r.previous));
 expect(CE01_APPROVED_PROJECTION.some(x=>String(x.id)===r.id)).toBe(false);
 console.log("ADM_CE01_E_REPAIR "+JSON.stringify({id:r.id,previous:digest(r.previous),successor:digest(r.successor),changed:["explanation"],semantic_status:"REVIEW",new_pass:0}));
});

it("CE01 corrected ninth identity preserves the prior B/G visible decisions and verifies E/H on all eight new-hash paths",async()=>{
 const {cellCE01HeldRepair,scienceCE01FullCandidatePool}=await import("@/lib/science-cell-ce01-provider");
 const r=cellCE01HeldRepair(),q=r.successor;
 expect(digest(q)).toBe("49df716c97fffd6a8fdcbcf58357a17878fce7f25b0ea0f77dcfc7b80e0d73aa");
 const old=cellCE01ClassificationCandidates("intermedio").find(x=>x.id===r.id)!;
 const proven=assess(r.previous,old.predecessor,1,1),retained=assessCellR147(old.predecessor).decisions.slice(1);
 const truths=[proven.truth,...retained.map(x=>x.truth)];
 expect(q.prompt).toBe(r.previous.prompt);expect(q.assertions).toEqual(r.previous.assertions);expect(q.expected).toBe(r.previous.expected);
 const cause="La conservación de las señales permite relacionar los descendientes observados con sus progenitoras; la marca por sí sola no describe el mecanismo de división.";
 expect(q.explanation).toBe("Registro A: Verdadero. "+cause+" La atribución coincide. "+retained.map(x=>x.feedback).join(" "));
 expect(q.explanation).not.toContain("seguimiento de las divisiones");
 let paths=0;
 for(let mask=0;mask<8;mask++){
  const selected=truths.map((_,j)=>Boolean(mask&(1<<j))),events:boolean[]=[];let next=0;
  const view=render(createElement(ScienceExerciseCard,{item:q,onResult:(ok:boolean)=>events.push(ok),onNext:()=>{next++},isLast:false}));
  try{
   expect(screen.getByRole("heading",{name:q.prompt})).toHaveFocus();
   for(const [j,value] of selected.entries()){
    expect(screen.queryByTestId("learning-feedback")).toBeNull();
    fireEvent.click(screen.getByRole("button",{name:value?"Verdadero":"Falso",exact:true}));
    if(j<2){expect(events).toEqual([]);expect(screen.getByRole("group",{name:"Afirmación "+(j+2)+" de 3"})).toHaveFocus();}
   }
   expect(events).toEqual([selected.every((v,j)=>v===truths[j])]);expect(screen.getByTestId("learning-feedback").textContent).toContain(q.explanation);
   expect(screen.getByRole("group",{name:"Resultado y continuación"})).toHaveFocus();
   fireEvent.click(screen.getByRole("button",{name:"Continuar",exact:true}));expect(next).toBe(1);paths++;
  }finally{view.unmount();cleanup();}
 }
 const pool=scienceCE01FullCandidatePool("Biología","Célula","intermedio","clasificar");
 expect(pool.find(x=>x.id===q.id)).toEqual(q);expect(paths).toBe(8);
 console.log("ADM_CE01_HELD_REVIEW "+JSON.stringify({id:q.id,previous:digest(r.previous),successor:digest(q),B:{status:"VERIFIED",decisions:truths,scope:"unchanged visible decisions"},E:{score:3,reason:cause},H:{paths,focus:true,one_score:true,no_early_feedback:true,continuation:true},G:{scope:"visible prompt/decision unchanged; final R2 bilateral comparison required"},semantic_status:"REVIEW",new_pass:0}));
});

 // Exact combined-candidate comparison: 47137906755/job 144364984627.
 // Play R2 dcfeee5 + successor bed9a52; 37 reserved stimuli, 1420 references
 // plus 168 proposed Study/Sim items. A local near signal is never itself PASS.
 const currentCE01Pairs=[
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-0",
    "hash": "1e159b335a558ce3739d8668e73e3b3758d4fa5c45719b494024ed17a2a4e7bd",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-principiante-7",
        "near": 0.4655
      },
      {
        "id": "science-m3-biologia-celula-clasificar-principiante-7",
        "near": 0.5
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-1",
    "hash": "1620d9da4f56a58a315e8a4838f5db8615039b6536570164be25fb28b99fb25e",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-principiante-8",
        "near": 0.5238
      },
      {
        "id": "science-m2-biologia-celula-clasificar-principiante-1",
        "near": 0.6102
      },
      {
        "id": "science-m2-biologia-celula-clasificar-principiante-8",
        "near": 0.5484
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-2",
    "hash": "7d13a627f680da1e55948a7c8c92e96d03711d5ddaf761246e2c63f841987db9",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-principiante-9",
        "near": 0.5
      },
      {
        "id": "science-m3-biologia-celula-clasificar-principiante-2",
        "near": 0.5692
      },
      {
        "id": "science-m3-biologia-celula-clasificar-principiante-9",
        "near": 0.5692
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-0",
    "hash": "49fdac8583872d3a6eb7223b90af85651f6c025fe14a8dbd5f8059d798b15e97",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-intermedio-7",
        "near": 0.4521
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-1",
    "hash": "49df716c97fffd6a8fdcbcf58357a17878fce7f25b0ea0f77dcfc7b80e0d73aa",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-intermedio-8",
        "near": 0.4865
      },
      {
        "id": "science-m1-biologia-celula-clasificar-intermedio-11",
        "near": 0.5714
      },
      {
        "id": "science-m2-biologia-celula-clasificar-intermedio-3",
        "near": 0.4667
      },
      {
        "id": "science-m3-biologia-celula-clasificar-intermedio-10",
        "near": 0.48
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-2",
    "hash": "0bb735a274978912fa26b21cfe52c26f8b734aae3151c3f1811ed41e815993dc",
    "peers": [
      {
        "id": "science-m2-biologia-celula-clasificar-intermedio-7",
        "near": 0.4795
      },
      {
        "id": "science-m2-biologia-celula-clasificar-intermedio-14",
        "near": 0.4861
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-0",
    "hash": "85cd626b3fc71db5437c273a511aebc95a33a275afef4c017900dbbab28bc4d1",
    "peers": [
      {
        "id": "science-m3-biologia-celula-clasificar-avanzado-9",
        "near": 0.45
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-1",
    "hash": "9f4a2b72c57b5db217129666c79750b8ba10ebc335e0aba19f221d8b261ca96b",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-avanzado-8",
        "near": 0.4943
      },
      {
        "id": "science-m1-biologia-celula-clasificar-avanzado-11",
        "near": 0.5172
      },
      {
        "id": "science-m1-biologia-celula-clasificar-avanzado-18",
        "near": 0.4674
      },
      {
        "id": "science-m3-biologia-celula-clasificar-avanzado-0",
        "near": 0.4725
      },
      {
        "id": "science-m3-biologia-celula-clasificar-avanzado-10",
        "near": 0.4674
      }
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-2",
    "hash": "c1c20dd843fb8e8f0ef2583b0fb153dccbe287138114816e3362872239ba2fde",
    "peers": [
      {
        "id": "science-m1-biologia-celula-clasificar-avanzado-9",
        "near": 0.4783
      },
      {
        "id": "science-m2-biologia-celula-clasificar-avanzado-2",
        "near": 0.5517
      },
      {
        "id": "science-m2-biologia-celula-clasificar-avanzado-9",
        "near": 0.5647
      },
      {
        "id": "science-m3-biologia-celula-clasificar-avanzado-11",
        "near": 0.5783
      },
      {
        "id": "science-m3-biologia-celula-clasificar-avanzado-20",
        "near": 0.5647
      }
    ]
  }
] as const;
 it("CE01 adjudicates all 26 current local pairs at exact successor hash, preserving the third independent decision",async()=>{
  const {scienceCE01FullCandidatePool,cellCE01HeldRepair}=await import("@/lib/science-cell-ce01-provider");
  let comparisons=0;
  for(const level of SCIENCE_LEVELS){
   const pool=scienceCE01FullCandidatePool("Biología","Célula",level,"clasificar");
   const byId=new Map(pool.map(q=>[q.id,q]));
   const triples=pool.map(q=>JSON.stringify(parse(q)!.slice(2).sort()));
   expect(new Set(triples).size).toBe(pool.length);
   for(const row of currentCE01Pairs.filter(q=>q.id.includes("-"+level+"-"))){
    const q=byId.get(row.id)!;expect(digest(q)).toBe(row.hash);
    const visible=parse(q)!.slice(2),newCase=visible[0];
    const stage=SCIENCE_LEVELS.indexOf(level),i=Number(row.id.split("-").at(-1));
    expect(newCase).toBe(witness[stage][i][0]);
    for(const peer of row.peers){
     const other=byId.get(peer.id)!;expect(other,peer.id).toBeDefined();
     const parts=parse(other)!.slice(2);
     expect(parts.filter(v=>visible.includes(v))).toHaveLength(2);
     expect(parts).not.toContain(newCase);
     expect(assessCellR147(other).objectives).not.toContain("CE-01");
     expect(peer.near).toBeGreaterThanOrEqual(.45);comparisons++;
    }
    const old=cellCE01ClassificationCandidates(level)[i];
    const result=assess(old.successor,old.predecessor,stage,i);
    if(row.id===cellCE01HeldRepair().id)expect(q.explanation).toContain("la marca por sí sola no describe el mecanismo de división");
    else expect(q).toEqual(old.successor);
    console.log("ADM_CE01_CURRENT_G "+JSON.stringify({id:row.id,hash:row.hash,objectives:result.objective_ids,controlled:row.peers.length,reserved:0,bilateral:0,source_run:47137906755,source_job:144364984627,decision:"CONTROLLED_LOCAL_TRIPLE",semantic_status:"REVIEW",new_pass:0}));
   }
  }
  expect(comparisons).toBe(26);
 });

// R3 exact observed bilateral receipts; match the prior individually reviewed local triples, not merely their counts.
const ce01R3Observation={
  "authority": "OBSERVED_CURRENT_SCOPE_G_SCREEN_NO_PASS",
  "run": 47163617032,
  "job": 144457558757,
  "checkout": "cad6b7a0c39a96eb8918e817008a9bdd4675ade9",
  "play_checkout": "fdc30ac267e24924de5e67f35840509b388c8ebf",
  "successor_checkout": "a15ed8b84d79424fbae9be9e66ad263245395c81",
  "repaso": 58,
  "reference_rows": 1588,
  "records": [
    {
      "id": "science-m1-biologia-celula-clasificar-principiante-0",
      "hash": "1e159b335a558ce3739d8668e73e3b3758d4fa5c45719b494024ed17a2a4e7bd",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-principiante-7",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4655,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-principiante-7",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-principiante-1",
      "hash": "1620d9da4f56a58a315e8a4838f5db8615039b6536570164be25fb28b99fb25e",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-principiante-8",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5238,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-principiante-1",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.6102,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-principiante-8",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5484,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-principiante-2",
      "hash": "7d13a627f680da1e55948a7c8c92e96d03711d5ddaf761246e2c63f841987db9",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-principiante-9",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-principiante-2",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5692,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-principiante-9",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5692,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-intermedio-0",
      "hash": "49fdac8583872d3a6eb7223b90af85651f6c025fe14a8dbd5f8059d798b15e97",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-intermedio-7",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4521,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-intermedio-1",
      "hash": "49df716c97fffd6a8fdcbcf58357a17878fce7f25b0ea0f77dcfc7b80e0d73aa",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-intermedio-8",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4865,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m1-biologia-celula-clasificar-intermedio-11",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5714,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-intermedio-3",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4667,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-intermedio-10",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.48,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-intermedio-2",
      "hash": "0bb735a274978912fa26b21cfe52c26f8b734aae3151c3f1811ed41e815993dc",
      "local": [
        {
          "id": "science-m2-biologia-celula-clasificar-intermedio-7",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4795,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-intermedio-14",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4861,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-avanzado-0",
      "hash": "85cd626b3fc71db5437c273a511aebc95a33a275afef4c017900dbbab28bc4d1",
      "local": [
        {
          "id": "science-m3-biologia-celula-clasificar-avanzado-9",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.45,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-avanzado-1",
      "hash": "9f4a2b72c57b5db217129666c79750b8ba10ebc335e0aba19f221d8b261ca96b",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-avanzado-8",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4943,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m1-biologia-celula-clasificar-avanzado-11",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5172,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m1-biologia-celula-clasificar-avanzado-18",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4674,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-avanzado-0",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4725,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-avanzado-10",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4674,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    },
    {
      "id": "science-m1-biologia-celula-clasificar-avanzado-2",
      "hash": "c1c20dd843fb8e8f0ef2583b0fb153dccbe287138114816e3362872239ba2fde",
      "local": [
        {
          "id": "science-m1-biologia-celula-clasificar-avanzado-9",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.4783,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-avanzado-2",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5517,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m2-biologia-celula-clasificar-avanzado-9",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5647,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-avanzado-11",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5783,
          "disposition": "REVIEW"
        },
        {
          "id": "science-m3-biologia-celula-clasificar-avanzado-20",
          "shared": 2,
          "identical": false,
          "exact": false,
          "compound": false,
          "near": 0.5647,
          "disposition": "REVIEW"
        }
      ],
      "reserved": [],
      "bilateral": []
    }
  ]
} as const;
it("R3 bilateral receipts match all nine exact successors and all 26 previously adjudicated local triples",()=>{
 expect(ce01R3Observation.repaso).toBe(58);expect(ce01R3Observation.reference_rows).toBe(1588);
 for(const current of currentCE01Pairs){const observed=ce01R3Observation.records.find(q=>q.id===current.id)!;
  expect(observed.hash).toBe(current.hash);expect(observed.reserved).toHaveLength(0);expect(observed.bilateral).toHaveLength(0);
  expect(observed.local.map(q=>({id:q.id,near:q.near}))).toEqual(current.peers);
  expect(observed.local.every(q=>q.shared===2&&!q.identical&&!q.exact&&!q.compound)).toBe(true);
 }
 console.log("ADM_CE01_R3_G_RESOLVED "+JSON.stringify({run:ce01R3Observation.run,job:ce01R3Observation.job,ids:9,local_pairs:26,external:0,reserved:0,authority:"INDIVIDUAL_G_REVIEW_NO_PASS"}));
});

it("actual route and technical inventory select all nine reviewed successors, with exact historical reconstruction",async()=>{
 const {readFileSync}=await import("node:fs");
 const {createHash}=await import("node:crypto");
 const {cellR229ProviderBytes}=await import("../../qa/certification/rdg/route-scope-compatibility.mjs");
 const {scienceCE01FullCandidatePool}=await import("@/lib/science-cell-ce01-provider");
 const {scienceR229CandidatePool}=await import("@/lib/science-cell-r229-provider");
 const {SCIENCE_MODES}=await import("@/lib/science-m1");
 const {pool}=await import("../../scripts/inventory-items.mjs");
 const route=readFileSync("src/routes/naturales.tsx"),src=route.toString("utf8");
 expect(src.split("scienceCE01FullCandidatePool(topic,subtema,nivel,modo)")).toHaveLength(3);
 const rows=new Map(ce01R3Observation.records.map(q=>[q.id,q.hash]));let changed=0,retained=0;
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const old=scienceR229CandidatePool("Biología","Célula",level,mode),next=scienceCE01FullCandidatePool("Biología","Célula",level,mode);
  expect(pool({area:"naturales",topic:"Biología",subtopic:"Célula",level,mode},false,"CE01")).toEqual(next);
  expect(pool({area:"naturales",topic:"Biología",subtopic:"Célula",level,mode},false,"R229")).toEqual(old);
  for(const [i,q] of next.entries()){expect(q.id).toBe(old[i].id);if(rows.has(q.id)){expect(digest(q)).toBe(rows.get(q.id));expect(digest(q)).not.toBe(digest(old[i]));changed++;}else{expect(digest(q)).toBe(digest(old[i]));retained++;}}
 }
 expect([changed,retained]).toEqual([9,441]);
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 for(const [path,pin] of [["src/routes/naturales.tsx","d5f4b0b977c3342a01dc4a2ae9d35f8f328c8110"],["scripts/inventory-items.mjs","2832e6bac193dc4f4875ab64e9b5a46bcfe10397"]]){
  const actual=readFileSync(path);expect(blob(cellR229ProviderBytes(path,actual))).toBe(pin);
  expect(blob(cellR229ProviderBytes(path,Buffer.concat([actual,Buffer.from("\n")])))).not.toBe(pin);
 }
 console.log("ADM_CE01_ACTIVATION "+JSON.stringify({changed,retained,positions:450,authority:"PRODUCTION_BINDING_CANDIDATE_NO_PASS"}));
});
