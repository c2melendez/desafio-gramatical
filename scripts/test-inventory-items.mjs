import {captureInputs,exportChecked} from './m0-checked-inputs.mjs';
import assert from 'node:assert/strict';
import { auditIds,inventoryItems } from './inventory-items.mjs';
assert.equal(auditIds([{id:'a'},{id:'b'}],2).matches,true);
assert.equal(auditIds([{id:'a'},{id:'a'}],2).matches,false);
assert.deepEqual(auditIds([{id:'a'},{id:'a'}],2).duplicated_ids,['a']);
assert.equal(auditIds([{id:'a'}],2).matches,false);
assert.deepEqual(auditIds([{id:''}],1).invalid_indices,[0]);
const before=captureInputs();
const data=inventoryItems();
assert.equal(data.summary.cells,810);
assert.equal(data.summary.declared,40500);
assert.equal(data.summary.observed,40500);
assert.equal(data.summary.failed_cells,0);
console.log('PASS inventario de 810 celdas y 40500 registros (Español 9450, Matemáticas M3 9900, Naturales M3 8550, Sociales M3 9000 y Blandas M3 3600), con casos negativos');

exportChecked('m0-inventory-items.json',data,before);
