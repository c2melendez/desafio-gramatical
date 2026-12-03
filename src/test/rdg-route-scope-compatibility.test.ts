import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {OLD_ROUTE,scopedReviewDependency} from "../../qa/certification/rdg/route-scope-compatibility.mjs";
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
