import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { getRouter } from "./router";
import "./styles.css";

const OperationsReview = lazy(() => import("./components/review/OperationsReviewR6").then(m => ({default:m.OperationsReviewR6})));
const CellReview = lazy(() => import("./components/review/CellReviewR4").then(m => ({default:m.CellReviewR4})));
const base = import.meta.env.BASE_URL;
const review = new URLSearchParams(window.location.search).get("revision-docente");
const menu = base + "?revision-docente=repaso";
const isReview = review === "repaso" || review === "operaciones" || review === "celula";

function ReviewPortal() {
  const back = <a className="tile inline-block bg-card" href={menu}>← Volver al panel docente</a>;
  return <>
    <aside aria-label="Estado de revisión docente" className="mx-auto max-w-3xl px-4 pt-4">
      <p className="rounded-lg border border-foreground/40 bg-card p-3 text-sm"><strong>Revisión docente · no certificación final.</strong> Versiones de Repaso en evaluación. El acceso es público y no requiere registro; no introduzcas datos personales. No habilita bancos candidatos ni Simulacro reservado.</p>
    </aside>
    <Suspense fallback={<p role="status" className="p-4">Cargando Repaso…</p>}>
      {review === "operaciones" ? <OperationsReview back={back}/> : review === "celula" ? <CellReview back={back}/> :
        <main id="contenido-principal" className="mx-auto max-w-3xl px-4 py-6 space-y-5">
          <h1 className="text-3xl font-black">Panel docente ADM</h1>
          <p>Evalúa el recorrido completo: fundamentos y ayudas antes de contestar, ejemplos, práctica con retroalimentación y transferencia sin pistas.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <a className="tile block bg-card p-4" href={base+"?revision-docente=operaciones"}>Operaciones · Repaso R6</a>
            <a className="tile block bg-card p-4" href={base+"?revision-docente=celula"}>Célula · Repaso R4</a>
          </div>
          <p className="text-sm">La posición se guarda en el dispositivo. El recorrido no equivale a dominio ni aprobación docente.</p>
          <a className="tile block bg-card p-4" href={base}>Abrir Juegos y rutas vigentes</a>
          <a className="tile block bg-card p-4" href="https://c2melendez.github.io/academia-paa-phuma/">Abrir Estudio y Simulacro disponibles</a>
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
