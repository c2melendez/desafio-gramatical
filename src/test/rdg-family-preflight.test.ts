// @ts-nocheck: JS QA module consumed by Vitest
import {test} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preflightFamilies,mathKey,cellKey} from '../../qa/certification/rdg/family-preflight.mjs';
const familyRegistry=()=>JSON.parse(readFileSync('qa/certification/rdg/family-pilots.json','utf8'));
test('preventive family pilot uses three pinned real plans and six isolated witnesses without promotion',()=>{
 const result=preflightFamilies(familyRegistry());
 assert.equal(result.families.length,3);assert.equal(result.witnesses,6);assert.equal(result.bounded_checks,4);
 assert.equal(result.semantic_pass,0);assert.equal(result.activation_authorized,false);
 assert.ok(result.families.every(f=>f.records.every(r=>r.semantic_status==='REVIEW')));
 assert.equal(result.families.find(f=>f.id==='IP02-EVIDENCE-INTEGRATION').records[0].oracle_status,'REVIEW_REQUIRED');
 console.log('ADM_FAMILY_PREFLIGHT '+JSON.stringify(result));
});
test('preventive pilot rejects stale source plan, wrong objective, unbound level and authority',()=>{
 for(const mutate of [
  r=>r.families[0].plan_blob='0'.repeat(40),
  r=>r.families[0].objective_id='invented',
  r=>r.families[0].level='invalid',
  r=>r.authority='PASS_SEMANTIC'
 ]){const r=familyRegistry();mutate(r);assert.throws(()=>preflightFamilies(r));}
});
test('preventive pilot rejects wrong key, repeated decisions, missing causal feedback and unsupported evidence',()=>{
 for(const mutate of [
  r=>r.families[0].witnesses[0].key=0,
  r=>r.families[0].witnesses[0].question='Calcula para un valor',
  r=>r.families[0].witnesses[1].decision=r.families[0].witnesses[0].decision,
  r=>r.families[1].witnesses[0].errors.pop(),
  r=>r.families[1].witnesses[0].evidence_quotes=['no está en el texto','tampoco'],
  r=>r.families[2].witnesses[0].stimulus='Modelo A: grande. Modelo B: pequeño.'
 ]){const r=familyRegistry();mutate(r);assert.throws(()=>preflightFamilies(r));}
});
test('bounded affine oracle rejects cubic, numeric-only and equivalent alternatives',()=>{
 assert.throws(()=>mathKey('3×(□-5)-2×(□+4)',['□-23','1×□-23','□+23','5×□-23']),/equivalent math options/);
 assert.throws(()=>mathKey('3×(5-2)-2×(4+1)',['0','1','2','3']),/unsupported/);
 assert.throws(()=>mathKey('□×(□-1)×(□+1)',['0','1','2','3']),/unsupported/);
 assert.equal(mathKey('3×(□-5)-2×(□+4)',['□+23','□-7','□-23','5×□-23']),2);
});
test('cell oracle follows observed boundary not position and rejects missing diagnostic feature',()=>{
 const family=familyRegistry().families[2];const w=family.witnesses[0];
 assert.equal(cellKey(w.stimulus,w.options),1);
 const m=/^Modelo A: (.+)\. Modelo B: (.+)\.$/.exec(w.stimulus);
 assert.equal(cellKey('Modelo A: '+m[2]+'. Modelo B: '+m[1]+'.',w.options),0);
 assert.throws(()=>cellKey('Modelo A: ADN presente. Modelo B: ADN presente.',w.options),/unsupported/);
});
