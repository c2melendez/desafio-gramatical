# STEM-06 · Continuidad y recuperación · Play

**Parcial · 24 de diciembre de 2026**
Corte de main `5d651b11` (observación STEM-06 añadida en este corte; CI del corte en éxito).

## Auditoría independiente STEM-06 · corte 2026-12-24 · Play

**Alcance:** continuidad y recuperación por intento compartido, publicación CAS, reclamación explícita del escritor, momentos M1/M2, checkpoint y planificador 7.11. Es diagnóstico de trazabilidad: no concede PASS de producto, REUSE ni publicación.

### Alcance real implementado

- **Lectura y publicación CAS.** `qa/certification/rdg/continuity-cas.mjs` (blob `3c5c659b43eefed4ef6085336c68e422c1900583`) implementa `readSharedAttempt`, `publishCas`, `casClaimWriter` y `claimRdgWriter`. La publicación es no forzada y compara `expectHead`.
- **Intento y momentos.** `qa/certification/rdg/production-batches.mjs` (blob `6fbf42256050a192ad4c60e847b9143521feaf02`) conserva `validAttempt`, `createContinuityAttempt`, `observeContinuity`, `recordMoment` y `claimWriter`; exige dos momentos M1/M2 y no abre un intento nuevo por espera o reintento.
- **Checkpoint.** `qa/certification/batch-state.json` (blob `45b55cc310e1f21f3121f22c5fb89a2dbfb3d5dd`) apunta a `qa/certification/rdg/continuity-v242.json` (blob `3e571d86470957b40647e37a168f014a60ee10db`).
- **Pruebas.** `qa/certification/rdg/test-incremental-index.mjs` (blob `29626f17380044f305f4da80f2c66fb44b76daff`) contiene pruebas STEM-06 de CAS, intento y momentos.
- **CI.** `.github/workflows/ci.yml` (blob `1e72cab4f95179f7b9e89c27fb13458e2e293a95`) invoca `test-incremental-index.mjs`.
- **Planificador 7.11.** `qa/certification/rdg/criterion-impact.mjs` (blob `99307e24202d208b83fa7f49723aa47ec99589bf`) se usa como planificador; conserva `reuse_authorized:false` y `new_pass:0`.

### Trazabilidad, huellas y dependencias

| Archivo (E2 de main) | Blob SHA |
|---|---|
| `qa/certification/rdg/continuity-cas.mjs` | `3c5c659b43eefed4ef6085336c68e422c1900583` |
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/batch-state.json` | `45b55cc310e1f21f3121f22c5fb89a2dbfb3d5dd` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |

- La matriz `qa/certification/stem-adm-matrix-2026-12-16.json` declara STEM-06 `PARCIAL`.
- No se ha reclamado ni abierto un escritor en el remoto de producción.

### Recibos contrastados

- **CI del corte.** Sobre la punta `5d651b11`: `Auditoría STEM horaria` run `51679574931` en éxito (pruebas job `159751439336`, auditor `159751523072`) y `Verificar Academia PHUMA Play` run `51679574969` en éxito (preflight `159751439561`, M4 navegador `159751789220`, verificar `159751789185`). Son ejecuciones del corte documental; no conceden PASS ni REUSE.

### Hallazgos

- **H-06-01 · Continuidad y CAS observados.** La lectura compartida, la publicación no forzada, la reclamación con `expectHead`, el intento con M1/M2 y las pruebas CAS están implementados. Estado: **OBSERVADO** (no equivale a PASS).
- **H-06-02 · No se ejecutó CAS real en producción.** Las pruebas usan repositorios aislados; no hay lease ni escritor abierto en el remoto real. Estado: **LÍMITE VIGENTE**.
- **H-06-03 · El planificador 7.11 no vincula recibos STEM-06.** Solo se usa como planificador; no referencia recibos ni bytes STEM-06. Estado: **ABIERTA**.
- **H-06-04 · Recibo E1 histórico no es del HEAD.** El E1 de STEM-06 es de `c174f978`; no hay recibo E1 del HEAD actual. Estado: **REVALIDACIÓN PENDIENTE**.

### Observación local STEM-06

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Sin discrepancias de las reglas locales STEM-06 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.

### Recomendaciones y estado

- **R-06-01 — Mantener la reclamación explícita ligada al intento persistente.** Estado: **VIGENTE como límite de alcance**.
- **R-06-02 — No abrir ni reclamar un escritor en el remoto de producción sin autorización.** Estado: **VIGENTE como límite de alcance**.
- **R-06-03 — Vincular recibos y bytes STEM-06 al planificador 7.11 o declarar su exclusión de alcance.** Estado: **PENDIENTE**.
- **R-06-04 — Renovar un E1 del HEAD actual con run, job y artefacto verificables.** Estado: **PENDIENTE**.
- **R-06-05 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** continuidad y recuperación observadas en Play con CAS, intento y momentos; la ejecución real en producción y el vínculo 7.11 siguen pendientes. Estado de auditoría: **REVIEW localizado / revalidación pendiente**. No se concede PASS ni REUSE.
<!-- stem-sync:v1 -->
## Sincronización documental · AP-06

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `6cb41df6f8fbaaef433a72a9bf62e302fe5012adf30a5f0de34d33d38eca5c24`
- Acción del informe · Reconciliar P0/P1/P2 y gates por subtema; macro incompleto

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-06 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-06 · main b829d3eb · REVIEW. Δ 0. Recover shared state at the exact remote head. Only a first authorized writer with no prior attempt may explicitly open it. Never open a new attempt on wait.


### ADM · AP-06 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 0 metadatos verificados, 0 huellas verificadas y 7 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-06 · main 23243356 · REVIEW. Δ 0 cierres. Cola y despacho idénticos por ID y hash a 17947499128, 2329 entradas en 7 frentes. CE01 B sin vínculo actual. Fracciones conserva 450 Juegos.

### AP-06 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 0 metadatos y 0 huellas verificadas, 7 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-06 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 0 metadatos y 0 huellas verificadas, 7 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-06 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-06 · 27 de diciembre de 2026 · Continuidad por ID y escritor

ADM · STEM y ADM v2.2 · Academia_Play f56dcb39 · c2melendez/desafio-gramatical · main `7abec3dbddb4b3b9723bfe5cbaf06a3b255a188a`. [Trabajo 161284331271](https://github.com/c2melendez/desafio-gramatical/actions/runs/52158015448/job/161284331271) · [ZIP 17995289225](https://github.com/c2melendez/desafio-gramatical/actions/runs/52158015448/artifacts/17995289225) · SHA-256 `0b00a6f05d833be516e3f746102a9ffd2882899c585dc716d56919651045656d`. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_06.

**H-06-01/02 · R-06-01/02**. 2.329 ID en siete frentes. 26 ID pendientes en dos lotes. Checkpoint qa/certification/rdg/continuity-v242.json, 14 alcances registrados sin errores y 76 por recuperar. Sin intento persistente en el checkpoint. El ZIP procede del primer trabajo verificar, anterior al reintento exclusivo de M4. La espera conserva el intento y M1/M2. Las pruebas CAS compiten en remotos aislados. Sin lease real ni escritura de producto.

**H-06-03 · R-06-03**. El auditor anterior aceptaba una ruta ajena con el mismo nombre de checkpoint. Corrección candidata y pruebas negativas en `.github/scripts/test_implementation_audit.py`. El índice conserva las huellas de fuente y dependencias y la proyección de los lotes 7.11 por ID, contenido, criterio y escritor para contrastar el recibo sucesor. RECOVER_EXISTING. Revisión amplia si cambia el contrato o la evidencia.

**H-06-04 · R-06-04/05**. Δ 0 ID. Sin PASS, REUSE ni publicación. MEASURE_AND_CONTINUE por falta de ventanas SAC comparables. Verificar el ZIP integrado, controles y vigencia por consumidor en el [consolidado](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/stem/Auditoria-STEM-UNI-ADM-SCI.html). Proyección automática pendiente.

**Hallazgo · STEM-06 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-06 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-06 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-06 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-06 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-06 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-06 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM Play · c2melendez/desafio-gramatical · adm/bm-m2-7ec15af0 · 324d1fbdd1a4e51b684e3d7beeb4894f3e472806 · ADM y STEM v2.2 · H15-03 / VIGENCIA-STEM-001. Biomoléculas M2, 7.11 DIAGNOSE → RUN. Job 163051306664 de 52685979596. El lector posterior al CAS falló con ENOBUFS al superar 1 MiB. El checkpoint de 1.126.618 bytes se leyó íntegro con el mismo límite de 32 MiB que usa el escritor. Se verificaron bytes, lectura pequeña y rechazo de objeto ausente. Revalidar el control de escritor canónico STEM-06 y la cola completa en CI. El remedio no cambia las decisiones ni el examen. PAA #444 integrado en f9ba8b97. Sin tasa SAC comparable. Proyección con contract QA 52687228175, artefacto 18214592184, previa a esta integración.


### STEM-06 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-06 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-06 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-06 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-06 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-06 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-06 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-06 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-06 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-06 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-06 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-06 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)

**STEM-06 · EA · verificación de Pages**

31 dic 2026 · ADM y STEM v2.2 · Elisión y adición · c2melendez/desafio-gramatical main 9a3bbd6c2d851978cddec93083ea5f6738046090. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18311858175 · 900 registros y 4200 recorridos. Repaso y transferencia coinciden con el módulo publicado. Tres pruebas del lector. Cola de 9900 reutilizables, sin revalidaciones. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance EA. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ea_e1. El flujo del coordinador mide otro alcance y no acredita rendimiento de EA. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ea_pages_20261231](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52923687711) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52921935817).

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 20cd39ffe69f223c39c557a7aa2042ac7c24ee5a → adm/gi-m1-20cd39ff · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_m1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 1800 recorridos M4.Sin admisión. Recuperar CI, M4 y Pages. SAC MEASURE_AND_CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente. Examen deshabilitado.

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 2bf688c16111fa928d7848c32c1ae6d48bf244bd → adm/gi-e1-2bf688c1 · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_e1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 4200 recorridos M4. Corrección del conteo preliminar de M1 (1800) por las seis permutaciones de orden. #664 matriz truncada en 2492631a, restaurada y verificada en 34046cd2. M4 164173620694 Firefox NS_BINDING_ABORTED en Independencia, no reproducido en 164180706846 al repetir solo M4 sin cambios. Vigilar recurrencia. CI 53024711315 y Pages 53026557870. E1 individual. Confirmar integración y marcador sucesor. Compatibilidad M1→E1 corregida tras detectar recursión local entre lectores de huellas. Verificar ambos sentidos y negativos. SAC CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente por divergencia UN-01 fuera del alcance ADM. Conciliar en el coordinador antes de sincronizar. Examen deshabilitado.

31 dic 2026 · H14-03 / H15-03 · Generalización e integración · ADM Play · PR #665 c7ac86fa56f1788c2e22a06749bd9f79a9233669. REVIEW_FULL_NATIVE_SCOPE. Job 164194942010, siete regresiones por omisión del blob 301e30fa de vocabulary-r242.mjs en el lector de Inferencias. La revisión agrega el alcance a los dos selectores. Se admite exclusivamente la transición 31fcc532 → 301e30fa y se rechazan mutaciones. Ver Generalizatione1Test y ElisionE1Test. Job 164195332933, espera de window.ce01 agotada en audit-cell-r2-browser.mjs:40. Causa no confirmada. Revalidar M4 sin relajar la puerta. Corrección candidata sin PASS adicional. SAC del corte local CONTINUE, sin ventana comparable del coordinador. Proyección de fichas pendiente del coordinador. [gi_e1](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-31 · STEM-06 · [Lenguaje figurado m1](../certification/stem-adm-matrix-2026-12-16.json) · lf_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main d0fe024a5e605a261335e8ca37ad08aff2772f60 · ADM y STEM v2.2 · Lenguaje figurado · PHUMA pp. 6 y 62, calibración limitada. LF-01 a LF-03 · H11-10/H14-03/H15-03. Sentido contextual, efecto y límites de la interpretación. LF-14-02 · Cuatro pruebas M2 y M3 identificaron pérdida de referencias y claves compuestas. Se recuperan los enlaces por ID y se resuelven las tres fuentes por separado. Controlar independencia por columna y mutación de la clave. 16 pruebas de regresión locales correctas. LF-01-01 · 24 repeticiones de pasaje en origen. Controlar unicidad y preservar los ID. STEM-02 de UNI requiere conciliación externa por edición concurrente. 450 ID previos y 426 pasajes en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52926246330 anterior a ambos consumidores, sin SAC comparable. Material de revisión sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18313004154 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo.


### Lenguaje figurado · STEM-06 · lf_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 544c0cc271c0faa180ebfe4fd4420cf6ef666d51 · ADM y STEM v2.2 · Lenguaje figurado LF-01 a LF-03. PHUMA pp. 6 y 62. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. LF-14-04 · Diagnóstico 53066860932, matriz completa de 10800 entradas superó el límite de cadena en Node. Emitir por frente en incremental-index.mjs, probar salida completa, parcial y fallo de escritura en test-incremental-index.mjs. Confirmar cola y 10350 huellas tras integrar. LF-14-03 · PR 667, ejecución 53064950094, JSON truncado en continuidad y matriz de la rama. Blobs cotejados tras transferencia por bloques en caba0d4f, preflight y auditoría correctos. LF-14-02 y LF-01-01 · 450 pasajes únicos. Se verificaron las tres fuentes de las claves compuestas, etiquetas y órdenes. 4500 recorridos Chromium y seis tareas en dos motores y dos perfiles. Vigilar referencias en cada cambio del proveedor. CI 53061392357 y Pages 53062854192 verificados con marcador y contenido. A–H con B independiente. 0 → 450 decisiones locales. Confirmar E1 tras integración. H14-03 · conservar 23 cierres y 10350 huellas. H15-03 · CONTINUE. Coordinador 52926246330, matriz 18313004154, 40+35. PLAY y SIM REVIEW por revisiones anteriores. SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Pendiente sincronizar cinco fuentes por divergencia externa y conciliar STEM-02 UNI. Docente, H físico y calibración pendientes. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Figurative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/lf-admission.mjs


### Lectura comparada · STEM-06 · cm_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 83d2f1e17cfe30ade65ec958cb1c49feb21eafe4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/cm-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs
