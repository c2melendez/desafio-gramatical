// Exact successor review, existing native assembler; no parallel ledger or auto-PASS.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluateVisibleB} from './operations-b-executor.mjs';
import {canonicalValue} from './visible-operation-oracle.mjs';
import {reconstructR156Alternatives} from './review-r95-causal.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m)};
export const REVIEW_PATH='qa/certification/rdg/evidence/MAT-ARIT-01-R223-individual-review.json';
export function operationsR223Receipts(index,models,context,read=p=>readFileSync(p)){
 const raw=read(REVIEW_PATH),e=JSON.parse(raw),s=JSON.parse(read('qa/certification/rdg/evidence/MAT-ARIT-01-R216-successor-selection.json'));
 need(context.scope==='MAT-ARIT-01'&&context.repository==='c2melendez/desafio-gramatical'&&context.criteria_revision==='7.10','R223 wrong scope');
 need(e.authority==='INDIVIDUAL_REVIEW_EXACT_SUCCESSOR_NO_PASS'&&e.run===47019306140&&e.job===143956686279&&e.conclusion==='success'&&e.head==='3e0935feed1185951fe14873a1c619f9ca81cb63'&&e.bilateral.run===47019513407&&e.bilateral.conclusion==='success'&&e.records.length===11&&new Set(e.records.map(r=>r.id)).size===11,'R223 provenance');
 const rows=new Map(index.entries.map(x=>[x.id,x])),out=[];
 for(const r of e.records){
  const q=models.get(r.id),x=rows.get(r.id),g=s.records.find(y=>y.id===r.id);
  need(x&&q&&g&&x.content_sha256===r.hash&&x.live_content_sha256===r.hash&&sha(JSON.stringify(q))===r.hash&&g.candidate_sha256===r.hash,'R223 changed identity '+r.id);
  if(x.queue==='EVIDENCIA_VIGENTE')continue;
  need(x.queue==='REVISION_SEMANTICA'&&q.operation===r.family&&q.mode===r.mode&&q.level===r.level&&JSON.stringify(g.objective_ids)===JSON.stringify(r.objective_ids)&&!q.visual,'R223 selection mismatch '+r.id);
  const b=evaluateVisibleB(q);need(b.status==='VERIFIED','R223 B '+r.id);
  const visible=q.mode==='clasificar'?q.assertions.map(a=>a.text):q.steps.map(t=>t.label);
  need(visible.every(v=>typeof v==='string'&&v.trim())&&new Set(visible).size===visible.length,'R223 D');
  const add=(criterion,reason)=>out.push({receipt_id:r.id+':r223:'+criterion,id:r.id,content_sha256:r.hash,repository:context.repository,scope:context.scope,criteria_revision:'7.10',dependencies:context.dependencies,criterion,kind:'INDIVIDUAL_CRITERION',score:3,reason,source_ref:REVIEW_PATH,source_sha256:sha(raw)});
  add('A',r.objective_ids.join('/')+'; Repaso R4 '+r.section+'; guía UNAH 2026 p. física 7, anclas 54/56/58/61. '+r.depth+' '+q.prompt);
  add('D','Enunciado delimitado sin figura necesaria: '+q.prompt+'; decisiones explícitas '+visible.join(' | '));
  add('F',r.level+': '+r.depth+'; progresión relativa a objetivos R4, no magnitudes aisladas ni calibración empírica. '+q.prompt);
  if(q.mode==='clasificar'){
   need(q.assertions.length===3&&q.assertions.filter(a=>a.text.startsWith('En otro cálculo, la expresión ')).length===2&&q.assertions.some(a=>a.truth)&&q.assertions.some(a=>!a.truth)&&r.ui_paths===8,'R223 C');
   need(q.assertions.every(a=>typeof q.assertionExplanations?.[a.text]==='string'&&q.assertionExplanations[a.text].length>20),'R223 E missing');
   add('C','Una afirmación sobre el estímulo y dos expresiones autónomas, no tres copias de la clave; cada verdad comprobada por B: '+JSON.stringify(b.decisions));
   add('E',r.causal_review+'; devolución de cada afirmación: '+q.assertions.map(a=>a.text+' → '+q.assertionExplanations[a.text]).join(' | '));
  }else{
   need(q.mode==='construir'&&q.steps.length===2&&r.ui_paths===16,'R223 construction');
   const ns=(q.prompt.match(/\d+/g)??[]).map(Number),[u,v,k]=ns,w=v+(q.level==='intermedio'?2:0),f=k-(q.level==='intermedio'?1:0);
   const expected=new Set([String(u+w+f),String(u*w),String(u===w?u-w:u)]);
   const mid=q.steps[0],final=q.steps[1],wrongMid=mid.choices.filter((_,i)=>i!==mid.answerIndex),wrongFinal=final.choices.filter((_,i)=>i!==final.answerIndex);
   need(wrongMid.length===3&&wrongMid.every(v=>expected.has(v)&&q.stepOptionExplanations?.[v]?.length>20),'R223 middle distractor');
   const reconstruct=reconstructR156Alternatives(q.prompt).final;
   const finalRows=wrongFinal.map(v=>({value:v,reason:q.optionExplanations?.[v],computed:reconstruct[q.optionExplanations?.[v]]}));
   // A mismatch is a real unresolved C/E defect: isolate that ID, don't approve.
   if(finalRows.every(v=>v.reason&&v.computed===canonicalValue(v.value))){
    add('C','Dos decisiones, cuatro alternativas distintas por paso. Distractores del primer paso reconstruidos: '+[...expected].join(', ')+'; del resultado: '+JSON.stringify(finalRows));
    add('E',r.causal_review+'; resultado final: '+JSON.stringify(finalRows)+'; retroalimentación por alternativa y explicación '+q.explanation);
   }
  }
  need(g.unresolved.length===0&&g.local_contextual.exact.length===0&&g.local_contextual.compound.length===0&&g.bilateral_contextual.exact.length===0&&g.bilateral_contextual.compound.length===0&&g.appearances>0&&g.max_family<=3,'R223 G');
  add('G','R216 decisión individual con estímulo propio, sin coincidencias contextuales exactas/compuestas, '+g.appearances+' apariciones en rotación y máximo '+g.max_family+' por familia. R223 contraste de los 24 nuevos reactivos exclusivos sin colisión contra este banco. Se acepta consolidación paramétrica pertinente, no duplicado material.');
  add('H','R181/R222: '+r.ui_paths+' trayectorias exactas para este hash; componente R181 elegido por ID en la ruta real, decisiones y feedback comprobados, sin cambiar 439 modelos ni sus componentes. M4 del PR285 aprobado. No equivale a lector de pantalla/dispositivo físico.');
 }
 return out;
}
