// Browser-only probe. Each run uses fresh component state and no persistence.
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {MathExerciseCard} from '@/components/games/MathExerciseCard';
import {MathExerciseCardR181} from '@/components/games/MathExerciseCardR181';
import {ScienceExerciseCard} from '@/components/games/ScienceExerciseCard';
import {R173_PREDECESSORS} from '@/lib/math-operations-r173-candidate';
import {CandidateCard} from './qa/certification/rdg/proportions-game-preview';
import {Guided as Ops,R6_STAGES} from '@/components/review/OperationsReviewR6';
import {Guided as Cell,CELL_R4_STAGES} from '@/components/review/CellReviewR4';
import {ReviewActivity,SharedReview} from '@/components/review/SharedReview';
import {PROPORTIONS_REVIEW} from '@/lib/rdg/proportions-candidate';

// Decode the rendered DOM independently of the TeX templates. Unknown structures fail closed.
function verifyMath(host,id){
 const decode=node=>{
   const children=[...node.children].map(decode);
   switch(node.localName){
     case 'math': case 'mrow': case 'mpadded':return children.join('');
     case 'mspace':return '';
     case 'mn': case 'mo': case 'mi': case 'mtext':return node.textContent;
     case 'msqrt':return '√'+children.join('');
     case 'mfrac':case 'msup':case 'msub':
       if(children.length===2)return children.join({mfrac:'/',msup:'^',msub:'_'}[node.localName]);
   }
   throw Error(id+' unexpected MathML '+node.localName);
 };
 const normalize=s=>s.replace(/\s/gu,'').replaceAll('−','-');
 const source=normalize(host.textContent).replaceAll('²','^2').replaceAll('³','^3')
   .replace(/^(CO|O|H)[₂2]/,'$1_2');
 const root=host.shadowRoot;
 const math=root.querySelectorAll('[aria-hidden=true][inert] math');
 if(math.length!==1 || root.querySelectorAll('slot').length!==1 ||
    root.querySelector('slot').assignedNodes().map(n=>n.textContent).join('')!==host.textContent ||
    normalize(decode(math[0]))!==source)throw Error(id+' MathML mismatch '+source+' '+root.innerHTML);
}

import {notation,typeset} from './src/notation.mjs';
// Exercise the real error path on a mounted formula once per version.
// Keep the source and focus intact, then recover with the original grammar.
function recoverFormula(span,id,notation,typeset){
 const raw=span.textContent, root=span.shadowRoot, focus=document.activeElement;
 const tex=notation(raw.includes(':')?'razón '+raw:raw).find(p=>p.raw===raw)?.tex;
 if(!tex||!root)throw Error(id+' missing grammar');
 const prior=root.innerHTML;
 typeset(span,'{');
 const slot=root.querySelector('slot');
 if(root.children.length!==1||!slot||slot.parentNode!==root||
    slot.assignedNodes().map(n=>n.textContent).join('')!==raw||
    root.querySelector('math')||span.textContent!==raw)throw Error(id+' fallback');
 typeset(span,tex);
 verifyMath(span,id);
 if(root.innerHTML!==prior||span.textContent!==raw||document.activeElement!==focus)
   throw Error(id+' recovery');
}

window.probe=async games=>{
 const host=document.getElementById('app'),root=createRoot(host);
 const mount=element=>flushSync(()=>root.render(element));
 const click=el=>flushSync(()=>el.click());
 // Resolve the target in the browser. Only input coordinates and the
 // event kind cross the driver boundary. No answer table is exported.
 let serial=0;
 async function drive(el,id){
   if(!window.admInput){click(el);return;}
   if(!el||el.disabled||el.tabIndex<0||!el.textContent.trim())throw Error(id+' inactive control');
   el.focus();
   if(document.activeElement!==el)throw Error(id+' focus rejected');
   el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
   const rect=el.getBoundingClientRect();
   const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   const input=['Enter','Space','tap'][serial++%3];
   if(input==='tap'&&!el.contains(document.elementFromPoint(x,y)))throw Error(id+' blocked touch');
   let trusted=0;
   el.addEventListener('click',e=>{if(e.isTrusted)trusted++},{once:true});
   await window.admInput(input,x,y);
   if(trusted!==1)throw Error(id+' missing browser action '+input);
 }
 const buttons=()=>Array.from(host.querySelectorAll('button'));
 const ids=new Set(), snapshots=[],observations=[];
 let paths=0,lessons=0,transfer=0;
 function capture(id){
   choiceOnly(host,id);
   for(const span of host.querySelectorAll('[data-adm92]')){
     if(!span.shadowRoot?.querySelector('[aria-hidden=true] math')||!span.shadowRoot.querySelector('slot'))throw Error(id+' math');
     verifyMath(span,id);
     if(!ids.has(id))recoverFormula(span,id,notation,typeset);
     ids.add(id);
   }
   snapshots.push(host.textContent);
 }
 for(const [topic,q] of games){
   const Card=topic==='Célula'?ScienceExerciseCard:topic==='Proporciones'?CandidateCard:
     Object.hasOwn(R173_PREDECESSORS,q.id)?MathExerciseCardR181:MathExerciseCard;
   const choices=q.mode==='clasificar'?q.assertions.map(x=>x.truth?'Verdadero':'Falso'):
     q.mode==='construir'?q.steps.map(x=>x.choices[x.answerIndex]):[q.options[q.answerIndex]];
   // Correct path and every single wrong choice at each independent decision.
   const alternatives=q.mode==='clasificar'?choices.map(()=>['Verdadero','Falso']):
     q.mode==='construir'?q.steps.map(s=>s.choices):[q.options];
   const attempts=[choices,...alternatives.flatMap((opts,i)=>opts.filter(v=>v!==choices[i])
     .map(v=>choices.map((key,j)=>i===j?v:key)))];
   const start=snapshots.length;
   for(const attempt of attempts){
     const success=attempt===choices;
     let next=0;
     const result=[];
     mount(<Card key={++paths} item={q} onResult={ok=>result.push(ok)} isLast onNext={()=>next++}/>);
     for(const [i,answer] of attempt.entries()){
       if(topic==='Célula' && (i===0?document.activeElement!==host.querySelector('h2'):
          !host.contains(document.activeElement)||document.activeElement.getAttribute('role')!=='group'))throw Error(q.id+' decision focus');
       if(host.querySelector('[aria-label="Resultado y continuación"]'))throw Error(q.id+' early result');
       capture(q.id);
       const button=buttons().find(b=>b.textContent===answer);
       if(buttons().some(b=>b.textContent==='Ver resultados')||next||!button||result.length)throw Error(q.id+' step '+i);
       if(success)await drive(button,q.id);else click(button);
     }
     if(result.length!==1||result[0]!==success)throw Error(q.id+' scoring');
     capture(q.id);
     if(topic==='Célula' && document.activeElement?.getAttribute('aria-label')!=='Resultado y continuación')throw Error(q.id+' focus');
     click(buttons().find(b=>b.textContent==='Ver resultados'));
     if(next!==1||result.length!==1)throw Error(q.id+' continuation');
   }
   const bytes=new TextEncoder().encode(JSON.stringify(snapshots.slice(start)));
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
   if(!['quiz','construir','clasificar'].includes(q.mode))throw Error('Unknown response mode');
   observations.push({id:q.id,component:topic==='Proporciones'?'CandidateCard':topic==='Célula'?'ScienceExerciseCard':Card===MathExerciseCardR181?'MathExerciseCardR181':'MathExerciseCard',paths:attempts.length,hash,mode:q.mode,production:'NO_APLICA'});
 }
 const mathGames=ids.size;
 const mathByTopic={};
 for(const [topic,q] of games)if(ids.has(q.id))(mathByTopic[topic]??=[]).push(q.id);
 ids.clear();
 const stages=[...PROPORTIONS_REVIEW.lessons.map(task=>({kind:'lesson',task})),
   ...PROPORTIONS_REVIEW.transfer.map(task=>({kind:'transfer',task}))];
 for(const [Review,route] of [[Ops,R6_STAGES],[Cell,CELL_R4_STAGES],[ReviewActivity,stages]]){
   for(const {kind,task} of route){
     if(kind==='chapter')continue;
     const independent=kind==='transfer';
     if(independent)transfer++;else lessons++;
     mount(<Review key={++paths} task={task} transfer={independent} options={task.options}
       visual onChecked={()=>{}} onRetry={()=>{}}/>);
     capture(task.id);
     if(independent&&buttons().some(b=>/pista|revelar|explorar/i.test(b.textContent)))throw Error(task.id+' aid');
     const answers=Array.from(host.querySelectorAll('[aria-label="Respuestas"] button'));
     if(JSON.stringify(answers.map(b=>b.textContent))!==JSON.stringify(task.options))throw Error(task.id+' options');
     await drive(answers[0],task.id);
     await drive(buttons().find(b=>b.textContent==='Comprobar'),task.id);
     capture(task.id);
   }
 }
 const bytes=new TextEncoder().encode(JSON.stringify(snapshots));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 for(const topic of Object.keys(mathByTopic)){
   const data=new TextEncoder().encode(JSON.stringify(mathByTopic[topic].sort()));
   mathByTopic[topic]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 }
 // Separate from the historical single-choice snapshots and denominator.
 const reviewChecks=[];
 for(const [Review,route] of [[ReviewActivity,stages],[Ops,R6_STAGES],[Cell,CELL_R4_STAGES]]){
   for(const {kind,task} of route){
     if(kind==='chapter')continue;
     const transfer=kind==='transfer', traces=[];
     if(new Set(task.options).size!==task.options.length||!task.options.includes(task.answer))
       throw Error(task.id+' decision domain');
     for(const [i,value] of task.options.entries()){
       mount(<Review key={'audit-'+task.id+'-'+i} task={task} transfer={transfer}
         options={task.options} visual onChecked={()=>{}} onRetry={()=>{}}/>);
       const answers=()=>Array.from(host.querySelectorAll('[aria-label="Respuestas"] button'));
       choiceOnly(host,task.id);
       const confirm=()=>buttons().find(b=>b.textContent==='Comprobar');
       if(!confirm()?.disabled||answers().some(b=>b.disabled||b.getAttribute('aria-pressed')==='true'))
         throw Error(task.id+' stale choice');
       const initial=host.textContent;
       if(transfer&&host.querySelector('[aria-label="Descubrimiento"],[data-correct],[data-answer]'))
         throw Error(task.id+' transfer hint');
       // Change the selection before submitting.
       click(answers()[(i+1)%task.options.length]);
       click(answers()[i]);
       if(confirm()?.disabled||answers().filter(b=>b.getAttribute('aria-pressed')==='true').length!==1||
          answers()[i].getAttribute('aria-pressed')!=='true'||
          (transfer&&host.textContent.replace('✓ ','')!==initial.replace('✓ ','')))
         throw Error(task.id+' pending choice');
       click(confirm());
       const status=host.querySelector('[role="status"][tabindex="-1"],[data-testid="review-feedback"]');
       const success=value===task.answer;
       if(!status||confirm()||!status.textContent.includes(task.explanation)||
          /^(Correcto|¡Bien razonado!)/u.test(status.textContent)!==success||
          (!success&&(!task.errors[value]||!status.textContent.includes(task.errors[value])))||
          (transfer&&buttons().some(b=>/Intentar de nuevo|pista|revelar/i.test(b.textContent))))
         throw Error(task.id+' feedback '+i);
       for(const span of host.querySelectorAll('[data-adm92]'))verifyMath(span,task.id);
       traces.push([initial,host.textContent]);
     }
     const bytes=new TextEncoder().encode(JSON.stringify(traces));
     const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
     reviewChecks.push({id:task.id,component:Review===ReviewActivity?'ReviewActivity':Review===Ops?'OperationsReviewR6':'CellReviewR4',kind,production:'NO_APLICA',paths:traces.length,digest});
   }
 }
 if(reviewChecks.length!==76)throw Error('Incomplete review');
 
 // The baseline and preview use the same 390 px viewport. At 200% zoom
 // the task text has 127 CSS pixels after the page and card gutters.
 const reflow={tasks:0,overflow:[]};
 const css=document.createElement('style');
 css.textContent='body{margin:0;zoom:2} #app main{padding:0 16px;font:16px sans-serif} #app main>section{padding:0 18px} #app h2{font:bold 24px sans-serif} #app section>p{font:bold 18px sans-serif}';
 document.head.append(css);
 mount(<SharedReview route={PROPORTIONS_REVIEW} back={<a href="/">Salir</a>}/>);
 const sequence=[...PROPORTIONS_REVIEW.lessons,null,...PROPORTIONS_REVIEW.transfer];
 for(const [i,task] of sequence.entries()){
   if(task){
     const title=document.getElementById('task-'+task.id);
     const prompt=title?.parentElement?.querySelector(':scope > p');
     if(!title||!prompt||prompt.textContent!==task.prompt||prompt.clientWidth!==127)throw Error(task.id+' narrow layout');
     if([title,prompt].some(el=>el.scrollWidth>el.clientWidth+1))reflow.overflow.push(task.id);
     reflow.tasks++;
   }
   if(i+1<sequence.length)click(buttons().find(b=>b.textContent==='Siguiente'));
 }
 css.remove();
 return {reviewChecks,reflow,observations,mathByTopic,games:games.length,lessons,transfer,mathGames,mathReview:ids.size,paths,hash,new_pass:0};
};

// Scope the exemption to a rendered choice surface. A new editable control
// requires a new review even when an old ID or bank role was reused.
function choiceOnly(root,id){
 const editor='textarea, input:not([type=range]):not([type=hidden]):not([type=button]):not([type=radio]):not([type=checkbox]):not([type=submit]), [contenteditable]:not([contenteditable=false]), [role=textbox], [role=combobox], math-field';
 // El puente de Célula permite explorar nueve valores discretos sin escritura.
 for(const slider of root.querySelectorAll('input[type=range]')){
  if(!id.startsWith('CE-')||slider.min!=='0'||slider.max!=='40'||slider.step!=='5'||
     !slider.labels?.length||!slider.labels[0].textContent.includes('Aporte mitocondrial'))
   throw Error(id+' unknown slider');
 }
 if(root.querySelector(editor))throw Error(id+' production requires separate H review');
}
{
 const fixture=document.createElement('section');
 for(const html of ['<input>','<input type="range">','<input type="number">','<textarea></textarea>','<math-field></math-field>','<span contenteditable></span>']){
  fixture.innerHTML=html;
  let rejected=false;
  try{choiceOnly(fixture,'control')}catch{rejected=true}
  if(!rejected)throw Error('editor accepted as selection');
 }
}
