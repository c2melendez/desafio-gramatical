# STEM-04 · Ejecución proporcional · Play

**Parcial · 24 de diciembre de 2026**
Corte de main `bb8b1ab0a67880d51c3421b539e2f127566c756c` (CI del corte en éxito; observación STEM-04 empujada en este corte).

El verificador independiente confirmó **31 de 31 obligaciones** de M0, 29 ejecutadas y dos compartidas, sin omisiones ni fallos. Ocho pruebas del observador de solapamiento pasaron. Para repetir la comprobación desde el ZIP extraído, ejecutar `python scripts/verify_m0_report.py --report m0-evidence.json --sha c174f978e12b5db6a96597c8c9fb95c5cf0951f7 --require-closure`. Un comando repetido exige cotejar entradas y efectos antes de eliminarlo. No se atribuye ahorro temporal.

## Recibos verificados

- [m0-auditoria · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17708538893](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17708538893) · SHA-256 `e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`

Observación técnica sin nuevos PASS, autorización de REUSE ni publicación.

## Auditoría independiente STEM-04 · corte 2026-12-24 · Play

**Alcance:** ejecución nativa proporcional dentro de M0 y su verificación independiente. Contrasta índice STEM, huellas de fuente y dependencias, planificador 7.11, consumidores y recibos. Es diagnóstico de trazabilidad: no concede PASS de producto, REUSE ni publicación.

### Alcance real implementado

- **Runner M0 nativo.** `scripts/qa_m0.py` (blob `03532a5bfa15789aab7f4f58c00ec8a091a42c65`) ejecuta 31 obligaciones requeridas y escribe un informe versión 3 con SHA del checkout y estado del árbol. Define dos pares compartidos: `regresion_suite_existente`/`regresion_y_funcional` (`bun run test`) y `mutaciones_m0_integracion_y_progreso`/`mutacion_critica` (script de mutantes). El alias usa `shared_execution_from`, `seconds=0`, el mismo comando y estado, y no repite la ejecución. La suite completa usa un presupuesto de 420 s; el resto, 120 s. Rechaza un destino de informe ya ocupado antes de gastar la suite.
- **Verificador independiente.** `scripts/verify_m0_report.py` (blob `0a622e36234657aa3b82161676d832f0f84da13f`) declara `REQUIRED` con 31 obligaciones, exige tipo y código correctos para cada PASS, rechaza etapas duplicadas, SHA distinto, referencia compartida mal formada o encadenada, y exige `closure_ready` con `--require-closure`. Pruebas nativas: `scripts/test_qa_m0.py` (blob `dc8c842e35794d3cfd1ed2b85aa6921b9411fcbf`) y `scripts/test_verify_m0_report.py` (blob `30d86498b616c027d552bd3860edb79d9455ab5b`).
- **Reutilización dentro del mismo run.** `scripts/m0-checked-inputs.mjs` (blob `568b945faf58b94da020e409e9b745405cf23b60`) calcula una huella de entradas reales (bytes, modos, HEAD, Node) y exporta el objeto comprobado solo si la huella anterior y posterior coincide. `.github/workflows/ci.yml` (blob `1e72cab4f95179f7b9e89c27fb13458e2a293a95`) invoca `python3 scripts/qa_m0.py --output m0-evidence.json` una sola vez. Los consumidores publican `M0_REPORT_REUSE` cuando consumen el objeto verificado en el mismo run y `M0_REPORT_FALLBACK` cuando ejecutan el diagnóstico fresco.
- **Observador de solapamiento M0.** `scripts/audit_stem_m0_overlap.py` (blob `6cad16cabeadb007472a6de84859e832e2a11e7b`) ya audita los pares compartidos; se documenta en [STEM-03](STEM-03.md). No mide solapamiento entre workflows distintos.
- **Sin observador de solapamiento entre workflows.** No hay instrumento ADM que mida pasos repetidos entre `ci.yml`, `stem-audit.yml` y `pages-docente.yml`.

### Trazabilidad, huellas, dependencias y planificador 7.11

| Archivo (E2 de main) | Blob SHA | Recibo |
|---|---|---|
| `scripts/qa_m0.py` | `03532a5bfa15789aab7f4f58c00ec8a091a42c65` | E1=17708538893 |
| `scripts/verify_m0_report.py` | `0a622e36234657aa3b82161676d832f0f84da13f` | E1=17708538893 |
| `scripts/m0-checked-inputs.mjs` | `568b945faf58b94da020e409e9b745405cf23b60` | E1=17708538893 |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` | E1=17708538893 |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` | E1=17708538893 |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` | E1=17708538893 |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` | E1=17708538893 |

- Los siete blobs de main coinciden con el checkout E1 `c174f978e12b5db6a96597c8c9fb95c5cf0951f7` del recibo de la ficha. La evidencia de ejecución se conserva, pero el recibo no es del HEAD actual.
- Continuidad `criteria_revision: 7.11` frente a `plan.schema.json` con `schema_version: 7.8`: desfase ya registrado en STEM-02 y STEM-11.
- El planificador 7.11 `qa/certification/rdg/criterion-impact.mjs` no menciona STEM-04, M0, `m0-evidence` ni `m0-auditoria`. No vincula los recibos de ejecución nativa.
- La matriz `qa/certification/stem-adm-matrix-2026-12-16.json` (blob `47deff1bce7670c753c1b7eac860ca70be5b2d28`) declara STEM-04 `IMPLEMENTADO / VIGENTE` con el E1 histórico `49805723249`, no con este HEAD.

### Recibos contrastados

- **Recibo E1 de la ficha.** Run `51444371861`, job `verificar` `158969963364` en éxito, checkout `c174f978e12b5db6a96597c8c9fb95c5cf0951f7`, evento `push`, intento 1; artefacto `m0-auditoria` `17708538893` no expirado con digest `sha256:e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`, igual al declarado.
- **CI del corte.** Sobre la punta `bb8b1ab0`: `Auditoría STEM horaria` run `51662888914` en éxito (pruebas job `159696202588`, auditor `159696305889`) y `Verificar Academia PHUMA Play` run `51662888834` en éxito (preflight `159696201712`, M4 navegador `159696440895`, verificar `159696440907`). Son ejecuciones del corte documental; no conceden PASS ni REUSE. La observación local STEM-04 ya tiene ejecución CI propia en este corte.

### Hallazgos

- **H-04-01 · Ejecución nativa proporcional observada.** Runner M0 de 31 obligaciones con 29 ejecuciones reales y dos pares compartidos; verificador independiente que exige 31/31; reutilización acotada al mismo run con fallback. Estado: **OBSERVADO** (no equivale a PASS).
- **H-04-02 · El planificador 7.11 no vincula STEM-04.** `criterion-impact.mjs` no referencia ejecución nativa ni el recibo M0; la matriz se apoya en el E1 histórico. Estado: **ABIERTA**.
- **H-04-03 · Desfase de esquema 7.11/7.8.** Continuidad 7.11 y `plan.schema.json` 7.8 conviven; ya registrado en STEM-02 y STEM-11. Estado: **ABIERTA**.
- **H-04-04 · Recibo E1 no es del HEAD.** El E1 es de `c174f978`; las huellas E2 de los siete archivos coinciden con main, pero no hay recibo E1 del HEAD `bb8b1ab0`. Estado: **REVALIDACIÓN PENDIENTE**.
- **H-04-05 · Solapamiento entre workflows sin medición.** Heredado de H-03-01; no hay instrumento ADM que mida pasos repetidos entre workflows. Estado: **ABIERTA** (ya registrado; no es regresión).
- **H-04-06 · Corte y recibo desactualizados en la ficha.** La ficha citaba corte `c174f978` y recibos del 23 de diciembre. Estado: **CORREGIDA** en esta actualización a `bb8b1ab0`, con CI del corte en éxito y recibo E1 contrastado.

### Limitaciones y actualización de los instrumentos auditores

Antes, `implementation_audit.py` verificaba metadatos de run/job/artefacto y huellas E2 declaradas, pero no contrastaba el runner M0, el verificador de 31 obligaciones, la invocación única en CI, la reutilización con fallback, la prueba nativa ni el vínculo STEM-04 en el planificador 7.11. Un recibo válido podía quedar `VERIFIED_METADATA` sin mostrar estas brechas.

Ahora `implementation_audit.py` emite una **Observación local STEM-04** cuando el checkout incluye `scripts/qa_m0.py`, `scripts/verify_m0_report.py`, `scripts/m0-checked-inputs.mjs`, `.github/workflows/ci.yml`, `qa/certification/rdg/criterion-impact.mjs`, `qa/certification/rdg/continuity-v242.json` y `qa/certification/rdg/plan.schema.json`. Detecta checkout incompleto, runner ausente, verificador ausente, invocación de CI ausente o duplicada, guardia de reutilización ausente, par compartido no único, contador distinto de 31, planificador sin vínculo STEM-04 y desfase de esquema. Separa implementación observada, vigencia de evidencia y aceptación de producto (`NOT_GRANTED`); no concede PASS ni REUSE.

**Pruebas locales:** `test_implementation_audit.py` **54/54 OK**. Las pruebas nuevas cubren alcance sin aceptación, detección de controles ausentes, observación completa sin hallazgos y checkout incompleto sin resultado limpio. La observación local real devuelve: implementación observada `True`; hallazgos `PLANNER_NO_STEM04_BINDING` y `PLAN_SCHEMA_LAG`; vigencia `REVALIDACION_PENDIENTE`; aceptación `NOT_GRANTED`.

### Recomendaciones y estado

- **R-04-01 — Actualizar corte y recibos de la ficha.** Estado: **CUMPLIDA** con esta entrada; sin conceder PASS ni REUSE.
- **R-04-02 — Incorporar la observación STEM-04 al auditor con pruebas positivas y negativas.** Estado: **CUMPLIDA** (54/54 en local; CI del corte en éxito).
- **R-04-03 — Renovar un E1 del HEAD actual con run, job, artefacto `m0-auditoria` y digest verificables.** Estado: **PENDIENTE**.
- **R-04-04 — Vincular los recibos STEM-04 al planificador 7.11 o declarar formalmente su exclusión de alcance.** Estado: **PENDIENTE**.
- **R-04-05 — Reconciliar 7.11/7.8 en esquema, ensamblador y lectores con migración y pruebas.** Estado: **PENDIENTE**.
- **R-04-06 — Extender el observador de solapamiento a pasos repetidos entre workflows, sin crear ledger paralelo.** Estado: **PENDIENTE** (heredada de R-03-03).
- **R-04-07 — Mantener las 31 obligaciones, las 29 ejecuciones, el fallback y no atribuir ahorro temporal.** Estado: **VIGENTE como límite de alcance**.
- **R-04-08 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** ejecución nativa proporcional observada en Play con verificador independiente y reutilización acotada; el vínculo 7.11 y la renovación del recibo al HEAD siguen pendientes. Estado de auditoría: **REVIEW localizado / revalidación pendiente**. No se revoca el cierre histórico de la matriz ni se concede PASS.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-04

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · REVALIDACIÓN PENDIENTE
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Conservar ejecución nativa y recibos del corte previo. No omitir controles por coincidencia de comando.
- Huella de la entrada local · `fce8b68952b09445894317eca987de2ac0bbff205e17dd686dbe377b02104852`
- Acción del informe · Verificar obligaciones preservadas, resultado primario y checkout

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-04 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-04 · main b829d3eb · REVIEW. Δ 0. Conservar ejecución M0 y cobertura. Pendiente medición de solapamiento entre workflows.


### ADM · AP-04 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 1 metadatos verificados, 7 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia REVALIDACIÓN PENDIENTE en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-04 · main 23243356 · REVIEW. Δ 0 cierres. Conservar ejecución M0 y cobertura. Pendiente medición de solapamiento entre workflows.

### AP-04 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 1 metadatos y 7 huellas verificadas, 0 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-04 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 1 metadatos y 7 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-04 · eeb5a056 · Conservar ejecución nativa y recibos del corte previo. No omitir controles por coincidencia de comando.

### AP-04 · 27-dic-2026 · ejecución nativa ADM

Main `2c5560efd5e0c5ce8bb41aaf94fb809edee87203` · STEM y ADM v2.2 · Academia_Play 8a9a8934 · [índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_04_2c5560ef.

H-04-01/04/06 · R-04-01/03. 31 obligaciones, 29 ejecuciones y dos referencias compartidas con verificación independiente. El intento 2 recuperó M4. El ZIP de M0 se produjo antes del reintento. Para procedencia sin mezclar intentos se conserva además el productor de 658c7bd8. El [ZIP de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52141801297/artifacts/17989487133) conserva el informe original de M0. La matriz registra su digest y separa la recuperación de M4.

[M0 · 161221090132](https://github.com/c2melendez/desafio-gramatical/actions/runs/52138268130/job/161221090132) · [ZIP 17987873436](https://github.com/c2melendez/desafio-gramatical/actions/runs/52138268130/artifacts/17987873436) · SHA-256 `9fe4a35090d074db2d575aeef5636ba656a32dd5b1e517f5e9ce126b75f67cd3`

| Fuente previa al cambio | Blob SHA | Recibo |
|---|---|---|
| `scripts/qa_m0.py` | `03532a5bfa15789aab7f4f58c00ec8a091a42c65` | E1=17987873436 |
| `scripts/verify_m0_report.py` | `0a622e36234657aa3b82161676d832f0f84da13f` | E1=17987873436 |
| `scripts/m0-checked-inputs.mjs` | `568b945faf58b94da020e409e9b745405cf23b60` | E1=17987873436 |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` | E1=17987873436 |
| `qa/certification/rdg/criterion-impact.mjs` | `7382e080cc22bd5b50bb7b5c8ab20b748f8645b0` | E1=17987873436 |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` | E1=17987873436 |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` | E1=17987873436 |
| `scripts/test_qa_m0.py` | `dc8c842e35794d3cfd1ed2b85aa6921b9411fcbf` | E1=17987873436 |
| `scripts/test_verify_m0_report.py` | `30d86498b616c027d552bd3860edb79d9455ab5b` | E1=17987873436 |

H-04-02 · R-04-02/04 · El auditor aceptaba una mención de M0 sin consumo. Ahora contrasta el productor, su artefacto y la referencia explícita de cada huella. La cola registra el informe de su propio checkout. Sin informe válido, la decisión es REVIEW_FULL_NATIVE_SCOPE. Las pruebas de `qa/certification/rdg/test-incremental-index.mjs` y `.github/scripts/test_implementation_audit.py` cambian el SHA, el productor, las etapas o su origen. Corrección candidata hasta comprobar la ejecución integrada.

H-04-03 · R-04-05 · Sin ahorro causal medido. Revalidar ante cambios del contrato, productor o pruebas. El esquema de plan 7.8 no sustituye los criterios 7.11. H-04-05 · R-04-06 · conservar la medición por pareja de [STEM-03](STEM-03.md) y sus dos obligaciones. Sin traslado entre consumidores. SAC sin ventanas comparables para medir ahorro. Δ 0 ID. Sin PASS, REUSE ni publicación de producto.

**Próxima acción** AP-04 · Comprobar en contract QA la huella del informe M0 en la cola de main, el ZIP nativo y los controles de mutación. Si difieren, revisar el alcance completo. Consultar el [consolidado](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/stem/Auditoria-STEM-UNI-ADM-SCI.html) para el cierre transversal posterior a esta revisión.

### AP-04 · 27-dic-2026 · 12:02 Honduras · verificación integrada

**IMPLEMENTADO — VIGENTE** en main `44bdc40af1e5bb6df5dd760c81dbc5383f0d7e17`. El [informe de Academia_Play](https://github.com/c2melendez/Academia_Play/actions/runs/52148880414/artifacts/17991487220) en 9455d14c confirmó el contrato y los dos controles. Sin rutas pendientes para AP-04.

[M0 integrado](https://github.com/c2melendez/desafio-gramatical/actions/runs/52146924981/job/161248816820) · [ZIP 17991501618](https://github.com/c2melendez/desafio-gramatical/actions/runs/52146924981/artifacts/17991501618) · SHA-256 `c55b61457f27771eb43132112cffa2ae51ed68723bf8be146e28239479266c55`

H-04-01/02/04/06 y R-04-01 a 04 verificados en el alcance. La [cola 7.11](https://github.com/c2melendez/desafio-gramatical/actions/runs/52146924981/artifacts/17990314625) y el ZIP coinciden en la huella del informe. Se conservan 2.329 ID, 31 obligaciones y 29 ejecuciones. H-04-03/05 y R-04-05/06 mantienen la distinción de versiones y el control entre workflows. Sin nuevos PASS ni REUSE.

**Próxima acción** AP-04 · Revisar si cambia el ejecutor, sus entradas o el contrato. Conservar el control amplio ante evidencia incompleta y esperar la proyección programada de la ficha.

28-dic-2026 · ADM Play IP-03 · H15-03 / H-04-03 / H-05-04 · #615 adm/run-20261228-ip03-admitir-19 a08de8b36d7aef0afe5383c0053c45cf6e9b43bb, checkout 309d0065c91527d9d56093c484d2a18288be48d0. ADM/STEM v2.2 8dbfbbaf. [CI 52341282482](https://github.com/c2melendez/desafio-gramatical/actions/runs/52341282482) preflight 161884990636 y C02 superados. Cola 18068089801 y M4 18069667644 cotejados por ID y huella. 17 conservados, 19 REVIEW de 36. prepareIdea completa 19 expedientes 7.11, independentMeaning resuelve 19 sin clave, 19 negativos, 152 elecciones dentro de 1428. 14 pruebas locales. Plan UNI 0078c94b, tres perfiles por inspectPlan. PAA 67a9b10d, 1042 y 270 sin identidad exacta por pasaje, opción o ID. El job 161885284974 falló en lectura-quiz y la matriz 18069008517 en los tres niveles. Los dos recorridos buscaban botones antes de confirmar A/B/C. Se corrige la interacción sin saltar rondas. M0 161885284858 bloqueado, log no recuperable. R-04-05 · observeNativeM0 conserva diagnóstico acotado de fallos en cola, no cambia la decisión amplia. Positivo, negativo y compatibilidad en test-incremental-index.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. MEASURE_AND_CONTINUE sin coste comparable. Recuperar CI, M0 y M4 antes de integrar. Pages y adjudicación pendientes. Cero altas, C09 abierto, proyección de fichas pendiente.

28-dic-2026 · AP-04 H-04-03 y AP-15 H15-03 · #615 aaea6513df9e21f61959017819eabc2599e4e9ab, checkout 523ca720e047c0c2cf1004b543a0eef284ab527a. [CI 52343347519](https://github.com/c2melendez/desafio-gramatical/actions/runs/52343347519), M4 161892384298 en éxito, 18070946042 con 1428 recorridos, 152 para 19 ID. Matriz 18069697887, 30/30 rondas de Idea principal. Cola 18070577027, 7.11 REVIEW_FULL_NATIVE_SCOPE. R-04-05 localizó dos fallos de M0 en 161892384500. Estado y contratos reproducido y corregido, 18 archivos verificados, cuatro pruebas y dos mutaciones. Ajuste de la prueba UI para confirmar cada fuente antes de la síntesis. 3150 posiciones cotejadas, mismas claves posicionales. Cambian 19 bases y 105 derivados. Inventario regenerado localmente (ec5b5866, copia parcial de las fuentes del PR), 450 ID, 433 sin admitir, 19 seleccionados y 414 fuera de selección. Ahora rechaza huellas obsoletas. 3 pruebas, 40500 registros auditados y 13/13 mutaciones M0 detectadas. PAA 67a9b10d M0 18061446932, buildPaaStimulusIndexes idéntico y stimulusIdentityIndex sin cruces exactos de los 150 Quiz con las 1042 preguntas, 270 juegos y ocho proyecciones. Permuta de control rechazada. PAA #422 integrado 5fce7ea3, verificar CI. MEASURE_AND_CONTINUE sin ventana comparable. Recuperar controles exactos sin repetir. Ninguna alta, C09 abierto.

28-dic-2026 · ADM Play · #617 adm/ip03-450-dbcb7cf7 f5d7dacf22964c8a96fa147ac99cae59f1f1f65f · H-04-03 / H15-03. [M0 bloqueado](https://github.com/c2melendez/desafio-gramatical/actions/runs/52363715981/job/161962363187), M4 161962363060 correcto, cola 18079291490. Registro completo no disponible por Transport closed. REVERT_AND_DIAGNOSE: reproducido ERR_INVALID_ARG_TYPE en main-idea-r243-remaining.mjs:10 con URL DOM desde el lector común. La carga estática añadía dependencias IP a otros consumidores. Corrección candidata: importar solo al materializar ese recibo y liberar el módulo antes del inicio CLI. El control DOM ahora carga el checkpoint, antes fallaba. Ver test-main-idea-r243-admission.mjs y la prueba de cola completa. Sin atribuirle otras causas de M0 hasta CI. 7.11 amplio. R244 se prepara en el mismo escritor del PR, no se crea otra campaña. Sin cambios de aceptación ni permiso de reutilización. Verificar ambos trabajos y cola posterior.

**Hallazgo · STEM-04 · Juegos R244** 28-dic-2026 · ADM Play · ADM y STEM v2.2 · main 705bb9e00155679861b2a827580dfa8ffc3b46bb → adm/ip-r244-activar-309. H-04-03 / H15-03 / H12-07/08. [CI #617](https://github.com/c2melendez/desafio-gramatical/actions/runs/52365905012) verificó la corrección de carga de M0 y M4 en 07f325fff609bdd1a3b6d268c637a8cca0f214b6, mismo árbol 2689c3ae672dc68a7c4e6473c6d1686c4767d041. [M1](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json) · 141 admitidos (+124), 309 adjudicables en 9 grupos con B por estímulo y H por ID (618 perfiles y 3372 rutas), sin PASS adicional. C09 abierto. PAA 5fce7ea3, 1312 entradas sin colisión exacta. 7.11 amplio por cambio de proveedor, conservar la selección y contrastar de nuevo CI, M4 y Pages de main antes de M2. MEASURE_AND_CONTINUE, sin ventana de coste ni ritmo activo comparable. Coordinador 8dbfbbaf, 75 pares, recibo 18067755711 anterior. Pendiente proyección del escritor programado y contraste SAC, sin REUSE.

### AP-04 · Idea principal · M2 · 28-dic-2026

M0 corregido y verificado en main. Mantener el manifiesto con cada cambio de proveedor. [Recibo por ID](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json) · [Índice](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_ip244_m2_23b8adc7

28-dic-2026 · ADM Play · Idea principal · ADM/STEM v2.2 en Academia_Play 8dbfbbaf. Desde main 23b8adc7014503aa7edceafe5e182ef8892569d3 (#618), escritor adm/ip-r244-m2-23b8adc7. H-04-03 / H-05-04 / H12-07/08 / H15-03. La cola 18080636725 tenía 141 vigentes y 309 fuera de selección. RECOVER_EVIDENCE recuperó el escritor #618. La CI 52367770691 falló en estado_y_contratos. El manifiesto apuntaba a reading.ts 2d1bfda2. Corrección 38ab5cbe, blob 53f21e49 y proveedor R244 fijados. scripts/check_m0_contract_lock.py falló antes y pasó después con 19 archivos y cuatro pruebas negativas. CI 52371444940 superada. [CI de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52372771393) job 161993247640, M4 161993247590 artefacto 18081474572, cola 18081354990. [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52374795936) build 161999950392, deploy 162000939713, paquete 18083611552 y marcador exacto. Comparación de 3150 posiciones frente a 705bb9e0. Solo cambiaron las 309 previstas. 7.11 REVIEW_FULL_NATIVE_SCOPE por proveedor, selección y lector. MEASURE_AND_CONTINUE, nueve grupos, 3372 recorridos, 309 expedientes y decisiones individuales, 141 preservados. R244 amplía la comprobación de IP-03 a las operaciones IP-01 e IP-02 de Construir y Clasificar. Pruebas de compatibilidad, ambigüedad, mutantes y rechazo de recibos alterados en test-main-idea-r244.mjs. C09 abierto. Sin traslado a PAA 5fce7ea3, sin E2/E3 ni coste, tiempo activo o ahorro comparables. El índice de Idea principal tardó 5777 ms en la cola de 23b8adc7. El coordinador 18068075016 solo cubre cinco ejecuciones anteriores de Play, una fallida. El corte transversal 18067755711 observa f4467765 y 67a9b10d. La proyección automática posterior de fichas está pendiente. Recuperar la cola integrada y comprobar 450 vigentes y cero pendientes antes de contar la integración de M2.

**Hallazgo · STEM-04 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-04 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-04 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-04 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-04 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-04 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-04 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)


### STEM-04 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-04 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-04 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-04 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-04 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-04 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-04 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-04 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-04 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-04 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-04 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-04 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)
