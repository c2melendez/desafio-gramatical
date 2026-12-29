import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readingPool} from '../../../src/lib/reading.ts';
import {buildBatches} from './production-batches.mjs';
import {scopedReviewDependency} from './route-scope-compatibility.mjs';
const json=p=>JSON.parse(readFileSync('qa/certification/rdg/'+p));
const sha=x=>createHash('sha256').update(x).digest('hex');
const witnesses=json('lc-evidence.json');
const contract=json('contracts/ESPANOL-01-Lectura-critica-R1.json');
for(const [p,h] of Object.entries(contract.dependency_hashes))assert.equal(sha(scopedReviewDependency('ESPANOL-01',p,h)),h);
const clean=s=>s.replace(/^[^:]+: /,'').replace(/[. ]+$/,'');
export function inspect(item,mode,base){
 const texts=item.passage.split(/(?:LECTURA [AB] — |FUENTE [ABC]\n)/).map(t=>t.trim()).filter(Boolean);
 const refs=texts.map(t=>base.find(r=>r.passage.trim()===t));
 assert.deepEqual(refs.map(r=>r?.id),item.sourceIds??[item.id],item.id);
 const anchors=refs.map(r=>witnesses[r.id]);
 const starts=(s,a)=>clean(s).startsWith(clean(a));
 if(mode==='quiz'){
  const valid=item.options.slice().reverse().filter(o=>{
   const parts=o.split(/; (?=lectura B:|Fuente [BC]:)/i);
   return parts.length===refs.length&&parts.every((v,j)=>starts(v,anchors[j][0]));
  });
  assert.equal(valid.length,1,item.id);assert.equal(item.options[item.answer],valid[0],item.id);
 }else if(mode==='clasificar'){
  for(const c of item.claims){
   const j='ABC'.indexOf(c.text.match(/ ([ABC]): /)?.[1]??'A');
   const matches=anchors[j].flatMap((a,k)=>starts(c.text,a)?[k]:[]);
   assert.equal(matches.length,1,item.id);assert.equal(c.tag,['explicit','inference','unsupported'][matches[0]],item.id);
  }
 }else{
  const tiles=item.order.parts.slice().reverse();
  const expected=[0,1,2].map(i=>{
   const hit=tiles.filter(t=>starts(t,anchors[Math.min(i,anchors.length-1)][i]));
   assert.equal(hit.length,1,item.id);return hit[0];
  });
  assert.deepEqual(item.order.parts,expected,item.id);
 }
}
export function reviewLC(){
 const rows=[],tasks=[];
 for(const [level,size] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['quiz','clasificar','construir']){
  const items=readingPool(level,'Lectura crítica',mode),base=items.filter(x=>!x.sourceIds);
  assert.equal(items.length,size);
  for(const item of items){
   const {id}=item,hash=sha(JSON.stringify(item));
   let B='MATCH';
   try{inspect(item,mode,base)}catch(e){B='REVIEW'}
   rows.push({id,hash,level,mode,B});
   tasks.push({id,hash,scope:'ESPANOL-01',family:mode+'-'+level,stage:'COMPLETE_CRITERIA',criteria:[...'ABCDEFGH']});
  }
 }
 const plan=buildBatches(tasks,450);assert.equal(plan.unique_ids,450);
 return {rows,plan,new_pass:0};
}
