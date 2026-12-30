# STEM-12 — Paralelismo seguro de pruebas y campañas · ADM Play

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación y recibos E1:** `ad0cc91f26b7ba41d4dc8b1f73c397e161e570c2` (observación previa `e710e486cace76d6f623fb5011f122c3ca044f75`; anotación previa `0a70f670d36bfc2ecb248434d6ac7998af381840`)  
**Estado histórico del índice 2026-12-16:** `IMPLEMENTADO` / `VIGENTE` para el alcance entonces observado. **Resultado de esta auditoría:** implementación estructural observada; **vigencia actual REVALIDACIÓN PENDIENTE** por drift de E1 histórico frente a los blobs de main y por `PLAN_SCHEMA_LAG` (7.11 vs 7.8).  
**Aceptación del producto:** NO CONCEDIDA. Esta ficha no concede PASS, C09, adjudicación semántica, publicación ni permiso para omitir CI.

## 1. Alcance real e instrumentos nativos

- `.github/workflows/ci.yml`, job `M4 - navegadores reales y privacidad de solicitudes`: un solo servidor Wrangler sirve el checkout comprado; las auditorías compartidas se ejecutan con `audit()` y un contador `failures`; los fixtures que pueden correr en paralelo (cell-r2, uni-successors, shared-review) se ejecutan en segundo plano con `isolated_fixtures` solo si `nproc >= 4`, con bundle temporal, puerto efímero y reporte propio; cada auditoría imprime `M4_AUDIT_RESULT` y el job falla con `exit 1` si hay algún fallo o falta un recibo `m4-rdg-*-evidence/report.json`.
- `scripts/test_qa_m0.py`: `test_browser_audit_failure_preserves_independent_results_and_fails_job` ejecuta el agregador real del workflow en los dos modos de capacidad (`cpu=2` y `cpu=4`), con fallos controlados (`none`, `privacy`, `cell_fixture`, `missing`); exige que se ejecuten todas las etiquetas (`assertCountEqual(ran, labels)`), detecta el recibo faltante (`Missing isolated M4 receipt`) y comprueba el código de salida. `test_ci_uses_native_runner_once_and_retains_required_controls` exige una sola invocación de M0 (31 obligaciones), sin repetir `bun run test` ni `bun run build`.
- `scripts/qa_m0.py`: runner nativo único; la etapa `negativos_runner` ejecuta `python3 -m unittest discover -s scripts -p test_qa_m0.py`, por lo que la prueba del agregador corre dentro de CI en `verificar`.
- `qa/certification/rdg/production-batches.mjs`: `runFronts()` rechaza frentes duplicados por `scopeKey`, ejecuta con `Promise.allSettled` y conserva resultados parciales sin ocultar rechazos; `qa/certification/rdg/test-incremental-index.mjs` cubre la ejecución en paralelo y el rechazo `duplicate front`. `incremental-index.mjs` y `validate.mjs` consumen `runFronts`.
- `.github/workflows/adm-e2e-matrix.yml` (advisory): plan `full`/`delta` solo si los blobs exactos de `ci.yml` y los scripts de navegación coinciden; si no, ejecuta `full`. No es un gate requerido y no sustituye M4.

## 2. Índice, planificador 7.11 y huellas

El índice consultado es `qa/certification/stem-adm-matrix-2026-12-16.json` (blob `47deff1bce7670c753c1b7eac860ca70be5b2d28`); su celda STEM-12 conserva la adjudicación histórica (`IMPLEMENTADO`/`VIGENTE`, PR 500 run 50200544480, M4 job 154821633943, `wall_savings: UNKNOWN`), que no se traslada automáticamente al HEAD actual.

- `qa/certification/rdg/continuity-v242.json` declara `criteria_revision: 7.11` (blob `3e571d86470957b40647e37a168f014a60ee10db`).
- `qa/certification/rdg/criterion-impact.mjs` (blob `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075`) es el planificador 7.11 consultivo (`CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE`); no autoriza omitir gates ni concede PASS/REUSE.
- `qa/certification/rdg/plan.schema.json` (blob `136dd7005e0644ec4c66ac36af7115af022fd2ab`) mantiene `schema_version: 7.8`: persiste `PLAN_SCHEMA_LAG`.
- El índice incremental y el planificador no son instrumentos STEM-12; se contrastan como dependencias de trazabilidad. La observación STEM-12 usa el workflow nativo M4, el agregador y las pruebas nativas, no un ledger nuevo.

### Huellas E2 de main (Git blob SHA)

| Archivo | Blob SHA |
|---|---|
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `.github/workflows/adm-e2e-matrix.yml` | `e85d884eecb39404085601bae07d5f40c1b2e270` |
| `scripts/qa_m0.py` | `03532a5bfa15789aab7f4f58c00ec8a091a42c65` |
| `scripts/test_qa_m0.py` | `dc8c842e35794d3cfd1ed2b85aa6921b9411fcbf` |
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` |

## 3. Recibos E1 contrastados

- Recibo histórico: [Run 50200544480 / job M4 154821633943](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/job/154821633943) · PR 500 · checkout `2beeea143737700591241611622486ee237addc4` · SUCCESS; sin artefacto E1 propio adjunto en la celda histórica; `wall_savings: UNKNOWN`. No verifica los blobs actuales de main.
- Recibo E1 del corte: [Run 51954145892 / job M4 160632714794](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/job/160632714794) / [artefacto m4-real-browser-privacy-accessibility 17914751413](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17914751413) · intento **1** · SUCCESS · checkout `a805b9fce203eff6db4b32f6d88ee3871707f29c` · SHA-256 `bfc304740a0e89f18eb446838d1645f4628e0b70eceb20e3dafcad475b08d742`.
- Corte 2026-12-26, HEAD `a805b9fce203eff6db4b32f6d88ee3871707f29c`: [Run Verificar Academia PHUMA Play 51954145892 / job M4 160632714794](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/job/160632714794) · intento 1 · SUCCESS · rama `main` · evento `push` · jobs preflight `160632535673` y verificar `160632714970` en éxito.
- [Artefacto m4-real-browser-privacy-accessibility 17914751413](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17914751413) · SHA-256 `bfc304740a0e89f18eb446838d1645f4628e0b70eceb20e3dafcad475b08d742`, no expirado. [Artefacto m0-auditoria 17914454190](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17914454190) · SHA-256 `9f96fb01a98b49862dae3ea836863cbe9e58f0eb048c956a3d296fd882db9996`. [Artefacto m0-inventario 17915096028](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17915096028) · SHA-256 `044813f9e29027a220759479663b589105d93aed910a4b10146511c2b0a6bf2b`. [Artefacto phuma-rdg-incremental-work-queue 17914089151](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17914089151) · SHA-256 `3a6981acad57bff35f99b875c0bf71eeb00045f4b48a23d27f595a81cae51282`. [Artefacto stem-policy-drift 17914850760](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145892/artifacts/17914850760) · SHA-256 `3fe9c38dadd118e55d6c3a4565b7ebbcf65bbda99c917abc32dfedf35c19cb3a`.
- [Run Auditoría STEM horaria 51954145883 / job test 160632536111](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145883/job/160632536111) · intento 1 · SUCCESS · job audit `160632710259`; ejecuta 59 pruebas y publica la observación local; sin artefactos. [Run Auditoría STEM horaria 51954145883 / job audit 160632710259](https://github.com/c2melendez/desafio-gramatical/actions/runs/51954145883/job/160632710259) · SUCCESS.
- [Run Revisión docente - GitHub Pages 51955203803](https://github.com/c2melendez/desafio-gramatical/actions/runs/51955203803) · SUCCESS · evento `workflow_run` sobre `a805b9fc`.
- Estos recibos documentan el corte y la CI del commit de docs; no conceden PASS, REUSE ni adjudicación. El commit que publica esta ficha y la observación STEM-12 se anota en una sección posterior tras su CI.

## Recibos E1 del commit que publica el observador (2026-12-26)

- Recibo E1: [Run 51959895875 / job M4 160650708426](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875/job/160650708426) / [artefacto m4-real-browser-privacy-accessibility 17916732136](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875/artifacts/17916732136) · intento **1** · SUCCESS · rama `main` · checkout `e710e486cace76d6f623fb5011f122c3ca044f75` · SHA-256 `a23ef763a14a534590daf4f5a62aba0eddca05a14e0e41666a5efd413570095b`.
- Run Verificar Academia PHUMA Play [51959895875](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875): SUCCESS, intento 1, evento `push`; jobs preflight `160650533767`, M4 `160650708426` y verificar `160650708485`, en éxito. [Artefacto m0-auditoria 17917210884](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875/artifacts/17917210884) · SHA-256 `cfeef7e585f54c2cd566271ac4719a89836310cc23e402a563b2bfd0323df764`. [Artefacto m0-inventario 17916946224](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875/artifacts/17916946224) · SHA-256 `0b93d8cfd30b201d09a363410030d532f99e60f3b9930ceea1c149294c2e4f69`. [Artefacto phuma-rdg-incremental-work-queue 17916582688](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895875/artifacts/17916582688) · SHA-256 `1a26012fb9872e555e076435c87213358429ce31098ebd20bf47720aaa70e4bc`.
- [Run Auditoría STEM horaria 51959895893 / job test 160650534016](https://github.com/c2melendez/desafio-gramatical/actions/runs/51959895893/job/160650534016) · intento 1 · SUCCESS · evento `push` · job audit `160650615306`; ejecuta 63 pruebas, publica la observación local STEM-12 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51960659732](https://github.com/c2melendez/desafio-gramatical/actions/runs/51960659732) · SUCCESS · evento `workflow_run` sobre `e710e486`.
- Estos recibos documentan CI sobre el commit del observador; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE.

## Recibos E1 del commit de anotación (2026-12-26)

- Recibo E1: [Run 51961133351 / job M4 160654667292](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133351/job/160654667292) / [artefacto m4-real-browser-privacy-accessibility 17917097198](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133351/artifacts/17917097198) · intento **1** · SUCCESS · rama `main` · checkout `6aca7c6951e410892b1256b66d783e0e39af598d` · SHA-256 `89b5bdb335a25d8be279251f814238fa676b76409a3bc7213cb2a09535a5abf4`.
- Run Verificar Academia PHUMA Play [51961133351](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133351): SUCCESS, intento 1, evento `push`; jobs preflight `160654431499`, M4 `160654667292` y verificar `160654667283`, en éxito. [Artefacto m0-auditoria 17917217789](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133351/artifacts/17917217789) · SHA-256 `38c375c9d4ad46f2027c15d437f82e29dc161182072e35f6908e52fd6aef5c0d`. [Artefacto phuma-rdg-incremental-work-queue 17917660593](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133351/artifacts/17917660593) · SHA-256 `7990775c9c28e1377f380b724063e1e5451f49497ba5ca4a5024827630c4ac41`.
- [Run Auditoría STEM horaria 51961133325 / job test 160654431375](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961133325/job/160654431375) · intento 1 · SUCCESS · evento `push` · job audit `160654504030`; ejecuta 63 pruebas, publica la observación local STEM-12 y no adjunta artefactos.
- [Run Auditoría STEM horaria 51961280273 / job test 160654908539](https://github.com/c2melendez/desafio-gramatical/actions/runs/51961280273/job/160654908539) · intento 1 · SUCCESS · evento `schedule` · job audit `160654972609`; sin artefactos.
- [Run Revisión docente - GitHub Pages 51962010801](https://github.com/c2melendez/desafio-gramatical/actions/runs/51962010801) · SUCCESS · evento `workflow_run` sobre `6aca7c69`; jobs build `160657182345` y deploy `160657750462`; [artefacto github-pages 17916849110](https://github.com/c2melendez/desafio-gramatical/actions/runs/51962010801/artifacts/17916849110) · SHA-256 `468fe03388ebd7cc01497540a10cf566581621289a8c80e83093168c8ef5e508`.
- Estos recibos documentan CI sobre el commit que anota los recibos en ficha y HTML; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## Recibos E1 del commit que anota los recibos del commit de anotación (2026-12-26)

- Recibo E1: [Run 51964093440 / job M4 160663896077](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/job/160663896077) / [artefacto m4-real-browser-privacy-accessibility 17917789702](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/artifacts/17917789702) · intento **1** · SUCCESS · rama `main` · checkout `0a70f670d36bfc2ecb248434d6ac7998af381840` · SHA-256 `11c75500ebaf1ad5e1386f496d343117890b2f63d2fe76dffb4575a3dba022d0`.
- Run Verificar Academia PHUMA Play [51964093440](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440): SUCCESS, intento 1, evento `push`; jobs preflight `160663755399`, M4 `160663896077` y verificar `160663896122`, en éxito. [Artefacto m0-auditoria 17918750927](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/artifacts/17918750927) · SHA-256 `ff908252cf622ecaf220224ce8f3d091c77293130c8fb81eb2e77b862160b56a`. [Artefacto phuma-rdg-incremental-work-queue 17917469755](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/artifacts/17917469755) · SHA-256 `e3b5a5059868409245b4afcf0909c43f8203d4f643d5b20ca095ea11e2d7a3e4`. [Artefacto stem-policy-drift 17917762865](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/artifacts/17917762865) · SHA-256 `d84f2625a7f47e72f1b6f08a8026e47c7d01fbbf9030f4853e935cc00c866480`. [Artefacto m0-inventario 17918443675](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093440/artifacts/17918443675) · SHA-256 `b573f395c6ed60dd93e986108d0f06e3dda83b3066557f86a98727ae1432aa8d`.
- [Run Auditoría STEM horaria 51964093424 / job test 160663755198](https://github.com/c2melendez/desafio-gramatical/actions/runs/51964093424/job/160663755198) · intento 1 · SUCCESS · evento `push` · job audit `160663894017`; ejecuta 63 pruebas, publica la observación local STEM-12 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51965173458](https://github.com/c2melendez/desafio-gramatical/actions/runs/51965173458) · SUCCESS · evento `workflow_run` sobre `0a70f670`; jobs build `160667151590` y deploy `160667814839`; [artefacto github-pages 17918516923](https://github.com/c2melendez/desafio-gramatical/actions/runs/51965173458/artifacts/17918516923) · SHA-256 `81f31ea86ec310a4cb39f4ff3b5b49c84e6aac732d7ab3316ba418f1f2735143`.
- Estos recibos documentan CI sobre el commit que anota los recibos del commit de anotación; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## Recibos E1 del commit que anota los recibos de anotación (2026-12-26)

- Recibo E1: [Run 51966451894 / job M4 160671345513](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/job/160671345513) / [artefacto m4-real-browser-privacy-accessibility 17919625735](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/artifacts/17919625735) · intento **1** · SUCCESS · rama `main` · checkout `ad0cc91f26b7ba41d4dc8b1f73c397e161e570c2` · SHA-256 `a651d1de87f549ac322c4b491b1c114a18f18f89b9e0b674ab6abf9927453d6f`.
- Run Verificar Academia PHUMA Play [51966451894](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894): SUCCESS, intento 1, evento `push`; jobs preflight `160671196284`, M4 `160671345513` y verificar `160671345490`, en éxito. [Artefacto m0-auditoria 17919587177](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/artifacts/17919587177) · SHA-256 `6e270737016db0d182f7e521c5bb5ab32c2bf597bdb3a19751b7c6680848ce70`. [Artefacto phuma-rdg-incremental-work-queue 17919546368](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/artifacts/17919546368) · SHA-256 `970b0f7ddd5381c4c9cd925a11e099bcc34dc01f516cc30ccc9767ff80f9dc8c`. [Artefacto stem-policy-drift 17919361324](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/artifacts/17919361324) · SHA-256 `00ed688cc94537c1394248088d10b7065e4b42d0dfec9c4b38711fa9efe6aeb3`. [Artefacto m0-inventario 17919002494](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451894/artifacts/17919002494) · SHA-256 `e8399716ca666b57678d39940b52765607658caeac41d53837de587cbd4eafb2`.
- [Run Auditoría STEM horaria 51966451913 / job test 160671196382](https://github.com/c2melendez/desafio-gramatical/actions/runs/51966451913/job/160671196382) · intento 1 · SUCCESS · evento `push` · job audit `160671278578`; ejecuta 63 pruebas, publica la observación local STEM-12 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51967308545](https://github.com/c2melendez/desafio-gramatical/actions/runs/51967308545) · SUCCESS · evento `workflow_run` sobre `ad0cc91f`; jobs build `160673923724` y deploy `160674629006`; [artefacto github-pages 17919212279](https://github.com/c2melendez/desafio-gramatical/actions/runs/51967308545/artifacts/17919212279) · SHA-256 `c7e00c1065626b5e370f1388d49f61656dd2a20aeb59d523325febfa1c42969b`.
- Estos recibos documentan CI sobre el commit que anota los recibos de anotación; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H12-01 | Aislamiento de fixtures M4 | `isolated_fixtures` usa bundle temporal, puerto efímero y reporte `m4-rdg-*-evidence/report.json`; solo corre en paralelo con `nproc >= 4`, con fallback serial. | OBSERVADO |
| H12-02 | Agregador fail-closed y preservación de resultados hermanos | `audit()` imprime `M4_AUDIT_RESULT` y suma fallos; `test_qa_m0.py` ejecuta el agregador real con `cpu=2/4` y fallos controlados; exige todas las etiquetas y `exit 1`. | OBSERVADO |
| H12-03 | Detección de partición faltante | El workflow falla con `Missing isolated M4 receipt` si falta `report.json`; la prueba cubre el caso `missing` en ambos modos. | OBSERVADO |
| H12-04 | Frentes paralelos con rechazo de duplicados | `runFronts()` usa `Promise.allSettled` y rechaza `duplicate front`; `test-incremental-index.mjs` lo cubre. | OBSERVADO |
| H12-05 | Invocación en CI de la suite nativa | `qa_m0.py` ejecuta `test_qa_m0.py` en `negativos_runner`; `ci.yml` invoca el runner M0 una vez y el job M4. | OBSERVADO |
| H12-06 | Recuperación de solo particiones compatibles pendientes | Cada ejecución de M4 repite los recorridos y elimina/regenera reportes; no se observa reutilización selectiva de una partición compatible pendiente. El aislamiento evita colisiones, no evita el retrabajo. | LIMITACIÓN ABIERTA |
| H12-07 | Medición de tiempo de pared, runner acumulado, cola e inestabilidad | No hay ventanas comparables medidas; el histórico registra `wall_savings: UNKNOWN`. La observación no mide coste ni tiempo. | NO VERIFICADO / UNKNOWN |
| H12-08 | Desfase de esquema 7.11/7.8 | `continuity-v242.json` declara 7.11 y `plan.schema.json` mantiene 7.8; el observador reporta `PLAN_SCHEMA_LAG`. | REVALIDACIÓN PENDIENTE |
| H12-09 | Drift E1/E2 | El recibo histórico es de `2beeea14` y los blobs de main difieren; el recibo del corte es sobre `a805b9fc`. Renovar E1 sobre cada sucesor que cambie los instrumentos. | REVALIDACIÓN PENDIENTE |
| H12-10 | Matriz E2E ampliada advisory | `adm-e2e-matrix.yml` solo usa `delta` si coinciden blobs exactos; si no, ejecuta `full`. No es gate y no concede cobertura adicional acreditada. | OBSERVADO / ADVISORY |

## 5. Limitaciones

- El observador es estático: verifica marcadores, estructura y pruebas, no ejecuta navegadores ni el agregador.
- No se midieron tiempo de pared, runner acumulado, cola ni inestabilidad.
- La recuperación selectiva de particiones pendientes no está implementada en M4; cada ejecución repite el recorrido.
- El recibo histórico no verifica los blobs de main; la CI del corte documenta la ejecución, no el consumo de producto ni publicación.
- No se acredita estabilidad mediante repeticiones comparables.
- La matriz E2E ampliada es advisory y no sustituye M4.

## 6. Recomendaciones y estado

| Recomendación | Estado |
|---|---|
| Incorporar STEM-12 a `implementation_audit.py`, contrastar aislamiento, concurrencia, agregador, frentes y pruebas nativas. | CORREGIDA_CANDIDATA; observación local sin ausencias; pendiente CI del commit que la publica |
| Hacer explícito el rechazo de duplicados y la preservación de hermanos en la observación y las pruebas. | CORREGIDA_CANDIDATA; pruebas unitarias y CI del corte sin ausencias (run 51954145883) |
| Renovar E1 sobre el HEAD sucesor cuando cambien los instrumentos. | PARCIAL: recibos del corte sobre `a805b9fc` (run 51954145892, M4 160632714794, artefacto 17914751413), del observador `e710e486` (run 51959895875) y del commit de anotación `6aca7c69` (run 51961133351) del commit que anota esos recibos `0a70f670` (run 51964093440) y del commit que anota los recibos de anotación `ad0cc91f` (run 51966451894); los recibos del nuevo commit de publicación quedan pendientes de CI |
| Mantener fallback serial si `nproc < 4` y fallback amplio en la matriz advisory. | VIGENTE COMO LÍMITE |
| Añadir recuperación de solo particiones compatibles pendientes sin ocultar particiones ni reutilizar recibos ajenos. | PENDIENTE |
| Medir tiempo de pared, runner acumulado, cola e inestabilidad en ventanas comparables. | PENDIENTE |
| Reconciliar 7.11 con `plan.schema.json` 7.8. | ABIERTA; observador reporta `PLAN_SCHEMA_LAG` |

## Conformidad operativa transversal

- **STEM v2.2:** el mecanismo corresponde a STEM-12 y sus prerrequisitos STEM-02/04/06/07. El paralelismo conserva resultados individuales, no oculta fallos ni particiones faltantes y no adjudica semánticamente. No se dictaminan mecanismos posteriores.
- **ADM v2.2:** las pruebas y campañas paralelas no sustituyen A–H, B VERIFIED, C09 ni la decisión individual por ID. Se conserva la exclusividad de los bancos y no se transfieren reactivos, claves, PASS o aceptación desde Play. La publicación continúa bajo GitHub Pages y gates nativos.
- **UNI v6.1:** solo se toma como referencia de interoperabilidad técnica; no se importan currículos, aprobaciones humanas, laboratorios ni criterios de aceptación universitarios a ADM.
- **SCI v2.2:** no se trasladan cuotas de runners, umbrales, matrices, gates científicos ni PASS de Lite/Plus. La reutilización técnica exige evidencia y autoridad ADM propias.

## 7. Instrumentación, continuidad y dictamen

Auditor nativo: `.github/scripts/implementation_audit.py`; pruebas: `.github/scripts/test_implementation_audit.py`; workflow: `.github/workflows/stem-audit.yml`. El observador ampliado contrasta aislamiento M4, concurrencia acotada, agregador fail-closed, detección de partición faltante, `runFronts`, pruebas nativas e invocación en CI. Su salida se incorpora al cuerpo principal del auditor junto a STEM-02..11. La señal `PLAN_SCHEMA_LAG` conserva la limitación.

**Dictamen STEM-12 Play:** implementación estructural observada; vigencia E1/E2 **REVALIDACIÓN PENDIENTE**; aceptación del producto **NO CONCEDIDA**. Próxima acción: medir tiempo de pared, runner, cola e inestabilidad en ventanas comparables y añadir recuperación selectiva de particiones compatibles pendientes; reconciliar el esquema 7.11/7.8.

## Observación local STEM-12 (2026-12-26)

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgo local: `PLAN_SCHEMA_LAG` (continuidad 7.11 vs schema 7.8). No se reportan ausencias de aislamiento M4, concurrencia acotada, agregador fail-closed, detección de partición faltante, frentes paralelos, pruebas nativas ni invocación CI. Esta observación es estática: no ejecuta navegadores, no mide tiempo de pared ni coste y no concede PASS ni REUSE. La misma observación se ejecutó en CI (run 51959895893, job audit 160650615306, éxito).

<!-- stem-sync:v1 -->
## Sincronización documental · AP-12

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `57f9c7fb9cb1b8a98e8bad087299a3ed1e3413d89bc6140655394aa4c280e629`
- Acción del informe · Aislar cohorts y salidas sin ocultar fallos

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-12 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-12 · main b829d3eb · REVIEW. Δ 0. Preserve isolation and bounded workers; measure cost only if a comparable native window exists.


### ADM · AP-12 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 5 metadatos verificados, 8 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-12 · main 23243356 · REVIEW. Δ 0 cierres. Preserve isolation and bounded workers; measure cost only if a comparable native window exists.

### AP-12 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 5 metadatos y 8 huellas verificadas, 0 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-12 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 5 metadatos y 8 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-12 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-12 · 28 dic 2026 · conciliación por partición

STEM y ADM v2.2 · [main 290b9a8a](https://github.com/c2melendez/desafio-gramatical/commit/290b9a8ad75f32d71b51938552964d4f7a24d159) · [Trabajo de navegador](https://github.com/c2melendez/desafio-gramatical/actions/runs/52233584764/job/161526935585) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · `stem12_browser`.

M4 conserva nueve recorridos y 81 resultados. Se mantienen el servidor compartido y las tres pruebas aisladas. Los nueve grupos de resultados coinciden con el ZIP 18023855755. [m4-real-browser-privacy-accessibility](https://github.com/c2melendez/desafio-gramatical/actions/runs/52233584764/artifacts/18025162176).

H12-06/09 · CORREGIDA_CANDIDATA para recuperación de evidencia. El auditor comprueba 18 huellas de fuente, digest del ZIP, particiones, resultados y aserciones. Ejecutar `python3 .github/scripts/implementation_audit.py --stem12-dir DIRECTORIO` con ZIP nombrados por ID. Si falta un archivo, recuperar solo el indicado del mismo intento. Una colisión o un trabajador fallido impiden confirmar la unión. Las campañas mantienen sus controles completos.

H12-07/08 · Pendiente. Esquema 7.8 y continuidad 7.11 separados. Mantener revisión amplia 7.11 y CAS. Sin ventanas de coste comparables, sin ahorro atribuido ni PASS ni REUSE. [Recibo previo](https://github.com/c2melendez/Academia_Play/actions/runs/52232090752/artifacts/18025550170) parcial. Verificar el sucesor con STEM-02/04/06/07 y conservar los hallazgos históricos.

28-dic-2026 · Play main 5e4aca13b1c1f2d84eee929da1f2f8ac8aa4b9bf · ADM y STEM v2.2 · AP-09, AP-12 H12-07/08 y AP-15 H15-03. IP-03 #615 integrado. [CI 52346349255](https://github.com/c2melendez/desafio-gramatical/actions/runs/52346349255), M0 161902602651 ZIP 18072845423, 935 pruebas. Cola 18072776037, 17 conservados y 19 conciliados. M4 161902602591 interrumpido por NS_BINDING_ABORTED en Firefox al pasar de Sociales a Respeto. M4 161907544232 intento 2 en éxito, 18070384855 con 1428 recorridos. [Pages 52349099634](https://github.com/c2melendez/desafio-gramatical/actions/runs/52349099634/job/161911790142) rechazó M0 por intento 2 según wait-exact-ci.mjs. Conservar esa protección. Aislar cada ruta en su página, mismo contexto, origen, señales de red y errores. Control local con dos páginas y tres señales negativas. Exigir primer intento completo y marcador exacto. 7.11 REVIEW_FULL_NATIVE_SCOPE, MEASURE_AND_CONTINUE, sin altas ni ahorro estimado. C09 abierto. PAA #422 integrado y Pages 52346235434 verificado en 5fce7ea3 sin admisión de IP-01/02. Proyección de fichas pendiente.

28-dic-2026 · AP-09, AP-12 H12-07/08 y AP-15 H15-03. #616 adm/ip03-m4-aislar-navegacion 049ab489788884cec46629e798425e5fdcdc8b2f. REVERT_AND_DIAGNOSE. La navegación aislada pasó, pero [M4 161913180295](https://github.com/c2melendez/desafio-gramatical/actions/runs/52349417647/job/161913180295) detectó dependencia obsoleta de Célula en cell-r212-reviewed.ts:443. Se restaura 037ff95f53424547356a0154f5948db00427ea92 sin cambiar el contrato. Fallo de Firefox intermitente pendiente de observar. 7.11 amplio. IP-03 aceptó un job H alterado en reproducción local. Se exige correspondencia entre run y job M4 y la prueba de publicación, además del nombre del artefacto. Tres negativos nuevos y compatibilidad con los 17 registros. Verificar en CI y Pages del SHA exacto. Sin altas.

### IP-03 · AP-12 · 28-dic-2026

28-dic-2026 · ADM Play · ADM y STEM v2.2 · main dbcb7cf703658eeebc237ae5e58935774c7a79aa → adm/ip03-450-dbcb7cf7. IP-03, Juegos. [Recibo individual](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-19-receipt.json) y [M4](https://github.com/c2melendez/desafio-gramatical/actions/runs/52352454715/job/161923544237). H12-07/08 y H15-03 de #616: job y run ligados, CI y [marcador](https://github.com/c2melendez/desafio-gramatical/actions/runs/52353814423/job/161929346260) correctos en este SHA. Mantener negativos de identidad y observar intermitencia Firefox, sin cierre global. SHA256 en recibo y dependencias del contrato R2 por ID. REVISIÓN AMPLIA 7.11 por grafo incompleto, sin trasladar PASS. Cola 18074981704: 17 vigentes y 19 en revisión → 36 en el índice local tras 152 elecciones. Inventario 450/450 cotejado contra Pages y 1312 entradas PAA 5fce7ea3 por ID y estímulo normalizado, sin colisiones exactas. Sin inferir ausencia de paráfrasis. SAC Play COMPLETE_COHORT, MEASURE_AND_CONTINUE. PAA INVESTIGATE pertenece a Operaciones. [Coordinador](https://github.com/c2melendez/Academia_Play/actions/runs/52334974845/artifacts/18067755711) 8dbfbbaf: 75 pares únicos, PLAY f4467765 y SIM 67a9b10d anteriores. No cubre este recibo. Tiempo académico, coste, ahorro y tasa comparables UNKNOWN. Verificar cola integrada, conservar activos y sincronizar por stem_sync.py cuando el corte común lo permita.

### AP-12 · R244 · M1

ADM Play · 28-dic-2026 · ADM/STEM v2.2 · adm/ip03-450-dbcb7cf7 desde f5d7dacf22964c8a96fa147ac99cae59f1f1f65f (#617). AP-11/12/15. SAC RECOVER_EVIDENCE. 141 en cola local y 309 candidatos fuera de selección. R188: 150 de Clasificar, 450 afirmaciones. R214: 36 bases de Construir más 9 semillas recompuestas hasta 150 con descarte. Quiz: 9 semillas, misma síntesis para proteger las 105 combinaciones. G por operación y estímulo normalizado sin colisiones exactas frente a 1312 filas PAA 5fce7ea3. H pendiente de idea-r244.json del M4 de Chromium, solo candidato en la ruta aislada. E y F por fuente y nivel. H15-03: en vez de repetir una revisión de 19, buildBatches(450) agrupa 309 por modalidad y nivel en 9 grupos. [Revisión](../certification/rdg/main-idea-r244.mjs) y [pruebas](../certification/rdg/test-main-idea-r244.mjs). B sin tomar la clave: 7 ambigüedades de anclas en Construir a 0 tras separar el boletín de feria y el de lluvia y precisar la función documental. 309 mutantes rechazados. 7.11 amplio por dependencia de instrumento e interfaz. Sin transferencia de PASS, sin tiempos activos comparables. Antes de adjudicar comparar la evidencia de M4 por ID y huella, confirmar entrega y verificar admisión en main. Coordinador 8dbfbbaf anterior, sincronización externa pendiente.

**Hallazgo · STEM-12 · Juegos R244** 28-dic-2026 · ADM Play · ADM y STEM v2.2 · main 705bb9e00155679861b2a827580dfa8ffc3b46bb → adm/ip-r244-activar-309. H-04-03 / H15-03 / H12-07/08. [CI #617](https://github.com/c2melendez/desafio-gramatical/actions/runs/52365905012) verificó la corrección de carga de M0 y M4 en 07f325fff609bdd1a3b6d268c637a8cca0f214b6, mismo árbol 2689c3ae672dc68a7c4e6473c6d1686c4767d041. [M1](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json) · 141 admitidos (+124), 309 adjudicables en 9 grupos con B por estímulo y H por ID (618 perfiles y 3372 rutas), sin PASS adicional. C09 abierto. PAA 5fce7ea3, 1312 entradas sin colisión exacta. 7.11 amplio por cambio de proveedor, conservar la selección y contrastar de nuevo CI, M4 y Pages de main antes de M2. MEASURE_AND_CONTINUE, sin ventana de coste ni ritmo activo comparable. Coordinador 8dbfbbaf, 75 pares, recibo 18067755711 anterior. Pendiente proyección del escritor programado y contraste SAC, sin REUSE.

### AP-12 · Idea principal · M2 · 28-dic-2026

Dos perfiles de Chromium por ID. Sin equivalencia con dispositivo físico. [Recibo por ID](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json) · [Índice](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_ip244_m2_23b8adc7

28-dic-2026 · ADM Play · Idea principal · ADM/STEM v2.2 en Academia_Play 8dbfbbaf. Desde main 23b8adc7014503aa7edceafe5e182ef8892569d3 (#618), escritor adm/ip-r244-m2-23b8adc7. H-04-03 / H-05-04 / H12-07/08 / H15-03. La cola 18080636725 tenía 141 vigentes y 309 fuera de selección. RECOVER_EVIDENCE recuperó el escritor #618. La CI 52367770691 falló en estado_y_contratos. El manifiesto apuntaba a reading.ts 2d1bfda2. Corrección 38ab5cbe, blob 53f21e49 y proveedor R244 fijados. scripts/check_m0_contract_lock.py falló antes y pasó después con 19 archivos y cuatro pruebas negativas. CI 52371444940 superada. [CI de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52372771393) job 161993247640, M4 161993247590 artefacto 18081474572, cola 18081354990. [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52374795936) build 161999950392, deploy 162000939713, paquete 18083611552 y marcador exacto. Comparación de 3150 posiciones frente a 705bb9e0. Solo cambiaron las 309 previstas. 7.11 REVIEW_FULL_NATIVE_SCOPE por proveedor, selección y lector. MEASURE_AND_CONTINUE, nueve grupos, 3372 recorridos, 309 expedientes y decisiones individuales, 141 preservados. R244 amplía la comprobación de IP-03 a las operaciones IP-01 e IP-02 de Construir y Clasificar. Pruebas de compatibilidad, ambigüedad, mutantes y rechazo de recibos alterados en test-main-idea-r244.mjs. C09 abierto. Sin traslado a PAA 5fce7ea3, sin E2/E3 ni coste, tiempo activo o ahorro comparables. El índice de Idea principal tardó 5777 ms en la cola de 23b8adc7. El coordinador 18068075016 solo cubre cinco ejecuciones anteriores de Play, una fallida. El corte transversal 18067755711 observa f4467765 y 67a9b10d. La proyección automática posterior de fichas está pendiente. Recuperar la cola integrada y comprobar 450 vigentes y cero pendientes antes de contar la integración de M2.

### Lectura crítica · M1 · STEM-12

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-12 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-12 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-12 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-12 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-12 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-12 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-12 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)
