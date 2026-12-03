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
