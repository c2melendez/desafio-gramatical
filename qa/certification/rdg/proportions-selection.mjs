import {scopedReviewDependency} from './route-scope-compatibility.mjs';
// ADM 7.11. Frozen decisions are independent of the provider and of CI.
// Only the controlled Pages build consumes this selection.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {selectFrozen} from '../select-frozen.mjs';
import {assembleDossiers} from './adjudication.mjs';
import {projectPriceRepairs} from './proportions-price-repairs.mjs';
const root='qa/certification/rdg/';
export const selection=root+'selections/MATEMATICAS-01-Proporciones-R2.json';
const sha=x=>createHash('sha256').update(x).digest('hex');
const read=p=>JSON.parse(readFileSync(p));
const contract=read(root+'contracts/MATEMATICAS-01-Proporciones-R2.json');
export function selectProportions(rows=projectPriceRepairs(),manifest=read(selection)){
 assert.deepEqual(manifest.rdg_contract,contract);
 assert.equal(rows.length,450);
 assert.equal(manifest.items.length,rows.length);
 const order=rows.map(r=>({item:r.model,row:{area:'matematicas',topic:r.model.topic,subtopic:r.model.subtopic},pin:r}));
 const selected=selectFrozen(order,manifest,item=>sha(JSON.stringify(item)));
 const ids=new Set();
 for(const [i,{item,pin}] of selected.entries()){
  const decision=manifest.items[i];
  assert.equal(item.id,rows[i].id);
  assert.equal(pin.candidate_hash,decision.content_sha256);
  assert.deepEqual(decision.objective_ids,[pin.objective]);
  assert.equal(decision.decision,'ACTIVATION_APPROVED_PENDING_PUBLICATION');
  ids.add(item.id);
 }
 assert.equal(ids.size,450);
 return selected.map(r=>r.item);
}

export function proportionsReceipts(context,rows=projectPriceRepairs()){
 const {repository,scope,criteria_revision,dependencies}=context;
 assert.equal(repository,'c2melendez/desafio-gramatical');
 assert.equal(scope,contract.block_id);
 assert.equal(criteria_revision,'7.11');
 assert.deepEqual(dependencies,contract.dependency_hashes);
 const byId=new Map(rows.map(q=>[q.id,q]));
 const receipts=[];
 const paths=['MATEMATICAS-01-Proporciones-Juegos-PR02-PR06-adjudicacion-R244',
  ...['principiante','intermedio','avanzado'].map(level=>'Proporciones-precios-'+level)];
 for(const file of paths){
  const source_ref=root+'evidence/'+file+'.json',bytes=readFileSync(source_ref),source_sha256=sha(bytes);
  const source=JSON.parse(bytes);
  for(const r of source.records??source){
   const {id,content_sha256}=r,q=byId.get(id);
   assert.ok(q&&byId.delete(id),id);
   assert.equal(r.semantic_status,'REVIEW');
   assert.deepEqual([content_sha256,r.previous_live_hash,r.mode,r.level,r.objective,r.c09.lesson,r.c09.transfer],
    [q.candidate_hash,q.previous_hash,q.model.mode,q.model.level,q.objective,q.lesson,q.transfer]);
   for(const criterion of 'GHEFABCD'){
    const c=r.criteria[criterion];
    assert.ok(c.status==='ASSESSED_SUFFICIENT'&&c.score>=3&&c.score<=4&&c.reason.trim()&&c.evidence_ref,id);
    if(criterion==='B')assert.equal(c.oracle_status,'VERIFIED');
    receipts.push({repository,scope,criteria_revision,dependencies,id,content_sha256,criterion,
     kind:'INDIVIDUAL_CRITERION',receipt_id:id+'/'+criterion,source_ref,source_sha256,reason:c.reason,
     score:c.score,...(criterion==='B'?{oracle_status:c.oracle_status}:{})});
   }
  }
 }
 assert.equal(byId.size,0);
 return receipts;
}

export function reviewedProportions(rows,indexEvidence){
 const models=selectProportions(rows);
 const context={repository:'c2melendez/desafio-gramatical',scope:contract.block_id,criteria_revision:'7.11',dependencies:contract.dependency_hashes};
 const index=indexEvidence({scope:contract.subtopic_scope,manifests:[{path:selection,data:read(selection)}],ledgers:[],
  dependencies:context.dependencies,currentDependencies:Object.fromEntries(Object.keys(context.dependencies).map(p=>[p,sha(scopedReviewDependency(contract.block_id,p,context.dependencies[p]))])),
  currentItems:new Map(models.map(q=>[q.id,sha(JSON.stringify(q))]))});
 const dossiers=assembleDossiers(index,proportionsReceipts(context,rows),context);
 for(const r of dossiers.records)assert.equal(r.decision,'SUBMIT_NATIVE_ADJUDICATION',r.id+' '+r.blockers);
 return models;
}
