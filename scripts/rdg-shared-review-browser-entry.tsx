// Isolated M4 fixture: explicit candidates, no public routes or admissions.
import { INDEPENDENCE_REVIEW } from "../src/lib/rdg/independence-candidate";
import {createRoot} from "react-dom/client";
import {SharedReview} from "../src/components/review/SharedReview";
import {PROPORTIONS_REVIEW} from "../src/lib/rdg/proportions-candidate";
import {INFERENCE_REVIEW} from "../src/lib/rdg/inference-candidate";
import {CRITICAL_REVIEW} from "../src/lib/rdg/critical-candidate";
import {GENETICS_REVIEW} from "../src/lib/rdg/genetics-candidate";
import {VOCABULARY_REVIEW} from "../src/lib/rdg/vocabulary-candidate";
const routes={proportions:PROPORTIONS_REVIEW,inference:INFERENCE_REVIEW,critical:CRITICAL_REVIEW,genetics:GENETICS_REVIEW,vocabulary:VOCABULARY_REVIEW} as const;
const q=new URLSearchParams(location.search),scope=q.get("route")??"";
const fixtureRoutes = { ...routes, independence: INDEPENDENCE_REVIEW };
if(!Object.hasOwn(fixtureRoutes,scope))throw Error("Unknown isolated candidate");
const route=fixtureRoutes[scope as keyof typeof fixtureRoutes],href="/?"+new URLSearchParams({route:scope});
createRoot(document.getElementById("app")!).render(q.has("repaso")
 ? <SharedReview key={scope} route={route} progressKey={"rdg:shared-candidate:"+scope+":r1"} back={<a href={href}>Volver a los juegos</a>}/>
 : <main><h1>{route.title}</h1><a href={href+"&repaso=1"}>Modo Repaso · Candidato</a></main>);
