import {useState} from 'react';
import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool,type GrammarDraft} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
import type {ClassificationActivity,ConstructionActivity} from '@/lib/grammar-activities';
import {GrammarClassification,GrammarConstruction} from './GrammarActivities';
import {LearningFeedback} from './LearningFeedback';
type Activity=GrammarDraft|ClassificationActivity|ConstructionActivity;
export function synonymPool(level:Level,mode:Mode):Activity[]{
 return mode==='quiz'?grammarPilotPool('Sinónimos y antónimos',level):grammarM1Pool('Sinónimos y antónimos',mode,level);
}
export function SynonymCard({item,report,next}:{item:Activity;report:(ok:boolean)=>void;next:()=>void}){
 const [choice,setChoice]=useState<number|null>(null);
 if('items' in item)return <GrammarClassification item={item} onResult={report} onNext={next}/>;
 if('tiles' in item)return <GrammarConstruction item={item} onResult={report} onNext={next}/>;
 return <section className="space-y-4"><p className="card-ink p-4 whitespace-pre-line">{item.passage}</p>
 <h2 className="font-bold">{item.question}</h2>
 {item.options.map((o,i)=><button className="tile w-full bg-card text-left" key={o} disabled={choice!==null} onClick={()=>{setChoice(i);report(i===item.answer)}}>{o}</button>)}
 {choice!==null&&<div aria-live="polite"><LearningFeedback correct={choice===item.answer} subtopic={item.subtopic} selected={item.options[choice]} expected={item.options[item.answer]} explanation={item.explanation}/><button className="tile w-full bg-primary text-primary-foreground" onClick={next}>Siguiente</button></div>}</section>;
}
