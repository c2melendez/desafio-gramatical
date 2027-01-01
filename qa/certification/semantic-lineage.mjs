import {inspectGI,solveGI} from './rdg/gi-games.mjs';
import {inspectEA,solveEA} from './rdg/ea-games.mjs';
import {inspectOT,solveOT} from './rdg/ot-games.mjs';
/** Certificación C02: oráculos de linaje calculados desde ejercicios fuente.
 * Controla claves compuestas de lectura/redacción, no la verdad académica fuente.
 * También inventaría distractores sospechosos para decisión editorial.
 */
import {createHash} from 'node:crypto';
import {inspectCO,solveCO} from './rdg/co-games.mjs';
import {inspectCN,solveCN} from './rdg/cn-games.mjs';
import {coverageRows} from '../../src/lib/coverage.ts';
import {pool} from '../../scripts/inventory-items.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

import {readingPoolR243} from '../../src/lib/reading.ts';
import {vocabularySource} from '../../src/lib/vocabulary-r252.ts';
const original=new Map(),baseIds=new Map();
for(const level of ['principiante','intermedio','avanzado']){
 const prior=readingPoolR243(level,'Vocabulario en contexto','quiz');
 baseIds.set(level,prior.filter(r=>!r.sourceIds).map(q=>q.id));
 for(const q of prior)original.set(q.id,q);
}
const derivedFamilies=new Map();
const byId=new Map(),rows=coverageRows().filter(r=>r.area==='espanol'),findings=[],reviews=[],counts={rows:rows.length,items:0,derived_checked:0,unresolved_sources:0,normalized_distractors:0,source_linked:0};
for(const row of rows)for(const item of pool(row)){
 byId.set(item.id,{row,item});counts.items++;
}
const same=(a,b)=>String(a??'').normalize('NFKC').trim()===String(b??'').normalize('NFKC').trim();
const normalized=s=>String(s).normalize('NFKC').toLocaleLowerCase('es').replace(/\s+/g,' ').trim();
const source=(id)=>byId.get(id)?.item;
const add=(kind,row,item,detail,blocking=false)=>{
 const record={kind,id:item.id,topic:row.topic,subtopic:row.subtopic,mode:row.mode,level:row.level,detail};
 (blocking?findings:reviews).push(record);
};
// CN #49: M2/M3 IDs retain provenance, not an inherited answer. Check
// every original edge, then derive from the rewritten visible stimulus.
const edges=inspectCN().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(edges)).digest('hex')!=='bab6e79bc537609ef5be0f477eeb2d2b4f5ef3988891817d457971db05b5025a')
 findings.push({kind:'CN_SOURCE_ID_DRIFT'});
const correctionEdges=inspectCO().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(correctionEdges)).digest('hex')!=='34539aef89b48b185c1c02b371e3717526f58cbce03e23d30ec30d001675be81')
 findings.push({kind:'CO_SOURCE_ID_DRIFT'});
const generalizationEdges=inspectGI().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(generalizationEdges)).digest('hex')!=='d9a116ec51561b1dd0477a3618a1ae040645190e9e0bfcf7d96809f935f5a0d2')
 findings.push({kind:'GI_SOURCE_ID_DRIFT'});
const elisionEdges=inspectEA().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(elisionEdges)).digest('hex')!=='48bbad9fec5343628f760b0055136f794f6bf94f32ed3dc61d613e20b914f924')
 findings.push({kind:'EA_SOURCE_ID_DRIFT'});
const organizationEdges=inspectOT().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(organizationEdges)).digest('hex')!=='2bd1edd68785e65b8c4b9ceef3533de7d505273d26573b320b5e6a9a4f455b3d')
 findings.push({kind:'OT_SOURCE_ID_DRIFT'});
import {inspectAX,solveAX} from './rdg/ax-games.mjs';
// Retain rotation ancestry while recomputing meaning from the new visible texts.
const textanalysisEdges=inspectAX().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(textanalysisEdges)).digest('hex')!=='0ae52f2fcede9988125aba349cd1c3ee25bd010616d27d8bb009c1a670e85d2e')
 findings.push({kind:'AX_SOURCE_ID_DRIFT'});
import {inspectCM,solveCM} from './rdg/cm-games.mjs';
// Retain rotation ancestry while recomputing meaning from the new visible texts.
const comparativeEdges=inspectCM().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(comparativeEdges)).digest('hex')!=='f1e261f69a2ee9ee35a4f5092a814be2edb7270a201ba79f008c0ca441f08663')
 findings.push({kind:'CM_SOURCE_ID_DRIFT'});
import {inspectLF,solveLF} from './rdg/lf-games.mjs';
// Retain rotation ancestry while recomputing meaning from the new visible texts.
const figurativeEdges=inspectLF().map(({item})=>[item.id,item.sourceIds??[]]).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(createHash('sha256').update(JSON.stringify(figurativeEdges)).digest('hex')!=='7c362a507d833c4de857cdbd1ddaa082eed7b276c31c90fcaae65e89c8c98835')
 findings.push({kind:'LF_SOURCE_ID_DRIFT'});
const derive=(row,item)=>{
 const ids=item.sourceIds??[];
 if(!Array.isArray(ids)||!ids.length)return null;
 counts.source_linked++;
 let sources=ids.map(source);
 if(sources.some(s=>!s)){counts.unresolved_sources++;add('SOURCE_UNRESOLVED',row,item,ids.filter(id=>!source(id)).join(', '));return null;}
 if(row.subtopic==='Análisis de textos'){
  const expected=solveAX(item.passage,item.options);
  const actual=row.mode==='quiz'?item.options[item.answer]:row.mode==='clasificar'?
   item.claims.find(c=>c.tag==='inference')?.text.split('siguiente: ')[1]?.slice(0,-1):item.order.parts[2].split('siguiente: ')[1]?.slice(0,-1);
  return {expected,actual,sourceIds:ids};
 }
 if(row.subtopic==='Lectura comparada'){
  const expected=solveCM(item.passage,item.options);
  const actual=row.mode==='quiz'?item.options[item.answer]:row.mode==='clasificar'?
   item.claims.find(c=>c.tag==='inference')?.text.split('siguiente: ')[1]?.slice(0,-1):item.order.parts[2].split('siguiente: ')[1]?.slice(0,-1);
  return {expected,actual,sourceIds:ids};
 }
 if(row.subtopic==='Lenguaje figurado'){
  const expected=solveLF(item.passage,item.options);
  const actual=row.mode==='quiz'?item.options[item.answer]:row.mode==='clasificar'?
   item.claims.find(c=>c.tag==='inference')?.text.slice(0,-1):item.order.parts[2].split('siguiente: ')[1]?.slice(0,-1);
  return {expected,actual,sourceIds:ids};
 }
 if(row.topic==='Redacción'&&['Corrección','Conectores','Organización textual','Elisión y adición','Generalización e integración'].includes(row.subtopic)){
  const text=item.steps?.slice().reverse()??item.gap??item.flawed;
  const result=row.subtopic==='Generalización e integración'?solveGI(text):row.subtopic==='Elisión y adición'?solveEA(text):row.subtopic==='Organización textual'?solveOT(text):row.subtopic==='Corrección'?solveCO(text):solveCN(text);
  return {expected:item.steps?JSON.stringify(result):result,
   actual:item.steps?JSON.stringify(item.steps):item.connector??item.correctConnector,sourceIds:ids};
 }
 const key=()=>item.options?.[item.answer];
 // LC omite el punto final únicamente ante el separador entre fuentes.
 const clause=(q,i)=>{
  const choice=q.options?.[q.answer];
  return row.subtopic==='Lectura crítica'&&i<sources.length-1 ? choice?.replace(/\.$/,'') : choice;
 };
 if(row.subtopic==='Vocabulario en contexto'&&row.mode==='quiz'){
  const prior=original.get(item.id);
  if(!prior||JSON.stringify(ids)!==JSON.stringify(prior.sourceIds)){
   add('SOURCE_ID_DRIFT',row,item,ids,true);return null;
  }
  if(prior.sourceContrast){
   // Las 36 identidades admitidas todavía llevan las claves originales.
   sources=ids.map(id=>original.get(id));
   if(JSON.stringify(item)!==JSON.stringify(prior))add('R242_DRIFT',row,item,ids,true);
  }else{
   const refs=ids.map(id=>vocabularySource(row.level,baseIds.get(row.level),id));
   const passage=refs.map((x,i)=>'FUENTE '+'ABC'[i]+'\n'+x.text).join('\n\n');
   if(passage!==item.passage)add('SOURCE_TEXT_DRIFT',row,item,ids,true);
   const expected=refs.length===2?refs.map(x=>x.meaning).join(' / '):refs.map((x,i)=>'Fuente '+'ABC'[i]+': '+x.meaning).join('; ');
   return {expected,actual:key(),sourceIds:ids};
  }
 }
 if(row.topic==='Comprensión lectora'&&row.mode==='quiz'&&item.id.startsWith('m2-reading-')){
  const [a,b]=sources;
  if(a.options?.[a.answer]===undefined||b.options?.[b.answer]===undefined)return null;
  return {expected:'Lectura A: '+clause(a,0)+'; lectura B: '+clause(b,1),actual:key(),sourceIds:ids};
 }
 if(row.topic==='Comprensión lectora'&&row.mode==='quiz'&&item.id.startsWith('m3-reading-')){
  const expected=sources.map((s,i)=>'Fuente '+('ABC'[i])+': '+clause(s,i)).join('; ');
  return {expected,actual:key(),sourceIds:ids};
 }
 if(row.topic==='Redacción'&&row.mode==='quiz'&&item.id.startsWith('m2-writing-')){
  return {expected:sources[0].connector,actual:item.connector,sourceIds:ids};
 }
 if(row.topic==='Redacción'&&row.mode==='quiz'&&item.id.startsWith('m3-writing-')){
  return {expected:sources[0].connector,actual:item.connector,sourceIds:ids};
 }
 if(row.topic==='Redacción'&&row.mode==='clasificar'&&('correctConnector' in item)&&
  (item.id.startsWith('m2-writing-')||item.id.startsWith('m3-writing-'))){
  return {expected:sources[0].correctConnector,actual:item.correctConnector,sourceIds:ids};
 }
 return null;
};
for(const row of rows)for(const item of pool(row)){
 if(Array.isArray(item.options)&&item.options.length===4){
  const raw=item.options.map(normalized);
  if(new Set(raw).size!==raw.length){
   counts.normalized_distractors++;
   add('DISTRACTOR_EQUIVALENT_NORMALIZED',row,item,item.options.join(' | '),true);
  }
  // Posible ambigüedad estilística: detección solo para revisión.
  const simplified=raw.map(s=>s.replace(/[.,;:!?¿¡\s]+/g,''));
  if(new Set(simplified).size!==simplified.length&&new Set(raw).size===raw.length)
   add('DISTRACTOR_PUNCTUATION_ONLY',row,item,item.options.join(' | '));
 }
 const d=derive(row,item);
 if(d){
  counts.derived_checked++;
  const family=(item.id.match(/^m[23]-(?:reading|writing)-/)??['other'])[0]+'/'+row.mode;
  derivedFamilies.set(family,(derivedFamilies.get(family)??0)+1);
  if(!same(d.expected,d.actual))add('COMPOSITE_KEY_MISMATCH',row,item,
   {derived:d.expected,stored:d.actual,sourceIds:d.sourceIds},true);
  if(row.mode==='quiz'&&Array.isArray(item.options)){
   const n=item.options.filter(option=>same(option,d.expected)).length;
   if(n!==1)add('COMPOSITE_KEY_NOT_UNIQUE',row,item,{matches:n,sourceIds:d.sourceIds},true);
  }
 }
}
const requiredFamilies=['m2-reading-/quiz','m3-reading-/quiz','m2-writing-/quiz','m3-writing-/quiz','m2-writing-/clasificar','m3-writing-/clasificar'];
for(const family of requiredFamilies)if(!derivedFamilies.get(family))
 findings.push({kind:'MISSING_DERIVED_FAMILY',family});
if(counts.derived_checked<100)
 findings.push({kind:'INSUFFICIENT_DERIVED_COVERAGE',checked:counts.derived_checked});
const cases=[
 {name:'m2-reading',expected:'Lectura A: A; lectura B: B',actual:'Lectura A: A; lectura B: B'},
 {name:'m3-reading-mutated',expected:'Fuente A: A; Fuente B: B; Fuente C: C',actual:'Fuente A: A; Fuente B: WRONG; Fuente C: C'},
 {name:'writing-mutated',expected:'sin embargo',actual:'por tanto'}
];
const mutation={valid_accepted:same(cases[0].expected,cases[0].actual),altered_rejected:cases.slice(1).every(x=>!same(x.expected,x.actual))};
if(!mutation.valid_accepted||!mutation.altered_rejected)findings.push({kind:'SELF_TEST_FAILED',mutation});
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const out={suite:'SPANISH_DERIVED_KEYS_AND_DISTRACTORS_V1',sha,status:findings.length?'FAIL':'PASS',counts,derived_family_counts:Object.fromEntries(derivedFamilies),mutation,blocking:findings.slice(0,100),blocking_total:findings.length,editorial_review:reviews.slice(0,160),editorial_review_total:reviews.length,
 academic_certification:'PENDIENTE',limits:'Derivación desde fuentes almacenadas comprueba fidelidad de composición; no comprueba que la clave de la fuente sea correcta según guías, ni exhaustividad semántica de distractores.'};
mkdirSync('qa/certification/evidence',{recursive:true});
writeFileSync('qa/certification/evidence/semantic-lineage.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({status:out.status,counts,mutation,blocking:findings.slice(0,10),blocking_total:findings.length,review_total:reviews.length},null,2));
if(findings.length)process.exitCode=1;
