import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mathM3Pool,mathM3R50ActivationPool} from '../../../src/lib/math-m3.ts';
import {MATH_LEVELS,MATH_MODES} from '../../../src/lib/math-m1.ts';
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const need=(v,m)=>{if(!v)throw Error(m)};
const front=load('qa/certification/rdg/continuity-v80.json').fronts.find(f=>f.block_id==='MAT-ARIT-01');
const rows=load('qa/certification/rdg/evidence/MAT-ARIT-01-R46-pass.json').records;
const expected=new Map(rows.map(q=>[q.id,q]));
const bank=fn=>new Map(MATH_LEVELS.flatMap(l=>MATH_MODES.flatMap(m=>fn('Aritmética','Operaciones',l,m))).map(q=>[q.id,sha(q)]));
const old=bank(mathM3Pool),next=bank(mathM3R50ActivationPool);
need(old.size===450&&next.size===450&&expected.size===46,'scope mismatch');
for(const [id,h] of old){const q=expected.get(id);need(q?h===q.live_content_sha256&&next.get(id)===q.content_hash:next.get(id)===h,'unexpected content '+id);}
const pass=(front.r60_prior_ledger_paths??front.ledger_paths).flatMap(p=>load(p).records).filter(q=>q.semantic_status==='PASS_SEMANTIC');
need(pass.length===(front.r60_prior_ledger_paths?147:front.registered_pass)&&new Set(pass.map(q=>q.id)).size===pass.length,'PASS union mismatch');
for(const q of pass)need(old.get(q.id)===q.content_hash&&next.get(q.id)===q.content_hash,'PASS changed '+q.id);
const seen=new Set(),changed=new Set();
const manifests=(front.r56_previous_selection_paths??front.selection_paths).map(p=>{
 const data=load(p);
 for(const q of data.items){
  need(!seen.has(q.id)&&old.get(q.id)===q.content_sha256,'selection mismatch '+q.id);seen.add(q.id);
  if(expected.has(q.id)){q.content_sha256=next.get(q.id);changed.add(q.id);}
 }
 return {source:p,data};
});
need(seen.size===450&&changed.size===46,'incomplete reconciliation');
const result={authority:'PREVIEW_ONLY_NO_ACTIVATION_NO_PASS',selected:seen.size,changed:changed.size,preserved_pass:pass.length,manifests};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({authority:result.authority,selected:result.selected,changed:result.changed,preserved_pass:result.preserved_pass}));
