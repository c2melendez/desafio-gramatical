import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observeInventory, verifyInventory, PATHS} from './idea-principal-inventory.mjs';

const inventory = JSON.parse(readFileSync(PATHS.evidence, 'utf8'));

test('Idea principal R243 inventario: 450 plazas, 9 celdas, 0 duplicados, 36 seleccionadas y 17 admitidas', () => {
  assert.deepEqual(verifyInventory(inventory), {
    cells: 9, positions: 450, unique_ids: 450, id_duplicates: 0,
    exact_hash_groups: 0, stimulus_groups: 0, target: 450,
    selected: 36, admitted: 17, pending: 433, pending_selected: 19, outside_selection: 414,
    objectives_selected: {'IP-01': 0, 'IP-02': 0, 'IP-03': 36},
    new_pass: 0, active: false
  });
  // C09 bidireccional observado: Repaso enseña IP-01..03 y el banco seleccionado solo evalúa IP-03.
  assert.deepEqual(inventory.c09.taught, ['IP-01', 'IP-02', 'IP-03']);
  assert.deepEqual(inventory.c09.gap, ['IP-01', 'IP-02']);
  assert.equal(inventory.c09.status, 'OPEN');
  // Reproducible en cualquier checkout: solo la procedencia del checkout difiere.
  const fresh = observeInventory();
  assert.deepEqual({...inventory, checkout: fresh.checkout}, fresh);
  assert.equal(inventory.cross_bank.status, 'DEPENDENCY_NOT_EXTRACTED');
  for (const cell of inventory.cells) {
    assert.equal(cell.positions, cell.target, cell.mode + ' ' + cell.level);
    assert.deepEqual(cell.modes_kinds, ['BASE', 'M2', 'M3']);
  }
  const quiz = inventory.cells.filter(c => c.mode === 'quiz');
  assert.deepEqual(quiz.map(c => c.selected), [7, 12, 17]);
  assert.deepEqual(quiz.map(c => c.admitted), [0, 0, 17]);
  assert.equal(new Set(inventory.records.map(r => r.id)).size, 450);
});

test('Idea principal R243 inventario: rechaza omisión, duplicado, PASS, activación, exclusividad inventada y admisión fuera de selección', () => {
  const clone = () => structuredClone(inventory);
  let bad = clone(); bad.records.pop();
  assert.throws(() => verifyInventory(bad), /distinto de 450|Celda|Celdas/);
  bad = clone(); bad.records[1].id = bad.records[0].id;
  assert.throws(() => verifyInventory(bad), /IDs únicos/);
  bad = clone(); bad.summary.new_pass = 1;
  assert.throws(() => verifyInventory(bad), /PASS o activación/);
  bad = clone(); bad.summary.active = true;
  assert.throws(() => verifyInventory(bad), /PASS o activación/);
  bad = clone(); bad.cross_bank.status = 'EXECUTED';
  assert.throws(() => verifyInventory(bad), /Exclusividad/);
  bad = clone(); bad.records.find(r => !r.selected).admitted = true;
  assert.throws(() => verifyInventory(bad), /Admitido fuera|Conteos/);
  bad = clone(); bad.records.find(r => r.selected && !r.admitted).selected = false;
  assert.throws(() => verifyInventory(bad), /Selección o admisión|Conteos/);
  bad = clone(); bad.records[0].content_sha256 = 'zz';
  assert.throws(() => verifyInventory(bad), /Huella/);
  bad = clone(); bad.c09.status = 'CLOSED';
  assert.throws(() => verifyInventory(bad), /C09 no puede cerrarse/);
  bad = clone(); bad.c09.evaluated['IP-03'] = 0;
  assert.throws(() => verifyInventory(bad), /Evaluación C09/);
  // La comparación fresca detecta un hash alterado aunque tenga formato válido.
  bad = clone(); bad.records[0].content_sha256 = '0'.repeat(64);
  const fresh = observeInventory();
  assert.throws(() => assert.deepEqual({...bad, checkout: fresh.checkout}, fresh), assert.AssertionError);
});

test('IP-03: rechazar identidad anterior aunque el ID y los totales sigan iguales', () => {
  const selection = JSON.parse(readFileSync(PATHS.selection));
  const admission = JSON.parse(readFileSync(PATHS.admission));
  selection.items[0].content_sha256 = '0'.repeat(64);
  assert.throws(() => observeInventory({selection}), /Selección obsoleta/);
  admission.records[0].content_hash = '0'.repeat(64);
  assert.throws(() => observeInventory({admission}), /Admisión obsoleta/);
  const invalid = structuredClone(inventory);
  invalid.summary.pending = invalid.summary.outside_selection;
  assert.throws(() => verifyInventory(invalid), /Pendientes/);
});
