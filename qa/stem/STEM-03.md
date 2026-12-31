# STEM-03 · Identidad bilateral · Play

**Parcial · 24 de diciembre de 2026**
Corte de main `3d9dcc49eea013df901b9d4c3f28cd96da1c9496` (punta empujada con recibos CI; CI en éxito).

El [PR #387 de PAA](https://github.com/c2melendez/academia-paa-phuma/pull/387) sigue en borrador. Se distinguió la rama `72c439284606e72bb7df38dfc836b221bfe5c059` de la fusión de prueba `ca11028a4abaec22bf6e71e91d3b7e98bdda79cb`, ambas con árbol `765e6e8048ace5846875469f746dee8e270f5607`. Play exportó desde `d7752290712349c88c48d266cc5e3bc9d251f003`. Hasta el corte revisado solo cambiaron la ficha y el panel de Play.

Se reprodujeron byte por byte `play-visible.json`, `paa-stimulus-index.json`, `r54-result.json` y `preventive-result.json` con los comandos del workflow bilateral. Pasaron 16 pruebas. Play aportó 450 IDs y 750 decisiones. La muestra comparada de PAA fue de 30 ítems. Hubo cero pares materiales, una señal de expresión exacta y 77 estructurales. El índice completo de PAA contiene 1.042 preguntas y 270 juegos. Revisar 172 pares, 608 candidatos G de preguntas y 3.645 de juegos. Resolver aparte el fallo R128 antes de considerar la integración.

## Recibos verificados

- [stem03-bilateral-identity · ejecución 51444068094, trabajo 158968610860](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51444068094/job/158968610860) · [ZIP 17709891019](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51444068094/artifacts/17709891019) · SHA-256 `79b1c20dca4d620c0110ef188c378129f652284435e34b3d4ca29c59caa611d0`

Observación técnica sin nuevos PASS, autorización de REUSE ni publicación.

## Historial anterior

### STEM-03 — medición PHUMA M0
Cinco ejecuciones push exitosas congeladas en phuma-ci-observations.json: 313 s en Vitest externo, 680 s en M0 completo, 27 s en instalación/compilación de navegador. Las dos ejecuciones internas de Vitest y las dos de mutaciones críticas tienen comandos iguales; todavía no se ha verificado igualdad de entradas ni efectos intermedios. El observador lee el informe real M0, exige checkout, contrato de etapa, tiempos, salida y código de retorno, conserva los dos orígenes y reporta REVIEW/DIAGNOSE. No omite pruebas, no altera los 31 controles obligatorios ni el verificador M0. El informe se adjunta al artefacto existente. Próxima decisión: comprobar huellas efectivas y efectos de los pasos intermedios antes de permitir reutilización. No asumir que el tiempo mínimo equivale a ahorro logrado.

## STEM-04 — consolidación acotada de Vitest dentro de M0
La corrida PR #122 46109167723, job 140868609665, midió 72.606 s y 72.618 s (ambos PASS) para el mismo comando `bun run test`. Vitest configura la misma suite `src/**/*.{test,spec}.{ts,tsx}` y setup en ambos casos. Los controles intermedios lint (sin fix), auditoría de contenido, lock y calidad son validaciones, no etapas de preparación de pruebas. Se conserva la compilación previa y se evalúan ambas obligaciones en un checkpoint común posterior a estas validaciones. No se reclama igualdad de snapshots previos ni reutilización entre ejecuciones: una ejecución completa actual cubre ambas obligaciones. El informe v2 conserva 31 obligaciones, pero distingue 30 ejecuciones PASS y una referencia compartida; el verificador independiente rechaza referencia encadenada, origen inexistente o fallido como PASS, comandos diferentes, logs inventados y orden incorrecto. Vitest exterior y navegador siguen independientes; mutaciones críticas siguen duplicadas. No cambia contrato pedagógico ni se atribuye ahorro cronométrico hasta comparar ejecución real. La evidencia histórica v1 no se altera.

## Campaña dominante STEM-04 / Play — DC v2.1 (criterio operativo del propietario; activación §10 pendiente)
Objetivo persistente: ejecución nativa sin trabajo evitable y con cobertura íntegra. Base cba98d98932c96875e762b78b8589d201ac86325. Ruta crítica: recuperar CI de compilación única (48236046762 SUCCESS); consolidar exportaciones de inventario individual CE01/R222 y triaje corriente sin mezclar revisiones; verificar recibos, negativos, consumidor CI y artefactos; medir llamadas evitadas y tiempos comparables; revisar residual de preflight, recuperación granular, fallback y demás consumidores antes de cierre. No se autoriza PASS ni cierre de celda. Universo V/N global UNKNOWN; conservar 31 obligaciones M0 y controles M4. Candidato actual: exportación del objeto comprobado en mismo proceso, con huella vinculada al recibo M0 y fallback completo en checkpoint original por discrepancia/entrada sucia. Siguiente acción: comprobar CI del candidato y verificar M0_REPORT_REUSE/FALLBACK en logs, artefactos y no regresión; no cambiar objetivo por espera de CI. No modificar contenido ADM. 

SAC 48241127125 / job 148088361784: M0 y M4 SUCCESS; ambos consumidores M0_REPORT_FALLBACK, ahorro observado cero. Hipótesis: guardia de limpieza demasiado restrictiva para entradas generadas en build (log inventario advierte árbol modificado; archivo causal exacto no identificado). Cambio: comparar huellas de bytes/modos/HEAD/Node de entradas reales antes/después y en consumidor, sin excluir rutas generadas. Negativo: modificación tras captura debe forzar fallback; positivo: entrada generada estable permite consumo. Validar ambos marcadores reales y artefactos antes de integrar. Mantener STEM-04.


SAC 48246972501 / job 148107889159 (6a412ba91eede2de15d229e0c683a0bc0924c563): CI SUCCESS, ambos consumidores ejecutaron M0_REPORT_FALLBACK por discrepancia del marcador (segunda aserción de Python); 0 recorridos evitados. La ruta entre M0 y consumidores ejecuta escritores de qa/certification/evidence/batch-450.json, latest.json, item-trace.json y spanish-oracles.json (audit-450.mjs, run.mjs, traceability.mjs); el digest incluye qa y scripts, donde pruebas Python también pueden generar bytecode. No se identificó el archivo exacto que causó el mismatch. Reparación de método: consumir ambos objetos inmediatamente tras M0, antes de escritores de informes, y evitar bytecode nuevo en el job. No excluir rutas de la huella ni bajar la guardia; se mantienen los controles, exportación independiente de cobertura, cargas de artefactos, fallback completo y 31 obligaciones M0. Prueba de orden real añadida a test_qa_m0.py, negativos del recibo intactos. Comprobar ambos marcadores en CI y preservar artefactos; si persiste mismatch, localizar diferencia exacta antes de otro cambio. No inferir ahorro temporal ni cierre.


DC-06/09: 48248177600 SUCCESS; job 148111921469, checkout 8d4eb0148be04d7647484c9c1b56c3af4f2ee34d, dos M0_REPORT_REUSE reales (antes dos FALLBACK); artefactos 16258416135, 16256988691 y 16257462765 presentes. Dos recorridos evitados, ahorro temporal y efecto de producto UNKNOWN. main cambió por #358 a 043dbb305600c89d48b4d32d9e59e5f95f31dec1; seis archivos correctivos sin colisión de blobs con cambios docentes. Reconciliar en la misma rama, verificar CI del nuevo árbol. Netlify preview no requerido por main (sin protección ni rulesets), falla exit 2 en #359 y #358; causa exacta no disponible. No modificar ni desactivar checks externos, no declarar publicación docente ni cierre integral. Mantener objetivo STEM-04 hasta consumo integrado y revisión residual.


DC-06/09 — integración #359, b0cc5f97004687e3bc3e8b6304f1bb16834b1fd2, push 48267979294 SUCCESS, job 148178378556: dos M0_REPORT_REUSE reales, M0/M4/preflight SUCCESS, artefactos 16266830778, 16266601865, 16266431087, 16266835596; Pages 48268922241 SUCCESS. Cierre de reparación en ese alcance, no de celda. Residual de recuperación granular e integridad: assert de Python en consumidor puede quedar inactivo por PYTHONOPTIMIZE; artefactos previamente comprobados se subían después de numerosos pasos ajenos; una huella posterior no disponible lanzaba excepción en el productor opcional. Intervención: decisión explícita de salida, no sobrescritura de recibos, fallback conservador, conservar informes individualmente tras su propio éxito antes de escritores ajenos, preservar ejecución del hermano si falla el otro, no alterar cierre M0 ni suites. Regresiones en bloques reales y huella posterior no disponible. Verificar CI, marcadores y artefactos del nuevo SHA; no inferir ahorro temporal ni PASS. V/N UNKNOWN.

## ADM — identidad bilateral STEM-03 (2026-12-23)

El exportador R52 de Play quedó integrado en `main` por PR #559, merge commit `250570aacd51db659ed1eef6f1b8c7ed3b976b85`. El checkout actual de Play usado por el consumidor bilateral es `d7752290712349c88c48d266cc5e3bc9d251f003`; produjo 450 IDs y 750 decisiones, con identidad de estímulo, prompt, visual y estructura.

PAA continúa el mismo trabajo en PR draft #387, rama `adm/stem03-bilateral-reconciled-20261223`, head `72c439284606e72bb7df38dfc836b221bfe5c059`, sobre base `1072b4748aab71a0a8e7dfd884155e3b2c5e4dfe`. El workflow enfocado `stem03-bilateral.yml` terminó SUCCESS: run `51444068094`, job `158968610860`, checkout PAA `ca11028a4abaec22bf6e71e91d3b7e98bdda79cb`, artefacto `17709891019`, digest `sha256:79b1c20dca4d620c0110ef188c378129f652284435e34b3d4ca29c59caa611d0`.

El artefacto registra:
- PAA preguntas: 1.042 IDs, 931 estímulos distintos, 65 grupos repetidos, 172 decisiones por pares, 608 candidatos G y 195 registros con visual.
- PAA juegos: 270 IDs, 270 estímulos distintos, 0 grupos repetidos y 3.645 candidatos G; no declara visuales.
- Cotejo Play–PAA: 0 pares materiales, 0 prompts compartidos, 0 visuales compartidos, 0 candidatos G; 1 señal de expresión exacta y 77 estructurales, todas en REVIEW.
- Pantalla local PAA: 1.042 activos y 90 candidatos; 0 holds exactos, 0 IDs con señales locales y 78 candidatos sin familia mapeada.

Las pruebas positivas/negativas, los índices PAA, la exportación Play, la comparación bilateral y la pantalla preventiva fueron SUCCESS. El workflow histórico R54 conserva su contenido original; su ejecución previa falló después en la compuerta R128 (`incomplete individual admission adm-r128-operaciones-basico-0-0`), por lo que se aisló STEM-03 en un workflow dedicado en lugar de modificar esa huella histórica. El test general y STEM-05 del mismo checkout también fueron SUCCESS. La validación general y el comparador completo permanecen en FAILURE por `incomplete individual admission adm-r128-operaciones-basico-0-0` (48 fallos de validación); no es un fallo del workflow enfocado STEM-03.

**Estado:** Parcial, no PASS. PAA aún no está integrado en `main`; permanecen pendientes la revisión individual de los 172 pares, 608 candidatos G del banco, 3.645 candidatos G de juegos y 77 señales estructurales. `semantic_pass=0`, `new_pass=0`, `reuse_authorized=false`, `publication_authorized=false`. Sin publicación ni cambios de contenido, R128, A–H, claves, cupos o exclusividad.

## Auditoría independiente STEM-03 · corte 2026-12-24 · Play

**Alcance:** solapamiento y redundancia de ejecución, e identidad de estímulos entre productor Play y consumidor PAA. Contrasta índice STEM, huellas de fuente y dependencias, planificador 7.11, consumidores y recibos. Es diagnóstico de trazabilidad: no concede PASS de producto, REUSE ni publicación.

### Alcance real implementado por repositorio y consumidor

- **Play · solapamiento de comandos dentro de M0.** `scripts/audit_stem_m0_overlap.py` (blob `6cad16cabeadb007472a6de84859e832e2a11e7b`) observa el informe M0 y agrupa comandos iguales de cuatro etapas requeridas: `regresion_suite_existente`/`regresion_y_funcional` (`bun run test`) y `mutaciones_m0_integracion_y_progreso`/`mutacion_critica` (script de mutantes). Valida revisión igual al SHA, etapas únicas, comando exacto, estado, código y tiempo; acepta recibos compartidos v2/v3 solo si el origen es adyacente, tiene el mismo comando, `seconds=0`, sin stdout/stderr y el mismo estado. Devuelve `REVIEW`, `CONSOLIDATED` o `DIAGNOSE`; fija `reuse_authorized=false`, `saved_seconds=0` y cuenta ejecuciones reales. Se invoca en `.github/workflows/ci.yml` (paso de validaciones adicionales y paso de verificación independiente) y su salida `m0-stem-overlap.json` va dentro del artefacto `m0-auditoria`. El runner `scripts/qa_m0.py` (blob `03532a5bfa15789aab7f4f58c00ec8a091a42c65`, versión 3) produce los pares compartidos; `scripts/verify_m0_report.py` (blob `0a622e36234657aa3b82161676d832f0f84da13f`) rechaza referencias encadenadas, ajenas o alteradas.
- **Play · identidad de estímulos.** `scripts/phuma-pair-identity.mjs` (blob `a15692e3f6168e2968173d0d9f58142a17523631`) exporta `identityIndex` y `classifyIdentityPair`. `scripts/phuma-pair-operations-index.mjs` (blob `a91ce9f1ddc7f95a9a79aaeea64919bfd8213cc8`) consume `identityIndex` y publica `identity_screen` (corrida histórica: 450 IDs, 450 estímulos distintos, 0 grupos duplicados). Prueba nativa en `qa/certification/rdg/test-incremental-index.mjs` (blob `29626f17380044f305f4da80f2c66fb44b76daff`). No cubre rutas RDG, banco de examen ni decisión semántica.
- **PAA · identidad de estímulos.** `qa/certification/preventive-originality.mjs` (blob `a545424cf813358a5d7578d9c7e3f2af1f58b0eb`) implementa `stimulusIdentityIndex` y `classifyIdentityPair`; `scripts/phuma-pair-baseline.mjs` (blob `e84dd5e099dc062bb92fce6be19e1b260686e682`) lo consume y publica `stimulus_index_summary`. La prueba `tests/stem-adm-mechanisms.test.js` (blob `6cff49f34f890afb8fa98916d8c69831a15a3abe`) bloquea duplicado exacto y permuta de opciones, admite consolidación paramétrica G y comprueba que el índice exportado no incluye estímulos, opciones ni claves. El baseline histórico reportó 878 estímulos distintos y 65 grupos duplicados.
- **PAA · sin observador de solapamiento.** No existe en PAA un observador de comandos CI/M0 equivalente a `audit_stem_m0_overlap.py`.

### Trazabilidad, huellas, dependencias y planificador 7.11

| Elemento | Play (blob en el corte) | PAA (blob en el corte) |
|---|---|---|
| Continuidad | `qa/certification/rdg/continuity-v242.json` `3e571d86470957b40647e37a168f014a60ee10db`, `criteria_revision=7.11` | `qa/certification/current-continuity-cursor.mjs` `c9f4cb22e3e090450765f3dbbd3be7a833e882f2` |
| Planificador de impacto 7.11 | `qa/certification/rdg/criterion-impact.mjs` `99307e24202d208b83fa7f49723aa47ec99589bf` | `qa/certification/criterion-impact.mjs` `8b0a2cd03a9b3a8bfca5e1c2884f998313f30551` |
| Índice incremental | `qa/certification/rdg/incremental-index.mjs` `300c98c0a8618f053961103bcbc82422c2e02b67` | `qa/certification/incremental-index.mjs` `0b6d06c15cc2df1c020044acb96ade23e994782f` |
| Adjudicación / lotes | `qa/certification/rdg/adjudication.mjs` `b3f71ec18b2299094229e87221bb2a2013380262` | `qa/certification/production-batches.mjs` `586f4bf29052e2a2e516b7c1cd5fa1c27f5a5549` |
| Matriz STEM ADM | `qa/certification/stem-adm-matrix-2026-12-16.json` `47deff1bce7670c753c1b7eac860ca70be5b2d28` | `qa/certification/stem-adm-matrix-2026-12-16.json` `a7e99255ddb3ef838b5c525e92985c7e439ff399` |

- El planificador 7.11 de ambos repositorios no menciona ni vincula evidencia STEM-03 (identidad o solapamiento). La matriz declara STEM-03 `IMPLEMENTADO / VIGENTE` con recibos E1 históricos de Play (`49805723249`, job `153449374999`, artefacto `17003749929`, Pages `49806779919`) y de PAA (`49806947168`, job `153453455435`, artefacto `17004943496`, Pages `49809055567`); esos recibos no son de este HEAD ni de este corte.

### Recibos contrastados

- **Bilateral PAA (PR).** Run `51444068094`, intento 1, evento `pull_request`, rama `adm/stem03-bilateral-reconciled-20261223`, HEAD `72c439284606e72bb7df38dfc836b221bfe5c059`; job `identity` `158968610860` en éxito; artefacto `stem03-bilateral-identity` `17709891019` no expirado, digest `sha256:79b1c20dca4d620c0110ef188c378129f652284435e34b3d4ca29c59caa611d0` igual al declarado. Metadatos verificados; es un PR borrador (#387) sobre base `1072b474`, no una integración en `main` ni PASS.
- **CI del corte.** Sobre la punta empujada `3d9dcc49` (Play): `Auditoría STEM horaria` run `51643902436` en éxito (pruebas job `159633040553`, auditor job `159633296691`); `Verificar Academia PHUMA Play` run `51643902322` en éxito (preflight `159633040352`, M4 navegador `159633263783`, verificar `159633263790`); `Revisión docente - GitHub Pages` run `51645029168` en éxito. Sobre la punta empujada `84f9643` (PAA): `Auditoría STEM horaria` run `51643912855` en éxito (pruebas `159633075476`, stem05 `159633075687`, auditor `159633178159`); `R54 bilateral visible screen` run `51643912688` en éxito (compare `159633074227`); `Validate and build Academia PAA PHUMA` run `51643912666` en éxito (validate `159633074397`, browser-adm `159633075052`); `Revisión docente - GitHub Pages` run `51645592910` en éxito. Son ejecuciones del corte documental; no conceden PASS ni REUSE.

### Hallazgos

- **H-03-01 · Solapamiento entre workflows no medido en ADM.** El observador nativo solo analiza comandos anidados dentro de M0 (`scope: M0-nested-commands`). No hay instrumento ADM que mida pasos repetidos entre `ci.yml`, `stem-audit.yml` y `pages-docente.yml`, ni entre los workflows de PAA. `workflow_overlap.py` de Academia_Play mide capturas de Lite/Plus, no ADM. Estado: **ABIERTA**.
- **H-03-02 · El planificador 7.11 no vincula evidencia STEM-03.** `criterion-impact.mjs` de Play y PAA no referencia identidad de estímulos ni solapamiento. La matriz se apoya en recibos E1 históricos sin vínculo de dependencia al checkout actual. Estado: **ABIERTA**.
- **H-03-03 · PAA no tiene observador de redundancia CI.** Su implementación STEM-03 cubre solo identidad de estímulos. Estado: **ABIERTA**.
- **H-03-04 · Recibo bilateral en PR borrador.** El run `51444068094` pertenece al PR #387 abierto y borrador; `main` de PAA no contiene el workflow `stem03-bilateral.yml`. No es integración ni cierre. Estado: **ABIERTA** (ya registrado; no es regresión).
- **H-03-05 · Corte y recibos desactualizados en la ficha.** La ficha citaba corte `c174f978` y recibos de diciembre 16. Estado: **CORREGIDA** en esta actualización a `3d9dcc49` / `84f9643`, con recibos CI en éxito de ambas puntas.

### Limitaciones y actualización de los instrumentos auditores

Antes, `implementation_audit.py` y `stem_audit.py` verificaban metadatos de run/job/artefacto y huellas E2 declaradas, pero no contrastaban el observador de solapamiento, el consumidor del índice de identidad, su prueba ni el vínculo en el planificador 7.11. Un recibo válido podía quedar `VERIFIED_METADATA` sin mostrar estas brechas.

Ahora ambos auditores emiten una **Observación local STEM-03** cuando el checkout incluye los archivos nativos:

- Play: lee `scripts/audit_stem_m0_overlap.py`, `scripts/qa_m0.py`, `scripts/phuma-pair-operations-index.mjs`, `scripts/phuma-pair-identity.mjs`, `.github/workflows/ci.yml` y `qa/certification/rdg/criterion-impact.mjs`. Detecta checkout incompleto, observador ausente, observador no invocado o no adjuntado en CI, reutilización no deshabilitada, consumidor de identidad ausente, ausencia de vínculo STEM-03 en el planificador y ausencia de observador entre workflows.
- PAA: lee `qa/certification/preventive-originality.mjs`, `scripts/phuma-pair-baseline.mjs`, `tests/stem-adm-mechanisms.test.js` y `qa/certification/criterion-impact.mjs`. Detecta checkout incompleto, índice de identidad ausente, consumidor ausente, prueba ausente, ausencia de vínculo STEM-03 en el planificador y ausencia de observador de solapamiento.
- Separación de dimensiones: implementación observada, vigencia de evidencia y aceptación de producto (`NOT_GRANTED`). Ninguno concede PASS ni REUSE.
- Comprobación de discrepancia: las pruebas nuevas confirman que un digest de artefacto alterado, un checkout distinto o un run fallido pasan de `VERIFIED_METADATA` a `REVIEW`.

**Pruebas locales:** Play `test_audit_stem_m0_overlap.py` **8/8 OK**; `test_implementation_audit.py` **45/45 OK**. PAA `STEM-03 PAA` **1/1 OK**; `test_stem_audit.py` **45/45 OK**. La observación local real devuelve: Play, `PLANNER_NO_STEM03_BINDING` y `CROSS_WORKFLOW_OVERLAP_UNOBSERVED`; PAA, `PLANNER_NO_STEM03_BINDING` y `NO_CI_OVERLAP_OBSERVER`.

### Recomendaciones y estado

- **R-03-01 — Actualizar corte y recibos de la ficha.** Estado: **CUMPLIDA** con esta entrada; sin conceder PASS ni REUSE.
- **R-03-02 — Mantener revalidación amplia y no habilitar REUSE mientras no exista medición efectiva de solapamiento.** Estado: **PENDIENTE**.
- **R-03-03 — Extender un instrumento nativo existente para registrar solapamiento entre workflows con runs reales** (reutilizar `audit_stem_m0_overlap.py` o el observador de Academia_Play, sin omitir gates ni crear ledger paralelo). Estado: **PENDIENTE**.
- **R-03-04 — Vincular los recibos STEM-03 al planificador 7.11 o declarar formalmente su exclusión de alcance.** Estado: **PENDIENTE**.
- **R-03-05 — Integrar o descartar el PR #387 con decisión registrada; no contarlo como integración mientras siga en borrador.** Estado: **PENDIENTE**.
- **R-03-06 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** implementación real de identidad de estímulos en ambos repositorios y de observación de solapamiento M0 solo en Play; el solapamiento entre workflows y el vínculo 7.11 no están cubiertos. Estado de auditoría: **REVIEW localizado / revalidación pendiente**. No se revoca el cierre histórico de la matriz ni se concede PASS.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-03

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / PARCIAL · H-03-04 · PAA #387 integrado. El exportador R52 de Play conserva 450 ID de Operaciones. Falta cubrir otros ámbitos y vincular el planificador local. No transferir la prueba PAA.
- Huella de la entrada local · `6ee0aa31695115c7941e38143df40a6b87b6c03af7e8c916b91cb764b9b33b1d`
- Acción del informe · Adjudicar diversidad intra/interbanco y ampliar alcance

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-03 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-03 · main b829d3eb · REVIEW. Δ 0. Identidad bilateral parcial. Recuperar #387 PAA, fallos 51444068046 y 51444068315. Sin transferencia.


### ADM · AP-03 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 1 metadatos verificados, 0 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-03 · main 23243356 · REVIEW. Δ 0 cierres. Identidad bilateral parcial. Recuperar #387 PAA, fallos 51444068046 y 51444068315. Sin transferencia.

### AP-03 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 1 metadatos y 0 huellas verificadas, 0 filas REVIEW. H-03-03 · #387 recuperado. R143 fija dos scripts. Verificar corrección candidata con R54 y admisión completa. Δ 0 cierres. Sin PASS ni REUSE.

[Índice R52](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024411/artifacts/17950612761) · PAA #387 f830bd35 · R54 52047517537 y bilateral 52047517500 superados. Play R52 17950612761 y 17709891019 iguales salvo checkout. 450 ID Play, 30 PAA en Operaciones. Sin extrapolación. Verificar árbol integrado.

### AP-03 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 1 metadatos y 0 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

[Productor STEM-03](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986198/job/160935420656) · [ZIP 17951089730](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986198/artifacts/17951089730) · SHA-256 `2384027e708e126742958cbc7d6a17d705062a89158db3c7588de1e2bedb0a01`

**Próxima acción** AP-03 · eeb5a056 · H-03-04 · PAA #387 integrado. El exportador R52 de Play conserva 450 ID de Operaciones. Falta cubrir otros ámbitos y vincular el planificador local. No transferir la prueba PAA.

### AP-03 · 27-dic-2026 · ADM · main `3f5fa7a9aa8a88588872f90a56c4051b27b5f3d0`

[Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_03_3f5fa7a9 · STEM/ADM v2.2, Academia_Play d4609206. [Cola E1 de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52129913968/artifacts/17984387133) · 2329 ID. [Bilateral integrado](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52125878961/artifacts/17982319483).

CI 52125619256/161180571792 y Pages 52126432370/161182975324 en 3c4c4581 ejecutaron bun install --frozen-lockfile en entornos aislados. R52 17983958531 conserva los 450 registros del bilateral 17982319483. Conservar ambos controles. La identidad bilateral cubre Operaciones (450 Play, 30 PAA). Siguen en revisión 172 pares, 608 y 3645 candidatos G y 77 señales estructurales históricas. Sin adjudicación automática.

- H-03-01 y H-03-02 · R-03-02/03/04 · corrección candidata. La detección por nombre podía admitir un archivo vacío. El auditor coteja las fuentes y los pasos de dos jobs del mismo SHA e intento. El planificador registra ID y contenido, entorno, comando, entradas, efectos y obligación. Un resultado declarado no prueba ejecución. Una huella distinta exige REVIEW. H-03-03 de Play corresponde al observador de PAA, sin transferencia. H-03-04 y H-03-05 · R-03-01/05 resueltas en el alcance de #387 y la actualización de recibos.
- Pruebas en .github/scripts/test_implementation_audit.py, qa/certification/rdg/test-incremental-index.mjs. Cambios de ID, dependencia, SHA, intento, paso duplicado y omitido. Decisión 7.11 KEEP_DISTINCT_OBLIGATIONS. SAC sin ventanas comparables para esta pareja. Δ 0 ID. R-03-06 vigente. Sin PASS, REUSE, ahorro ni publicación autorizada.

**Próxima acción** AP-03 · Contrastar el recibo stem03 de la cola integrada, sus huellas y las dos pruebas con contract QA. Revalidar solo la pareja afectada si cambia una dependencia. Proyección programada pendiente.

### AP-03 · verificación en main · 27-dic-2026 · 10:48 Honduras

**IMPLEMENTADO** en `658c7bd8a7b7e2e4155c47250e119e7be128ceef`. [Recibo transversal](https://github.com/c2melendez/Academia_Play/actions/runs/52139704111/artifacts/17988636144) · Academia_Play 8a9a8934 · STEM y ADM v2.2. El lector confirmó los dos controles nativos y cero rutas sin revisar en esta celda. Se mantienen STEM-01 y STEM-02.

[Productor integrado](https://github.com/c2melendez/desafio-gramatical/actions/runs/52138268130/job/161221090132) · [ZIP 17987821590](https://github.com/c2melendez/desafio-gramatical/actions/runs/52138268130/artifacts/17987821590) · SHA-256 `3f8db3525668d6f309cf8b1a3133d8420e178cd6bc7cda4936781d042b58dbd3`

H-03-01/02 y R-03-03/04 · corrección verificada en el alcance medido. El planificador 7.11 vinculó 2329 ID con su contenido, sin altas ni bajas. Huella de inventario `7dab3c0f29ae38fc13599b40dd644c9878d6ae58a5e23887af4da24e8db793e9`. El auditor del push leyó la ventana previa y marcó REVIEW. Se contrastaron directamente los pasos del SHA integrado. CI 52138268130/161221090132 y Pages 52139422388/161224611059 completaron el paso 7. El [R52 integrado](https://github.com/c2melendez/desafio-gramatical/actions/runs/52138268130/artifacts/17988001055) coincide con la copia bilateral en las 750 decisiones de 450 ID. Decisión KEEP_DISTINCT_OBLIGATIONS. No se eliminan controles ni se estima ahorro. R-03-02/06 vigentes.

**Próxima acción** AP-03 · Revalidar si cambia el contrato o la pareja. Mantener aparte la revisión pedagógica de una coincidencia de expresión y 77 señales estructurales del [bilateral](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52138377972/artifacts/17987636315). Sin PASS, REUSE ni publicación de contenido. La proyección programada del bloque histórico queda pendiente.

### AP-03 · H-03-01/02 · 28 dic 2026 · ADM y STEM v2.2

Play · adm/vocabulario-450-e1-23b61626 · e2522b6288346681dee1822db715f3c71ba8a627. [G-ACTION](https://github.com/c2melendez/desafio-gramatical/actions/runs/52414233985/job/162133827253) falló. Reproducción en test-incremental-index.mjs, STEM-03. La única diferencia entre las cinco fuentes fue pages-docente.yml. [Build](https://github.com/c2melendez/desafio-gramatical/actions/runs/52414233965/job/162133580113) cotejó 450 ID y nueve estratos y rechazó una omisión. Conserva los 1.350 anteriores. Sin cambios en instalación, permisos o despliegue.

R-03-03/04 · Ajuste candidato del pin en criterion-impact.mjs, de 93d9e911 a 44f53ff8. 7.11 REVIEW → KEEP_DISTINCT_OBLIGATIONS en los 450 ID de 18098819839. Positivo, cinco mutaciones, identidad duplicada y compatibilidad R242/R252 verificados localmente. [Huellas y recibo](../certification/stem-adm-matrix-2026-12-16.json) en stem15_sac_20261228.vc_r252.pages_impact. Mantener CI y Pages separadas. Verificar integración de #623 y proyección automática. Sin REUSE ni PASS adicional.

### ADM Play · R252 · verificación integrada · 28 dic 2026

H-03-01/02 · R-03-03/04. Integración verificada. Las cinco huellas y las mutaciones de origen mantienen CI y Pages separadas.

ADM y STEM v2.2 · main 443bd2a68902c5a3eafcedb656d691db057c201b · adm/vocabulario-450-cola-443bd2a6 · 7.11 REVIEW de vigencia transversal. [Cola](https://github.com/c2melendez/desafio-gramatical/actions/runs/52416942435/artifacts/18102020859) · [continuidad y huellas](../certification/rdg/continuity-v244.json) · [rechazo de Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52419094836). M4 18102201096 y 18102066953 reproducen los 4.386 recorridos de Vocabulario de 18098832475. Conservar publicación 23b61626, verificar sucesor, C09 abierto. Proyección automática pendiente. Sin nueva acreditación de mecanismo.

### Inferencias · M2 · STEM-03

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-03

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-03 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-03 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-03 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-03 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-03 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-03 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-03 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-03 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-03 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-03 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-03 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-03 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-03 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-03 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-03 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-03 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-03 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)
