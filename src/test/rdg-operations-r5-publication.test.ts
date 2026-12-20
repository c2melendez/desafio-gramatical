import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {CHAPTERS,R5_LESSONS,R5_EXAMPLES,R5_TRANSFER} from "@/lib/rdg/operations-r5";
import {R5_STAGES} from "@/components/review/OperationsReviewR5";
import {cellR2HistoricalIndex} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
const path="qa/certification/rdg/evidence/MAT-ARIT-01-R5-publication.json";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const digest=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const historicAuditPin="41912791d3849d1271c41ff2cac919fac0271dbe";
const finalAssertions="    // Recheck after reload, reset and return navigation: early checks alone cannot certify these steps.\n    assert.deepEqual(errors,[],engine+'/'+profile+' final page errors');\n    assert.deepEqual(third,[],engine+'/'+profile+' final external requests');\n";
// Historical receipt only: allow precisely the later extra final-navigation
// assertions. A changed check, duplicate insertion or unrelated drift fails closed.
function historicalAudit(raw:Buffer){
 if(digest(raw)===historicAuditPin)return raw;
 const src=raw.toString("utf8");
 if(src.split(finalAssertions).length!==2)return raw;
 const previous=Buffer.from(src.replace(finalAssertions,""),"utf8");
 return digest(previous)===historicAuditPin?previous:raw;
}
const blob=(p:string)=>{const raw=readFileSync(p),b=p==="src/routes/index.tsx"?cellR2HistoricalIndex(raw):p==="scripts/audit-operations-r5-browser.mjs"?historicalAudit(raw):raw;return digest(b)};
it("preserves the exact historical R5 audit and rejects unrelated or weakened current assertions",()=>{
 const raw=readFileSync("scripts/audit-operations-r5-browser.mjs");
 expect(raw.toString("utf8").split(finalAssertions)).toHaveLength(2);
 expect(digest(historicalAudit(raw))).toBe(historicAuditPin);
 const mutations=[Buffer.concat([raw,Buffer.from("\n")]),Buffer.from(raw.toString("utf8").replace("final page errors","changed page errors")),Buffer.concat([raw,Buffer.from(finalAssertions)])];
 for(const changed of mutations)expect(digest(historicalAudit(changed))).not.toBe(historicAuditPin);
});
it("R5 published route receipt binds production and pedagogical evidence without replacing the historical ledger",()=>{
 const r=read(path),p=r.publication;
 expect(r.authority).toBe("R5_ROUTE_PUBLICATION_OBSERVED_NO_NEW_PASS");
 expect(r.status).toBe("PUBLIC_ROUTE_VERIFIED");
 expect(p.checkout).toBe("8e5cf6f469b4cd2fb0e0564f79f7ed5bf14062de");
 expect(p.ci).toMatchObject({checkout:p.checkout,run:47045736902,verificar_job:144044928077,browser_job:144044928323,conclusion:"success"});
 expect(p.render).toEqual({checkout:p.checkout,id:"dep-dc8g73gm7kps73fl9qig",status:"live"});
 expect(Object.keys(r.git_blob_dependencies).sort()).toEqual(["qa/certification/rdg/evidence/MAT-ARIT-01-R5-UNI-review.json","scripts/audit-operations-r5-browser.mjs","src/components/review/OperationsReviewR5.tsx","src/lib/rdg/operations-r5.ts","src/lib/rdg/operations.ts","src/routes/index.tsx","src/test/rdg-operations-r5-coverage.test.ts","src/test/rdg-operations-r5-uni.test.tsx"]);
 for(const [name,hash] of Object.entries(r.git_blob_dependencies))expect(blob(name),name).toBe(hash);
 expect(r.route).toMatchObject({chapters:CHAPTERS.length,guided:R5_LESSONS.length,optional_examples:R5_EXAMPLES.length,transfers:R5_TRANSFER.length,stages:R5_STAGES.length,profiles:["chromium/desktop","chromium/mobile","firefox/desktop","firefox/mobile"],resume:true});
 const front=read("qa/certification/rdg/continuity-v224.json").fronts.find((x:{block_id:string})=>x.block_id===r.scope);
 expect(front.contract_path).toBe(r.predecessor_contract);
 expect(front.registered_pass).toBe(450);
 expect(r.game_links).toMatchObject({ids:450,unmapped:[],objectiveDisagreements:[],unused_nodes:["OP-04"]});
 expect(r.c09).toBe("OPEN");expect(r.new_pass).toBe(0);expect(r.teacher_status).toBe("PENDING");expect(r.empirical_status).toBe("NOT_RUN");
 console.log("ADM_R5_PUBLICATION_RECEIPT "+JSON.stringify({scope:r.scope,checkout:p.checkout,status:r.status,ids:r.game_links.ids,c09:r.c09,new_pass:0}));
});

it("preserves the Idea guard before Operations and rejects any other selector drift",async()=>{
 const {supportsReview}=await import("@/lib/rdg/review-support");
 const {resolveReviewCandidate}=await import("@/components/review/ReadingCellCandidateShell");

 const current=readFileSync("src/routes/index.tsx","utf8");
 const {scopedReviewDependency}=await import("../../qa/certification/rdg/route-scope-compatibility.mjs");
 const target="d56ccfc52cb5ecfc0db25056a6bbaee200ce74c681fba06a127f0c5a45665af2";
 const prior=scopedReviewDependency("ESPANOL-01","src/routes/index.tsx",target);
 expect(createHash("sha256").update(prior).digest("hex")).toBe(target);
 expect(scopedReviewDependency("MATEMATICAS-01","src/routes/index.tsx",target)).toEqual(Buffer.from(current));
 const idea=current.indexOf('if(selected.area==="espanol"&&selected.tema==="Comprensión lectora"&&selected.subtema==="Idea principal")return <ReadingCellCandidateShell');
 expect(idea).toBeGreaterThan(0);
 expect(idea).toBeLessThan(current.indexOf("if(supportsReview(selected.area,selected.tema,selected.subtema))"));
 expect(supportsReview("espanol","Comprensión lectora","Idea principal")).toBe(true);
 expect(supportsReview("matematicas","Aritmética","Operaciones")).toBe(true);
 expect(supportsReview("matematicas","Aritmética","Proporciones")).toBe(false);
 expect(supportsReview("naturales","Biología","Célula")).toBe(false);
 expect(resolveReviewCandidate({area:"matematicas",tema:"Aritmética",subtema:"Proporciones",modo:"quiz",nivel:"intermedio"})).toBeNull();
 expect(digest(readFileSync("src/lib/rdg/operations.ts"))).toBe("57d7a6b8ebbf337650c73fb409a8c1ac7ae9b1c3");
 const changed=Buffer.from(current.replace('selected.subtema==="Idea principal"','selected.subtema==="Proporciones"'));
 expect(cellR2HistoricalIndex(changed)).toEqual(changed);
});
