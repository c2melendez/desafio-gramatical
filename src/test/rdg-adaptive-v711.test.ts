import {describe,it,expect} from "vitest";
import {createHash} from "node:crypto";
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

// DEP-04: exercise the actual native assembler via the prospective shadow planner.
// @ts-expect-error native JS
import {planCriterionImpact} from "../../qa/certification/rdg/criterion-impact.mjs";
const originalBytes={curriculum:"curriculum fixture",oracle:"oracle fixture",feedback:"feedback fixture",ui:"UI fixture"};
const digest=(bytes:string)=>createHash("sha256").update(bytes).digest("hex");
const scopedHashes=Object.fromEntries(Object.entries(originalBytes).map(([key,bytes])=>[key,digest(bytes)]));
const scopedPolicy={A:["curriculum"],B:["curriculum","oracle"],C:["curriculum","oracle"],D:["curriculum"],E:["curriculum","feedback"],F:["curriculum"],G:["curriculum"],H:["curriculum","ui"]};
const scopedReceipts=[..."ABCDEFGH"].map(k=>{
 const keys=scopedPolicy[k as keyof typeof scopedPolicy];
 const source=keys.at(-1) as keyof typeof scopedHashes;
 return {...receipt(k),dependencies:Object.fromEntries(keys.map(p=>[p,scopedHashes[p as keyof typeof scopedHashes]])),source_ref:source,source_sha256:scopedHashes[source]};
});
const feedbackBytes={...originalBytes,feedback:"updated feedback"};
const readFeedbackBytes=(key:keyof typeof feedbackBytes)=>feedbackBytes[key];
const scopedContext={...context,dependencies:{...scopedHashes,feedback:digest(feedbackBytes.feedback)},criterion_dependencies:scopedPolicy};
const staleIndex={current_dependency_hashes:scopedContext.dependencies,entries:[{...index.entries[0],queue:"REVALIDACION",reasons:["DEPENDENCY_CHANGED"],changed_dependencies:["feedback"]}]};
it("DEP-04 isolates an exact feedback dependency change without replacing native admission",()=>{
 const r=planCriterionImpact(staleIndex,scopedReceipts,scopedContext,readFeedbackBytes);
 expect(r.records[0].compatible_review_candidates).toEqual([..."ABCDFGH"]);
 expect(r.records[0].revalidation_candidates).toEqual(["E"]);
 expect(r.records[0].native_decision).toBe("REVALIDATE");
 expect(r.compatible_review_candidates).toBe(7);expect(r.criterion_revalidation_candidates).toBe(1);
 expect(r.new_pass).toBe(0);expect(r.publication_authorized).toBe(false);
 console.log("STEM_DEP04_SHADOW "+JSON.stringify({scope:r.scope,compatible:r.compatible_review_candidates,revalidate:r.criterion_revalidation_candidates,new_pass:r.new_pass,fixture:true}));
});
it("DEP-04 follows dependencies shared by multiple criteria and rejects unsafe reuse",()=>{
 const oracleBytes={...originalBytes,oracle:"updated oracle"};
 const changed={...scopedContext,dependencies:{...scopedHashes,oracle:digest(oracleBytes.oracle)}};
 const staleOracle={current_dependency_hashes:changed.dependencies,entries:[{...staleIndex.entries[0],changed_dependencies:["oracle"]}]};
 expect(planCriterionImpact(staleOracle,scopedReceipts,changed,(key:keyof typeof oracleBytes)=>oracleBytes[key]).records[0].revalidation_candidates).toEqual(["B","C"]);
 const staleContent={...staleIndex,entries:[{...staleIndex.entries[0],live_content_sha256:"9".repeat(64),reasons:["LIVE_CONTENT_CHANGED","DEPENDENCY_CHANGED"]}]};
 expect(planCriterionImpact(staleContent,scopedReceipts,scopedContext,readFeedbackBytes).compatible_review_candidates).toBe(0);
 const unrelatedBlock={...staleIndex,entries:[{...staleIndex.entries[0],reasons:["DEPENDENCY_CHANGED","ORACLE_NOT_VERIFIED"]}]};
 expect(planCriterionImpact(unrelatedBlock,scopedReceipts,scopedContext,readFeedbackBytes).compatible_review_candidates).toBe(0);
 const extraContext={...scopedContext,dependencies:{...scopedContext.dependencies,unobserved:digest("unobserved")}};
 expect(planCriterionImpact(staleIndex,scopedReceipts,extraContext,(key)=>key==="unobserved"?"unobserved":readFeedbackBytes(key as keyof typeof feedbackBytes)).compatible_review_candidates).toBe(0);
 const incompleteSnapshot={...staleIndex,current_dependency_hashes:{...staleIndex.current_dependency_hashes}};
 delete incompleteSnapshot.current_dependency_hashes.ui;
 expect(planCriterionImpact(incompleteSnapshot,scopedReceipts,scopedContext,readFeedbackBytes).compatible_review_candidates).toBe(0);
 const legacy=scopedReceipts.map(r=>({...r,criteria_revision:"7.10",dependencies:scopedHashes}));
 expect(planCriterionImpact(staleIndex,legacy,scopedContext,readFeedbackBytes).compatible_review_candidates).toBe(0);
 expect(()=>planCriterionImpact(staleIndex,scopedReceipts,{...scopedContext,criterion_dependencies:undefined},readFeedbackBytes)).toThrow(/policy/);
 expect(()=>planCriterionImpact(staleIndex,[{...scopedReceipts[0],source_sha256:"0".repeat(64)}],scopedContext,readFeedbackBytes)).toThrow(/source/);
 const incomplete=scopedReceipts.map(r=>r.criterion==="B"?{...r,dependencies:{oracle:scopedHashes.oracle}}:r);
 expect(planCriterionImpact(staleIndex,incomplete,scopedContext,readFeedbackBytes).records[0].revalidation_candidates).toEqual(["B","E"]);
});
