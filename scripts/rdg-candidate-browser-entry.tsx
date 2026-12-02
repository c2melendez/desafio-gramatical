// Test-only entry; never added to public route tree or production bundles.
import {createRoot} from "react-dom/client";
import {ReadingCellCandidateShell} from "../src/components/review/ReadingCellCandidateShell";
import type {StudySelection} from "../src/lib/study-context";
const query=new URLSearchParams(window.location.search),cell=query.get("route")==="cell";
const s:StudySelection=cell?{area:"naturales",tema:"Biología",subtema:"Célula",modo:"construir",nivel:"intermedio"}:{area:"espanol",tema:"Comprensión lectora",subtema:"Idea principal",modo:"quiz",nivel:"avanzado"};
const context=new URLSearchParams({...s,route:cell?"cell":"reading"}).toString(),root=createRoot(document.getElementById("app")!);
root.render(query.has("repaso")?<ReadingCellCandidateShell selection={s} back={<a href={"/?"+context}>Volver a los juegos</a>}/>:<main id="contenido-principal" tabIndex={-1}><h1>{s.subtema}</h1><a href={"/?"+context+"&repaso=true"}>Modo Repaso · Aprende y repasa</a></main>);
