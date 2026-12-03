// R2 local pedagogical correspondence against the exact R230 bank.
// C09 remains OPEN: CE-01 successor projection, other destinations and exact
// publication still require reconciliation. No ledger or workflow is added.
import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {SCIENCE_LEVELS,SCIENCE_MODES} from "@/lib/science-m1";
import {scienceR229CandidatePool} from "@/lib/science-cell-r229-provider";
import {assessCellR147} from "@/lib/science-cell-r147-oracle";
import {assessCellQuiz,assessCellConstruction} from "@/lib/science-cell-r175-oracles";
import {assessCellR212Successor} from "@/lib/science-cell-r212-oracle";
import {CELL_R2_STAGES} from "@/components/review/CellReviewR2";
import {CELL_FOUNDATIONS} from "@/components/review/CellFoundationMap";
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
type Row={id:string;content_hash:string;decision:string;objective_ids:string[]};
type Selected={id:string;content_sha256:string;objective_ids:string[]};
// Each specific family maps to pedagogical nodes, not just broad objective.
const links:Record<string,{objective:string;nodes:string[]}>={
 "unidad estructural y funcional":{objective:"CE-01",nodes:["CE-01","CE-R2-APP-1"]},
 "células a partir de células preexistentes":{objective:"CE-01",nodes:["CE-01","CE-R2-LINAGE","CE-R2-APP-0","CE-T1"]},
 "unidad funcional":{objective:"CE-01",nodes:["CE-01","CE-R2-APP-1"]},
 "entidad acelular":{objective:"CE-01",nodes:["CE-01","CE-A1","CE-R2-APP-2"]},
 "límite acelular":{objective:"CE-01",nodes:["CE-01","CE-A1","CE-R2-APP-2"]},
 "división de células preexistentes":{objective:"CE-01",nodes:["CE-01","CE-R2-LINAGE","CE-R2-APP-0","CE-T1"]},
 "procedencia celular":{objective:"CE-01",nodes:["CE-01","CE-R2-LINAGE","CE-R2-APP-0","CE-T1"]},
 "componentes celulares compartidos":{objective:"CE-02",nodes:["CE-02","CE-A2","CE-R2-EVIDENCE","CE-T2","foundation:procariota","foundation:nucleo"]},
 "organización procariota":{objective:"CE-02",nodes:["CE-02","CE-A2","CE-R2-EVIDENCE","CE-T2","foundation:procariota"]},
 "núcleo eucariota":{objective:"CE-02",nodes:["CE-02","CE-A2","CE-R2-EVIDENCE","CE-T2","foundation:nucleo"]},
 "membrana plasmática":{objective:"CE-03",nodes:["CE-03","CE-R2-APP-3","foundation:membrana"]},
 "ribosoma":{objective:"CE-03",nodes:["CE-03","CE-A3","CE-R2-APP-4","foundation:ribosoma"]},
 "retículo endoplasmático rugoso":{objective:"CE-03",nodes:["CE-03","CE-R2-APP-4","foundation:rer"]},
 "aparato de Golgi":{objective:"CE-03",nodes:["CE-03","CE-R2-APP-4","foundation:golgi"]},
 "mitocondria":{objective:"CE-03",nodes:["CE-03","CE-R2-APP-5","CE-T3","foundation:mitocondria"]},
 "citoplasma":{objective:"CE-03",nodes:["CE-03","CE-R2-APP-5","foundation:citoplasma"]},
 "cloroplasto":{objective:"CE-04",nodes:["CE-04","CE-A4","CE-T4","CE-R2-APP-7","foundation:cloroplasto"]},
 "pared celular vegetal":{objective:"CE-04",nodes:["CE-04","CE-A4","CE-R2-APP-6","CE-T4","CE-R2-APP-7","foundation:pared"]},
 "vacuola central vegetal":{objective:"CE-04",nodes:["CE-04","CE-R2-APP-6","foundation:vacuola"]}
};
it("R2 links real R230 native identities and exposes the exact remaining CE01 coverage gap",()=>{
 const read=(path:string,pin:string)=>{const b=readFileSync(path);expect(blob(b),path).toBe(pin);return JSON.parse(b.toString("utf8"))};
 const historic=read("qa/certification/rdg/evidence/NATURALES-01-R210-pass.json","81e2826a8a5d24d0660753e5b8b83d47d1b3e16c");
 const added=read("qa/certification/rdg/evidence/NATURALES-01-R230-pass.json","410e2f7405a0bd922e9401f804ebb6bcc41ee91b");
 const olderSelection=read("qa/certification/rdg/selections/NATURALES-01-R205.json","8f560f89e19a8cf180efdc6357cd9888c452e869");
 const newerSelection=read("qa/certification/rdg/selections/NATURALES-01-R230.json","892fb244df80d002aad42c1bba7f86fb910ac867");
 const decisions:Row[]=[...historic.decisions,...added.decisions],selection:Selected[]=[...olderSelection.items,...newerSelection.items];
 const selected=new Map(selection.map(x=>[x.id,x])),admitted=new Map(decisions.map(x=>[x.id,x])),addedIds=new Set<string>(added.decisions.map((x:Row)=>x.id));
 expect(selected.size).toBe(450);expect(admitted.size).toBe(450);expect(decisions).toHaveLength(450);
 const nodes=new Map<string,Set<string>>();
 for(const s of CELL_R2_STAGES)nodes.set(s.kind==="chapter"?s.chapter.id:s.task.id,new Set(s.kind==="chapter"?[s.chapter.id]:s.task.objectiveIds));
 for(const f of CELL_FOUNDATIONS){
  const o=["nucleo","procariota"].includes(f.id)?"CE-02":["pared","vacuola","cloroplasto"].includes(f.id)?"CE-04":"CE-03";
  nodes.set("foundation:"+f.id,new Set([o]));
 }
 const reverse=new Map([...nodes.keys()].map(n=>[n,new Set<string>()]));
 const families=new Map<string,number>(),matrix:Record<string,number>={},seen=new Set<string>();
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  for(const q of scienceR229CandidatePool("Biología","Célula",level,mode)){
   const d=admitted.get(q.id),s=selected.get(q.id);expect(d?.decision).toBe("PASS_SEMANTIC");
   expect(d?.content_hash,q.id).toBe(hash(q));expect(s?.content_sha256).toBe(hash(q));
   expect(seen.has(q.id)).toBe(false);seen.add(q.id);
   const objectives=mode==="clasificar"?assessCellR147(q).objectives:mode==="quiz"?assessCellQuiz(q).map(x=>x.objective):(addedIds.has(q.id)?assessCellR212Successor(q):assessCellConstruction(q)).objectives;
   const exact=[...new Set(objectives)].sort();expect([...new Set(d!.objective_ids)].sort(),q.id).toEqual(exact);
   expect([...new Set(s!.objective_ids)].sort(),q.id).toEqual(exact);
   const concepts=q.concept.split(" / ");
   const covered=new Set<string>();
   for(const concept of concepts){
    const family=links[concept];expect(family,q.id+" "+concept).toBeDefined();
    families.set(concept,(families.get(concept)??0)+1);
    for(const node of family.nodes){expect(nodes.get(node)?.has(family.objective),node).toBe(true);reverse.get(node)!.add(q.id);covered.add(family.objective);}
   }
   expect([...covered].sort(),q.id).toEqual(exact);
   for(const objective of exact){const key=mode+"/"+level+"/"+objective;matrix[key]=(matrix[key]??0)+1}
  }
 }
 expect(seen.size).toBe(450);
 const unsupported=[...reverse].filter(([,ids])=>!ids.size).map(([id])=>id);
 // R230 precedes the nine CE01 classification replacements; no false claim of
 // complete bidirectional coverage. A direct functional-unit practice may be
 // unsupported until those exact successors are admitted.
 const missingClassification=SCIENCE_LEVELS.filter(level=>!matrix["clasificar/"+level+"/CE-01"]);
 expect(missingClassification).toEqual(SCIENCE_LEVELS);
 expect(unsupported.every(id=>id==="CE-R2-APP-1")).toBe(true);
 console.log("ADM_CELL_R2_C09_BASELINE "+JSON.stringify({authority:"LOCAL_MAPPING_CANDIDATE_NO_PASS",scope:"NATURALES-01",ids:seen.size,nodes:nodes.size,concepts:Object.fromEntries(families),unsupported,missing_classification_ce01:missingClassification,matrix,bilateral:"OPEN",new_pass:0}));
});
