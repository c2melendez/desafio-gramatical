import {describe,it,expect} from "vitest";
// @ts-expect-error native JS
import {assembleDossiers,admitReviewedRecords,validCriterionRevisions} from "../../qa/certification/rdg/adjudication.mjs";
const hash="a".repeat(64),dependencies={source:hash};
const context={scope:"fixture",repository:"play",criteria_revision:"7.11",dependencies};
const index={entries:[{id:"x",content_sha256:hash,live_content_sha256:hash,queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]}]};
const receipt=(criterion:string,revision="7.11",score=3)=>({receipt_id:criterion+revision, id:"x",content_sha256:hash,repository:"play",scope:"fixture",criteria_revision:revision,dependencies,criterion,kind:"INDIVIDUAL_CRITERION",reason:"fixture only",source_ref:"source",source_sha256:hash,score,...(criterion==="B"?{oracle_status:"VERIFIED"}:{})});
const adaptive={criterion:"F",breadth:"limitada",source:"fixture",family:"fixture",exhaustion_reason:"fixture",alternatives:["identificar","comparar"],application:"fixture",preserved_controls:"fixture",attempt:2,difficulty_research:"fixture",exam_comparison:"fixture",relative_ceiling:"fixture"};
describe("ADM 7.11 migration",()=>{
 it("preserves compatible evidence but reopens historical insufficient E/H/F/G",()=>{
  const rows=[receipt("A","7.9"),receipt("B","7.10"),...["E","H","F","G"].map(k=>receipt(k,"7.10",2))];
  const r=assembleDossiers(index,rows,context);
  expect(r.records[0].criteria.A.score).toBe(3);expect(r.records[0].criteria.B.oracle_status).toBe("VERIFIED");
  expect(r.records[0].stale_receipts).toHaveLength(4);expect(r.new_pass).toBe(0);
 });
 it("requires researched F ceiling and prohibits flex on strict criteria",()=>{
  expect(()=>assembleDossiers(index,[{...receipt("F"),adaptive:{...adaptive,difficulty_research:""}}],context)).toThrow();
  expect(()=>assembleDossiers(index,[{...receipt("A"),adaptive:{...adaptive,criterion:"A"}}],context)).toThrow();
  const r=assembleDossiers(index,[{...receipt("F"),adaptive}],context);
  expect(r.records[0].criteria.F.score).toBe(3);expect(r.new_pass).toBe(0);
 });
 it("never promotes a dossier even when all eight scores are sufficient",()=>{
  const r=assembleDossiers(index,[..."ABCDEFGH"].map(k=>receipt(k)),context);
  expect(r.records[0].decision).toBe("SUBMIT_NATIVE_ADJUDICATION");expect(r.new_pass).toBe(0);expect(r.publication_authorized).toBe(false);
 });
 it("rejects cross-product, wrong hash and unverified B",()=>{
  expect(()=>assembleDossiers(index,[{...receipt("A"),repository:"sim"}],context)).toThrow();
  expect(assembleDossiers(index,[{...receipt("A"),content_sha256:"b".repeat(64)}],context).records[0].criteria.A.status).toBe("MISSING");
  expect(()=>assembleDossiers(index,[{...receipt("B"),oracle_status:"FAILED"}],context)).toThrow();
 });
});

it("R196 admits only matching 7.11 dossiers with complete publication evidence and revision history",()=>{
 const revisions=Object.fromEntries([..."ABCDEFGH"].map(k=>[k,["F","G"].includes(k)?"7.10":"7.9"]));
 revisions.F="7.11";
 const receipts=[..."ABCDEFGH"].map(k=>({...receipt(k,revisions[k]),...(k==="F"?{adaptive}:{})}));
 const dossier=assembleDossiers(index,receipts,context);
 const publication={production_ci_status:"SUCCESS",render_status:"LIVE_WHEN_OBSERVED",published_sha:"b".repeat(40),production_ci:1,render_deploy:"fixture",pr_ci_status:"SUCCESS",review_head:"c".repeat(40),pr_ci:2};
 const record={id:"x",content_hash:hash,semantic_status:"PASS_SEMANTIC",technical_status:"PASS",teacher_status:"PENDING",empirical_status:"NOT_RUN",criteria_revision:"7.11",oracle_status:"VERIFIED",reason_codes:[],rubric:Object.fromEntries(receipts.map(r=>[r.criterion,{score:r.score,reason:r.reason}])),criterion_revisions:revisions,dependency_hashes:dependencies,evidence_fingerprint:{id:"x",hash,published_sha:publication.published_sha,production_ci:1},publication_evidence:publication,stimulus:"fixture",respuesta_esperada:"fixture",explicacion_verificada:"fixture",variation_justification:"fixture",objective_ids:["fixture"],evidence_refs:["fixture"],oraculo_independiente:{status:"VERIFIED",mismatches:0}};
 const nativeIndex={...index,counts:{registered_pass:439}};
 expect(validCriterionRevisions(record)).toBe(true);
 expect(admitReviewedRecords(nativeIndex,dossier,[record],publication,context)).toMatchObject({new_pass:1,prior_pass:439,total_pass:440});
 expect(dossier.records[0].criteria.F.evidence[0].adaptive).toEqual(adaptive);
 expect(()=>admitReviewedRecords(nativeIndex,dossier,[{...record,criterion_revisions:{...revisions,F:"7.10"}}],publication,context)).toThrow();
 expect(()=>admitReviewedRecords(nativeIndex,dossier,[record],{...publication,render_status:"PENDING"},context)).toThrow();
 expect(validCriterionRevisions({...record,criterion_revisions:{...revisions,G:"7.9"}})).toBe(false);
});
