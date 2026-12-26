# STEM-13 — Activación de controles por obligación y linaje · ADM Play

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación y recibos E1:** `dd8146adcdcfb36bfaa89c6ddae900b0638cfc8b` (base previa a esta observación)  
**Estado histórico del índice 2026-12-16:** `IMPLEMENTADO` / `VIGENTE` para el alcance entonces observado. **Resultado de esta auditoría:** implementación estructural observada; **vigencia actual REVALIDACIÓN PENDIENTE** por drift de E1 histórico frente a los blobs de main y por `PLAN_SCHEMA_LAG` (7.11 vs 7.8).  
**Aceptación del producto:** NO CONCEDIDA. Esta ficha no concede PASS, C09, adjudicación semántica, publicación ni permiso para omitir CI.

## 1. Alcance real e instrumentos nativos

- `.github/workflows/ci.yml`: el job `preflight` ejecuta `scripts/test-preflight-changed-lint.sh` y planifica el alcance de lint temprano con `scripts/preflight-changed-lint.sh "$BASE_SHA" --plan` usando `github.event.pull_request.base.sha || github.event.before`; `verificar` ejecuta el mismo script en modo `run` y `qa/certification/rdg/test-incremental-index.mjs`. No hay compuertas por nombre de rama histórico (`head_ref ==`) en los workflows de Play.
- `scripts/preflight-changed-lint.sh`: ante base desconocida o no verificable ejecuta lint amplio (`full_lint`); una eliminación o renombrado de fuente, un cambio de configuración de lint/dependencias o cualquier cambio mixto/sustantivo (incluido `README.md` sustantivo) también fuerza `full_lint`; solo un delta editorial revisado (`README.md` y nada más, ignorando fin de línea) puede omitir el lint temprano. La decisión se deriva del diff exacto entre commit base y `HEAD`, no del nombre de la rama.
- `scripts/test-preflight-changed-lint.sh`: pruebas nativas de planificación (`none`, `changed`, `full`) para docs, fuente, configuración ausente, base inexistente, configuración anidada, `README.md` editorial y cambios sustantivos, de contrato, índice, fuente, oráculo y mixtos.
- `qa/certification/rdg/production-batches.mjs`: `observeContinuity()` conserva intento, historia y momentos M1/M2 ante cambio de rama o checkout sin reiniciar automáticamente; `claimWriter()` rechaza escritor, scope, repositorio o estado ajeno; `continuity-cas.mjs` publica con CAS contra el HEAD esperado y rechaza estado forjado o ruta inválida.
- `qa/certification/rdg/criterion-impact.mjs` (planificador 7.11 consultivo): `planCriterionImpact()` deriva el impacto por criterio desde huellas de fuente y dependencias; es la detección de alcance de contenido de Play. No habilita REUSE automático ni omisión de gates.
- `.github/workflows/pages-docente.yml` y `scripts/wait-exact-ci.mjs`: la publicación solo acepta `workflow_run` con `conclusion == 'success'`, `event == 'push'`, `head_branch == 'main'` y `head_repository.full_name == github.repository`; `wait-exact-ci.mjs` exige checkout, intento y trabajos exactos de CI (`src/test/wait-exact-ci.test.ts` cubre SHA erróneo, intento erróneo, trabajo ajeno o no exitoso, productor CI inesperado y ausencia de identidad verificable). Esta restricción de confianza, evento y rama protegida se conserva; no activa controles por nombre histórico de rama de trabajo.
- `qa/certification/rdg/test-incremental-index.mjs`: cubre espera por branch/SHA conservando intento y M1/M2, reclamación concurrente fail-closed, estado compartido forjado o ajeno y CAS obsoleto.

## 2. Índice, planificador 7.11 y huellas

El índice consultado es `qa/certification/stem-adm-matrix-2026-12-16.json` (blob `47deff1bce7670c753c1b7eac860ca70be5b2d28`); su celda STEM-13 conserva la adjudicación histórica (`IMPLEMENTADO`/`VIGENTE`, PR 500 run 50200544480, job verificar 154821633874) y el bloque `stem_09_15_observations_20261217` registra para Play `NO_EVIDENCED_INTERVENTION_OBSERVED`: los workflows de Play no usan compuertas por `head_ref` histórico y el trabajo de alcance de controles está etiquetado STEM-05/10/12. Esta auditoría contrasta esa observación con los blobs actuales.

- `qa/certification/rdg/continuity-v242.json` declara `criteria_revision: 7.11` (blob `3e571d86470957b40647e37a168f014a60ee10db`).
- `qa/certification/rdg/criterion-impact.mjs` (blob `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075`) es el planificador 7.11 consultivo (`CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE`); no autoriza omitir gates ni concede PASS/REUSE.
- `qa/certification/rdg/plan.schema.json` (blob `136dd7005e0644ec4c66ac36af7115af022fd2ab`) mantiene `schema_version: 7.8`: persiste `PLAN_SCHEMA_LAG`, ya registrado en STEM-12.
- El observador STEM-13 usa los workflows nativos, el script de preflight, el planificador, la continuidad y las pruebas nativas; no crea ledger, gate ni cron paralelo.

### Huellas E2 de main (Git blob SHA)

| Archivo | Blob SHA |
|---|---|
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `.github/workflows/pages-docente.yml` | `3a1c9934ab43f3d0207249e3bd207771449a44ca` |
| `scripts/preflight-changed-lint.sh` | `afee2e13bfc892e099d4a583f1468df061e49051` |
| `scripts/test-preflight-changed-lint.sh` | `88a5ae0be178e748fd21ddc1acc62c04bce7c21c` |
| `scripts/wait-exact-ci.mjs` | `8b12e9ce41a49ed3a673bfcd0154f2b92e084604` |
| `src/test/wait-exact-ci.test.ts` | `47a7e571545880ecf5064c64d7688a738381a547` |
| `qa/certification/rdg/criterion-impact.mjs` | `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075` |
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` |

## 3. Recibos E1 contrastados

- Recibo histórico: [Run 50200544480 / job verificar 154821633874](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/job/154821633874) · PR 500 · checkout `2beeea143737700591241611622486ee237addc4` · SUCCESS; la celda histórica cita también el job M4 154821633943. Verifica alcance de la rama histórica; no verifica los blobs actuales de main.
- Observación local de este corte: implementación observada, vigencia REVALIDACIÓN PENDIENTE, aceptación NOT_GRANTED; único hallazgo local `PLAN_SCHEMA_LAG`. La CI del commit que publica el observador se anota en una sección posterior tras verificarla.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H13-01 | Selección de controles por alcance y contenido | `preflight-changed-lint.sh` deriva el alcance del diff exacto base..HEAD; base ausente, eliminación, configuración, cambio sustantivo o mixto fuerza lint amplio; solo README editorial revisado omite el lint temprano. `planCriterionImpact()` acota el impacto por criterio. | OBSERVADO |
| H13-02 | Linaje exacto y sin compuertas por nombre de rama | `production-batches.mjs` compara checkout y rama exactos y conserva intento/M1/M2; `wait-exact-ci.mjs` exige checkout, intento y trabajos de CI exactos; los workflows de Play no contienen `head_ref ==` ni `github.ref == 'refs/heads/<rama de trabajo>'`. | OBSERVADO |
| H13-03 | Rechazo de cambio ajeno, estado forjado y scope ajeno | `claimWriter()`/`casClaimWriter()` rechazan escritor, scope, repositorio o estado ajeno; `test-incremental-index.mjs` cubre estado compartido forjado, ruta inválida, CAS obsoleto y dos procesos independientes. | OBSERVADO |
| H13-04 | Activación de pruebas exigibles en rama sucesora | El mismo alcance (diff base..HEAD) activa las pruebas en cualquier rama sucesora; el nombre de rama de trabajo no concede evidencia ni privilegios. No se demostró ejecución real en una rama sucesora nueva en esta ventana. | OBSERVADO / SIN EJECUCIÓN DE SUCESOR EN ESTA VENTANA |
| H13-05 | Restricciones de confianza, evento, rama protegida y publicación | `pages-docente.yml` exige `workflow_run` exitoso, evento `push`, rama `main` y mismo repositorio; `ci.yml` publica artefactos solo en `refs/heads/main`; `wait-exact-ci.mjs` falla cerrado ante productor inesperado. | OBSERVADO |
| H13-06 | Recibo ausente e incertidumbre | El recibo solo acredita metadatos y huellas; ante incertidumbre el preflight y la publicación exigen verificación amplia o fallan cerrados. La ausencia de recibo no se interpreta como PASS. | OBSERVADO |
| H13-07 | Desfase de esquema 7.11/7.8 | `continuity-v242.json` declara 7.11 y `plan.schema.json` mantiene 7.8; el observador reporta `PLAN_SCHEMA_LAG`. | REVALIDACIÓN PENDIENTE |
| H13-08 | Drift E1/E2 | El recibo histórico es de `2beeea14` y los blobs de main difieren; renovar E1 sobre cada sucesor que cambie los instrumentos. | REVALIDACIÓN PENDIENTE |
| H13-09 | Obligación histórica de Célula en PAA | El consumidor PAA sustituyó la condición por nombre de rama en `deploy.yml` mediante `cell_scope`; subsisten compuertas por nombre de rama en `r54-bilateral.yml` y ocho workflows witness históricos. Se registra en la ficha PAA. | OBSERVADO EN PAA |

## 5. Limitaciones

- El observador es estático: verifica marcadores, estructura y pruebas; no ejecuta workflows, no consulta ramas remotas ni demuestra una ejecución real en una rama sucesora nueva.
- No se simuló en esta ventana un PR ajeno sin confianza, un cambio indirecto ni un recibo ausente en GitHub; las pruebas nativas cubren los casos equivalentes.
- El recibo histórico no verifica los blobs de main; la CI del corte documenta la ejecución, no el consumo de producto ni publicación.
- `PLAN_SCHEMA_LAG` (7.11 vs 7.8) continúa abierto.

## 6. Recomendaciones y estado

| Recomendación | Estado |
|---|---|
| Incorporar STEM-13 a `implementation_audit.py`, contrastar selección por alcance, linaje exacto, rechazo de cambios ajenos, restricciones de confianza/publicación y ausencia de compuertas por nombre de rama. | CORREGIDA_CANDIDATA; observación local sin ausencias salvo `PLAN_SCHEMA_LAG`; pendiente CI del commit que la publica |
| Mantener la decisión de alcance y linaje en prueba, recibo y publicación sin usar el nombre de rama como autoridad. | OBSERVADO en Play; `preflight` y `wait-exact-ci` fallan cerrados |
| Demostrar ejecución real en una rama sucesora, cambio ajeno, cambio indirecto y recibo ausente en entorno permitido. | PARCIAL: cubierto por pruebas nativas; falta ejecución real de sucesor en CI |
| Renovar E1 sobre el HEAD sucesor cuando cambien los instrumentos. | PARCIAL: recibo histórico del PR 500; recibos del commit que publica esta observación pendientes de CI |
| Reconciliar 7.11 con `plan.schema.json` 7.8. | ABIERTA; observador reporta `PLAN_SCHEMA_LAG` |

## Conformidad operativa transversal

- **STEM v2.2:** el mecanismo corresponde a STEM-13 y consume los prerrequisitos 01/04/05/06. La activación por alcance y linaje no usa etiquetas del autor ni nombres históricos como autoridad, conserva resultados individuales y no adjudica semánticamente. No se dictaminan mecanismos posteriores.
- **ADM v2.2:** el alcance y el linaje no sustituyen A–H, B VERIFIED, C09 ni la decisión individual por ID. Se conserva la exclusividad de los bancos y no se transfieren reactivos, claves, PASS o aceptación desde Play. La publicación continúa bajo GitHub Pages y gates nativos.
- **UNI v6.1:** solo se toma como referencia de interoperabilidad técnica; no se importan currículos, aprobaciones humanas, laboratorios ni criterios de aceptación universitarios a ADM.
- **SCI v2.2:** no se trasladan cuotas de runners, umbrales, matrices, gates científicos ni PASS de Lite/Plus. La reutilización técnica exige evidencia y autoridad ADM propias.

## 7. Instrumentación, continuidad y dictamen

Auditor nativo: `.github/scripts/implementation_audit.py`; pruebas: `.github/scripts/test_implementation_audit.py`; workflow: `.github/workflows/stem-audit.yml`. El observador ampliado contrasta selección de alcance, linaje base/head/primer padre, rechazo de cambios ajenos, restricciones de confianza y publicación, pruebas nativas, invocación en CI y compuertas por nombre de rama histórico. Su salida se incorpora al cuerpo principal del auditor junto a STEM-02..12. La señal `PLAN_SCHEMA_LAG` conserva la limitación.

**Dictamen STEM-13 Play:** implementación estructural observada; vigencia E1/E2 **REVALIDACIÓN PENDIENTE**; aceptación del producto **NO CONCEDIDA**. Próxima acción: demostrar ejecución real en una rama sucesora y reconciliar el esquema 7.11/7.8.

## Observación local STEM-13 (2026-12-26)

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgo local: `PLAN_SCHEMA_LAG` (continuidad 7.11 vs schema 7.8). No se reportan ausencias de selección por alcance, linaje base/head/primer padre, rechazo de cambios ajenos, restricciones de confianza y publicación, pruebas nativas ni invocación CI; no hay compuertas por nombre de rama histórico en Play. Esta observación es estática: no ejecuta workflows ni ramas remotas y no concede PASS ni REUSE. La misma observación se ejecutó en CI del commit que publica este observador; sus recibos se anotan tras verificarlos.
