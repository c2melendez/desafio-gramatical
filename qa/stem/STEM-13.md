# STEM-13 — Activación de controles por obligación y linaje · ADM Play

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación y recibos E1:** `3a0d86516dc02e342262c6272d71cac1535a6a7f` (observación previa `fd18cda6190afdbd30610bbfc0bd670b667404b2`; anotación previa `3378137f88add0d14d0cf9a4736febb105879f55`)  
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

## Recibos E1 del commit que publica el observador STEM-13 (2026-12-26)

- Recibo E1: [Run 51975511670 / job M4 160700043405](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/job/160700043405) / [artefacto m4-real-browser-privacy-accessibility 17923096157](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/artifacts/17923096157) · intento **1** · SUCCESS · rama `main` · checkout `fd18cda6190afdbd30610bbfc0bd670b667404b2` · SHA-256 `e751e1f0ef5c093844a1946f2485c14d33d644ac7c6e28d9cbd3f8cdc1ba8004`.
- Run Verificar Academia PHUMA Play [51975511670](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670): SUCCESS, intento 1, evento `push`; jobs preflight `160699874760`, M4 `160700043405` y verificar `160700043394`, en éxito. [Artefacto m0-auditoria 17922663647](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/artifacts/17922663647) · SHA-256 `8114bc28653b2fc388d55e2953b9cc06b8fb8c0ab892167fcd900ad3fa187ea9`. [Artefacto phuma-rdg-incremental-work-queue 17923400474](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/artifacts/17923400474) · SHA-256 `a1c346df1a886d7fbfd3098f3f0396bf0dbb211b8385e41a43d7468d3b24951c`. [Artefacto stem-policy-drift 17922931044](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/artifacts/17922931044) · SHA-256 `8ad622ab6c82bae685fb873cec88e780b20de80498301a90f3d36f5304781583`. [Artefacto m0-inventario 17923385494](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511670/artifacts/17923385494) · SHA-256 `cf3449ec67ddf70e8fff02bbb667a54048e48639eee4e66bf12e86abbd170594`.
- [Run Auditoría STEM horaria 51975511637 / job test 160699874957](https://github.com/c2melendez/desafio-gramatical/actions/runs/51975511637/job/160699874957) · intento 1 · SUCCESS · evento `push` · job audit `160699935910`; ejecuta 66 pruebas, publica la observación local STEM-13 (implementación observada, `PLAN_SCHEMA_LAG`) y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51976627287](https://github.com/c2melendez/desafio-gramatical/actions/runs/51976627287) · SUCCESS · evento `workflow_run` sobre `fd18cda6`, intento 1; jobs build `160703368881` en éxito y deploy `160704048535` omitido (skipped); sin artefacto `github-pages` adjunto.
- Corrección de traza: el primer commit de publicación `68c9bf2f` mostró en CI `CHECKOUT_INCOMPLETE` para STEM-13 porque el `sparse-checkout` de `stem-audit.yml` no incluía los instrumentos nuevos; se corrigió en `fd18cda6` añadiendo los archivos y `.github/workflows`, y el run 51975511637 confirma `Implementación observada: True` con 66 pruebas. Su Verificar 51973963848 y su Pages 51974840650 terminaron en éxito, pero se citan solo como antecedente de la corrección.
- Estos recibos documentan CI sobre el commit que publica el observador STEM-13; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## Recibos E1 del commit de anotación (2026-12-26)

- Recibo E1: [Run 51977514363 / job M4 160706338163](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/job/160706338163) / [artefacto m4-real-browser-privacy-accessibility 17924280526](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/artifacts/17924280526) · intento **1** · SUCCESS · rama `main` · checkout `6122fddbfe6820025690917c5a62b0c1aa0eab53` · SHA-256 `252789e05cc2796d12bea52caceaa82e06df831a0a80d496dcbec2c7ec4cab54`.
- Run Verificar Academia PHUMA Play [51977514363](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363): SUCCESS, intento 1, evento `push`; jobs preflight `160706166278`, M4 `160706338163` y verificar `160706338145`, en éxito. [Artefacto m0-auditoria 17923891131](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/artifacts/17923891131) · SHA-256 `aec7f4d69c7415b74f982802519e375b31cfb869b9ce39f4f8bdf51a7ceb970f`. [Artefacto phuma-rdg-incremental-work-queue 17923911385](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/artifacts/17923911385) · SHA-256 `551a5cc14ce89587f1cbad17ceba2fde64c2ff7bb69908be4cd832c4979366ab`. [Artefacto stem-policy-drift 17923033292](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/artifacts/17923033292) · SHA-256 `982541b5d7b4e6356209fdb878debf69e3bec5de26ff571302189b036f93ea74`. [Artefacto m0-inventario 17924045543](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514363/artifacts/17924045543) · SHA-256 `2fc400ab4da180edd2643fc429e4929dbe53ee1f8956eca1d4cc555dd955c15d`.
- [Run Auditoría STEM horaria 51977514358 / job test 160706166129](https://github.com/c2melendez/desafio-gramatical/actions/runs/51977514358/job/160706166129) · intento 1 · SUCCESS · evento `push` · job audit `160706257877`; ejecuta 66 pruebas, publica la observación local STEM-13 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51978465303](https://github.com/c2melendez/desafio-gramatical/actions/runs/51978465303) · SUCCESS · evento `workflow_run` sobre `6122fddb`; jobs build `160709186494` y deploy `160709913457`, en éxito; [artefacto github-pages 17923564493](https://github.com/c2melendez/desafio-gramatical/actions/runs/51978465303/artifacts/17923564493) · SHA-256 `36250974d3dcf89253c611822daf1722907232e20725abcfb48eca4e3208848b`.
- Estos recibos documentan CI sobre el commit que anota los recibos en ficha y HTML; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## Recibos E1 del commit que anota los recibos de anotación (2026-12-26)

- Recibo E1: [Run 51979138794 / job M4 160711583630](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/job/160711583630) / [artefacto m4-real-browser-privacy-accessibility 17923404488](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/artifacts/17923404488) · intento **1** · SUCCESS · rama `main` · checkout `3378137f88add0d14d0cf9a4736febb105879f55` · SHA-256 `0a1703bb3f737c9f598b9a030a829d9b4676af82f4622df60e744a94372d772f`.
- Run Verificar Academia PHUMA Play [51979138794](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794): SUCCESS, intento 1, evento `push`; jobs preflight `160711343650`, M4 `160711583630` y verificar `160711583745`, en éxito. [Artefacto m0-auditoria 17924422015](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/artifacts/17924422015) · SHA-256 `f599cac8ce5e0d39ab28a05e0c7e69434873931c43e64fcb5ba22ba9bc5d0f26`. [Artefacto phuma-rdg-incremental-work-queue 17924236790](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/artifacts/17924236790) · SHA-256 `a0f532411810021a4148c6ffc1c7b96d984d2dc615c6fd405cf794908d47c7f9`. [Artefacto stem-policy-drift 17923759673](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/artifacts/17923759673) · SHA-256 `38ca18ef2dd7e72b0901b14702b629f5c5e52e3b5047b5a60ca9fd327606235e`. [Artefacto m0-inventario 17923429227](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138794/artifacts/17923429227) · SHA-256 `6ea320781577b4c0ffd08501baa4cc4a93f266ef9649c5ae49f27ec7a1113bd5`.
- [Run Auditoría STEM horaria 51979138855 / job test 160711343647](https://github.com/c2melendez/desafio-gramatical/actions/runs/51979138855/job/160711343647) · intento 1 · SUCCESS · evento `push` · job audit `160711513450`; ejecuta 66 pruebas, publica la observación local STEM-13 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51980086563](https://github.com/c2melendez/desafio-gramatical/actions/runs/51980086563) · SUCCESS · evento `workflow_run` sobre `3378137f`, intento 1; jobs build `160714296927` y deploy `160715212065`, en éxito; [artefacto github-pages 17924795817](https://github.com/c2melendez/desafio-gramatical/actions/runs/51980086563/artifacts/17924795817) · SHA-256 `4bcbdf4584945426fdc433ec72926d78121477f6c919932b4d3fce4e2b46afac`.
- Estos recibos documentan CI sobre el commit que anota los recibos de anotación en ficha y HTML; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.


## Recibos E1 del commit que anota los recibos de anotación en ficha y HTML (2026-12-26)

- Recibo E1: [Run 51981133991 / job M4 160717781156](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/job/160717781156) / [artefacto m4-real-browser-privacy-accessibility 17924768257](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/artifacts/17924768257) · intento **1** · SUCCESS · rama `main` · checkout `3a0d86516dc02e342262c6272d71cac1535a6a7f` · SHA-256 `563666724d31606ed59a7411a478cbb6d87560fc20cd8739d1be67ea831e0464`.
- Run Verificar Academia PHUMA Play [51981133991](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991): SUCCESS, intento 1, evento `push`; jobs preflight `160717611720`, M4 `160717781156` y verificar `160717781210`, en éxito. [Artefacto m0-auditoria 17925222865](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/artifacts/17925222865) · SHA-256 `c49f3c79fe3c45f45ac4608bba4f8ad4d3e81fc4f5931dda0387bb7c42333e52`. [Artefacto phuma-rdg-incremental-work-queue 17925206087](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/artifacts/17925206087) · SHA-256 `6efe6130c836250e1439109c86c8cb90db91a8d27d6ef96a0685c9a670275567`. [Artefacto stem-policy-drift 17924477693](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/artifacts/17924477693) · SHA-256 `8ecb704733daccc4c4b30019915e0947b624a495b21cf41a869fb50d1b73d4ec`. [Artefacto m0-inventario 17925645874](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133991/artifacts/17925645874) · SHA-256 `dece8905e9bc5500dddc9527e508038dbd4071076caaebd4918ec3d07781ca6f`.
- [Run Auditoría STEM horaria 51981133996 / job test 160717611661](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981133996/job/160717611661): intento 1 · SUCCESS · evento `push` · job audit `160717690688`; ejecuta 66 pruebas, publica la observación local STEM-13 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51981994832](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981994832): SUCCESS · evento `workflow_run` sobre `3a0d8651`, intento 1; jobs build `160720362434` y deploy `160721154391`, en éxito; [artefacto github-pages 17925446479](https://github.com/c2melendez/desafio-gramatical/actions/runs/51981994832/artifacts/17925446479) · SHA-256 `f873620e1a8babde287cce81cd4b113ae6a28ea858575ec9691707240fde2c53`.
- Estos recibos documentan CI sobre el commit que anota los recibos de anotación en ficha y HTML; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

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
| Renovar E1 sobre el HEAD sucesor cuando cambien los instrumentos. | PARCIAL: recibo histórico del PR 500; recibos del observador `fd18cda6` (run 51975511670, M4 160700043405, artefacto 17923096157), del commit de anotación `6122fddb` (run 51977514363, M4 160706338163, artefacto 17924280526) y del commit que anota esos recibos `3378137f` (run 51979138794, M4 160711583630, artefacto 17923404488) y del commit que anota los recibos de anotación en ficha y HTML `3a0d8651` (run 51981133991, M4 160717781156, artefacto 17924768257) anotados; no queda commit de anotación posterior pendiente en esta cadena |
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

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgo local: `PLAN_SCHEMA_LAG` (continuidad 7.11 vs schema 7.8). No se reportan ausencias de selección por alcance, linaje base/head/primer padre, rechazo de cambios ajenos, restricciones de confianza y publicación, pruebas nativas ni invocación CI; no hay compuertas por nombre de rama histórico en Play. Esta observación es estática: no ejecuta workflows ni ramas remotas y no concede PASS ni REUSE. La misma observación se ejecutó en CI (run 51975511637, job audit 160699935910, éxito, 66 pruebas).

<!-- stem-sync:v1 -->
## Sincronización documental · AP-13

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `8dd01aa6eb645846457a23cae37059eaa38f9312f4def9d6340864c342a28e79`
- Acción del informe · Conservar controles por alcance y linaje de rama

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-13 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-13 · main b829d3eb · REVIEW. Δ 0. Revalidate only on successor contract, branch/SHA or writer-scope change.


### ADM · AP-13 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 4 metadatos verificados, 11 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-13 · main 23243356 · REVIEW. Δ 0 cierres. Revalidate only on successor contract, branch/SHA or writer-scope change.

### AP-13 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 4 metadatos y 11 huellas verificadas, 0 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-13 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 4 metadatos y 11 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-13 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-13 · 28-dic-2026 · ADM · revisión de linaje

STEM v2.2 §12 y ADM v2.2 en Academia_Play ce5dfe56. [Entrada 18028620098](https://github.com/c2melendez/Academia_Play/actions/runs/52239592403/artifacts/18028620098) PARCIAL. [main observado](https://github.com/c2melendez/desafio-gramatical/commit/129b98e524bdebc081e175c2ab34e41143894084) · [índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) en `stem13_lineage`. Dependencias 01/04/05/06 verificadas. Plan 7.11 REVIEW_FULL_NATIVE_SCOPE, 13 fuentes, 2329 ID, cola 18028477681. SAC INTERVENE por falta de prueba enlazada, sin ventanas comparables ni ahorro atribuible.

H13-01 a H13-06 · preflight + verificar, lint temprano y M0 obligatorio. [Referencia](https://github.com/c2melendez/desafio-gramatical/actions/runs/52240290713). Se conserva el selector nativo. El auditor contrasta ahora el log del checkout probado con ambos padres y la decisión exigible mediante `--stem13-dir DIR` (job.log y ZIP por ID si corresponde). Una rama renombrada conserva el alcance. El nombre anterior no acredita confianza. README editorial aislado conserva la excepción nativa. Cambio indirecto, identidad incierta o recibo ausente exigen revisión amplia. El coordinador debe verificar origen, integración y éxito antes de aceptar evidencia.

H13-08 · corrección candidata frente al desfase E1. H13-07 PLAN_SCHEMA_LAG 7.11/7.8 pendiente, sin omisión de M0. Recuperar el PR sucesor y confirmar árbol, intento y resultados en main. Ante deriva o ausencia, revisar en alcance completo sin reutilizar. Δ 0 cierres hasta recibo transversal. Pruebas positivas y negativas en [test_implementation_audit.py](../../.github/scripts/test_implementation_audit.py). Sin PASS, REUSE, adjudicación ni publicación.

### AP-13 · 28-dic-2026 · cierre técnico de las 01:47 de Honduras

H13-01 a 06 y H13-08 · IMPLEMENTADO en [74548164](https://github.com/c2melendez/desafio-gramatical/commit/745481646b85fa86ebd79194aff09f2612d72c4a). El [preflight del PR #601](https://github.com/c2melendez/desafio-gramatical/actions/runs/52244417205/job/161561054346) comprobó linaje, dependencias compartidas y fallos de lint. El checkout probado 3aa124594fdbb033b558b3e6736d3e8b67ef46cc y el integrado comparten el árbol 89d7ca9b0d37b9258c6d858c55c4fb78f18a2b6b. La [cola de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52245758352/artifacts/18031100052) mantiene 2.329 ID y sus huellas. El [lector #368](https://github.com/c2melendez/Academia_Play/pull/368) contrastó el checkpoint stem13_lineage, la ejecución real y 01/04/05/06 con [el corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/52250477876/artifacts/18032365630). Δ +1 celda en Play. H13-09 se verificó separadamente en AA-13. Véase el [consolidado](Auditoria-STEM-UNI-ADM-SCI.html#adm-corte-13).

**Próxima acción** H13-07 sigue abierto. Conservar el control amplio 7.11 y revalidar ante cambios de contrato, alcance, árbol o recibo. Pages omitió el despliegue. La sincronización global sigue pendiente. Sin PASS ni REUSE.

### Lectura crítica · M1 · STEM-13

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-13 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-13 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.

29 dic 2026 · ADM Play · desafio-gramatical · adm/run-20261229-independencia-c09 · 8be4246b07e1f062b4d7552d9f24f823a5ef9bff · ADM y STEM v2.2. VIGENCIA-STEM-001 / H14-03 / H15-03. 7.11 DIAGNOSE → RUN. La auditoría 52591237731, job 162733022795, detectó seis regresiones. Faltaba conciliar las huellas SHA-256 y Git de incremental-index.mjs y vocabulary-r242.mjs tras añadir Independencia. Se acotó la transición a versiones exactas en .github/scripts/implementation_audit.py. Siete pruebas locales correctas en .github/scripts/test_implementation_audit.py, con mutaciones y compatibilidad de Lectura crítica, Genética, Vocabulario e Inferencias. Pendientes CI remota, integración y verificación en main. Sin nuevas admisiones por la corrección. Proyección del coordinador pendiente.


### 2026-12-29 · STEM-13 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-13 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-13 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-13 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-13 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)


### STEM-13 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-13 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-13 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-13 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-13 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-13 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs
