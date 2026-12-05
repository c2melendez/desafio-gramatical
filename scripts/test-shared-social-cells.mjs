import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedSocialCells} from './shared-social-cells.mjs';
import {SOCIAL_TOPICS,SOCIAL_MODES,SOCIAL_LEVELS,socialFacts} from '../src/lib/social-m1.ts';
import {socialM3Pool} from '../src/lib/social-m3.ts';
import {verifyScienceCell} from '../src/lib/science-m1-verifier.ts';
import {SOFT_TOPICS,SOFT_MODES,SOFT_LEVELS,softFacts} from '../src/lib/soft-m1.ts';
import {softM3Pool} from '../src/lib/soft-m3.ts';

test('same complete live cell shares the exact result, without sharing independent mutations',()=>{
 const topic=SOCIAL_TOPICS[0],sub=topic.subtopics[0],mode=SOCIAL_MODES[0],level=SOCIAL_LEVELS[0],facts=socialFacts(sub);
 const bank=()=>socialM3Pool(topic.name,sub,level,mode);
 let calls=0;const shared=sharedSocialCells((...args)=>{calls++;return verifyScienceCell(...args)});
 const expected=verifyScienceCell(bank(),level,mode,facts);
 const first=shared.primary(bank(),level,mode,facts,'cell');
 assert.deepEqual(first,expected);first.push('tamper');
 assert.deepEqual(shared.secondary(bank(),level,mode,facts,'cell'),expected);
 assert.equal(calls,1);assert.equal(shared.receipt().shared_items,bank().length);
 assert.throws(()=>shared.secondary(bank(),level,mode,facts,'cell'),/duplicate secondary/);
});
test('changed stimulus, answer, facts, level, mode and order execute again; no stale PASS',()=>{
 const topic=SOCIAL_TOPICS[0],sub=topic.subtopics[0],mode=SOCIAL_MODES[0],level=SOCIAL_LEVELS[0],facts=socialFacts(sub),bank=socialM3Pool(topic.name,sub,level,mode);
 for(const changed of [
  [[{...bank[0],prompt:'changed'},...bank.slice(1)],level,mode,facts],
  [[{...bank[0],expected:'incorrect'},...bank.slice(1)],level,mode,facts],
  [bank,level,mode,[]],[bank,SOCIAL_LEVELS[1],mode,facts],
  [bank,level,SOCIAL_MODES[1],facts],[[...bank].reverse(),level,mode,facts]
 ]){
  const shared=sharedSocialCells(verifyScienceCell);
  shared.primary(bank,level,mode,facts,'cell');
  assert.deepEqual(shared.secondary(...changed,'cell'),verifyScienceCell(...changed));
  assert.equal(shared.receipt().shared_calls,0);assert.equal(shared.receipt().secondary_executions,1);
 }
});
test('unobserved cells execute, and failed structural results stay failed',()=>{
 const s=sharedSocialCells(()=>['failure']);
 s.primary([], 'level','mode',[],'a');
 assert.deepEqual(s.secondary([], 'level','mode',[],'a'),['failure']);
 assert.deepEqual(s.secondary([], 'level','mode',[],'b'),['failure']);
 assert.equal(s.receipt().shared_calls,1);assert.equal(s.receipt().secondary_executions,1);
});


test('Blandas uses the same scoped structural contract, rechecking any changed live input',()=>{
 const topic=SOFT_TOPICS[0],sub=topic.subtopics[0],mode=SOFT_MODES[0],level=SOFT_LEVELS[0],facts=softFacts(sub);
 const bank=()=>softM3Pool(topic.name,sub,level,mode);
 const shared=sharedSocialCells(verifyScienceCell);
 const expected=verifyScienceCell(bank(),level,mode,facts);
 assert.deepEqual(shared.primary(bank(),level,mode,facts,'soft/a'),expected);
 assert.deepEqual(shared.secondary(bank(),level,mode,facts,'soft/a'),expected);
 assert.equal(shared.receipt().shared_items,bank().length);
 shared.primary(bank(),level,mode,facts,'soft/b');
 const changed=bank().map((item,i)=>i===0?{...item,expected:'incorrect'}:item);
 const actual=verifyScienceCell(changed,level,mode,facts);
 assert.ok(actual.length>0);
 assert.deepEqual(shared.secondary(changed,level,mode,facts,'soft/b'),actual);
 assert.equal(shared.receipt().shared_calls,1);
 assert.equal(shared.receipt().secondary_executions,1);
});

import {captureSoftInventory,softM3InventoryIssues} from './audit-soft-m3.mjs';
import {softCutInventoryIssues} from './audit-soft-cut.mjs';
test('paired global inventory executes once, preserves distinct consumer gates and rejects stale checkout',()=>{
 const sha='a'.repeat(40),valid={cells:810,declared:40500,observed:40500,failed_cells:0,ids_reused_between_cells:0};
 let calls=0,checkout=sha;
 const data={sha,summary:{...valid}};
 const captured=captureSoftInventory(()=>{calls++;return data},()=>checkout);
 const m3=captured.read('M3');
 assert.throws(()=>captured.receipt(),/Incomplete/);
 data.summary.observed=0;
 assert.throws(()=>{m3.summary.observed=1},TypeError);
 const cut=captured.read('CORTE');
 assert.equal(m3,cut);assert.equal(calls,1);
 assert.deepEqual(softM3InventoryIssues(m3),[]);assert.deepEqual(softCutInventoryIssues(cut),[]);
 assert.equal(captured.receipt().executions,1);assert.deepEqual(captured.receipt().consumers,['M3','CORTE']);
 assert.throws(()=>captured.read('CORTE'),/Invalid/);
 for(const patch of [{observed:40499},{declared:40499},{failed_cells:1},{ids_reused_between_cells:1}]){
  const bad=captureSoftInventory(()=>({sha,summary:{...valid,...patch}}),()=>sha);
  assert.equal(softM3InventoryIssues(bad.read('M3')).length,1);
  assert.equal(softCutInventoryIssues(bad.read('CORTE')).length,1);
 }
 const cells={summary:{...valid,cells:809}};
 assert.equal(softM3InventoryIssues(cells).length,0);
 assert.equal(softCutInventoryIssues(cells).length,1);
 assert.throws(()=>captureSoftInventory(()=>({sha:'b'.repeat(40),summary:valid}),()=>sha),/checkout/);
 checkout='b'.repeat(40);assert.throws(()=>captured.receipt(),/Incomplete/);
});
