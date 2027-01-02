import {ADEQUACY_REVIEW} from "../src/lib/rdg/adequacy-candidate";
import {HYPERNYMY_REVIEW} from "../src/lib/rdg/hypernymy-candidate";
import {HOMONYMY_REVIEW} from "../src/lib/rdg/homonymy-candidate";
import {MorphosyntaxCard} from "../src/components/games/MorphosyntaxCard";
import {CohesionCard} from "../src/components/games/CohesionCard";
import {SynonymCard} from "../src/components/games/SynonymCard";
import {CategoryCard} from "../src/components/games/CategoryCard";
import type {ComponentProps as CGProps} from "react";
import {ErrorHunter,ConnectorGame,ExpertEditor} from "../src/components/games/WritingGames";
// Isolated M4 fixture: explicit candidates, no public routes or admissions.
import {ReadingInference,ReadingDetective,ReadingReconstruct} from "../src/components/games/ReadingGames";
import type {ReadingChallenge} from "../src/lib/reading";
import {createMemoryHistory,createRootRoute,createRouter,RouterProvider} from "@tanstack/react-router";
import {MathPlaySession} from "../src/routes/matematicas";
import {CandidateCard,createProportionsPreviewProvider,type ProportionsGameCandidate} from "../qa/certification/rdg/proportions-game-preview";
import {createRoot} from "react-dom/client";
import {SharedReview} from "../src/components/review/SharedReview";
import {PROPORTIONS_REVIEW} from "../src/lib/rdg/proportions-candidate";
import {INFERENCE_REVIEW} from "../src/lib/rdg/inference-candidate";
import {CRITICAL_REVIEW} from "../src/lib/rdg/critical-candidate";
import {GENETICS_REVIEW} from "../src/lib/rdg/genetics-candidate";
import {VOCABULARY_REVIEW} from "../src/lib/rdg/vocabulary-candidate";
declare const ADM_PROPORTIONS_GAME_MODELS: readonly ProportionsGameCandidate[];
import {INDEPENDENCE_REVIEW} from "../src/lib/rdg/independence-candidate";
import {CORRECTION_REVIEW} from "../src/lib/rdg/correction-candidate";
import {MORPHOSYNTAX_REVIEW} from "../src/lib/rdg/morphosyntax-candidate";
import {COHESION_REVIEW} from "../src/lib/rdg/cohesion-candidate";
import {SYNONYMS_REVIEW} from "../src/lib/rdg/synonyms-candidate";
import {CATEGORIES_REVIEW} from "../src/lib/rdg/categories-candidate";
import {TEXT_ANALYSIS_REVIEW} from "../src/lib/rdg/textanalysis-candidate";
import {COMPARATIVE_REVIEW} from "../src/lib/rdg/comparative-candidate";
import {FIGURATIVE_REVIEW} from "../src/lib/rdg/figurative-candidate";
import {GENERALIZATION_REVIEW} from "../src/lib/rdg/generalization-candidate";
import {ELISION_REVIEW} from "../src/lib/rdg/elision-candidate";
import {ORGANIZATION_REVIEW} from "../src/lib/rdg/organization-candidate";
import {CONNECTORS_REVIEW} from "../src/lib/rdg/connectors-candidate";
import {GENETICS_TRANSFER_CANDIDATE} from "../src/lib/rdg/genetics-transfer-candidate";
import {BIOMOLECULES_REVIEW} from "../src/lib/rdg/biomolecules-candidate";
import {FACTORS_REVIEW} from "../src/lib/rdg/factors-candidate";
import {POWERS_REVIEW} from "../src/lib/rdg/powers-candidate";
import {TABLES_REVIEW} from "../src/lib/rdg/tables-candidate";
import {DISPERSION_REVIEW} from "../src/lib/rdg/dispersion-candidate";
import {PROBABILITY_REVIEW} from "../src/lib/rdg/probability-candidate";
import {AVERAGES_REVIEW} from "../src/lib/rdg/averages-candidate";
const routes={adequacy:ADEQUACY_REVIEW,hypernymy:HYPERNYMY_REVIEW,homonymy:HOMONYMY_REVIEW,morphosyntax:MORPHOSYNTAX_REVIEW,cohesion:COHESION_REVIEW,synonyms:SYNONYMS_REVIEW,categories:CATEGORIES_REVIEW,textanalysis:TEXT_ANALYSIS_REVIEW,comparative:COMPARATIVE_REVIEW,figurative:FIGURATIVE_REVIEW,factors:FACTORS_REVIEW,powers:POWERS_REVIEW,tables:TABLES_REVIEW,dispersion:DISPERSION_REVIEW,probability:PROBABILITY_REVIEW,averages:AVERAGES_REVIEW,biomolecules:BIOMOLECULES_REVIEW,geneticsNext:GENETICS_TRANSFER_CANDIDATE,independence:INDEPENDENCE_REVIEW,correction:CORRECTION_REVIEW,generalization:GENERALIZATION_REVIEW,elision:ELISION_REVIEW,organization:ORGANIZATION_REVIEW,connectors:CONNECTORS_REVIEW,proportions:PROPORTIONS_REVIEW,inference:INFERENCE_REVIEW,critical:CRITICAL_REVIEW,genetics:GENETICS_REVIEW,vocabulary:VOCABULARY_REVIEW} as const;
const q=new URLSearchParams(location.search),scope=q.get("route")??"";
const app=createRoot(document.getElementById("app")!);

import {ScienceExerciseCard} from "../src/components/games/ScienceExerciseCard";
import type {ScienceItem} from "../src/lib/science-m1";
import {flushSync} from "react-dom";
if(scope==="ge-card"){
 let serial=0;
 Object.assign(window,{
  mfMount(item:CGProps<typeof MorphosyntaxCard>['item']){
   const outcomes:boolean[]=[];
   flushSync(()=>app.render(<MorphosyntaxCard key={++serial} item={item} report={ok=>outcomes.push(ok)} next={()=>{}}/>));
   return outcomes;
  },
  chMount(item:CGProps<typeof CohesionCard>['item']){
   const outcomes:boolean[]=[];
   flushSync(()=>app.render(<CohesionCard key={++serial} item={item} report={ok=>outcomes.push(ok)} next={()=>{}}/>));
   return outcomes;
  },
  syMount(item:CGProps<typeof SynonymCard>['item']){
   const outcomes:boolean[]=[];
   flushSync(()=>app.render(<SynonymCard key={++serial} item={item} report={ok=>outcomes.push(ok)} next={()=>{}}/>));
   return outcomes;
  },
  cgMount(item:CGProps<typeof CategoryCard>['item']){
   const outcomes:boolean[]=[];
   flushSync(()=>app.render(<CategoryCard key={++serial} item={item} report={ok=>outcomes.push(ok)} next={()=>{}} isLast/>));
   return outcomes;
  },
  geMount(item:ScienceItem){
   document.body.removeAttribute("data-ge");
   flushSync(()=>app.render(<ScienceExerciseCard areaLabel={item.subtopic==="Independencia"?"Ciencias Sociales":"Ciencias Naturales"} key={++serial} item={item} isLast onNext={()=>{}}
    onResult={(ok,given)=>{document.body.dataset.ge=JSON.stringify({ok,given})}}/>));
  },
  geClick(button:HTMLButtonElement){flushSync(()=>button.click())}
 });
}else if(scope==="price-repair"){
 let round=0;
 window.addEventListener("price-repair",event=>{
  const item=(event as CustomEvent<ProportionsGameCandidate>).detail;
  const current=++round;
  delete document.body.dataset.result;
  app.render(<main key={current} data-round={current}>
   <CandidateCard item={item} isLast={false}
    onResult={ok=>document.body.dataset.result=String(ok)}
    onNext={()=>{document.body.dataset.advanced=String(current)}}/>
  </main>);
 });
 }else if(scope==="idea-remaining"){
 let round=0;
 window.addEventListener("idea-remaining",event=>{
  const {item,mode}=(event as CustomEvent<{item:ReadingChallenge;mode:string}>).detail;
  const Game=(["Conectores","Corrección","Organización textual","Elisión y adición","Generalización e integración"].includes(item.subtopic)
   ? mode==="quiz"?ConnectorGame:mode==="clasificar"?ErrorHunter:ExpertEditor
   : mode==="quiz"?ReadingInference:mode==="clasificar"?ReadingDetective:ReadingReconstruct) as typeof ReadingInference;
  const current=++round;
  const outcomes:boolean[]=[];
  delete document.body.dataset.result;
  app.render(<main key={current} data-round={current}>
   <Game item={item} isLast={false} report={(ok:boolean)=>{
    outcomes.push(ok);
    document.body.dataset.result=JSON.stringify(outcomes);
   }} next={()=>{document.body.dataset.advanced=String(current)}}/>
  </main>);
 });
}else if(scope==="idea-pair"){
 // Private M4 fixture. No preview route or test data in the public application.
 let round=0;
 window.addEventListener("idea-pair",event=>{
  const item=(event as CustomEvent<ReadingChallenge>).detail;
  const currentRound=++round;
  app.render(<main key={currentRound} data-round={currentRound}>
   <ReadingInference item={item} isLast={false}
    report={ok=>document.body.dataset.result=String(ok)}
    next={()=>document.body.dataset.advanced=String(currentRound)}/>
  </main>);
  delete document.body.dataset.result;
 });
}else if(scope==="proportions-game"){
 const mode=q.get("mode");
 if(mode!=="clasificar"&&mode!=="quiz"&&mode!=="construir")throw Error("Unknown preview mode");
 let seed=11;
 const preview={...createProportionsPreviewProvider(ADM_PROPORTIONS_GAME_MODELS),random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)};
 const root=createRootRoute({component:()=> <MathPlaySession selection={{subtema:"Proporciones",modo:mode,nivel:"intermedio"}} preview={preview}/>});
 const router=createRouter({routeTree:root,history:createMemoryHistory({initialEntries:["/"]})});
 app.render(<RouterProvider router={router}/>);
}else if(scope==="proportions-card"){
 // One served exercise card by ID: the same component the game uses.
 const model=ADM_PROPORTIONS_GAME_MODELS.find(m=>m.id===q.get("model"));
 if(!model)throw Error("Unknown preview model");
 app.render(<CandidateCard item={model} isLast={false} onResult={()=>{}} onNext={()=>{document.body.dataset.advanced="1";}}/>);
}else{
 if(!Object.hasOwn(routes,scope))throw Error("Unknown isolated candidate");
const route=routes[scope as keyof typeof routes],href="/?"+new URLSearchParams({route:scope});
app.render(q.has("repaso")
 ? <SharedReview key={scope} route={route} progressKey={"rdg:shared-candidate:"+scope+":r1"} back={<a href={href}>Volver a los juegos</a>}/>
 : <main><h1>{route.title}</h1><a href={href+"&repaso=1"}>Modo Repaso · Candidato</a></main>);
}
