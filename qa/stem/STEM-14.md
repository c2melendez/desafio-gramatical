# STEM-14 — Integridad de perfiles, contratos y dependencias sustantivas · ADM Play

## 2026-12-28 · AP-14 · ADM v2.2 y STEM v2.2

Base main `2f48a378db67a11e5ef175ea24a9c494dbd33d34` · [job 161625675000](https://github.com/c2melendez/desafio-gramatical/actions/runs/52264271013/job/161625675000) · [ZIP 18037986183](https://github.com/c2melendez/desafio-gramatical/actions/runs/52264271013/artifacts/18037986183) · `sha256:b190cf899f8e1a663be882c3b2781ef5a7735a9c480506b4a98b52f5a0173f9f`

H14-01 · Se exige REPASO-UNI en el índice desde batch-state → v242, conservando los contratos históricos R4 y R205. H14-02 · Contrastar la salida con el consumidor PAA fijado. H14-03 · La evidencia anterior no acredita el sucesor. Corrección candidata en `qa/certification/rdg/incremental-index.mjs`, control positivo y sustituciones negativas en `qa/certification/rdg/test-validate.mjs`. Huellas y continuidad en `stem14_profiles` del índice. Verificar el nuevo SHA, job y ZIP en el consolidado.

7.11 REVIEW_FULL_NATIVE_SCOPE · SAC COMPLETE_COHORT. Se reutiliza la cola base de 2329 entradas. PHUMA/UNAH 2026 pp. 7, 54, 56, 58 y 61 (8 perfiles) y 8, 28 y 73 (4). REVIEW de producto. Antes de promover, comprobar apoyo previo en la ruta activa de Operaciones R5 frente a R6 y renovar contrato y evidencia de plan y componente de Célula R4. Revalidar transferencia, accesibilidad y PC/PF/C09 por identidad. C09 histórico intacto, cero PASS nuevos.

### Historial

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación y recibos E1:** `c6ff3d3abaf8712b69ae131171b5162dcccce551` (observación inicial `8337f8adbb92564a00df19b4ebba9fe9eedd8312`)  
**Estado histórico del índice 2026-12-16:** pendiente de adjudicación para STEM-14. **Resultado de esta auditoría:** implementación estructural observada en Play; vigencia actual REVALIDACIÓN PENDIENTE. Aceptación del producto: NO CONCEDIDA.

## 1. Alcance real e instrumentos nativos

- `qa/certification/rdg/validate.mjs`: validador estructural del perfil UNI (`validateUniReview`), exige `policy === 'REPASO-UNI-1.0'`, procedencia de fuente PHUMA/UNAH, investigación y perfiles con campos obligatorios. Comando vigente: `node qa/certification/rdg/validate.mjs <plan> --uni`.
- `qa/certification/rdg/test-validate.mjs`: pruebas nativas del validador, incluido `UNI profile required`.
- `qa/certification/rdg/continuity-v239.json`: continuidad vigente de Play (criterio 7.11), frentes Operaciones y Célula.
- `.github/workflows/ci.yml`: ejecuta `test-validate.mjs` en el job verificar; `.github/workflows/pages-docente.yml` conserva restricciones de confianza, evento, rama protegida y publicación.

## 2. Índice, planificador 7.11 y huellas

El planificador 7.11 y las huellas E2 se contrastan por separado; esta ficha no concede PASS ni REUSE. STEM-14 consume 01/02/05/06/07.

## 3. Recibos E1 contrastados

- Recibo E1: [Run 51985231888 / job M4 160730863394](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/job/160730863394) / [artefacto m4-real-browser-privacy-accessibility 17926479364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/artifacts/17926479364) · intento **1** · SUCCESS · rama `main` · checkout `c6ff3d3abaf8712b69ae131171b5162dcccce551` · SHA-256 `7e10088b893a46782061b0070dc12125282dcb03b643fd26d126c8978d2c67c5`.
- Run Verificar Academia PHUMA Play [51985231888](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888): SUCCESS, intento 1, evento `push`; jobs preflight `160730658977`, M4 `160730863394` y verificar `160730863346`, en éxito. [Artefacto m0-auditoria 17927365200](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/artifacts/17927365200) · SHA-256 `9b33270163a89adf6a232451a3c95ce8f3299cfa0e088063f5c23016d8ff47f0`. [Artefacto phuma-rdg-incremental-work-queue 17925829325](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/artifacts/17925829325) · SHA-256 `ae8edba8d4366a2632af84837bd1d43733d739810b1094e934f76f34a2cc60b4`. [Artefacto stem-policy-drift 17926846677](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/artifacts/17926846677) · SHA-256 `d038bcf00aba07e2183ea8200de1cf81e6ce7e7b44aaa850fe27f060dbe6b473`. [Artefacto m0-inventario 17926602268](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231888/artifacts/17926602268) · SHA-256 `2e7b481c7e0881ec3cf0a0264aa827f5f199b8ddb0e7e9bdee9298697e8f59d4`.
- [Run Auditoría STEM horaria 51985231898 / job test 160730659207](https://github.com/c2melendez/desafio-gramatical/actions/runs/51985231898/job/160730659207): intento 1 · SUCCESS · evento `push` · job audit `160730725255`; ejecuta 69 pruebas, publica la observación local STEM-14 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51986243068](https://github.com/c2melendez/desafio-gramatical/actions/runs/51986243068): SUCCESS · evento `workflow_run` sobre `c6ff3d3a`, intento 1; jobs build `160733884243` y deploy `160734724078`, en éxito; [artefacto github-pages 17925849574](https://github.com/c2melendez/desafio-gramatical/actions/runs/51986243068/artifacts/17925849574) · SHA-256 `e530db7507c8e40ff086bb4aeda1a1b9986a67589f795565478acb6a5a9ad89a`.
- Recibo E1: [Run 51987018900 / job M4 160736494180](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/job/160736494180) / [artefacto m4-real-browser-privacy-accessibility 17927497626](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/artifacts/17927497626) · intento **1** · SUCCESS · rama `main` · checkout `8fae67543a877e1e1e40d3ebbe2633e017819578` · SHA-256 `eeb4cb08ecb4732d374e1783dd5290d0428b399cb7fe742624b55ff173d5e262`.
- Run Verificar Academia PHUMA Play [51987018900](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900): SUCCESS, intento 1, evento `push`; jobs preflight `160736311597`, M4 `160736494180` y verificar `160736494191`, en éxito. [Artefacto m0-auditoria 17928110402](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/artifacts/17928110402) · SHA-256 `b17a9fbfaa5bdc237863022f1c414641c0bca4a8d05f430d1ffa03a64e92a724`. [Artefacto phuma-rdg-incremental-work-queue 17927038529](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/artifacts/17927038529) · SHA-256 `9c443f826378a6db07c7495c908c1e27b27966b6a91d01391a8026ab7b0a8995`. [Artefacto stem-policy-drift 17926634031](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/artifacts/17926634031) · SHA-256 `53f9efa92c71c658db8133b47de2b18d8653a629594556ef0c8326a6c245ad9f`. [Artefacto m0-inventario 17927282549](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018900/artifacts/17927282549) · SHA-256 `37babfd8df625b0e5bace2b66e4479d8a169f0f3e2112bf30d728e2f94ee8510`.
- [Run Auditoría STEM horaria 51987018945 / job test 160736312113](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987018945/job/160736312113): intento 1 · SUCCESS · evento `push` · job audit `160736373912`; ejecuta 69 pruebas, publica la observación local STEM-14 y no adjunta artefactos.
- [Run Revisión docente - GitHub Pages 51987905902](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987905902): SUCCESS, evento `workflow_run` sobre `8fae6754`, intento 1; jobs build `160739146188` y deploy `160739906710`, en éxito; [artefacto github-pages 17926964479](https://github.com/c2melendez/desafio-gramatical/actions/runs/51987905902/artifacts/17926964479) · SHA-256 `656b28d10605d096c0caba57e1eafdda458c910d9e05a3a9cbdd332c3a139ab2`.
- Estos recibos documentan CI sobre el commit de anotación STEM-14; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H14-01 | Contrato de perfil UNI presente en el validador nativo | `validate.mjs` contiene `validateUniReview`, `UNI profile required` y `REPASO-UNI-1.0`. | OBSERVADO |
| H14-02 | Dependencia consumida por PAA no acreditada en esta ventana | Play conserva el validador; PAA no declara `uni_review` ni consumo explícito del perfil validado. | REVALIDACIÓN PENDIENTE |
| H14-03 | Drift E1/E2 | Pendiente de renovar E1 sobre el HEAD sucesor que cambie los instrumentos. | REVALIDACIÓN PENDIENTE |

## 5. Limitaciones

- El observador es estático: no ejecuta `validate.mjs` con un plan real ni verifica rutas remotas.
- No se demostró en esta ventana una ruta completa con perfil validado en ambos consumidores.

## Observación local STEM-14 (2026-12-26)

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgos: ninguno en Play; la dependencia consumida por PAA y la ejecución real del validador quedan pendientes. Esta observación es estática y no concede PASS ni REUSE.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-14

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `18680a5ffe81306a23cba1946d74ab13f063e1fed1120c4f0f13de35cc5c3c7b`
- Acción del informe · Verificar perfil, fuente y dependencias sustantivas

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-14 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-14 · main b829d3eb · REVIEW. Δ 0. Revalidate only if plan/profile/route/consumer contract or PAA dependency changes.


### ADM · AP-14 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 2 metadatos verificados, 0 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-14 · main 23243356 · REVIEW. Δ 0 cierres. Revalidate only if plan/profile/route/consumer contract or PAA dependency changes.

### AP-14 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 2 metadatos y 0 huellas verificadas, 0 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-14 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 2 metadatos y 0 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-14 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-14 · Idea principal · 28 dic 2026

ADM y STEM v2.2 · main `8a92b3de36c39776248a25fd86066b67fbc81daf` · `adm/ip-c09-e1-fcd3e4be` · 7.11 REVIEW. Juegos 450/450, 0 nuevos. RDG_READY y tres transferencias IP-T1 a IP-T3.

H14-03 · PHUMA 2026 pp. 6 y 68. Tres objetivos, tres lecciones y transferencia en ambas direcciones. Se verificaron 50 + 9 por nivel, oráculo B y A–H por ID. Reabrir ante cambios del plan, del selector o del contenido. [Índice ip_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [E1](https://github.com/c2melendez/academia-paa-phuma/blob/de26075d28241c21f5b9ab89c39bcffd30e69015/qa/certification/evidence/ADM-ESPANOL-01-ip-c09-pages-e1.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52381293137) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52400590272). Verificar integración. Matriz 18092853675 en eb236dd5/8e2bfc7f. Bloques automáticos pendientes de sincronización. Se conserva la vigencia anterior sin nueva acreditación STEM.

### Vocabulario en contexto · 28 dic 2026 · H14-03

ADM y STEM v2.2 · 0a59a638 · Play main 270f7f16 → adm/vc-c09-270f7f16. Cinco títulos neutros en VC-T1 a T5, consignas y soluciones intactas. Se documentan tres vínculos secundarios VC-01 en principiante por tarea observable. No se suman como altas. 7.11 REVIEW_FULL_NATIVE_SCOPE. RECOVER_EVIDENCE y MEASURE_AND_CONTINUE. [Recibo E1](https://github.com/c2melendez/academia-paa-phuma/blob/93cd8fbd8de3e5f8594a9cfcda1e9ce5bfce7f1e/qa/certification/evidence/ADM-ESPANOL-01-vc-c09-pages-e1.json) · [Índice y dependencias](../certification/stem-adm-matrix-2026-12-16.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52421482518) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52430064967). Contenido contrastado con Pages. Verificar integración de metadatos y proyección por stem_sync.py. 18092853675 observó versiones anteriores. Sin transferencia de vigencia, E2, E3 ni activación del examen.

### Inferencias · 28 dic 2026 · 7.11 REVIEW_FULL_NATIVE_SCOPE

ADM y STEM v2.2 · 6e1296a60c8f9cd825904cc89e3876c09bf796f7 → adm/inferencias-450-certification-20261220. H11-10 / H14-03 / H15-03. 450 publicados cotejados, 426 pasajes. 228 tareas híbridas omitían validar la modalidad real. Se corrigió la selección y se rechazaron dos mutantes antes aceptados. Quiz con clave única más larga 148/150 → 0/150 en la proyección, 45 lecturas y 105 combinaciones. Falta contrastar transferencia y feedback de Clasificar y Construir, ejecutar H y adjudicar por ID. Sin activación. RECOVER_EVIDENCE en Play. INVESTIGATE MAT-ARIT-01 y REVIEW_CURRENT_PAGES NATURALES-01/SIM no son decisiones de Inferencias. MEASURE_AND_CONTINUE. 18093676280 sin ventana comparable. Horas activas, tasa y coste desconocidos. [Índice inference_m1 y pruebas por identidad](../certification/stem-adm-matrix-2026-12-16.json). C09 abierto, 0 altas. Verificar CI, integración y proyección posterior a 18092853675.

### 28 dic 2026 · AP · Inferencias · transferencia

H11-10 / H14-03 / H15-03 · #517, 07bc5b93. M0 52440063152 falló. Prueba en entorno Node y lectura de testigos por ruta de proyecto. M1 local reviewInferences: 450 ID en nueve grupos, 150 Quiz sin pista de longitud, 150 Clasificar con justificación y 150 Construir con distractor. Mutantes de duplicidad y secuencia rechazados. 7.11 RUN por cambio material. Recuperar M0, M4 (inference-450.json) y Pages para verificar H y adjudicar. MEASURE_AND_CONTINUE sin ventana SAC equivalente. Coste y tasa desconocidos. C09 abierto, cero PASS nuevos. [Recibo inference_m1](../certification/stem-adm-matrix-2026-12-16.json)

### Inferencias · M2 · STEM-14

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-14

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · AP · Lectura crítica · adm/lc-m1-1dfaa5ad · 8d0a19d59b41cba86822e864d99ebff377905a74 · ADM y STEM 2.2 · 7.11 REVIEW. H11-10/H14-03/H15-03. En 52460466526 M0 rechazó el pin de reading.ts y M3 comparó las cláusulas sin el separador correcto. C02 derivó 192 bloqueos por puntuación. Corrección candidata limitada a LC. C02 1.785 claves, 0 bloqueos y 22 avisos. M3 contrasta dos apariciones por fuente, 350 triples. 450 mutaciones rechazadas. Selector docente por ID. Conservar los ocho C09. Revalidar M4 y Pages del sucesor. Sin altas por CI. MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. [Recibo](../certification/stem-adm-matrix-2026-12-16.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52460466526).

**Hallazgo · STEM-14 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-14 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-14 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-14 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H14-03 · 5cdf1073 · social-m2-historia-de-honduras-independencia-clasificar-principiante-5 excedía los 30 días de septiembre. Corrección candidata del límite y control negativo de calendario en ih-games.mjs. Se invalida solo ese estímulo. Verificar M4 y Pages de la revisión nueva.

29 dic 2026 · ADM STEM-14 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.

29 dic 2026 · ADM Play · desafio-gramatical · adm/run-20261229-independencia-c09 · 8be4246b07e1f062b4d7552d9f24f823a5ef9bff · ADM y STEM v2.2. VIGENCIA-STEM-001 / H14-03 / H15-03. 7.11 DIAGNOSE → RUN. La auditoría 52591237731, job 162733022795, detectó seis regresiones. Faltaba conciliar las huellas SHA-256 y Git de incremental-index.mjs y vocabulary-r242.mjs tras añadir Independencia. Se acotó la transición a versiones exactas en .github/scripts/implementation_audit.py. Siete pruebas locales correctas en .github/scripts/test_implementation_audit.py, con mutaciones y compatibilidad de Lectura crítica, Genética, Vocabulario e Inferencias. Pendientes CI remota, integración y verificación en main. Sin nuevas admisiones por la corrección. Proyección del coordinador pendiente.


### 2026-12-29 · STEM-14 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

29 dic 2026 · ADM AP · main 1cfb8e58a8938261fc10cf9e52852cd5659999c1 · ADM/STEM v2.2 · 7.11 REVIEW. CN-PC-01 · 324 de 450 ID fuera del mapa propuesto y 62 respuestas de ejemplificación sin puente explícito. Corregir la distinción caso/adición en CN-A3. Mapa calculado por operación en las nueve celdas, sin alterar estímulos. Corrección candidata, sin altas. Revalidar --uni, M4 y Pages. #49 y H14-03 pendientes hasta E1. H15-03 · SAC anterior MEASURE_AND_CONTINUE, sin serie compatible, tiempo activo y coste desconocidos. [Recibo](../certification/stem-adm-matrix-2026-12-16.json) · [Control](../certification/rdg/cn-games.mjs).

29 dic · CN-PC-01 · #636 ef672a15 · 52621656521 falló en el control v7.8.1. Reproducido checkpoint plan hash mismatch en v235. Se conserva el plan de #396 y se liga el mapa corregido a R1 en v244. Verificar ambos lectores y la regresión de CI. Sin alta por este cambio.

### 2026-12-29 · STEM-14 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-14 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H11-10/H14-03 · a04e4743 · CI 52654004369. El control histórico reutilizaba la clave A tras la reescritura. 248 incidencias reproducidas. Se fijan los 100 ID prioritarios de Corrección y se contrasta el estímulo actual y el linaje. high-impact-review.mjs revisó 53 originales prioritarios y 56 derivados, sin incidencias. Rechazó la clave mutada en la cola. Revalidar en CI. Sin altas.

**Hallazgo · STEM-14 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

29 dic 2026 · H14-03 · El lector de Inferencias y Vocabulario omitía el sucesor de vocabulary-r242.mjs. Cinco fallos reproducidos. Se incorpora solo el blob 185adda0a628c6ebf7a253c3847187073a53a009. test_implementation_audit.py verifica los recibos conservados y rechaza un blob alterado para ambos y Corrección. 115 pruebas correctas. Confirmar CI.

**Hallazgo · STEM-14 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H14-03 · 52676685903. Tras cambiar la mezcla de afirmaciones, el mapa de compatibilidad conservaba la huella intermedia del lector de rutas. Actualizadas solo las huellas exactas del sucesor y revalidación de los recibos anteriores en test_implementation_audit.py.

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-14 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-14 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-14 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-14 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-14 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-14 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-14 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

PT-H-01 · 30 dic 2026 · PR 653, M0 52836707452. Diagnóstico 52838350605 de ec7d6882. El negativo de Operaciones usaba Potencias ya habilitado. Comprobar la nueva ruta y conservar negativo sobre MCD y MCM. M4 18277337353, 1800 recorridos y cuatro perfiles de Repaso. Revalidar CI sin trasladar resultados a main.

**Hallazgo · STEM-14 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.
