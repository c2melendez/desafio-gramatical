# STEM-11 — Lotes y adjudicación individual · ADM Play

**Corte de auditoría:** 2026-12-24 · **Rama observada:** `main` · **HEAD:** `16a9dfc8865123ef0fa6afe07d91a81488244a6f`  
**Estado histórico del índice 2026-12-16:** `IMPLEMENTADO` / `VIGENTE` para el alcance entonces observado. **Resultado de esta auditoría:** implementación estructural observada; **vigencia actual REVALIDACIÓN PENDIENTE** por drift de fuentes E2 frente al recibo E1.  
**Aceptación del producto:** NO CONCEDIDA. Esta ficha no concede PASS, C09, adjudicación semántica, publicación ni permiso para omitir CI.

## 1. Alcance real e instrumentos nativos

- `qa/certification/rdg/production-batches.mjs`: `buildBatches()` agrupa por scope, etapa, familia y criterios; conserva identidad ID/hash; particiona cada grupo hasta 450. `playBatches()` deriva tareas desde el índice, dossiers y planificador de impacto; los lotes se declaran `WORK_BATCHES_ONLY_NO_PASS_NO_REUSE`.
- `runFronts()` permite ejecutar frentes independientes con `Promise.allSettled`, conservando resultados satisfactorios aunque falle un hermano.
- El mismo módulo mantiene `validAttempt()`, momentos M1/M2 y reclamación de escritor por scope, ID y archivo. Un cambio de checkout se observa sin abrir automáticamente un nuevo intento.
- `qa/certification/rdg/continuity-cas.mjs` implementa lectura del estado compartido y publicación CAS contra el HEAD esperado; `claimRdgWriter()` reconcilia el checkpoint antes de reclamar.
- `qa/certification/rdg/incremental-index.mjs` enlaza el inventario vivo, contenido, huellas de evidencia y dependencias; `criterion-impact.mjs` se consume para planificar revalidación por criterio.

## 2. Índice, planificador 7.11 y huellas

El índice consultado es `qa/certification/stem-adm-matrix-2026-12-16.json` (blob actual `47deff1bce7670c753c1b7eac860ca70be5b2d28`); su celda STEM-11 conserva la adjudicación histórica, que no se traslada automáticamente al HEAD actual.

- `qa/certification/rdg/continuity-v242.json` declara `criteria_revision: 7.11` (blob `3e571d86470957b40647e37a168f014a60ee10db`).
- `qa/certification/rdg/criterion-impact.mjs` (blob `99307e24202d208b83fa7f49723aa47ec99589bf`) valida contexto, dependencias y recibos fuente 7.11. Su autoridad es consultiva; no concede PASS, REUSE automático ni publicación.
- `qa/certification/rdg/plan.schema.json` (blob `136dd7005e0644ec4c66ac36af7115af022fd2ab`) mantiene `schema_version: 7.8`. La discrepancia con continuidad 7.11 exige reconciliación de ensamblador/lector/validador antes de ampliar equivalencias.
- El contrato `MAT-ARIT-01-R4` contiene dependencias locales de ese frente; no constituye un grafo transitivo global de todos los lotes ADM.

### Huellas E2 de main (Git blob SHA)

| Archivo | Blob SHA |
|---|---|
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| `qa/certification/rdg/continuity-cas.mjs` | `3c5c659b43eefed4ef6085336c68e422c1900583` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |

## 3. Recibo E1 contrastado

- Recibo E1: [Run 50200544480 / job verificar 154821633874](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/job/154821633874) / [artefacto phuma-rdg-incremental-work-queue 17184361160](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/artifacts/17184361160) · intento **2** · SUCCESS · rama `stem/adm-matrix-09-15-20261218` · checkout `2beeea143737700591241611622486ee237addc4` · SHA-256 `472c91ad66bd97bce82c27842c3905c68b6713bd8d1af3770a6b57f33d6845d5`.
- Este recibo no es de HEAD main actual. Al comparar el checkout E1 con main: `continuity-cas.mjs` conserva blob `3c5c659b...`; `production-batches.mjs`, `incremental-index.mjs`, `criterion-impact.mjs` y `test-incremental-index.mjs` tienen blobs diferentes. La evidencia de ejecución histórica se conserva, pero no verifica esos sucesores.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H11-01 | Implementación de agrupación presente | Agrupación determinista por scope/etapa/familia/criterios y partición de 450; no equivale a PASS. | OBSERVADO |
| H11-02 | Adjudicación individual separada | Los dossiers/tareas conservan ID/hash y criterios; el lote devuelve `new_pass: 0`. | OBSERVADO |
| H11-03 | Frentes independientes | `runFronts` conserva resultados fulfilled frente a errores hermanos. | OBSERVADO |
| H11-04 | Continuidad M1/M2 y escritor | Estado valida intento, checkout, momentos y recursos; CAS existe. No se acredita lease vivo en main. | OBSERVADO / E1 PENDIENTE |
| H11-05 | Drift E1/E2 | Cuatro blobs funcionales/de prueba cambiaron tras el checkout E1. | REVALIDACIÓN PENDIENTE |
| H11-06 | Desfase de esquema | Continuidad 7.11 frente a `plan.schema.json` 7.8. | REVIEW |
| H11-07 | Cobertura real de consumidor | No hay recibo E1 actual de main que demuestre ejecución completa de lotes, M1/M2, adjudicación individual y publicación. | NO VERIFICADO |
| H11-08 | Falso negativo inicial del observador | La primera ejecución exigía un marcador de planner inexistente; el planner real emite `CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE`. Se corrigió el token y se añadió una prueba de enlace al fuente nativo. Revalidación de la corrección pendiente. | CORREGIDA_CANDIDATA |

## 5. Limitaciones

- La presencia de `buildBatches` y de pruebas de partición no demuestra que todos los lotes de los 90 subtemas hayan sido consumidos.
- El test de CAS/fixture no sustituye la observación de una reclamación real en la rama compartida.
- No se midieron tiempo por ID, espera, rendimiento, ahorro o conversión de lotes en esta auditoría.
- El preflight/selector de lint y el planificador 7.11 de criterios no son el mismo mecanismo que la agrupación STEM-11.
- La verificación E1 de 18-dic-2026 corresponde a un PR y a intento 2; el auditor previo consultaba siempre el intento 1. La primera observación completa también encontró un falso negativo por un literal esperado incorrecto; el marcador se corrigió en `9c87490` y se añadió prueba que compara el observador con `criterion-impact.mjs`. La ejecución posterior del auditor queda pendiente en run `51657043279`.

## 6. Recomendaciones y estado

| Recomendación | Estado |
|---|---|
| Incorporar STEM-11 a `implementation_audit.py`, contrastar capacidades nativas y conservar aceptación separada. | CORREGIDA_CANDIDATA; CI pendiente |
| Leer el intento real de Actions en vez de fijar `attempts/1/jobs`. | CORREGIDA_CANDIDATA; CI pendiente |
| Reejecutar el consumidor nativo en main y producir recibo E1 con job, intento, checkout y artefacto/digest exactos. | PENDIENTE |
| Reconciliar 7.11/7.8 en esquema, ensamblador y lectores con migración y pruebas, sin alterar históricos. | PENDIENTE |
| Mantener fallback amplio mientras las dependencias transitivas no estén completas. | VIGENTE COMO LÍMITE |
| Verificar CAS sobre la rama compartida y rechazos de HEAD/propietario obsoletos. | PENDIENTE |
| Medir ventanas comparables antes/después para productividad y avance neto. | PENDIENTE |
| Fijar con prueba la correspondencia del observador con el marcador real del planner 7.11. | CORREGIDA_CANDIDATA; ejecución posterior pendiente |

## Conformidad operativa transversal

- **STEM v2.2:** el mecanismo observado corresponde a STEM-11 y sus prerrequisitos STEM-02/04/05/06/07. La agrupación no adjudica y conserva el ID/hash, los momentos M1/M2 y el escritor por alcance. No se dictaminan mecanismos posteriores.
- **ADM v2.2:** la preparación por lote no sustituye la rúbrica A–H, B VERIFIED, C09 ni la adjudicación individual. No se transfieren reactivos, claves, PASS o aceptación entre Play y PAA. La publicación sigue limitada a GitHub Pages y sus gates nativos; este recibo no acredita publicación.
- **UNI v6.1:** solo se toma como referencia de interoperabilidad técnica y aprendizaje activo; no se importan currículos, aprobaciones humanas, laboratorios ni criterios de aceptación universitarios a ADM.
- **SCI v2.2:** no se trasladan cuotas de runners, umbrales, matrices, gates científicos ni PASS de Lite/Plus. La reutilización técnica exige evidencia y autoridad ADM propias.
- **Residual:** el código no demuestra una excepción operativa válida a una tercera intervención, ni un lease vivo en la rama compartida. Esos extremos permanecen sin evidencia y no se presumen conformes.

## 7. Instrumentación, continuidad y dictamen

Auditor nativo: `.github/scripts/implementation_audit.py`; pruebas: `.github/scripts/test_implementation_audit.py`; workflow: `.github/workflows/stem-audit.yml`. El observador ampliado detecta presencia/ausencia de batching, indexación, continuidad, CAS, planificador 7.11, pruebas y guardia no-PASS. No autentica por sí solo el contenido del recibo ni el consumo real.

**Dictamen STEM-11 Play:** implementación estructural observada; vigencia E1/E2 **REVALIDACIÓN PENDIENTE**; aceptación del producto **NO CONCEDIDA**. Próxima acción: ejecutar las pruebas y el flujo nativo en main, renovar el recibo exacto y reconciliar el contrato de esquema antes de ampliar reutilización.
