/** Deterministic identity screen; not a semantic adjudication or an oracle. */
export function normalizeText(value) {
 return String(value??'').normalize('NFKC').toLocaleLowerCase('es')
  .replace(/[−–—]/g,'-').replace(/[“”«»]/g,'"').replace(/[‘’]/g,"'")
  .replace(/\s+/g,' ').trim();
}
const wrappers=[
 'examina el texto o enunciado y elige la opción más precisa.',
 'evalúa cuidadosamente la interpretación y descarta los distractores.'
];
const suffixes=[
 'justifica mentalmente tu elección atendiendo al contexto.',
 'considera el sentido completo y no solo palabras aisladas.'
];
export function canonicalPrompt(value){
 let s=normalizeText(value);
 for(const p of wrappers)if(s.startsWith(p+' '))s=s.slice(p.length).trim();
 for(const p of suffixes)if(s.endsWith(' '+p))s=s.slice(0,-p.length).trim();
 return s;
}
function canonical(value){
 if(typeof value==='string')return normalizeText(value);
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
 return value??null;
}
export function stimulusKey(q){
 // Do not strip digits, accents or mathematical signs: these can change meaning.
 return JSON.stringify([canonicalPrompt(q.prompt),normalizeText(q.passage),canonical(q.visual)]);
}
export function structuralSignal(q){
 if(q.area!=='matematicas')return null;
 if(q.familyId)return 'declared:'+q.familyId;
 return 'numeric-skeleton:'+canonicalPrompt(q.prompt).replace(/\d+(?:[.,]\d+)?/g,'#');
}
export function auditIdentities(bank){
 const byId=new Map(),stimuli=new Map(),structures=new Map();
 for(const q of bank){
  for(const [map,key] of [[byId,q.id],[stimuli,stimulusKey(q)],[structures,structuralSignal(q)]]){
   if(key===null)continue;
   if(!map.has(key))map.set(key,[]);
   map.get(key).push(q.id);
  }
 }
 const collisions=map=>[...map].filter(([,ids])=>ids.length>1).map(([key,ids])=>({key,ids}));
 return {records:bank.length,distinctStimuli:stimuli.size,duplicateIds:collisions(byId),
   stimulusCollisions:collisions(stimuli),structuralReview:collisions(structures),
   semanticPass:0,limitations:'Exact normalized visible-stimulus screen. Structural matches require review; no paraphrase completeness or semantic certification.'};
}
export function eligibility(bank,history=[]){
 const seen=new Set(history),known=new Set(bank.map(q=>q.id));
 const seenStimuli=new Set(bank.filter(q=>seen.has(q.id)).map(stimulusKey));
 return {eligible:bank.filter(q=>!seen.has(q.id)&&!seenStimuli.has(stimulusKey(q))),
  unknownHistory:[...seen].filter(id=>!known.has(id))};
}
import {createHash} from 'node:crypto';
const digest=value=>createHash('sha256').update(value).digest('hex');
const need=(ok,message)=>{if(!ok)throw Error(message);};
const scopeOf=q=>JSON.stringify([q.area,q.topic,q.subtopic]);
const answerOf=q=>Number.isInteger(q.correct)?q.correct:Number.isInteger(q.answerIndex)?q.answerIndex:null;
const optionsSignature=q=>{
 const values=(q.options??[]).map(v=>normalizeText(v)),idx=answerOf(q);
 const correct=idx!=null&&idx>=0&&idx<values.length?values[idx]:null;
 return {set:digest(JSON.stringify(values.slice().sort())),correct,values};
};
// Per-version/checkout index of IDs and fingerprints only: no prompts, options,
// keys or personal data leave this function.
export function identityIndex({repository='c2melendez/desafio-gramatical',checkout,version,items}={}){
 need(/^[a-f0-9]{40}$/.test(checkout),'invalid identity index checkout');
 need((typeof version==='string'&&version.trim())||Number.isSafeInteger(version),'invalid identity index version');
 need(Array.isArray(items)&&items.length>0,'missing identity index items');
 const ids=new Set(),records=items.map(q=>{
  need(typeof q?.id==='string'&&q.id.trim()&&!ids.has(q.id)&&typeof q.prompt==='string'&&q.prompt.trim(),'invalid identity index item');
  ids.add(q.id);
  const options=optionsSignature(q),family=typeof q.familyId==='string'&&q.familyId.trim()?q.familyId:typeof q.family==='string'&&q.family.trim()?q.family:null;
  return {id:q.id,state:q.candidateOnly||q.reviewStatus==='CANDIDATE'?'CANDIDATE':'ACTIVE',scope:scopeOf(q),
   level:q.level??null,family,mode:q.mode??null,version,checkout,
   stimulus_sha256:digest(stimulusKey(q)),prompt_sha256:digest(canonicalPrompt(q.prompt)),
   visual_sha256:digest(JSON.stringify(q.visual??null)),option_set_sha256:options.set,
   correct_text_sha256:options.correct==null?null:digest(options.correct)};
 });
 const groups=new Map();
 for(const r of records){if(!groups.has(r.stimulus_sha256))groups.set(r.stimulus_sha256,[]);groups.get(r.stimulus_sha256).push(r);}
 const duplicate_groups=[...groups].filter(([,rows])=>rows.length>1).map(([stimulus_sha256,rows])=>({stimulus_sha256,
  ids:rows.map(r=>r.id).sort(),relation:rows.every(r=>r.option_set_sha256===rows[0].option_set_sha256&&r.correct_text_sha256===rows[0].correct_text_sha256)
   ?'BLOCK_DUPLICATE_OR_OPTION_PERMUTATION':'BLOCK_MATERIAL_DUPLICATE'}));
 return {authority:'IDENTITY_INDEX_ONLY_NO_PASS',repository,checkout,version,records,duplicate_groups,
  distinct_stimuli:groups.size,new_pass:0,limitations:'Fingerprints and metadata only; no options, keys or prompts exported. Structural similarity is a review signal.'};
}
export function classifyIdentityPair(a,b){
 need(a&&b&&typeof a.id==='string'&&a.id&&typeof b.id==='string'&&b.id&&a.id!==b.id,'invalid identity pair');
 if(stimulusKey(a)===stimulusKey(b)){
  const ao=optionsSignature(a),bo=optionsSignature(b);
  const exact=JSON.stringify([a.prompt,a.passage??null,a.visual??null,ao.values,ao.correct])===JSON.stringify([b.prompt,b.passage??null,b.visual??null,bo.values,bo.correct]);
  if(exact)return {decision:'BLOCK_EXACT_DUPLICATE',reason:'same normalized stimulus, options and key',semantic_status:'REVIEW'};
  if(ao.set===bo.set&&ao.correct===bo.correct)return {decision:'BLOCK_OPTION_PERMUTATION',reason:'same stimulus and answer with permuted options',semantic_status:'REVIEW'};
  return {decision:'BLOCK_MATERIAL_DUPLICATE',reason:'same normalized stimulus',semantic_status:'REVIEW'};
 }
 const familyA=a.familyId??a.family,familyB=b.familyId??b.family;
 if(scopeOf(a)===scopeOf(b)&&a.level===b.level&&typeof familyA==='string'&&familyA.trim()&&familyA===familyB&&structuralSignal(a)&&structuralSignal(a)===structuralSignal(b))
  return {decision:'ALLOW_PARAMETRIC_CONSOLIDATION_G',reason:'different stimulus with same scope, level and declared family; requires individual G review',semantic_status:'REVIEW'};
 return {decision:'DISTINCT_OR_REVIEW',reason:'no exact material duplicate',semantic_status:'REVIEW'};
}
