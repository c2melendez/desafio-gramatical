import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewVocabulary,interpret} from './vocabulary-r252-review.mjs';
test('VC · 450 posiciones, 36 conservadas y 414 contrastes individuales',()=>{
 const {items,plan,new_pass}=reviewVocabulary();
 assert.equal(new_pass,0);
 assert.equal(plan.unique_ids,414);
 for(const mode of ['clasificar','construir','quiz']){
  const rows=items.filter(x=>x.mode===mode);
  assert.equal(rows.length,mode==='quiz'?114:150);
  for(const {item:q,expected} of rows){
   assert.throws(()=>interpret({...q,passage:''},mode));
   if(mode==='quiz'){
    if(!q.passage.startsWith('FUENTE '))assert.throws(()=>interpret({...q,answer:(q.answer+1)%4},mode));
    else assert.equal(interpret({...q,answer:(q.answer+1)%4},mode),expected);
    assert.throws(()=>interpret({...q,options:q.options.map(()=>expected)},mode));
   }else if(mode==='clasificar'){
    assert.deepEqual(interpret({...q,claims:q.claims.map(({text})=>({text}))},mode),expected);
   }else{
    assert.deepEqual(interpret({...q,order:{...q.order,parts:[...q.order.parts].reverse()}},mode),expected);
   }
  }
 }
});
test('VC · el lote servido coincide con la selección y no delata la clave',async()=>{
 const {currentCheckpoint,loadOperationalFront,prioritizePending,loadRepairGroups}=await import('./incremental-index.mjs');
 const f=currentCheckpoint().fronts.find(x=>x.r252_selection_path);
 const index=await loadOperationalFront(f);
 assert.equal(index.counts.selected,450);
 assert.equal(index.counts.revalidation,0);
 assert.equal(index.counts.reusable,index.counts.registered_pass);
 const queue=prioritizePending(index,loadRepairGroups(f));
 assert.equal(queue.counts.REVALIDAR,0);
 const {items}=reviewVocabulary();
 const groups=new Set();
 for(const {item:q,mode} of items){
  if(mode==='quiz')for(const size of [s=>s.length,s=>s.split(/\s+/).length]){
   const lengths=q.options.map(size),key=lengths[q.answer];
   assert.ok(lengths.filter(n=>n<=key).length>1&&lengths.filter(n=>n>=key).length>1,q.id);
  }
  if(mode==='clasificar'){
   const parts=q.passage.split(/FUENTE [ABC]\n|CASO DE TRANSFERENCIA · /).slice(1).map(s=>s.trim());
   assert.equal(new Set(parts).size,3);
   groups.add(JSON.stringify(parts.sort()));
  }
 }
 assert.equal(groups.size,150);
});
test('C02 · claves compuestas, orden de fuentes y negativos de identidad',async()=>{
 const {readingPool,readingPoolR243}=await import('../../../src/lib/reading.ts');
 const {vocabularySource}=await import('../../../src/lib/vocabulary-r252.ts');
 let derived=0;
 for(const level of ['principiante','intermedio','avanzado']){
  const prior=readingPoolR243(level,'Vocabulario en contexto','quiz');
  const ids=prior.filter(q=>!q.sourceIds).map(q=>q.id);
  assert.throws(()=>vocabularySource(level,ids,'foreign'),/Fuente ausente/);
  const current=readingPool(level,'Vocabulario en contexto','quiz');
  for(const q of current.filter(q=>q.sourceIds)){
   const before=prior.find(x=>x.id===q.id);
   assert.deepEqual(q.sourceIds,before.sourceIds);
   if(before.sourceContrast){assert.deepEqual(q,before);continue}
   const rows=q.sourceIds.map(id=>vocabularySource(level,ids,id));
   const expected=rows.length===2?rows.map(x=>x.meaning).join(' / '):rows.map((x,i)=>'Fuente '+'ABC'[i]+': '+x.meaning).join('; ');
   assert.equal(q.options[q.answer],expected);
   assert.notEqual(q.options[(q.answer+1)%4],expected);
   assert.equal(q.passage,rows.map((x,i)=>'FUENTE '+'ABC'[i]+'\n'+x.text).join('\n\n'));
   derived++;
  }
 }
 assert.equal(derived,69);
});

test('R252 · la admisión por ID exige el checkout servido, H íntegra y decisiones inmutables', async()=>{
 const {readFileSync}=await import('node:fs');
 const {readNativeLedger}=await import('./incremental-index.mjs');
 const {ledger,materializeVC}=await import('./vocabulary-r252-admission.mjs');
 const data=JSON.parse(readFileSync(ledger));
 assert.equal(data.decisions.length,414);
 assert.equal(new Set(data.decisions.map(x=>x.id)).size,414);
 assert.equal(data.summary.registered_pass,450);
 assert.equal(data.summary.remaining,0);
 const {publication_evidence:p,h_evidence:h}=data;
 await assert.rejects(materializeVC({...data,publication_evidence:{...p,revision_docente:'0'.repeat(40)}}),assert.AssertionError);
 await assert.rejects(materializeVC({...data,h_evidence:{...h,report_sha256:'0'.repeat(64)}}),assert.AssertionError);
 data.decisions[0].decision='REVIEW';
 await assert.rejects(readNativeLedger(ledger,()=>Buffer.from(JSON.stringify(data)+'\n')),/R252 decision drift/);
});
