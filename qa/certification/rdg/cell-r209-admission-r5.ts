// R209: assemble the native ledger-shaped admission proposal from exact live
// items and already adjudicated individual criteria. No new semantic PASS.
// Production E1 must be recovered and independently verified before admission.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {scopedReviewDependency} from "./route-scope-compatibility.mjs";
import {SCIENCE_LEVELS,SCIENCE_MODES} from "../../../src/lib/science-m1";
import {scienceR205LivePool} from "../../../src/lib/science-cell-r205-activation";
import {buildCellCandidateDossiers} from "./cell-r185-adjudication";
import {assessCellR147} from "../../../src/lib/science-cell-r147-oracle";
import {assessCellQuiz,assessCellConstruction} from "../../../src/lib/science-cell-r175-oracles";

const root="qa/certification/rdg/";
const statePath=root+"continuity-v205.json";
const bilateralPath=root+"evidence/R142-reading-cell-publication-candidate.json";
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const hash=(v:unknown)=>sha(JSON.stringify(v));
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const need=(v:unknown,m:string)=>{if(!v)throw Error(m);};
const criteria=[..."ABCDEFGH"];
type Screen={exact:string[];compound:string[];near:unknown[]};
type BilateralRow={id:string;hash:string;local_compound_count:number;reserved:Screen;bilateral:Screen};
export function assertCellAdmissionIdentity(row:{id:string;candidate_sha256:string;pending:string[];insufficient:string[];decision:string;criteria:Record<string,{score:number|null;status:string;reason:string|null;oracle_status?:string}>},manifest:{id:string;content_sha256:string},live:{id:string},screen:BilateralRow){
 need(row.id===manifest.id&&row.id===live.id&&row.id===screen.id&&row.candidate_sha256===manifest.content_sha256&&hash(live)===manifest.content_sha256&&screen.hash===manifest.content_sha256,"R209 exact identity "+row.id);
 need(row.pending.length===0&&row.insufficient.length===0&&row.decision==="SUBMIT_NATIVE_ADJUDICATION"&&criteria.every(k=>row.criteria[k]?.status==="ASSESSED_SUFFICIENT"&&Number.isInteger(row.criteria[k]?.score)&&Number(row.criteria[k].score)>=3&&Number(row.criteria[k].score)<=4&&Boolean(row.criteria[k].reason))&&row.criteria.B.oracle_status==="VERIFIED","R209 incomplete individual adjudication "+row.id);
 const clean=(s:Screen)=>s.exact.length===0&&s.compound.length===0&&s.near.length===0;
 need(screen.local_compound_count===0&&clean(screen.reserved)&&clean(screen.bilateral),"R209 unresolved bilateral identity "+row.id);
}
export async function prepareCellAdmission(loader?: typeof import("./incremental-index.mjs").loadFront){
 // Dependency injection keeps the CLI index out of the adapter module graph.
 // Direct callers may recover the same native reader after module evaluation.
 const loadFront=loader??(await import("./incremental-index.mjs")).loadFront;
 const state=read(statePath),front=state.fronts.find((v:{block_id:string})=>v.block_id==="NATURALES-01");
 need(front.rdg_status==="RDG_READY"&&front.c09==="OPEN"&&front.ledger_paths.length===0,"unexpected R205 continuity");
 const contract=read(front.contract_path),manifest=read(front.selection_paths[0]);
 need(contract.status==="RDG_READY"&&manifest.items.length===375,"R209 route/manifest");
 for(const [p,d] of Object.entries(contract.dependency_hashes))need(sha(scopedReviewDependency("NATURALES-01",p,d))===d,"R209 stale route dependency "+p);
 const indexed=await loadFront(front);
 need(indexed.counts.selected===375&&indexed.counts.review===375&&indexed.counts.registered_pass===0&&indexed.counts.revalidation===0,"R209 native index mismatch");
 const bilateral=read(bilateralPath).r204_current_bilateral;
 need(bilateral.authority==="CURRENT_SCREEN_NO_RDG_READY_NO_PASS"&&bilateral.source.repository==="c2melendez/academia-paa-phuma"&&bilateral.source.run===46874155375&&bilateral.source.job===143435828586&&bilateral.source.conclusion==="success"&&bilateral.sim_live===1289&&bilateral.cell_records.length===450,"R209 bilateral source");
 const screen=new Map<string,BilateralRow>(bilateral.cell_records.map((r:BilateralRow)=>[r.id,r]));
 need(screen.size===450,"duplicate bilateral ID");
 const dossier=buildCellCandidateDossiers();
 need(dossier.records.length===450&&dossier.new_pass===0,"unexpected candidate authority");
 const dossiers=dossier.records as Array<(typeof dossier.records)[number]&{insufficient:string[]}>;
 need(dossiers.every(d=>Array.isArray(d.insufficient)),"R209 missing insufficient criteria");
 const all=new Map(dossiers.map(d=>[d.id,d]));
 const live=SCIENCE_LEVELS.flatMap(level=>SCIENCE_MODES.flatMap(mode=>scienceR205LivePool("Biología","Célula",level,mode)));
 const liveById=new Map(live.map(q=>[q.id,q]));
 need(liveById.size===450,"R209 duplicate live ID");
 const selected=new Set<string>();
 const records=manifest.items.map((m:{id:string;content_sha256:string;objective_ids:string[]})=>{
  const row=all.get(m.id)!,q=liveById.get(m.id)!,s=screen.get(m.id)!;
  need(row&&q&&s&&!selected.has(m.id),"R209 missing/duplicate item "+m.id);selected.add(m.id);
  assertCellAdmissionIdentity(row,m,q,s);
  need(JSON.stringify(row.objectives)===JSON.stringify(m.objective_ids),"R209 objective drift "+m.id);
  const evidence=q.mode==="clasificar"?assessCellR147(q):q.mode==="quiz"?assessCellQuiz(q):assessCellConstruction(q);
  return {id:m.id,content_hash:m.content_sha256,content_identity_sha256:m.content_sha256,live_content_sha256:hash(q),area:"naturales",tema:"Biología",subtema:"Célula",modalidad:row.mode,nivel:row.level,exam:["PHUMA"],objective_ids:row.objectives,fuente_id:"PHUMA-UNAH-2026",pagina_seccion:"p. impresa 7, CE-01–04",stimulus:q.prompt,respuesta_esperada:q.expected,explicacion_verificada:q.explanation,variation_justification:row.criteria.G.reason,evidence_refs:[bilateralPath,root+"cell-r185-adjudication.ts",root+"evidence/NATURALES-01-R203-H-observed.json"],oraculo_independiente:{status:"VERIFIED",mismatches:0,decisions:evidence},oracle_status:"VERIFIED",rubric:Object.fromEntries(criteria.map(k=>[k,{score:row.criteria[k].score,reason:row.criteria[k].reason}])),criteria_revision:"7.11",criterion_revisions:Object.fromEntries(criteria.map(k=>[k,"7.11"])),policy_version:"8.0",dependency_hashes:contract.dependency_hashes,evidence_fingerprint:{id:m.id,hash:m.content_sha256,criteria:"7.11",bilateral_run:bilateral.source.run},family_evidence_ref:root+"cell-r185-adjudication.ts",distribution_evidence_ref:bilateralPath,semantic_status:"REVIEW",technical_status:"PENDING_PRODUCTION_CI",teacher_status:"PENDING",empirical_status:"NOT_RUN",reason_codes:["PRODUCTION_CI_EXACT_SHA_NOT_OBSERVED"],promotion_candidate:true,activation_status:"PROJECTION_MATCHES_LIVE_SOURCE",criteria_evidence:row.criteria};
 });
 const holds=dossiers.filter(r=>!selected.has(r.id)).map(r=>({id:r.id,content_sha256:r.candidate_sha256,pending:r.pending,insufficient:r.insufficient,decision:r.decision,semantic_status:"REVIEW"}));
 need(records.length===375&&holds.length===75&&holds.every(r=>r.pending.length>0||r.insufficient.length>0||r.decision!=="SUBMIT_NATIVE_ADJUDICATION"),"R209 unexpected selection partition");
 const byObjective=Object.fromEntries(contract.objective_ids.map((id:string)=>[id,records.filter((r:{objective_ids:string[]})=>r.objective_ids.includes(id)).length]));
 const byModeObjective=Object.fromEntries(SCIENCE_MODES.map(mode=>[mode,Object.fromEntries(contract.objective_ids.map((id:string)=>[id,records.filter((r:{modalidad:string;objective_ids:string[]})=>r.modalidad===mode&&r.objective_ids.includes(id)).length]))]));
 return {authority:"NATIVE_ADMISSION_PROPOSAL_NO_PASS",scope:"NATURALES-01",criteria_revision:"7.11",published_sha_expected:"f64a28a7e06efc74c81b68042ce15b5041b6a7f3",records,holds,byObjective,byModeObjective,native_index:indexed,native_dossiers:{...dossier,records:dossiers.filter(d=>selected.has(d.id))},native_context:{scope:front.block_id,repository:"c2melendez/desafio-gramatical",criteria_revision:"7.11",dependencies:contract.dependency_hashes},c09:"OPEN",new_pass:0};
}
