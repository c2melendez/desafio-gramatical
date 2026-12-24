# STEM-08 — Ritmo, productividad y SAC (ADM · Academia PHUMA Play)

**Estado: IMPLEMENTADO—VIGENTE en alcance acotado · productividad global: MEASURE**

**Decisión vigente:** la matriz nativa `qa/certification/stem-adm-matrix-2026-12-16.json` mantiene STEM-08 como `IMPLEMENTADO—VIGENTE`; la revalidación selectiva del 23 de diciembre se conserva. Esa decisión cubre solamente la observación de la cohorte cerrada `NATURALES-01/JUEGOS` (450 ítems). El contraste de este corte muestra que el observador global de productividad **no recibe ventanas**: no existe `productivity_observations` en el checkpoint activo ni en el historial. Por el mandato (§7, falta de medición), el estado global es `MEASURE`, no cero ni avance.

## Contrato verificado

- `qa/certification/rdg/incremental-index.mjs` expone `cellGamesPace` y `productivityReview`. El primero liga la cohorte de Célula Juegos al hash de `[id, content_sha256, ledger]` del último recibo y al paquete docente histórico; cualquier deriva devuelve `MEASURE` y suprime la publicación histórica.
- `scripts/policy_sentinel.py` corre en el job `verificar` de `ci.yml` con `continue-on-error: true`. Sus hallazgos son advertencias, no gates ni prueba sustantiva de STEM-08.
- Desde el cierre `a35a2bd`, `incremental-index.mjs` cambió por STEM-05/06/14, pero no cambiaron `cellGamesPace` ni `productivityReview`. Se reprodujo la revalidación selectiva: 7 pruebas STEM-08/STEM-15 aprobadas y 0 fallidas en `test-incremental-index.mjs`.
- El SAC de referencia (`sistema-maestro/stem/pace.py`, Academia_Play `4b81f5c9`, blob `b1f1ab0c195d565b355eccb407c5b22665915333`) solo acepta ventanas `REVIEWED_LOCAL_LEDGER` y responde con `DIAGNOSTIC_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH`. Play no tiene ventanas de ese tipo para frentes abiertos.

## Evidencia E1 — ejecución real

- **Play, índice y productividad:** [CI run 51487541602, intento 1](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602), job [verificar 159115338016](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602/job/159115338016), resultado SUCCESS. Artefacto [phuma-rdg-incremental-work-queue 17728268099](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602/artifacts/17728268099), SHA-256 `ade4eea46fa4114486ec17db15f7cdeaa2237a63e93a633628f7ea97e692e5ba`. Checkout: `964dc282a510b388a6a40920ee33fde1f258409e`.
- **Play, centinela de restricciones:** [CI run 51487541602, intento 1](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602), job [verificar 159115338016](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602/job/159115338016), resultado SUCCESS. Artefacto [stem-policy-drift 17727233579](https://github.com/c2melendez/desafio-gramatical/actions/runs/51487541602/artifacts/17727233579), SHA-256 `e9d7c2b523f17e3b5cdb96a1fe56dbc14a9aa43ea8ac9ca9c8462463cb835396`. Checkout: `964dc282a510b388a6a40920ee33fde1f258409e`.
- **PAA, verificación bilateral:** [CI run 51487711829, intento 1](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51487711829), job [validate 159115526625](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51487711829/job/159115526625), resultado SUCCESS. Artefacto [m0-verification 17727863655](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51487711829/artifacts/17727863655), SHA-256 `bb250b1afbc02e193ec0fa7fffb0fe28a14b616ba5a1a1433e450916e70a394b`. Checkout: `903c05b090d725a233f3dfb92ae8c4d0a53f5f5d`.

Se descargaron los ZIP y se recalculó su SHA-256; coinciden con el digest de GitHub. Las secciones `productivity` y `macro` del artefacto Play son idénticas a la ejecución local sobre el mismo checkout. `criterion_dependency_evidence` difiere solo en procedencia (`CI_CHECKOUT_MATCH`, `runtime_sha256` y `producer`).

Pages sirve `revision-docente.txt` = `964dc282…` ([despliegue 51488692234](https://github.com/c2melendez/desafio-gramatical/actions/runs/51488692234)).

## Lectura del SAC

| Medida | Valor | Interpretación |
|---|---|---|
| Productividad global | `MEASURE`; 0 ventanas; neto, integrado y publicado `null` | Falta medición; no equivale a cero |
| Célula Juegos | `COMPLETE_COHORT`; 450/450; neto 0; 3 ventanas; 0,158 h de reloj; horas activas `null` | Cohorte histórica cerrada; `live_verified_now=false`; observado hasta `88be4425` |
| Macro Juegos | denominador 40.500; mínimo confirmado 2.303 en 5 subtemas; `UNKNOWN` | No es avance del producto |
| Frentes abiertos | Idea principal 19 y Vocabulario 7 por completar criterios | Sin ventanas; el SAC no puede detectar estancamiento |
| Desfase bilateral | no calculable | Juegos (Play) y Simulacro (PAA) no comparten mapa ni tiempo comparable |

Ninguna de las cuatro activaciones (dos ventanas sin avance, revocación, ritmo menor al 70 % de la mediana o desfase mayor a 20 puntos) puede evaluarse fuera de la cohorte cerrada. El centinela escaneó 774 de 1.309 archivos rastreados (`scope_complete=true`) y emitió 446 advertencias (182 DEP-01, 159 DEP-08, 79 DEP-05, 26 DEP-04). Digest de la fuente: `0e27617b…5d6a`.

## Huellas E2 — fuentes y dependencias

| Fuente | Blob SHA |
|---|---|
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/route-scope-compatibility.mjs` | `b8e3a5b517bb6b02b3fbb4c450f847bcadd1a825` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `scripts/policy_sentinel.py` | `337e38d89057225c6be5aa5d5778b805ddb8b02d` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `qa/certification/stem-adm-matrix-2026-12-16.json` | `47deff1bce7670c753c1b7eac860ca70be5b2d28` |

Las dependencias 7.11 se recalcularon sobre los bytes actuales: 70 entradas en 34 rutas. 57 coinciden directamente y 5 rutas se resuelven mediante `scopedReviewDependency`. No hay hashes obsoletos. El planificador conserva los conteos de STEM-05: `BOUND_7_11=10.800`, `MISSING_7_11=6.858`, `HISTORICAL_ONLY=902` y `DEPENDENCY_POLICY_INCOMPLETE=72`. Hay 0 candidatos compatibles; `reuse_authorized=false` y `publication_authorized=false`.

## E3 — autoridad y límites

La evidencia acredita que el observador existe, se ejecuta en CI y falla cerrado ante deriva. No acredita productividad de los frentes abiertos, ahorro, costo, horas activas, PASS ni publicación vigente. El auditor de recibos valida identidad y metadatos de GitHub; no autentica el contenido del producto.

**Siguiente acción (recuperar evidencia, sin nuevo ledger ni cron):** registrar ventanas `productivity_observations` en el checkpoint nativo a partir de artefactos `phuma-rdg-incremental-work-queue` consecutivos de `main`, empezando por Idea principal y Vocabulario. Hasta entonces, STEM-08 global queda en `MEASURE`.
