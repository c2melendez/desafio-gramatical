import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { getRouter } from "./router";
import "./styles.css";
import {reviewPreview, teacherReviewCandidates} from "./components/review/ReviewEntry";
import {teacherGameScopes} from "@/lib/teacher-game-scopes";

const OperationsReview = lazy(() => import("./components/review/OperationsReviewR6").then(m => ({default:m.OperationsReviewR6})));
const CellReview = lazy(() => import("./components/review/CellReviewR4").then(m => ({default:m.CellReviewR4})));
const TeacherGameReview = lazy(() => import("./components/games/TeacherGameReview").then(m => ({default:m.TeacherGameReview})));
const base = import.meta.env.BASE_URL;
const review = new URLSearchParams(window.location.search).get("revision-docente");
const menu = base + "?revision-docente=repaso";
const pagesReviewCandidates = [
  ...teacherReviewCandidates,
  {
    id: "conectores",
    title: "Conectores",
    Preview: reviewPreview(
      "conectores",
      () => import("@/lib/rdg/connectors-candidate").then((m) => m.CONNECTORS_REVIEW),
    ),
  },
];
const candidate = pagesReviewCandidates.find(route => route.id === review);
const isReview = Boolean(candidate) || review === "repaso" || review === "operaciones" || review === "celula" || review === "juegos";

function ReviewPortal() {
  const back = <a className="tile inline-block bg-card" href={menu}>← Volver al panel docente</a>;
  return <>
    <aside aria-label="Estado de revisión docente" className="mx-auto max-w-3xl px-4 pt-4">
      <p className="rounded-lg border border-foreground/40 bg-card p-3 text-sm"><strong>Revisión docente · no certificación final.</strong> Versiones de Repaso en evaluación. El acceso es público y no requiere registro; no introduzcas datos personales. La revisión docente no equivale a la admisión de nuevos reactivos ni a un examen certificado.</p>
    </aside>
    <Suspense fallback={<p role="status" className="p-4">Cargando Repaso…</p>}>
      {review === "juegos" ? <>{back}<TeacherGameReview/></> : review === "operaciones" ? <OperationsReview back={back}/> : review === "celula" ? <CellReview back={back}/> : candidate ? <candidate.Preview back={back}/> :
        <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-5">
          <h1 className="text-3xl font-black">Panel docente ADM</h1>
          <p>Evalúa el recorrido completo: fundamentos y ayudas antes de contestar, ejemplos, práctica con retroalimentación y transferencia sin pistas.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <a className="tile block bg-card p-4" href={base+"?revision-docente=operaciones"}>Operaciones · Repaso R6</a>
            <a className="tile block bg-card p-4" href={base+"?revision-docente=celula"}>Célula · Repaso R4</a>
            <a className="tile block bg-card p-4" href={base+"?"+new URLSearchParams({area:"espanol",tema:"Comprensión lectora",subtema:"Idea principal",modo:"quiz",nivel:"principiante",repaso:"true"}).toString()}>Idea principal · Repaso existente R205</a>
          </div>
          <p className="text-sm">En Operaciones y Célula, la posición se guarda en el dispositivo. Idea principal recupera la ruta histórica R205 para revisión; no equivale a un nuevo RDG_READY, C09 ni aprobación docente.</p>
          <section aria-labelledby="repasos-candidatos" className="space-y-3">
            <h2 id="repasos-candidatos" className="text-2xl font-black">Repasos candidatos</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {pagesReviewCandidates.map(route =>
                <a key={route.id} className="tile block bg-card p-4" href={base + "?revision-docente=" + route.id}>{route.title} · Repaso candidato</a>)}
            </div>
          </section>
          <section aria-labelledby="juegos-docentes" className="space-y-4">
            <h2 id="juegos-docentes" className="text-2xl font-black">Juegos · los tres niveles</h2>
            <a className="tile block bg-card p-4" href={base+"?revision-docente=juegos"}>Revisar todos los reactivos de Juegos por ID</a>
            <p className="text-sm">Proporciones: ampliación de Juegos en revisión docente, no cierre de Repaso ni Simulacro. Usa la revisión integral para recorrer el inventario sin depender de partidas aleatorias; los accesos siguientes conservan partidas reales de diez rondas.</p>
            {teacherGameScopes.map(scope=>
              <section key={scope.name} aria-label={"Juegos de "+scope.name} className="rounded-lg border border-foreground/40 p-3 space-y-3">
                <h3 className="text-lg font-bold">{scope.name}</h3>
                {([{value:"principiante",label:"Básico"},{value:"intermedio",label:"Intermedio"},{value:"avanzado",label:"Avanzado"}] as const).map(level=>
                  <div key={level.value} className="space-y-1">
                    <p className="font-bold">{level.label}</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {([{value:"clasificar",label:"Clasificar"},{value:"quiz",label:"Selección única"},{value:"construir",label:"Construir"}] as const).map(mode=>
                        <a key={mode.value} className="tile block bg-card p-3 text-center" aria-label={scope.name+" · "+level.label+" · "+mode.label} href={base+scope.route+"/?"+new URLSearchParams({subtema:scope.name,modo:mode.value,nivel:level.value}).toString()}>{mode.label}</a>)}
                    </div>
                  </div>)}
              </section>)}
          </section>
          <section aria-labelledby="reactivos-docentes" className="space-y-2">
            <h2 id="reactivos-docentes" className="text-2xl font-black">Estudio y Simulacro</h2>
            <p>Revisión prevista de 492 reactivos: 150 de Estudio y 24 de Simulacro de Operaciones; 150 de Estudio y 18 de Simulacro de Célula; 150 de Estudio de Proporciones. El portal de destino informa su inventario publicado. Acceso público temporal sin clave ni registro, según autorización del responsable. Los reactivos y sus soluciones serán consultables durante la revisión docente. No es un examen contractual de 120 preguntas.</p>
            <a className="tile block bg-card p-4" href="https://c2melendez.github.io/academia-paa-phuma/src/revision-docente.html">Abrir revisión docente de Estudio y Simulacro</a>
          </section>
          <a className="underline" href={base}>Abrir aplicación general de Juegos</a>
          <a className="underline" href="https://c2melendez.github.io/academia-paa-phuma/">Abrir aplicación general de Estudio y Simulacro</a>
          <a className="underline" href={base+"revision-docente.txt"}>Consultar SHA de la versión publicada</a>
        </main>}
    </Suspense>
  </>;
}

const root = document.getElementById("pages-app");
if (!root) throw new Error("Missing Pages application root");
const router = getRouter();
router.update({ basepath: base.replace(/\/$/, "") });
createRoot(root).render(isReview ? <ReviewPortal/> : <>
  <aside className="mx-auto max-w-4xl px-4 pt-3"><a className="underline font-bold" href={menu}>Evaluación docente · Repaso R6 y R4</a></aside>
  <RouterProvider router={router} />
</>);
