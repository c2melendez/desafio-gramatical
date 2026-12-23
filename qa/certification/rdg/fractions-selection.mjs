import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {selectFrozen} from '../select-frozen.mjs';
import {assembleDossiers} from './adjudication.mjs';
import {nativeAdmissionCandidate} from './production-batches.mjs';
import {scopedReviewDependency} from './route-scope-compatibility.mjs';
import {projectFractionFeedback} from './fractions-game-candidates.mjs';
import {reviewFractions} from './fractions-game-review.mjs';

const root='qa/certification/rdg/';
const path=root+'selections/MATEMATICAS-01-Fracciones-R2.json';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hash=q=>sha(JSON.stringify(q));
const contract=JSON.parse(readFileSync(root+'contracts/MATEMATICAS-01-Fracciones-R2.json'));
const context={scope:contract.block_id,repository:'c2melendez/desafio-gramatical',
 criteria_revision:'7.11',dependencies:contract.dependency_hashes};

function source(){
 const bytes=readFileSync(path);
 assert.equal(sha(bytes),'faa1511e79001a9f7911126ac13c95b548a4bdfe485a7f4c9562ea439212d686');
 return JSON.parse(bytes);
}

export function selectFractions(rows=projectFractionFeedback(),manifest=source()){
 assert.deepEqual(manifest.rdg_contract,contract);
 assert.equal(manifest.items.length,450);
 const entries=rows.map(({model:item})=>({item,row:{area:'matematicas',topic:item.topic,subtopic:item.subtopic}}));
 const frozen=selectFrozen(entries,manifest,hash);
 return frozen.map(({item},i)=>{
  const d=manifest.items[i],r=rows[i];
  assert.equal(d.decision,'ACTIVATION_APPROVED_PENDING_PUBLICATION');
  assert.deepEqual([d.id,d.content_sha256,d.previous_hash,d.objective_ids,d.lesson,d.transfer,d.level,d.mode],
   [r.id,r.candidate_hash,r.previous_hash,[r.objective],r.lesson,r.transfer,item.level,item.mode]);
  assert.match(d.scores,/^[34]{8}$/);
  assert.equal(d.oracle_status,'VERIFIED');
  return item;
 });
}

export function fractionReceipts(ctx){
 assert.deepEqual(ctx,context);
 const source_sha256=sha(readFileSync(path));
 return source().items.flatMap(d=>Array.from('ABCDEFGH',(criterion,i)=>({
  ...ctx,id:d.id,content_sha256:d.content_sha256,criterion,kind:'INDIVIDUAL_CRITERION',
  receipt_id:d.id+'/'+criterion,source_ref:path,source_sha256,reason:d.reasons[criterion],
  score:Number(d.scores[i]),...(criterion==='B'?{oracle_status:d.oracle_status}:{})
 })));
}

export function reviewedFractions(rows,indexEvidence){
 const models=selectFractions(rows);
 assert.equal(reviewFractions(rows).inventory,'c91162e3e70f08e19be1fd45b303791f4a763731a219a263f375063d16e459dc');
 const dependencies=context.dependencies;
 const index=indexEvidence({scope:contract.subtopic_scope,manifests:[{path,data:source()}],ledgers:[],dependencies,
  currentDependencies:Object.fromEntries(Object.entries(dependencies).map(([p,h])=>[p,sha(scopedReviewDependency(contract.block_id,p,h))])),
  currentItems:new Map(models.map(q=>[q.id,hash(q)]))});
 const dossiers=assembleDossiers(index,fractionReceipts(context),context);
 const byId=new Map(dossiers.records.map(d=>[d.id,d]));
 assert.equal(byId.size,450);
 for(const e of index.entries)assert(nativeAdmissionCandidate(e,byId.get(e.id)),e.id);
 return models;
}
