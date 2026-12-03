// R2 local pedagogical correspondence against the exact R230 bank.
// C09 remains OPEN: CE-01 successor projection, other destinations and exact
// publication still require reconciliation. No ledger or workflow is added.
import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {SCIENCE_LEVELS,SCIENCE_MODES} from "@/lib/science-m1";
import {scienceCE01FullCandidatePool} from "@/lib/science-cell-ce01-provider";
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
// Exact candidate lineage observed in CI 47142924984 / job 144383039588.
// Candidate projection only: no successor is represented as already admitted.
const ce01Lineage=[
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-0",
    "previous": "3a4b4f9c0c0959f2bfd35887d852ee84b733c6fb1bb22479200ca828ba9298a5",
    "successor": "1e159b335a558ce3739d8668e73e3b3758d4fa5c45719b494024ed17a2a4e7bd",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-03"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-1",
    "previous": "199b63203e6b88c659e23790add7a8c042876ea6df0987cd8aa0c585e0c752ec",
    "successor": "1620d9da4f56a58a315e8a4838f5db8615039b6536570164be25fb28b99fb25e",
    "objective_ids": [
      "CE-01",
      "CE-04"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-principiante-2",
    "previous": "18bb2c5065da75b761ee7cc1ba4117f551903e4a75c13808ac4d1f0b505f3769",
    "successor": "7d13a627f680da1e55948a7c8c92e96d03711d5ddaf761246e2c63f841987db9",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-04"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-0",
    "previous": "34c9c650ef8f5a175117d37c9cf9d244f1b625e07c221fa16155b85213dfe0d4",
    "successor": "49fdac8583872d3a6eb7223b90af85651f6c025fe14a8dbd5f8059d798b15e97",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-03"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-1",
    "previous": "4b390bc9ba9ac99ccd27728de20020418ea1f1acf48d00fa88c430e82204a297",
    "successor": "49df716c97fffd6a8fdcbcf58357a17878fce7f25b0ea0f77dcfc7b80e0d73aa",
    "objective_ids": [
      "CE-01",
      "CE-04"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-intermedio-2",
    "previous": "fc92c3428464e86c4daa20d0a0f3657d9bfc6107d8e3f8cf2eac2fc2ebc856b7",
    "successor": "0bb735a274978912fa26b21cfe52c26f8b734aae3151c3f1811ed41e815993dc",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-04"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-0",
    "previous": "1a53d3a876bc08b89e13d2496e179b4fb11e327efbb31e7a4f81a44fcae0facd",
    "successor": "85cd626b3fc71db5437c273a511aebc95a33a275afef4c017900dbbab28bc4d1",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-03"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-1",
    "previous": "deef3903159c0050f05410fde13585775c4444f877e333cbc383ae0f57bff6b2",
    "successor": "9f4a2b72c57b5db217129666c79750b8ba10ebc335e0aba19f221d8b261ca96b",
    "objective_ids": [
      "CE-01",
      "CE-04"
    ]
  },
  {
    "id": "science-m1-biologia-celula-clasificar-avanzado-2",
    "previous": "c640a10c129b86d5bcb85f8a542091eec5b985b02475bf3c877321ab521979b2",
    "successor": "c1c20dd843fb8e8f0ef2583b0fb153dccbe287138114816e3362872239ba2fde",
    "objective_ids": [
      "CE-01",
      "CE-02",
      "CE-04"
    ]
  }
] as const;
function checkCoverage(projectSuccessors:boolean){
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
 const lineage=new Map<string,(typeof ce01Lineage)[number]>(ce01Lineage.map(x=>[x.id,x]));
 const changed=new Set<string>();
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const baseline=scienceR229CandidatePool("Biología","Célula",level,mode);
  const projected=projectSuccessors?scienceCE01FullCandidatePool("Biología","Célula",level,mode):baseline;
  expect(projected.map(q=>q.id)).toEqual(baseline.map(q=>q.id));
  for(const [i,q] of projected.entries()){
   const d=admitted.get(q.id),s=selected.get(q.id);expect(d?.decision).toBe("PASS_SEMANTIC");
   const replacement=projectSuccessors?lineage.get(q.id):undefined;
   expect(d?.content_hash,q.id).toBe(hash(baseline[i]));expect(s?.content_sha256).toBe(hash(baseline[i]));
   if(replacement){expect(mode).toBe("clasificar");expect(replacement.previous).toBe(hash(baseline[i]));expect(replacement.successor).toBe(hash(q));expect(replacement.successor).not.toBe(replacement.previous);changed.add(q.id);}
   else expect(hash(q)).toBe(hash(baseline[i]));
   expect(seen.has(q.id)).toBe(false);seen.add(q.id);
   const objectives=replacement?replacement.objective_ids:mode==="clasificar"?assessCellR147(q).objectives:mode==="quiz"?assessCellQuiz(q).map(x=>x.objective):(addedIds.has(q.id)?assessCellR212Successor(q):assessCellConstruction(q)).objectives;
   const exact=[...new Set(objectives)].sort();
   const historicalObjectives=replacement?[...new Set(assessCellR147(baseline[i]).objectives)].sort():exact;
   expect([...new Set(d!.objective_ids)].sort(),q.id).toEqual(historicalObjectives);
   expect([...new Set(s!.objective_ids)].sort(),q.id).toEqual(historicalObjectives);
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
 if(projectSuccessors){
  expect(changed.size).toBe(9);expect([...changed].sort()).toEqual([...lineage.keys()].sort());
  expect(missingClassification).toEqual([]);expect(unsupported).toEqual([]);
  for(const level of SCIENCE_LEVELS)expect(matrix["clasificar/"+level+"/CE-01"]).toBe(3);
 }else{
  expect(changed.size).toBe(0);expect(missingClassification).toEqual(SCIENCE_LEVELS);
  expect(unsupported.every(id=>id==="CE-R2-APP-1")).toBe(true);
 }
 console.log((projectSuccessors?"ADM_CELL_R2_C09_SUCCESSOR_PROJECTION ":"ADM_CELL_R2_C09_BASELINE ")+JSON.stringify({authority:"LOCAL_MAPPING_CANDIDATE_NO_PASS",scope:"NATURALES-01",ids:seen.size,changed:changed.size,retained:seen.size-changed.size,nodes:nodes.size,concepts:Object.fromEntries(families),unsupported,missing_classification_ce01:missingClassification,matrix,bilateral:"OPEN",new_pass:0}));
}
it("R2 links real R230 native identities and exposes the exact remaining CE01 coverage gap",()=>checkCoverage(false));
it("R2 projected nine individually reviewed CE01 successors close local mapping gap without changing 441 identities",()=>checkCoverage(true));
