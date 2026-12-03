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
 expect(q.explanation).toContain("Registro A: "+(truth?"Verdadero. ":"Falso. "));
 expect(q.explanation.endsWith(retained.map(x=>x.feedback).join(" "))).toBe(true);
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
