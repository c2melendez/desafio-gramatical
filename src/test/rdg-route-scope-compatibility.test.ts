import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {OLD_ROUTE,scopedReviewDependency,cellR2HistoricalIndex,historicalR229Compatibility,OPERATIONS_R5_INDEX_SHA} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
const path="src/routes/index.tsx";
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
it("R5 compatibility is restricted to the two unrelated Operations dispatch edits and rejects any other change",()=>{
 const current=readFileSync(path),prior=scopedReviewDependency("NATURALES-01",path,OLD_ROUTE);
 expect(sha(current)).not.toBe(OLD_ROUTE);
 expect(sha(prior)).toBe(OLD_ROUTE);
 expect(sha(scopedReviewDependency("ESPANOL-01",path,OLD_ROUTE))).toBe(OLD_ROUTE);
 expect(scopedReviewDependency("MAT-ARIT-01",path,OLD_ROUTE)).toEqual(current);
 expect(scopedReviewDependency("NATURALES-01",path,sha(current))).toEqual(current);
 const changed=Buffer.from(current.toString("utf8")+"\n// unexpected drift");
 expect(sha(scopedReviewDependency("NATURALES-01",path,OLD_ROUTE,()=>changed))).not.toBe(OLD_ROUTE);
 const mutation=Buffer.from(current.toString("utf8").replace("ReadingCellCandidateShell","OtherShell"));
 expect(sha(scopedReviewDependency("ESPANOL-01",path,OLD_ROUTE,()=>mutation))).not.toBe(OLD_ROUTE);
 expect(scopedReviewDependency("NATURALES-01","other.tsx",OLD_ROUTE,()=>current)).toEqual(current);
});

it("R2 preserves only exact historical dispatch and R229 compatibility bytes, not arbitrary drift",()=>{
 const current=readFileSync(path),old=cellR2HistoricalIndex(current),compat=readFileSync("qa/certification/rdg/route-scope-compatibility.mjs");
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 expect(sha(old)).toBe(OPERATIONS_R5_INDEX_SHA);
 expect(sha(scopedReviewDependency("MAT-ARIT-01",path,OPERATIONS_R5_INDEX_SHA))).toBe(OPERATIONS_R5_INDEX_SHA);
 expect(sha(scopedReviewDependency("NATURALES-01",path,OLD_ROUTE))).toBe(OLD_ROUTE);
 expect(sha(scopedReviewDependency("ESPANOL-01",path,OLD_ROUTE))).toBe(OLD_ROUTE);
 expect(blob(historicalR229Compatibility(compat))).toBe("460f932b0091b5f349d5a4eac73f27542f267705");
 const mutation=Buffer.from(current.toString("utf8").replace("return <CellReviewR4 back={back}/>","return null"));
 expect(sha(cellR2HistoricalIndex(mutation))).not.toBe(OPERATIONS_R5_INDEX_SHA);
 expect(sha(scopedReviewDependency("NATURALES-01",path,OLD_ROUTE,()=>mutation))).not.toBe(OLD_ROUTE);
 const invalid=Buffer.from(compat.toString("utf8").replace("const changes=[","const changes = ["));
 expect(blob(historicalR229Compatibility(invalid))).not.toBe("460f932b0091b5f349d5a4eac73f27542f267705");
});

it("R3 dispatch is exact and reconstructs R2 bytes only for historical evidence",async()=>{
 const {cellR3HistoricalIndex}=await import("../../qa/certification/rdg/route-scope-compatibility.mjs");
 const current=readFileSync(path),old=cellR3HistoricalIndex(current);
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 expect(current.toString("utf8")).toContain('return <CellReviewR4 back={back}/>');
 expect(blob(old)).toBe("83c7ffd19607eeafff7547ebba99cd82b5433d1d");
 expect(blob(cellR3HistoricalIndex(Buffer.concat([current,Buffer.from("\n")])))).not.toBe("83c7ffd19607eeafff7547ebba99cd82b5433d1d");
});

it("R4 candidate preserves the exact historical R3 dispatcher and rejects unrelated drift",async()=>{
 const {cellR4HistoricalIndex}=await import("../../qa/certification/rdg/route-scope-compatibility.mjs");
 const actual=readFileSync(path),historical=cellR4HistoricalIndex(actual);
 const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 expect(actual.toString("utf8")).toContain('return <CellReviewR4 back={back}/>');
 expect(historical.toString("utf8")).toContain('return <CellReviewR3 back={back}/>');
 expect(blob(historical)).toBe("3a266517a0a978d3e8c6fbbf70299932261d53b5");
 expect(historical.toString("utf8")).toContain('reviewCandidateFor');
 expect(actual.toString("utf8")).toContain('reviewCandidateFor');
 const drift=Buffer.concat([actual,Buffer.from("\n")]);expect(cellR4HistoricalIndex(drift)).toEqual(drift);
});
