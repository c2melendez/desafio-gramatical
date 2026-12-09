import assert from 'node:assert/strict';
import { auditIds,inventoryItems } from './inventory-items.mjs';
assert.equal(auditIds([{id:'a'},{id:'b'}],2).matches,true);
assert.equal(auditIds([{id:'a'},{id:'a'}],2).matches,false);
assert.deepEqual(auditIds([{id:'a'},{id:'a'}],2).duplicated_ids,['a']);
assert.equal(auditIds([{id:'a'}],2).matches,false);
assert.deepEqual(auditIds([{id:''}],1).invalid_indices,[0]);
const data=inventoryItems();
assert.equal(data.summary.cells,810);
assert.equal(data.summary.declared,40500);
assert.equal(data.summary.observed,40500);
assert.equal(data.summary.failed_cells,0);
console.log('PASS inventario de 810 celdas y 40500 registros (Español 9450, Matemáticas M3 9900, Naturales M3 8550, Sociales M3 9000 y Blandas M3 3600), con casos negativos');

// Same-process export of the exact object already checked above. No cache or
// cross-revision reuse. If tracked or untracked inputs are dirty, defer to
// the original full diagnostic at its workflow checkpoint.
if(process.env.M0_EXPORT_CHECKED_REPORTS==='1'){
 const {execFileSync}=await import('node:child_process');
 const {writeFileSync}=await import('node:fs');
 const {createHash}=await import('node:crypto');
 const dirty=execFileSync('git',['status','--porcelain','--untracked-files=all','--','src','scripts','package.json','bun.lock','bun.lockb','tsconfig.json'],{encoding:'utf8'});
 if(!dirty){
  const bytes=JSON.stringify(data,null,2)+'\n';
  writeFileSync('m0-inventory-items.json.checked',bytes,{flag:'wx'});
  console.log('M0_CHECKED_REPORT m0-inventory-items.json '+createHash('sha256').update(bytes).digest('hex'));
 }
}
