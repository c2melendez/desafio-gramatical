# STEM-02 · Oráculos independientes · ADM Play

## AP-02 · 27 dic 2026 · revisión del consumidor

[main a38dd06b](https://github.com/c2melendez/desafio-gramatical/commit/a38dd06bbead76016a6ed052f8147c30f654f406) · [STEM y ADM v2.2](https://github.com/c2melendez/Academia_Play/tree/63c218bac868119db3257ce2257c4d874cf3356a/sistema-maestro/stem/v2.2) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_02_a38dd06b.

Operaciones B conserva 450 registros individuales. El control añadido cubre cuatro expresiones inéditas y las cuatro posiciones de respuesta. Rechaza clave desplazada, estímulo cambiado y una segunda opción equivalente. [El corte anterior](https://github.com/c2melendez/Academia_Play/actions/runs/52122996020/artifacts/17981008537) conserva PARCIAL. La prueba adicional es candidata hasta verificar la integración. Colas 7.11 sin cambio de identidad (2.329 registros en siete frentes). SAC MEASURE_AND_CONTINUE. Sin PASS, REUSE ni publicación de producto.

H-05/R-01 · Se cotejaron los dos ZIP por SHA-256. La tabla histórica del 24 se vincula al productor 17792784898. H-04/R-04 · El lector ya diagnosticaba los límites del oráculo, pero asociaba las huellas al primer recibo. Se exige origen local y vínculo por artefacto para distinguir revisiones. El corte inicial tenía 1 discrepancias. Pruebas de recibo ambiguo, origen incompatible y selección exacta en .github/scripts/test_implementation_audit.py.

H-01/R-02 y H-02/R-02 mantienen separados el esquema de plan 7.8, lotes 7.9 y criterios 7.11. H-03/R-03 excluye la clave almacenada de Español como prueba de B. R-05 mantiene los límites de aceptación.

- [51646932981 · 159643347220](https://github.com/c2melendez/desafio-gramatical/actions/runs/51646932981/job/159643347220) · [ZIP 17792784898](https://github.com/c2melendez/desafio-gramatical/actions/runs/51646932981/artifacts/17792784898) · SHA-256 `b29ccbbc01a1ff26b4c6ecdd5932973acd8866824324b95c537310219d76ce67`
- [52121324730 · 161166821085](https://github.com/c2melendez/desafio-gramatical/actions/runs/52121324730/job/161166821085) · [ZIP 17981086873](https://github.com/c2melendez/desafio-gramatical/actions/runs/52121324730/artifacts/17981086873) · SHA-256 `1dd3c71d6611787810485116a609ecdd92c7f69fa313f2f90357ade2fefea9e8`

| Ruta en el checkout de partida | Blob Git | Recibo |
|---|---|---|
| `qa/certification/rdg/visible-operation-oracle.mjs` | `32e3a56a4f4fce2d96fbd9e0884e3547925c8a64` | E1=17981086873 |
| `qa/certification/rdg/operations-b-executor.mjs` | `cce73426d05ceba2439c50f954668900eeb2b5ac` | E1=17981086873 |
| `qa/certification/rdg/criterion-impact.mjs` | `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075` | E1=17981086873 |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` | E1=17981086873 |
| `src/lib/science-cell-r147-oracle.ts` | `2a68330e9bab8115ab9bd2ff040bfb2e2c238e66` | E1=17981086873 |
| `src/lib/math-operations-r41-visible-oracle.ts` | `ce93024701f028ef9f92486e3ecc042456224c59` | E1=17981086873 |
| `qa/certification/rdg/test-incremental-index.mjs` | `067ffc8e28b68c03e5522eefbf4bd8b46782904d` | E1=17981086873 |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` | E1=17981086873 |

**Estado de esta auditoría:** diagnóstico de trazabilidad, no cierre.  
**Implementación observada:** sí, en Operaciones visibles (MAT-ARIT-01) y en el oráculo R41 de estímulo visible.  
**Vigencia de evidencia:** REVALIDACIÓN PENDIENTE para promover o reutilizar el alcance en el HEAD actual.  
**Aceptación de producto:** NO CONCEDIDA. No hay PASS nuevo, REUSE, C09 ni publicación.

**Corte:** `main` `a2682ef6e899685f7e49c51df541dfde8f846683` (2026-12-24). CI de la punta empujada en éxito: `Auditoría STEM horaria` run `51646932996` (test job `159643087210`, audit job `159643332594`, 45/45 pruebas), `Verificar Academia PHUMA Play` run `51646932981` y `Revisión docente - GitHub Pages` run `51648174004`.  
**Continuidad leída antes del auditor:** `qa/certification/batch-state.json` → `rdg_continuity.current_checkpoint` = `qa/certification/rdg/continuity-v242.json`, `criteria_revision` 7.11.  
**Índice nativo:** `qa/certification/rdg/incremental-index.mjs` (blob git `300c98c0a8618f053961103bcbc82422c2e02b67`). No se creó otro índice.  
**Planificador 7.11:** `qa/certification/rdg/criterion-impact.mjs`. No se creó otro planificador.

## Tres dimensiones

| Dimensión | Resultado en este corte | Qué no demuestra |
|---|---|---|
| Implementación real | El oráculo visible reconstruye el resultado sin clave ni generador. El ejecutor B compara la clave solo después. Prueba local de esta ventana: `Calcula 2+3×4` → `14`; estímulo fuera de gramática rechazado. | No es la suite histórica 16/16 ni consumo por todos los ID. |
| Trazabilidad | Huellas git de los seis instrumentos citados en la ficha anterior coinciden con este HEAD. El contrato MAT-ARIT-01-R4 conserva sus cuatro SHA-256 de dependencia. El planificador fija SHA-256 de ejecutor, oráculo visible y R41, y coinciden. `ci.yml` no coincide con el pin primario y sí aparece como equivalencia declarada `89329a97685ba3a36ae939d5d673acba32b19c7abe50a4410cd7816a8d14f087`. | La equivalencia declarada no se reejecutó. El esquema 7.8 y la política 7.9 siguen conviviendo con 7.11. |
| Conformidad operativa | B exige oráculo independiente desde el estímulo. Eso se observa en Operaciones. Español solo comprueba que la clave almacenada sea seleccionable y lo declara. | Un recibo E1 viejo no vuelve vigente el HEAD. El auditor de metadatos, antes de esta ampliación, no veía el desfase. |

## Huellas contrastadas

| Instrumento | Ruta | Blob git en este HEAD | SHA-256 fijado por el planificador |
|---|---|---|---|
| Oráculo visible | `qa/certification/rdg/visible-operation-oracle.mjs` | `32e3a56a4f4fce2d96fbd9e0884e3547925c8a64` | `af5723c1ad1446c518f03dd4865105f302e773afbf41d27e645d3c9b6fa55e4e` MATCH |
| Ejecutor B | `qa/certification/rdg/operations-b-executor.mjs` | `cce73426d05ceba2439c50f954668900eeb2b5ac` | `6076b76d362cda33f36531fdc8c3a05ef28769c1c0dc8ced9c27962ff665e47d` MATCH |
| Planificador 7.11 | `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` | — |
| Lotes | `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` | — |
| Esquema del plan | `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` | `schema_version` const `7.8` |
| Prueba de huella 7.11 | `qa/certification/rdg/test-criterion-source-binding.mjs` | `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c` | — |
| Oráculo R41 | `src/lib/math-operations-r41-visible-oracle.ts` | `ce93024701f028ef9f92486e3ecc042456224c59` | `b3d5b6df91e62038d22e1f711589a225c15f01973c32eed329b31e67d0b3f3fb` MATCH |
| Oráculo estructural de Español | `qa/certification/spanish-oracles.mjs` | `d95b5ce66ae637c7fedee18b7a859b768825ce84` | no es oráculo semántico |

Dependencias del contrato `qa/certification/rdg/contracts/MAT-ARIT-01-R4.json` (`schema_version` 7.8): plan, `OperationsReview.tsx`, `operations.ts` y `docs/fuentes_certificacion_paa_phuma_v6.json` coinciden con el SHA-256 declarado. `batch_policy.criteria_revision` en `batch-state.json` sigue en **7.9**.

## Recibo E1 histórico (no es este HEAD)

- [CI verificar · run 49805723249 · job 153449374999](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/job/153449374999)
- [Artefacto phuma-rdg-incremental-work-queue · 17003749929](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/artifacts/17003749929) · SHA-256 `5dbacdb3038ad2ece95b1a9f8d8a593f57326e531cd8cbf97fb68530d7831ba2`
- Checkout de aquella observación: `eb6f030b092f3213c3377d6c9769204908591964`. Suite focalizada histórica `16/16`. No se repitió en este corte.

## Qué hacían los auditores antes de esta ficha

`implementation_audit.py` verificaba run/job/artefacto y el blob git declarado contra el checkout de ese run. No tenía nota de alcance STEM-02. Un resultado `VERIFIED_METADATA` / `VERIFIED_SOURCE` no detectaba el desfase 7.8/7.9/7.11 ni que `spanish-oracles.mjs` usa la clave almacenada. `stem_audit.py` de PAA tenía el mismo límite para su recibo. Esta ventana los amplía, con prueba positiva y negativa, sin ledger nuevo.

## Hallazgos

- **H-01 · PLAN_SCHEMA_LAG.** Continuidad 7.11 y `plan.schema.json` const 7.8. Estado: **ABIERTA**. No es por sí solo un defecto del oráculo visible.
- **H-02 · BATCH_POLICY_REVISION_LAG.** `batch_policy.criteria_revision` 7.9 frente a continuidad 7.11. Estado: **ABIERTA**.
- **H-03 · STORED_KEY_NOT_INDEPENDENT.** `spanish-oracles.mjs` declara que no certifica veracidad semántica y comprueba que el índice almacenado sea seleccionable. Estado: **ABIERTA** como límite de alcance. No revoca el oráculo de Operaciones.
- **H-04 · El auditor no veía H-01/H-03.** Estado: **CORREGIDA_CANDIDATA** en `.github/scripts/implementation_audit.py`. Pruebas locales `45/45` OK, incluidas positivas (desfase, clave almacenada, deriva, importación de generador) y negativas (revisiones alineadas y equivalencia declarada no se marcan como deriva). E1 de CI en la punta `a2682ef6`: run `51646932996`, job `audit` `159643332594` en éxito; el log emite la Observación local STEM-02 con `PLAN_SCHEMA_LAG`, `BATCH_POLICY_REVISION_LAG` y `STORED_KEY_NOT_INDEPENDENT`. No concede PASS.
- **H-05 · E1 histórico distinto del HEAD.** Los bytes de los oráculos de Operaciones coinciden con los pines, pero la suite no se reejecutó aquí. Estado: **REVALIDACIÓN PENDIENTE**, no regresión demostrada.

## Recomendaciones

| ID | Acción | Estado |
|---|---|---|
| R-01 | Reejecutar positivos y negativos nativos del oráculo visible y del ejecutor B en este checkout y enlazar el artefacto. | PENDIENTE |
| R-02 | Justificar con prueba de compatibilidad, sin llamar migración, la convivencia 7.8 / 7.9 / 7.11. | PENDIENTE |
| R-03 | No usar el validador estructural de Español como B VERIFIED ni como oráculo independiente. | VIGENTE como límite |
| R-04 | Conservar la detección en `implementation_audit.py` y no tratar su salida como aceptación. | CORREGIDA_CANDIDATA; E1 de CI en la punta `a2682ef6` (run `51646932996`) |
| R-05 | No conceder PASS, REUSE ni publicación por esta ficha. | VIGENTE como límite |

## Filas legibles por el auditor de recibos

El lector existente solo une run y artefacto si están en la misma línea, y solo lee huella E2 si la ruta va en la primera celda. La ficha anterior no cumplía ese formato, así que un resultado verde podía omitir STEM-02 sin decirlo.

- [verificar 153449374999](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/job/153449374999) · [artifact 17003749929](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/artifacts/17003749929) · SHA-256 `5dbacdb3038ad2ece95b1a9f8d8a593f57326e531cd8cbf97fb68530d7831ba2`

| Ruta del 24 de diciembre | Blob Git | Recibo |
|---|---|---|
| `qa/certification/rdg/visible-operation-oracle.mjs` | `32e3a56a4f4fce2d96fbd9e0884e3547925c8a64` | E1=17792784898 |
| `qa/certification/rdg/operations-b-executor.mjs` | `cce73426d05ceba2439c50f954668900eeb2b5ac` | E1=17792784898 |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` | E1=17792784898 |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` | E1=17792784898 |

Esas filas permiten comprobar metadatos del recibo histórico y el blob en aquel checkout. No convierten el desfase 7.8/7.9/7.11 en vigencia.

## Próxima acción

No producir reactivos. Recuperar o repetir la suite focalizada de oráculo en el checkout que vaya a promoverse. Mientras H-01 y H-02 sigan abiertos, el planificador 7.11 no se declara migrado de forma integral.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-02

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `8b962115e90c51fbd125d7f3bb38181469b4b00b3bee65bafc7deadbf9810de4`
- Acción del informe · Verificar negativos por ID y transferencia real

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-02 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-02 · main b829d3eb · REVIEW. Δ 0. Keep per-family key-free oracles; extend only when a new family is added.


### ADM · AP-02 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 1 metadatos verificados, 3 huellas verificadas y 1 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-02 · main 23243356 · REVIEW. Δ 0 cierres. Keep per-family key-free oracles; extend only when a new family is added.

### AP-02 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 1 metadatos y 3 huellas verificadas, 1 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-02 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 1 metadatos y 3 huellas verificadas, 1 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-02 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

**Próxima acción** AP-02 · Verificar el control «STEM-02 visible B: novel stimuli, option permutations and stale keys» en el productor integrado y comprobar la vigencia de su contrato. H-01/R-02 y H-02/R-02 mantienen separados el esquema de plan 7.8, lotes 7.9 y criterios 7.11. H-03/R-03 excluye la clave almacenada de Español como prueba de B. R-05 mantiene los límites de aceptación.

**Hallazgo · STEM-02 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-02 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-02 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-02 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-02 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-02 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-02 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-02 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-02 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-02 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-02 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-02 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-02 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-02 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-02 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-02 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-02 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)

**STEM-02 · EA · verificación de Pages**

31 dic 2026 · ADM y STEM v2.2 · Elisión y adición · c2melendez/desafio-gramatical main 9a3bbd6c2d851978cddec93083ea5f6738046090. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18311858175 · 900 registros y 4200 recorridos. Repaso y transferencia coinciden con el módulo publicado. Tres pruebas del lector. Cola de 9900 reutilizables, sin revalidaciones. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance EA. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ea_e1. El flujo del coordinador mide otro alcance y no acredita rendimiento de EA. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ea_pages_20261231](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52923687711) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52921935817).

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 20cd39ffe69f223c39c557a7aa2042ac7c24ee5a → adm/gi-m1-20cd39ff · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_m1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 1800 recorridos M4.Sin admisión. Recuperar CI, M4 y Pages. SAC MEASURE_AND_CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente. Examen deshabilitado.

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 2bf688c16111fa928d7848c32c1ae6d48bf244bd → adm/gi-e1-2bf688c1 · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_e1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 4200 recorridos M4. Corrección del conteo preliminar de M1 (1800) por las seis permutaciones de orden. #664 matriz truncada en 2492631a, restaurada y verificada en 34046cd2. M4 164173620694 Firefox NS_BINDING_ABORTED en Independencia, no reproducido en 164180706846 al repetir solo M4 sin cambios. Vigilar recurrencia. CI 53024711315 y Pages 53026557870. E1 individual. Confirmar integración y marcador sucesor. Compatibilidad M1→E1 corregida tras detectar recursión local entre lectores de huellas. Verificar ambos sentidos y negativos. SAC CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente por divergencia UN-01 fuera del alcance ADM. Conciliar en el coordinador antes de sincronizar. Examen deshabilitado.

31 dic 2026 · H14-03 / H15-03 · Generalización e integración · ADM Play · PR #665 c7ac86fa56f1788c2e22a06749bd9f79a9233669. REVIEW_FULL_NATIVE_SCOPE. Job 164194942010, siete regresiones por omisión del blob 301e30fa de vocabulary-r242.mjs en el lector de Inferencias. La revisión agrega el alcance a los dos selectores. Se admite exclusivamente la transición 31fcc532 → 301e30fa y se rechazan mutaciones. Ver Generalizatione1Test y ElisionE1Test. Job 164195332933, espera de window.ce01 agotada en audit-cell-r2-browser.mjs:40. Causa no confirmada. Revalidar M4 sin relajar la puerta. Corrección candidata sin PASS adicional. SAC del corte local CONTINUE, sin ventana comparable del coordinador. Proyección de fichas pendiente del coordinador. [gi_e1](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-31 · STEM-02 · [Lenguaje figurado m1](../certification/stem-adm-matrix-2026-12-16.json) · lf_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main d0fe024a5e605a261335e8ca37ad08aff2772f60 · ADM y STEM v2.2 · Lenguaje figurado · PHUMA pp. 6 y 62, calibración limitada. LF-01 a LF-03 · H11-10/H14-03/H15-03. Sentido contextual, efecto y límites de la interpretación. LF-14-02 · Cuatro pruebas M2 y M3 identificaron pérdida de referencias y claves compuestas. Se recuperan los enlaces por ID y se resuelven las tres fuentes por separado. Controlar independencia por columna y mutación de la clave. 16 pruebas de regresión locales correctas. LF-01-01 · 24 repeticiones de pasaje en origen. Controlar unicidad y preservar los ID. STEM-02 de UNI requiere conciliación externa por edición concurrente. 450 ID previos y 426 pasajes en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52926246330 anterior a ambos consumidores, sin SAC comparable. Material de revisión sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18313004154 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo.


### Lenguaje figurado · STEM-02 · lf_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 544c0cc271c0faa180ebfe4fd4420cf6ef666d51 · ADM y STEM v2.2 · Lenguaje figurado LF-01 a LF-03. PHUMA pp. 6 y 62. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. LF-14-04 · Diagnóstico 53066860932, matriz completa de 10800 entradas superó el límite de cadena en Node. Emitir por frente en incremental-index.mjs, probar salida completa, parcial y fallo de escritura en test-incremental-index.mjs. Confirmar cola y 10350 huellas tras integrar. LF-14-03 · PR 667, ejecución 53064950094, JSON truncado en continuidad y matriz de la rama. Blobs cotejados tras transferencia por bloques en caba0d4f, preflight y auditoría correctos. LF-14-02 y LF-01-01 · 450 pasajes únicos. Se verificaron las tres fuentes de las claves compuestas, etiquetas y órdenes. 4500 recorridos Chromium y seis tareas en dos motores y dos perfiles. Vigilar referencias en cada cambio del proveedor. CI 53061392357 y Pages 53062854192 verificados con marcador y contenido. A–H con B independiente. 0 → 450 decisiones locales. Confirmar E1 tras integración. H14-03 · conservar 23 cierres y 10350 huellas. H15-03 · CONTINUE. Coordinador 52926246330, matriz 18313004154, 40+35. PLAY y SIM REVIEW por revisiones anteriores. SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Pendiente sincronizar cinco fuentes por divergencia externa y conciliar STEM-02 UNI. Docente, H físico y calibración pendientes. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Figurative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/lf-admission.mjs


### Lectura comparada · STEM-02 · cm_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 83d2f1e17cfe30ade65ec958cb1c49feb21eafe4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-05-01 · M0 53072530009 y diagnóstico 53073657268 aislaron tres fallos editoriales. Retiradas las pistas ordinales, 150 casos M3 con tres fuentes y 50 claves triples contrastadas por columna. Revalidar CI y M4. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/cm-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs


### Lectura comparada · STEM-02 · cm_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2d2ea882703afefce965003765112a9a61e5abf4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-05-01 · M0 53072530009 y diagnóstico 53073657268 aislaron tres fallos editoriales. Retiradas las pistas ordinales, 150 casos M3 con tres fuentes y 50 claves triples contrastadas por columna. Revalidar CI y M4. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. CI 53076204167, Pages 53077519582, marcador y contenido exactos. A–H con B independiente. 0 → 450 decisiones. Volver a verificar tras integrar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Comparative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/cm-admission.mjs


### Análisis de textos · STEM-02 · ax_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e7a5e827a243c855ef3b03789da41d21438a8329 · ADM y STEM v2.2 · Análisis de textos AX-01 a AX-03 · finalidad, concesión y evidencia causal. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. AX-01-01 · 426 pasajes distintos para 450 ID en readingPool. Renovación del proveedor con linaje conservado. CM-05-01 · control de tres fuentes y columnas equilibradas en M3. Verificar unicidad, M0 y M4 en main. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 25 cierres y 11250 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53077601531, matriz 18375783401, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/ax-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-textanalysis.test.tsx · qa/certification/rdg/ax-games.mjs · scripts/audit-shared-review-browser.mjs

### Análisis de textos · STEM-02 · ax_e1

2026-12-31 · ADM AP · c2melendez/desafio-gramatical main 3fd9133abf6faa21d3417a1784d00500d88128d0 · ADM y STEM v2.2. AX-01–03, finalidad, concesión y causalidad. 7.11 REVIEW_FULL_NATIVE_SCOPE. AX-01-01 y AX-H-02 · 627 estímulos distintos en Juegos, Estudio y Simulacro. Corrección de títulos M3 y control de las tres fuentes en Play. G → H → E → F, A–H individual, B desde el texto, variantes controladas. CI 53093494687, Pages 53094968199, marcador exacto y contenido cotejado. H14-03 · conservar los 25 cierres previos. H15-03 · CONTINUE, 0 → 450 en el expediente. Contract QA 53095121034, matriz 18383477790, 75 pares. PLAY 3fd9133a, SIM e6f087cb. Revisión pendiente de pin Play y contrato SIM. Muestra de cinco ejecuciones por consumidor, 6594 s de runner Play, 3097 PAA y 2744 coordinador. No equivalen a horas activas. Proyección --adm-only detenida por cambios externos. Solicitar sincronización completa al coordinador. Sin tasa activa, ahorro ni SAC comparable del coordinador. Sin cambio de dictamen de mecanismo. Verificar integración y proyección del coordinador. Docente, H físico y calibración pendientes. Examen global deshabilitado.

[Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Evidencia](../../qa/certification/rdg/evidence/ESPANOL-01-TextAnalysis-450-pass.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/53093494687) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/53094968199)

**STEM-02 · AX · verificación de Pages**

1 ene 2027 · ADM y STEM v2.2 · Análisis de textos · c2melendez/desafio-gramatical main 72782bdff69485e203e1efefd7edbc4c00deeeb4. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18384559713 · 900 registros y 4500 recorridos. Repaso y transferencia coinciden con el módulo publicado. Dos pruebas del lector. Cola de 11700 reutilizables, sin revalidaciones. H14-03 · sucesor de vocabulary-r242.mjs comprobado en la cola con los 25 cierres previos. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance AX. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ax_e1. El corte 53095121034 de coordinación antecede a los cierres en ambas ramas. El flujo del coordinador mide otro alcance y no acredita rendimiento de AX. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ax_pages_20270101](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/53099608551) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/53098097685).

**Hallazgo · STEM-02 · Categorías gramaticales m1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 53852d7f3a40c29cf89e981223d7317570352959 · adm/cg-m1-53852d7f · 7.11 REVIEW_FULL_NATIVE_SCOPE · Categorías gramaticales. H11-10/H14-03/H15-03. 450 ID, tres modalidades de gramática. Variación y oráculo por modalidad. Cola previa 11700 reutilizables (53098097685/18385826059). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo cg_m1](../certification/stem-adm-matrix-2026-12-16.json).

2027-01-01 · H11-10 · Play PR 673 revisión 728fa7d1 · CI 53112861490 bloqueó C02–C04 por 27 anclajes del banco anterior. Actualizadas reglas por contexto para qp1–9, qi1–9 y qa1–9. original-spanish-review.mjs superó 42 positivos y 84 mutaciones de clave o duplicado. Candidata pendiente de CI conjunta.

**Hallazgo · STEM-02 · Categorías gramaticales e1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 3a6578cbb473faaac60b251aaddd47de8fec3696 · adm/cg-e1-3a6578cb · 7.11 REVIEW_FULL_NATIVE_SCOPE · Categorías gramaticales. H11-10/H14-03/H15-03. 450 ID, tres modalidades de gramática. Variación y oráculo por modalidad. Cola previa 11700 reutilizables (53098097685/18385826059). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H14-03 · M0 y M3 resueltos en 53118748235. Contrato 59, 27 anclajes y huella q verificados. Se añade el perfil Gramática y semántica al lector incremental tras rechazo en p1. Sucesión acotada de vocabulary-r242.mjs. Revalidar 450 y conservar 11700. [Recibo cg_e1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Sinónimos y antónimos m1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 79c180c01172420f385cb9229cf7d3a6ad61ef35 · adm/sy-m1-79c180c0 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Sinónimos y antónimos. H11-10/H14-03/H15-03. 450 ID, tres modalidades de semántica. Siete paráfrasis corregidas por cambios de alcance. Oráculo por relación, sentido y paráfrasis. M1–M3 y contraste de 40500 puestos sin colisiones del subtema. Cola previa 12150 reutilizables (53122422990/18393894024). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo sy_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Sinónimos y antónimos e1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main f97a6af1c6c322566839cd8988350acc47b6aee8 · adm/sy-e1-f97a6af1 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Sinónimos y antónimos. H11-10/H14-03/H15-03. 450 ID, tres modalidades de semántica. Siete paráfrasis corregidas por cambios de alcance. Oráculo por relación, sentido y paráfrasis. M1–M3 y contraste de 40500 puestos sin colisiones del subtema. Cola previa 12150 reutilizables (53122422990/18393894024). Adjudicación por ID tras M1. Integración de Play #675 y PAA #473 confirmada. H11-10 resuelto para el banco. Controles de clave, duplicado y linaje vigentes en este corte. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H14-03 · Verificar expansión de relaciones por contexto y el linaje de las paráfrasis. [Recibo sy_e1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Cohesión y coherencia m1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 6e726c721dd81f04cff47ae660554ac9fd308266 · adm/ch-m1-6e726c72 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Cohesión y coherencia. H11-10/H14-03/H15-03. 450 ID, tres modalidades. Oráculo por relación, referente y secuencia. Cola previa 12600 reutilizables (53180826372/18418127563). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53172907796 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo ch_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Cohesión y coherencia e1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main ee2dbe193e2cd54de07927182185032272735538 · adm/ch-e1-ee2dbe19 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Cohesión y coherencia. H11-10/H14-03/H15-03. 450 ID, tres modalidades. Oráculo por relación, referente y secuencia. Cola previa 12600 reutilizables (53180826372/18418127563). Adjudicación por ID tras M1. Verificar la continuidad de ambos consumidores. Controles de clave, duplicado y linaje vigentes en este corte. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53172907796 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H14-03 · Verificar expansión de relaciones por contexto y el linaje de las secuencias. [Recibo ch_e1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Morfosintaxis m1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1d46a4296ade9e4d893a84b5411ebf3cb9c51bef · adm/mf-m1-1d46a429 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Morfosintaxis. H11-10/H14-03/H15-03. 450 ID, tres modalidades. Oráculo por concordancia, verbo y funciones sintácticas. Cola previa 13050 reutilizables (53206595714/18428986647). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53172907796 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo mf_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Morfosintaxis m1r**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 05afddb257f194be879647af49b8eff56db2ca81 · adm/mf-m1r-05afddb2 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Morfosintaxis. H11-10/H14-03/H15-03. 450 ID, tres modalidades. Oráculo por concordancia, verbo y funciones sintácticas. Cola previa 13050 reutilizables (53206595714/18428986647). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53172907796 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H11-10 · El intento 164782124937 agotó 30 s al esperar window.ce01 en scripts/audit-cell-r2-browser.mjs L40. El control shared_review_candidates terminó con código 0. Se recuperó solo M4 en el mismo SHA, trabajo 164794048165 de 53211739534. Vigilar recurrencia de CE01. Causa de la demora sin determinar. Pages 53216991841 rechazó el segundo intento por contrato M0. Se conserva la exigencia de primer intento. Revalidar con CI completa tras ampliar el control negativo del oráculo y precisar la concordancia en Repaso. [Recibo mf_m1r](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Morfosintaxis e1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main bf484e15d8db55d8306ac605b3cd3c468c3e5ab0 · adm/mf-e1-bf484e15 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Morfosintaxis. H11-10/H14-03/H15-03. 450 ID, tres modalidades. Oráculo por concordancia, verbo y funciones sintácticas. Cola previa 13050 reutilizables (53206595714/18428986647). Adjudicación por ID tras M1. Verificar la continuidad de ambos consumidores. Controles de clave, duplicado y linaje vigentes en este corte. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53172907796 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H14-03 · Verificar concordancia del núcleo y concordancia por sentido y el linaje de las secuencias. [Recibo mf_e1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-02 · Homonimia y polisemia m1**

2027-01-02 UTC · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 9427c16b0603c8d8991efe274a8afeb369be0cde · adm/hp-m1-9427c16b · 7.11 REVIEW_FULL_NATIVE_SCOPE · Homonimia y polisemia. 450 juegos en nueve grupos. Se contrastan 90 sentidos por indicios, orden y exclusión de combinaciones. Cola previa de 13.500 vigentes (53223749914/18435284086). H11-10 · Contrastar las alternativas con las pistas de cada uso. H14-03 · Invalidar solo el linaje afectado si cambia una fuente. Revisar el despliegue, registrar H web y adjudicar cada ID. H15-03 · SAC MEASURE_AND_CONTINUE. Sin tasa activa ni ahorro comparable. El corte de coordinación 53172907796 antecede al consumidor. Proyección pendiente. Sin aval docente ni prueba física. [Recibo hp_m1](../certification/stem-adm-matrix-2026-12-16.json).

**STEM-02 · Homonimia y polisemia E1**

2027-01-01 Honduras · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 69982be3e61583b7f0f802f153b637aba8eb29bd · adm/hp-e1-69982be3 · 7.11 REVIEW_FULL_NATIVE_SCOPE · H11-10 · 450 decisiones por ID, 3920 recorridos web, 150 prácticas y 18 reservas. H14-03 · Contrato local reconstruido con la misma revisión, plan, índice bilateral y pruebas M4. Se conserva la huella declarada por PAA en provider_contract_sha256. Invalidar ante cambio material. H15-03 · Cola 53228653047/18438040472, 13500 previos. SAC MEASURE_AND_CONTINUE, sin tasa activa. Verificar 13950 tras integración, marcador Pages y proyección. Corte transversal 53172907796 anterior a ambos consumidores. Sin prueba física ni aval docente. [Recibo](../certification/rdg/continuity-v244.json) · [PAA](https://github.com/c2melendez/academia-paa-phuma/blob/236e9ff7ac6d13f458b20700662be7cfac215d30/qa/certification/evidence/ADM-ESPANOL-02-hp-c09-pages-e1.json)

**STEM-02 · Hiperonimia M1**

2027-01-01 Honduras · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 2e7cb3d11020b7ebb158c5a3ebb7817c41255363 · adm/hy-m1-2e7cb3d1 · 7.11 REVIEW_FULL_NATIVE_SCOPE · H11-10 · H14-03 · H15-03 · Hiperonimia M1. 450 ID y 6 tareas. Clasificación M2 con leyendas repetidas. M4 53240237128, job 164873724179, falló en m1-hyper-class-principiante-1 porque GrammarClassification baraja las casillas. Consumir cada coincidencia una vez y rechazar categorías contradictorias. Revalidar ambos perfiles. Corrección candidata. Sin PASS ni REUSE. Ventana local sin base comparable, horas activas y ahorro desconocidos. Coordinador 53172907796 con otros SHA de ADM. Pendientes E1 bilateral y proyección programada. [Recibo hy_m1](../certification/stem-adm-matrix-2026-12-16.json)

**STEM-02 · Hiperonimia E1 · 2027-01-01 Honduras**

ADM/STEM v2.2 · c2melendez/desafio-gramatical main 681791ae45e201de721aebcbf88a0ae2cc74b25a · [Recibo hy_e1](../certification/stem-adm-matrix-2026-12-16.json). H11-10 · H14-03 · H15-03 · Play. Clasificación barajada corregida en #684. M4 53242508393/18442769510, 3920 recorridos positivos y negativos de 450 ID y 4 combinaciones de Repaso. Pages 53244145429 intento inicial 141 en filtro de publicación, posible SIGPIPE con head. Recuperación exclusiva del build y deploy 164901641929 con marcador 681791ae. Vigilar recurrencia, sustituir tubería por selección interna si se reproduce. Cola local 13950 → 14400. Mantener exclusividad. C09 bilateral, 612 identidades. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC CONTINUE. Ventana local de adjudicación sin tasa activa comparable. Coordinador 53172907796 desfasado. Proyección pendiente por edición concurrente de UNI STEM-02, conciliar mediante el escritor programado. Sin aval docente ni H físico. Revalidar por cambio de contenido, fuente, oráculo, contrato o interfaz.

**STEM-02 · Adecuación y referente · 2027-01-01 Honduras**

ADM/STEM v2.2 · c2melendez/desafio-gramatical main 71ce00c8cb02e9a8208c251a2eaad12b5259c58e · [Recibo ar_m1](../certification/stem-adm-matrix-2026-12-16.json). H11-10 · H14-03 · H15-03 · AP. Faltaba Repaso para 450 juegos existentes. Validación --uni y ar-games.mjs. 35 tareas mixtas requieren dos vínculos. Contrastar por registro, propósito y antecedente en M4 y comprobar la cola anterior de 14400. M1 sin admisiones. Verificar marcador y H antes de adjudicar. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC MEASURE_AND_CONTINUE. Sin horas activas ni ahorro comparable. Coordinador 53255204982, proyección de fichas pendiente. Sin aval docente ni prueba física.

### Adecuación y referente · E1 · 2 ene 2027

2027-01-02 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main c868b61c5bbde8578599e069beb3b462dbbd7d1d · [ar_e1](../certification/stem-adm-matrix-2026-12-16.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/53258427064) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/53259858134). H11-10 · H14-03 · H15-03 · AP · 450 Juegos. 35 casos mixtos conservan ambos objetivos. 900 registros y 3920 recorridos M4. Repaso en Chromium y Firefox, escritorio y móvil. 14400 ID previos sin cambios. Brecha M1 resuelta en el producto observado. A–H por ID y B independiente. Conservar claves, huellas, transferencias y rechazo de alteraciones. Si cambia una dependencia, revalidar los ID afectados. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC CONTINUE. Sin horas activas ni ahorro comparables. Coordinador 53255204982 anterior a M1, política 76 archivos y 94 señales globales. Proyección y vigencia actuales pendientes. Sin PASS de mecanismos, aval docente, H físico ni medición empírica. Control implementation_audit.py y test_implementation_audit.py. Integración E1 sujeta a CI.
