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
import {ReviewActivity} from '@/components/review/SharedReview';
import {PROPORTIONS_REVIEW} from '@/lib/rdg/proportions-candidate';

window.probe=async games=>{
 const host=document.getElementById('app'),root=createRoot(host);
 const mount=element=>flushSync(()=>root.render(element));
 const click=el=>flushSync(()=>el.click());
 const buttons=()=>Array.from(host.querySelectorAll('button'));
 const ids=new Set(), snapshots=[];
 let paths=0,lessons=0,transfer=0;
 function capture(id){
   for(const span of host.querySelectorAll('[data-adm92]')){
     if(!span.shadowRoot?.querySelector('[aria-hidden=true] math')||!span.shadowRoot.querySelector('slot'))throw Error(id+' math');
     ids.add(id);
   }
   snapshots.push(host.textContent);
 }
 for(const [topic,q] of games){
   const Card=topic==='Célula'?ScienceExerciseCard:topic==='Proporciones'?CandidateCard:
     Object.hasOwn(R173_PREDECESSORS,q.id)?MathExerciseCardR181:MathExerciseCard;
   const choices=q.mode==='clasificar'?q.assertions.map(x=>x.truth?'Verdadero':'Falso'):
     q.mode==='construir'?q.steps.map(x=>x.choices[x.answerIndex]):[q.options[q.answerIndex]];
   for(const success of [true,false]){
     const result=[];
     mount(<Card key={++paths} item={q} onResult={ok=>result.push(ok)} isLast onNext={()=>{}}/>);
     for(const [i,answer] of choices.entries()){
       capture(q.id);
       const button=buttons().find(b=>(b.textContent===answer)===(success||i!==0));
       if(!button||result.length)throw Error(q.id+' step '+i);
       click(button);
     }
     if(result.length!==1||result[0]!==success)throw Error(q.id+' scoring');
     capture(q.id);
   }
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
     click(answers[0]);
     click(buttons().find(b=>b.textContent==='Comprobar'));
     capture(task.id);
   }
 }
 const bytes=new TextEncoder().encode(JSON.stringify(snapshots));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 for(const topic of Object.keys(mathByTopic)){
   const data=new TextEncoder().encode(JSON.stringify(mathByTopic[topic].sort()));
   mathByTopic[topic]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 }
 return {mathByTopic,games:games.length,lessons,transfer,mathGames,mathReview:ids.size,paths,hash,new_pass:0};
};
