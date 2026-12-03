// Scope of this witness: source provenance, not RDG/C09 acceptance or full build attestation.
import assert from 'node:assert/strict';

export function cellBrowserReceipt({r3,production,results,sha,checkout}){
 const executed=checkout();
 assert.match(executed,/^[0-9a-f]{40}$/,'Exact executed checkout required');
 const paths=[
  'src/components/review/CellReviewR2.tsx',
  'src/components/review/CellApplicationLab.tsx',
  'src/components/review/CellFoundationMap.tsx',
  'src/components/review/CellAnatomyExplorer.tsx',
  'src/components/review/ReviewConceptDiagram.tsx',
  'src/components/review/OperationsReview.tsx',
  'src/lib/rdg/cell-review-r2.ts',
  'src/lib/rdg/cell-review-r3.ts',
  'src/lib/rdg/reading-cell-discovery.ts',
  'src/lib/rdg/reading-cell-candidates.ts',
  'scripts/audit-cell-r2-browser.mjs',
  'scripts/cell-browser-receipt.mjs',
  production?'src/routes/index.tsx':'scripts/rdg-cell-r2-browser-entry.tsx'
 ];
 const dependencies_sha256=Object.fromEntries(paths.map(path=>{
  const digest=sha(path);
  assert.match(digest,/^[0-9a-f]{64}$/,'Missing or invalid dependency digest: '+path);
  return [path,digest];
 }));
 const authority=production?'PUBLIC_ROUTE_BROWSER_NO_PASS':'CANDIDATE_BROWSER_NO_PASS';
 assert.equal(results.length,4,'Expected two browser engines and two profiles');
 const expected=['chromium:desktop','chromium:mobile','firefox:desktop','firefox:mobile'];
 assert.deepEqual(results.map(row=>row.engine+':'+row.profile).sort(),expected);
 assert.ok(results.every(row=>row.authority===authority),'Mixed evidence authority');
 return {results,component_sha:dependencies_sha256['src/components/review/CellReviewR2.tsx'],data_sha:dependencies_sha256['src/lib/rdg/cell-review-r2.ts'],checkout_sha:executed,revision:r3?3:2,authority,dependencies_sha256};
}
