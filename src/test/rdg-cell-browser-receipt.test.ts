import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {cellBrowserReceipt} from "../../scripts/cell-browser-receipt.mjs";
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");
const input=(production=true)=>({r3:production,production,checkout:()=>"a".repeat(40),sha:digest,results:["chromium","firefox"].flatMap(engine=>["desktop","mobile"].map(profile=>({engine,profile,authority:production?"PUBLIC_ROUTE_BROWSER_NO_PASS":"CANDIDATE_BROWSER_NO_PASS"})))});
it("binds the R3 browser witness to its actual checkout, visual model, content and navigation",()=>{
 const receipt=cellBrowserReceipt(input());
 expect(receipt.checkout_sha).toBe("a".repeat(40));
 expect(receipt.revision).toBe(3);
 expect(receipt.dependencies_sha256["src/lib/rdg/cell-review-r3.ts"]).toBe(digest("src/lib/rdg/cell-review-r3.ts"));
 expect(receipt.dependencies_sha256["src/components/review/CellAnatomyExplorer.tsx"]).toBeTruthy();
 expect(receipt.dependencies_sha256["src/routes/index.tsx"]).toBeTruthy();
 expect(receipt.authority).toBe("PUBLIC_ROUTE_BROWSER_NO_PASS");
 expect(cellBrowserReceipt(input(false)).dependencies_sha256["scripts/rdg-cell-r2-browser-entry.tsx"]).toBeTruthy();
});
it("rejects missing R3 dependencies, invalid checkout, missing profile or mixed authority",()=>{
 const i=input();
 expect(()=>cellBrowserReceipt({...i,sha:(p:string)=>p.endsWith("cell-review-r3.ts")?"":digest(p)})).toThrow();
 expect(()=>cellBrowserReceipt({...i,checkout:()=>"main"})).toThrow();
 expect(()=>cellBrowserReceipt({...i,results:i.results.slice(1)})).toThrow();
 expect(()=>cellBrowserReceipt({...i,results:[...i.results.slice(1),i.results[1]]})).toThrow();
 expect(()=>cellBrowserReceipt({...i,results:input(false).results})).toThrow();
});
