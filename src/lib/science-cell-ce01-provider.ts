// Candidate projection of the eight exact CE-01 dossiers observed in successful CI.
// Historical R205/R229 providers remain unchanged. No runtime activation or PASS.
import type {Level,Mode} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {scienceR229CandidatePool} from "./science-cell-r229-provider";
import {cellCE01ClassificationCandidates} from "./science-cell-ce01-classification";
export const CE01_REVIEW_RECEIPT={authority:"NATIVE_DOSSIER_CANDIDATE_NO_PASS",head:"4542bcb8ff409f1ee0c83f96886aa1512e1feb82",run:47126706127,job:144324983147,expected:8,held:1,new_pass:0} as const;
export const CE01_APPROVED_PROJECTION=[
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
export const CE01_HELD_ID="science-m1-biologia-celula-clasificar-intermedio-1";
const eligible=new Set<string>(CE01_APPROVED_PROJECTION.map(x=>x.id));
if(eligible.size!==8||eligible.has(CE01_HELD_ID))throw Error("CE01 projection partition");
export function scienceCE01CandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):ScienceItem[]{
 const base=scienceR229CandidatePool(topic,subtopic,level,mode);
 if(topic!=="Biología"||subtopic!=="Célula"||mode!=="clasificar")return base;
 const repairs=new Map(cellCE01ClassificationCandidates(level).filter(r=>eligible.has(r.id)).map(r=>[r.id,r]));
 const seen=new Set<string>();
 const result=base.map(q=>{
  const r=repairs.get(q.id);if(!r)return q;
  if(seen.has(q.id)||JSON.stringify(q)!==JSON.stringify(r.predecessor)||r.successor.id!==q.id||r.successor.mode!==q.mode||r.successor.level!==q.level)throw Error("CE01 predecessor mismatch "+q.id);
  seen.add(q.id);return r.successor;
 });
 if(seen.size!==repairs.size||result.length!==base.length)throw Error("CE01 incomplete projection");
 return result;
}
// The held case has a wording-only causal repair. Keep both versions and
// submit the new hash separately; it is never included in the eight above.
export function cellCE01HeldRepair(){
 const r=cellCE01ClassificationCandidates("intermedio").find(x=>x.id===CE01_HELD_ID);
 if(!r)throw Error("missing held CE01 identity");
 const previous="La señal y el seguimiento de las divisiones permiten relacionar descendientes y progenitoras.";
 const corrected="La conservación de las señales permite relacionar los descendientes observados con sus progenitoras; la marca por sí sola no describe el mecanismo de división.";
 if(r.successor.explanation.split(previous).length!==2)throw Error("held causal clause drift");
 return {id:r.id,previous:r.successor,successor:{...r.successor,explanation:r.successor.explanation.replace(previous,corrected)},semantic_status:"REVIEW"} as const;
}

// The E-only correction retains the screened visible decision and all fields
// other than explanation. Still a candidate until the successor's A-H,
// current bilateral screen, native selection and exact publication close.
export function scienceCE01FullCandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):ScienceItem[]{
 const base=scienceCE01CandidatePool(topic,subtopic,level,mode);
 if(topic!=="Biología"||subtopic!=="Célula"||level!=="intermedio"||mode!=="clasificar")return base;
 const held=cellCE01HeldRepair();
 const predecessor=cellCE01ClassificationCandidates(level).find(r=>r.id===held.id)?.predecessor;
 let matches=0;
 const next=base.map(q=>{
  if(q.id!==held.id)return q;
  if(!predecessor||JSON.stringify(q)!==JSON.stringify(predecessor))throw Error("held predecessor mismatch");
  matches++;return held.successor;
 });
 if(matches!==1)throw Error("held successor missing");
 return next;
}
