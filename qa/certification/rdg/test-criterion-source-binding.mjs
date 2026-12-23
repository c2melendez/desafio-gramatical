import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {planCriterionImpact} from './criterion-impact.mjs';

const sha=value=>createHash('sha256').update(value).digest('hex');
const paths=['source-a.md','source-b.md','dep-c.md','dep-d.md','dep-e.md','dep-f.md','dep-g.md','dep-h.md','dep-i.md'];
const bytes=new Map(paths.map((path,i)=>[path,Buffer.from('reviewed-dependency-'+i)]));
const dependencies=Object.fromEntries(paths.map(path=>[path,sha(bytes.get(path))]));
const policy=Object.fromEntries('ABCDEFGH'.split('').map((criterion,i)=>[
 criterion,criterion==='A'?['source-a.md','source-b.md']:[paths[i+1]]
]));
const entries=['id-a','id-b'].map(id=>({
 id,content_sha256:sha('content-'+id),live_content_sha256:sha('content-'+id),
 queue:'EVIDENCIA_VIGENTE',reasons:[],changed_dependencies:[]
}));
const receipts=entries.map((entry,i)=>{
 const source=i===0?'source-a.md':'source-b.md';
 return {
  receipt_id:entry.id+':A:7.11',id:entry.id,content_sha256:entry.content_sha256,
  repository:'c2melendez/desafio-gramatical',scope:'STEM05-SOURCE-TEST',
  criteria_revision:'7.11',kind:'INDIVIDUAL_CRITERION',criterion:'A',
  score:3,reason:'Individual source-bound criterion fixture.',
  source_ref:source,source_sha256:dependencies[source],
  dependencies:{'source-a.md':dependencies['source-a.md'],'source-b.md':dependencies['source-b.md']}
 };
});
const index={entries,current_dependency_hashes:dependencies};
const context={repository:'c2melendez/desafio-gramatical',scope:'STEM05-SOURCE-TEST',
 criteria_revision:'7.11',dependencies,criterion_dependencies:policy,criterion_dependency_policy_complete:true,criterion_dependency_policy_mode:'EXACT_TEST_FIXTURE'};
const readDependency=path=>bytes.get(path);
const plan=(readSource=readDependency)=>planCriterionImpact(index,receipts,context,readDependency,undefined,readSource);
const criterion=(result,id)=>result.criterion_evidence_index.find(row=>row.id===id).criteria.A;

test('STEM-05 binds source bytes independently and preserves valid per-ID evidence',()=>{
 const result=plan();
 assert.equal(result.authority,'CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE');
 assert.equal(result.new_pass,0);
 assert.equal(result.reuse_authorized,false);
 assert.equal(result.publication_authorized,false);
 assert.equal(criterion(result,'id-a').status,'BOUND_7_11');
 assert.equal(criterion(result,'id-b').status,'BOUND_7_11');
 assert.equal(criterion(result,'id-a').source_ref,'source-a.md');
 assert.equal(criterion(result,'id-a').source_sha256,dependencies['source-a.md']);
 assert.equal(criterion(result,'id-b').source_ref,'source-b.md');
 assert.equal(criterion(result,'id-b').source_sha256,dependencies['source-b.md']);
 for(const id of ['id-a','id-b']){
  assert.match(criterion(result,id).dependency_sha256,/^[a-f0-9]{64}$/);
  assert.match(criterion(result,id).evidence_sha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(criterion(result,id).dependency_paths,['source-a.md','source-b.md']);
 }
});

test('STEM-05 invalidates only the ID whose source bytes changed',()=>{
 const result=plan(path=>path==='source-a.md'?Buffer.from('changed source'):readDependency(path));
 const a=criterion(result,'id-a'),b=criterion(result,'id-b');
 assert.equal(a.status,'STALE_7_11');
 assert.equal(a.stale_receipt_count,1);
 assert.equal(a.source_hashes.length,0);
 assert.equal(a.historical_source_hashes.length,1);
 assert.equal(a.evidence_sha256,null);
 assert.equal(b.status,'BOUND_7_11');
 assert.equal(b.stale_receipt_count,0);
 assert.ok(b.evidence_sha256);
 assert.equal(result.new_pass,0);
});

test('STEM-05 records unreadable source as stale instead of refreshing its declared hash',()=>{
 const result=plan(path=>{
  if(path==='source-a.md'){const error=new Error('fixture source unavailable');error.code='ENOENT';throw error;}
  return readDependency(path);
 });
 const a=criterion(result,'id-a'),b=criterion(result,'id-b');
 assert.equal(a.status,'STALE_7_11');
 assert.deepEqual(a.source_read_failures,[{receipt_id:'id-a:A:7.11',code:'ENOENT'}]);
 assert.equal(a.source_read_failure_count,1);
 assert.equal(b.status,'BOUND_7_11');
 assert.equal(result.new_pass,0);
});
