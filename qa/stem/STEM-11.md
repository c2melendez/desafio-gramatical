# STEM-11 — Lotes y adjudicación individual · ADM Play

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación y recibos E1:** `b3fb2714d118a387d302ec41101a57fc0ce73d09` (observación previa `902d5ac76620dabcfe917a24f1148c36a709393f`)  
**Estado histórico del índice 2026-12-16:** `IMPLEMENTADO` / `VIGENTE` para el alcance entonces observado. **Resultado de esta auditoría:** implementación estructural observada; **vigencia actual REVALIDACIÓN PENDIENTE** por drift de fuentes E2 frente al recibo E1 y por `PLAN_SCHEMA_LAG` (7.11 vs 7.8).  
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
| `qa/certification/rdg/criterion-impact.mjs` | `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075` |
| `qa/certification/rdg/continuity-cas.mjs` | `3c5c659b43eefed4ef6085336c68e422c1900583` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |

## 3. Recibo E1 contrastado

- Recibo E1: [Run 50200544480 / job verificar 154821633874](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/job/154821633874) / [artefacto phuma-rdg-incremental-work-queue 17184361160](https://github.com/c2melendez/desafio-gramatical/actions/runs/50200544480/artifacts/17184361160) · intento **2** · SUCCESS · rama `stem/adm-matrix-09-15-20261218` · checkout `2beeea143737700591241611622486ee237addc4` · SHA-256 `472c91ad66bd97bce82c27842c3905c68b6713bd8d1af3770a6b57f33d6845d5`.
- Este recibo no es de HEAD main actual. Al comparar el checkout E1 `2beeea14` con main `0a886307`: `continuity-cas.mjs` conserva blob `3c5c659b...` y `plan.schema.json` conserva `136dd700...`; `production-batches.mjs` (`ad55fa4b` → `6fbf4225`), `incremental-index.mjs` (`64b0e467` → `300c98c0`), `criterion-impact.mjs` (`00a4eac4` → `4c0c6c60`), `test-incremental-index.mjs` (`203c12bc` → `29626f17`) y `continuity-v242.json` (`d66e06f6` → `3e571d86`) tienen blobs diferentes. La evidencia de ejecución histórica se conserva, pero no verifica esos sucesores.

## Recibos E1 del corte STEM-11 (2026-12-26)

- Run Verificar Academia PHUMA Play [51905845429](https://github.com/c2melendez/desafio-gramatical/actions/runs/51905845429): SUCCESS, intento 1, checkout `0a886307dd144b277e4a5485f0104c27d9ba729a`. Jobs preflight 160479630803, verificar 160479780564 y M4 160479780586, en éxito.
- Artefacto m0-inventario [17895911245](https://github.com/c2melendez/desafio-gramatical/actions/runs/51905845429/artifacts/17895911245) · SHA-256 `08aa28a087a55d4a393c70c331d4aee134fd0d6aca472c5dbf951c1186654df5`, no expirado. El run ejecutó `test-incremental-index.mjs` en CI (`ci.yml`).
- Run Auditoría STEM horaria [51905845374](https://github.com/c2melendez/desafio-gramatical/actions/runs/51905845374): SUCCESS, intento 1. Jobs test 160479630544 y audit 160479694284, en éxito; publica la observación local STEM-11 del auditor.
- Estos recibos documentan el corte de main; no conceden PASS, REUSE ni adjudicación. El commit local que actualiza el observador STEM-11 se publicó después; sus recibos están en la sección siguiente.

## Recibos E1 del commit que publica el observador (2026-12-26)

- Run Verificar Academia PHUMA Play [51949880710](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949880710): SUCCESS, intento 1, checkout `902d5ac76620dabcfe917a24f1148c36a709393f`. Jobs preflight 160619184974, M4 160619351471 y verificar 160619351503, en éxito.
- Artefacto m0-inventario [17912064940](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949880710/artifacts/17912064940) · SHA-256 `7b0cee01c10f0a3d9424f4a5177ef389dc66b2fcad97e96ed7055b452c0d4326`, no expirado. Artefacto phuma-rdg-incremental-work-queue [17912373877](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949880710/artifacts/17912373877) · SHA-256 `6fbc4a4c012de61beafa928763de4793327a6fdc34d2413df831c55b69c9cdde`, no expirado.
- Run Auditoría STEM horaria [51949880713](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949880713): SUCCESS, intento 1, checkout `902d5ac76620dabcfe917a24f1148c36a709393f`. Jobs test 160619184919 y audit 160619265369, en éxito; la suite ejecutada suma 59 pruebas.
- Run Verificar previo del 26-dic sobre `d2241953`: [51949300994](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949300994) SUCCESS (preflight 160617378817, M4 160617523328, verificar 160617523378).
- Run Auditoría STEM horaria [51949300922](https://github.com/c2melendez/desafio-gramatical/actions/runs/51949300922) sobre `d2241953`: FAILURE en el job audit 160617432281 (`can only concatenate list (not "NoneType") to list`), con job test 160617378692 en éxito. La causa fue un `return lines` omitido en `audit_stem_receipts()` al mover la salida STEM-11 a `stem11_lines`. Se corrigió en `902d5ac7` con una prueba de regresión; el run 51949880713 confirma el nuevo resultado.
- Run Revisión docente - GitHub Pages [51950544096](https://github.com/c2melendez/desafio-gramatical/actions/runs/51950544096): SUCCESS sobre `902d5ac7` (jobs build 160621240420, deploy 160621789694). El run previo [51950008133](https://github.com/c2melendez/desafio-gramatical/actions/runs/51950008133) del mismo HEAD falló en build porque el guard de main exacto se ejecutó con main ya avanzado; no afecta al auditor STEM.
- Estos recibos documentan CI sobre el HEAD vigente; no conceden PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE: no se acredita el consumo integral de lotes, M1/M2 ni publicación de producto, y `PLAN_SCHEMA_LAG` continúa.

## Recibos E1 del commit de docs (2026-12-26)

- Run Auditoría STEM horaria [51951907197](https://github.com/c2melendez/desafio-gramatical/actions/runs/51951907197): SUCCESS, intento 1, evento `push`, checkout `b3fb2714d118a387d302ec41101a57fc0ce73d09`. Jobs test 160625471711 y audit 160625563469, en éxito; ejecuta 59 pruebas y publica la observación local STEM-11.
- Este run no adjunta artefactos: la consulta a `actions/runs/51951907197/artifacts` devuelve lista vacía.
- Este recibo documenta CI sobre el commit que publica los recibos en ficha y HTML; no concede PASS, REUSE ni adjudicación. La vigencia E1 sigue REVALIDACIÓN PENDIENTE y `PLAN_SCHEMA_LAG` continúa.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H11-01 | Implementación de agrupación presente | Agrupación determinista por scope/etapa/familia/criterios y partición de 450; no equivale a PASS. | OBSERVADO |
| H11-02 | Adjudicación individual separada | Los dossiers/tareas conservan ID/hash y criterios; el lote devuelve `new_pass: 0`. | OBSERVADO |
| H11-03 | Frentes independientes | `runFronts` conserva resultados fulfilled frente a errores hermanos. | OBSERVADO |
| H11-04 | Continuidad M1/M2 y escritor | Estado valida intento, checkout, momentos y recursos; CAS existe. No se acredita lease vivo en main. | OBSERVADO / E1 PENDIENTE |
| H11-05 | Drift E1/E2 | Cinco blobs (lotes, índice, planner, tests y continuidad) cambiaron tras el checkout E1; `criterion-impact.mjs` volvió a cambiar tras el corte del 24-dic (`99307e24` → `4c0c6c60`). `continuity-cas.mjs` y `plan.schema.json` conservan su blob. | REVALIDACIÓN PENDIENTE |
| H11-06 | Desfase de esquema | Continuidad 7.11 frente a `plan.schema.json` 7.8; el observador local lo detecta como `PLAN_SCHEMA_LAG`. | REVIEW |
| H11-07 | Cobertura real de consumidor | No hay recibo E1 que demuestre ejecución completa de lotes, M1/M2, adjudicación individual y publicación. Los recibos del corte acreditan CI sobre main, no el consumo integral de lotes. | NO VERIFICADO |
| H11-08 | Falso negativo inicial del observador | La primera ejecución exigía un marcador de planner inexistente; el planner real emite `CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE`. Se corrigió el token y se añadió una prueba de enlace al fuente nativo. Revalidación de la corrección pendiente. | CORREGIDA_CANDIDATA |
| H11-09 | Cobertura de CI y vínculo del planificador | El observador ahora verifica que `ci.yml` ejecuta `test-incremental-index.mjs` y que `production-batches.mjs` consume `planCriterionImpact`. La observación local y la de CI (run 51949880713) no reportan ausencia de esos controles. | CORREGIDA_CANDIDATA; CI verificado (run 51949880713) |
| H11-10 | Pruebas STEM-11 no se ejecutaban en invocación directa | El bloque `unittest.main()` estaba antes de las clases `Stem11*`, por lo que la ejecución directa omitía 6 pruebas. Se movió al final; la suite pasa de 52 a 58 pruebas. | CORREGIDA_CANDIDATA; CI verificado (run 51949880713) |
| H11-11 | Regresión en el auditor tras mover la salida STEM-11 | El job audit del run 51949300922 falló con `list + NoneType` porque `audit_stem_receipts()` perdió `return lines`. Se restauró en `902d5ac7` y se añadió una prueba de regresión (suite 59). El run 51949880713 termina en éxito. | CORREGIDA; CI verificado (run 51949880713) |
| H11-12 | Carrera del workflow de Pages con el push de corrección | El run 51950008133 falló en build al exigir main exacto mientras main avanzó a `902d5ac7`; el run 51950544096 sobre `902d5ac7` termina en éxito. | OBSERVADO; no afecta al auditor STEM |

## 5. Limitaciones

- La presencia de `buildBatches` y de pruebas de partición no demuestra que todos los lotes de los 90 subtemas hayan sido consumidos.
- El test de CAS/fixture no sustituye la observación de una reclamación real en la rama compartida.
- No se midieron tiempo por ID, espera, rendimiento, ahorro o conversión de lotes en esta auditoría.
- El preflight/selector de lint y el planificador 7.11 de criterios no son el mismo mecanismo que la agrupación STEM-11.
- La verificación E1 de 18-dic-2026 corresponde a un PR y a intento 2; el auditor previo consultaba siempre el intento 1. La primera observación completa también encontró un falso negativo por un literal esperado incorrecto; el marcador se corrigió en `9c87490` y se añadió prueba que compara el observador con `criterion-impact.mjs`. La ejecución posterior del auditor queda pendiente en run `51657043279`.
- Los recibos del corte 2026-12-26 corresponden al commit previo a la actualización local del observador; la observación local no ejecuta lotes ni verifica un lease vivo.
- El observador es estático y no compara blobs E1/E2 por sí solo; el cotejo de huellas se registra en esta ficha.

## 6. Recomendaciones y estado

| Recomendación | Estado |
|---|---|
| Incorporar STEM-11 a `implementation_audit.py`, contrastar capacidades nativas y conservar aceptación separada. | CORREGIDA_CANDIDATA; observación local y CI sin ausencias (run 51949880713) |
| Leer el intento real de Actions en vez de fijar `attempts/1/jobs`. | CORREGIDA_CANDIDATA; CI verificado (run 51949880713) |
| Reejecutar el consumidor nativo en main y producir recibo E1 con job, intento, checkout y artefacto/digest exactos. | PARCIAL: recibos CI 51949880710 y 51949880713 sobre main `902d5ac7`; consumo integral de lotes sigue PENDIENTE |
| Reconciliar 7.11/7.8 en esquema, ensamblador y lectores con migración y pruebas, sin alterar históricos. | PENDIENTE; observador reporta `PLAN_SCHEMA_LAG` |
| Mantener fallback amplio mientras las dependencias transitivas no estén completas. | VIGENTE COMO LÍMITE |
| Verificar CAS sobre la rama compartida y rechazos de HEAD/propietario obsoletos. | PENDIENTE |
| Medir ventanas comparables antes/después para productividad y avance neto. | PENDIENTE |
| Fijar con prueba la correspondencia del observador con el marcador real del planner 7.11. | CORREGIDA_CANDIDATA; prueba presente; CI verificado (run 51949880713) |
| Añadir al observador la invocación real en CI y el vínculo `production-batches` → `planCriterionImpact`. | CORREGIDA_CANDIDATA; observación local y CI conformes (run 51949880713) |
| Renovar E1 sobre el commit que actualiza el observador. | PARCIAL: recibos CI 51949880710 (m0-inventario 17912064940) y 51949880713 sobre `902d5ac7`; consumo integral de lotes sigue PENDIENTE |

## Conformidad operativa transversal

- **STEM v2.2:** el mecanismo observado corresponde a STEM-11 y sus prerrequisitos STEM-02/04/05/06/07. La agrupación no adjudica y conserva el ID/hash, los momentos M1/M2 y el escritor por alcance. No se dictaminan mecanismos posteriores.
- **ADM v2.2:** la preparación por lote no sustituye la rúbrica A–H, B VERIFIED, C09 ni la adjudicación individual. No se transfieren reactivos, claves, PASS o aceptación entre Play y PAA. La publicación sigue limitada a GitHub Pages y sus gates nativos; este recibo no acredita publicación.
- **UNI v6.1:** solo se toma como referencia de interoperabilidad técnica y aprendizaje activo; no se importan currículos, aprobaciones humanas, laboratorios ni criterios de aceptación universitarios a ADM.
- **SCI v2.2:** no se trasladan cuotas de runners, umbrales, matrices, gates científicos ni PASS de Lite/Plus. La reutilización técnica exige evidencia y autoridad ADM propias.
- **Residual:** el código no demuestra una excepción operativa válida a una tercera intervención, ni un lease vivo en la rama compartida. Esos extremos permanecen sin evidencia y no se presumen conformes.

## 7. Instrumentación, continuidad y dictamen

Auditor nativo: `.github/scripts/implementation_audit.py`; pruebas: `.github/scripts/test_implementation_audit.py`; workflow: `.github/workflows/stem-audit.yml`. El observador ampliado detecta presencia/ausencia de batching, indexación, continuidad, CAS, planificador 7.11, pruebas, invocación en CI, vínculo del planificador y guardia no-PASS. Su salida se incorpora al cuerpo principal del auditor junto a STEM-02..10. No autentica por sí solo el contenido del recibo ni el consumo real.

**Dictamen STEM-11 Play:** implementación estructural observada; vigencia E1/E2 **REVALIDACIÓN PENDIENTE**; aceptación del producto **NO CONCEDIDA**. El commit del auditor ya está publicado y su CI anotado (runs 51949880710, 51949880713 y 51951907197 sobre `b3fb2714`). Próxima acción: reconciliar el contrato de esquema antes de ampliar reutilización y obtener evidencia E1 del consumo integral de lotes.

## Observación local STEM-11 (2026-12-26)

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgo local: `PLAN_SCHEMA_LAG` (continuidad 7.11 vs schema 7.8). No se reportan ausencias de batching, índice, continuidad M1/M2, CAS, planificador, pruebas, invocación CI ni guarda sin PASS. Esta observación es estática: no ejecuta lotes, no verifica un lease vivo y no concede PASS ni REUSE. La misma observación se ejecutó en CI (run 51949880713, job audit 160619265369, éxito).

<!-- stem-sync:v1 -->
## Sincronización documental · AP-11

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `d37d3cdcf827849ac5dcd455fb6eb7490864c32acc82742c3fd7600622207983`
- Acción del informe · Agrupar preparación y conservar decisión individual por ID

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-11 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-11 · main b829d3eb · REVIEW. Δ 0. Preserve per-ID adjudication and current partition; revalidate only if batch/continuity contract changes.


### ADM · AP-11 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 1 metadatos verificados, 1 huellas verificadas y 4 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-11 · main 23243356 · REVIEW. Δ 0 cierres. Cola y despacho idénticos por ID y hash a 17947499128, 2329 entradas en 7 frentes. CE01 B sin vínculo actual. Fracciones conserva 450 Juegos. Mantener particiones y escritor.

### AP-11 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 1 metadatos y 1 huellas verificadas, 4 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-11 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 1 metadatos y 1 huellas verificadas, 4 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-11 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-11 · 27-dic-2026 · preparación y recuperación por ID

STEM y ADM v2.2 · c2melendez/desafio-gramatical · main `f1a62d1ab51bbe6a0d036891ce13d461182a466f`. [CI de referencia](https://github.com/c2melendez/desafio-gramatical/actions/runs/52225926000/job/161502618350) · intento 1 · [ZIP 18022771214](https://github.com/c2melendez/desafio-gramatical/actions/runs/52225926000/artifacts/18022771214) · sha256:0a84d0022fdece88f5ea50d18ec10d86ec2bb51f9f7883e004d62e4a1fc1a209. Huellas y continuidad en [índice](../certification/stem-adm-matrix-2026-12-16.json), stem_revalidation_20261227_11.

Play · 2329 ID en 7 frentes, 2303 preservados y 26 activos. Idea principal 19 y Vocabulario en contexto 7. Los otros cinco frentes no tienen tareas de lote activas. No se reabre CE01.

H11-01/02 y H11-05 · CORREGIDA_CANDIDATA. El lector 18019327612 detectó cambios de instrumentos. El plan carecía de una comprobación integral de decisiones por ID al recuperar resultados. SAC INTERVENE. RUN técnico 7.11 en el mismo intento. Se contrasta cada tarea con el dossier y el lote, se prepara por modalidad, nivel, familia, etapa y criterios y se verifica la unión sin duplicados. qa/certification/rdg/test-validate.mjs cubre 901, deriva, interrupción y recuperación. Sin escritura curricular ni tercer momento. Sin PASS, REUSE, publicación ni ahorro inferido.

**Próxima acción** Verificar E1 del sucesor integrado y su recibo transversal. Conservar los pendientes anteriores, CAS antes de escribir y cobertura amplia por grafo incompleto. Revisar ante cambio de dependencia o dictamen.

### IP-03 · AP-11 · 28-dic-2026

28-dic-2026 · ADM Play · ADM y STEM v2.2 · main dbcb7cf703658eeebc237ae5e58935774c7a79aa → adm/ip03-450-dbcb7cf7. IP-03, Juegos. [Recibo individual](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-19-receipt.json) y [M4](https://github.com/c2melendez/desafio-gramatical/actions/runs/52352454715/job/161923544237). H12-07/08 y H15-03 de #616: job y run ligados, CI y [marcador](https://github.com/c2melendez/desafio-gramatical/actions/runs/52353814423/job/161929346260) correctos en este SHA. Mantener negativos de identidad y observar intermitencia Firefox, sin cierre global. SHA256 en recibo y dependencias del contrato R2 por ID. REVISIÓN AMPLIA 7.11 por grafo incompleto, sin trasladar PASS. Cola 18074981704: 17 vigentes y 19 en revisión → 36 en el índice local tras 152 elecciones. Inventario 450/450 cotejado contra Pages y 1312 entradas PAA 5fce7ea3 por ID y estímulo normalizado, sin colisiones exactas. Sin inferir ausencia de paráfrasis. SAC Play COMPLETE_COHORT, MEASURE_AND_CONTINUE. PAA INVESTIGATE pertenece a Operaciones. [Coordinador](https://github.com/c2melendez/Academia_Play/actions/runs/52334974845/artifacts/18067755711) 8dbfbbaf: 75 pares únicos, PLAY f4467765 y SIM 67a9b10d anteriores. No cubre este recibo. Tiempo académico, coste, ahorro y tasa comparables UNKNOWN. Verificar cola integrada, conservar activos y sincronizar por stem_sync.py cuando el corte común lo permita.

ADM Play · 28-dic-2026 · STEM-11 y STEM-15. Mismo intento, revisión 7.11 completa desde dbcb7cf7 (Pages) y 8c10436e (registro de 19). RECOVER_EVIDENCE tras agotar la selección de 36. [105 decisiones IP-03](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-composed-pass.json) · 55 pares y 50 tríos, buildBatches(450). M4 18075160800, 440 + 700 recorridos. Huellas originales de ambos JSON en main-idea-r243-admission.mjs. Oráculo desde los pasajes, contraste de fuentes, variantes sin permutaciones, dictamen individual, cero transferencia de las bases. 17 → 36 → 141 en la selección propuesta. 309 fuera de selección. Mantener abierto C09, preservar cinco cierres. Pruebas test-main-idea-r243-admission.mjs. Sin estimación de ahorro ni hora académica. Confirmar cola de main y sincronización de fichas: latestReceipt 18067755711 precede estas altas, el modo limitado no cambia el corte externo.

### AP-11 · R244 · M1

ADM Play · 28-dic-2026 · ADM/STEM v2.2 · adm/ip03-450-dbcb7cf7 desde f5d7dacf22964c8a96fa147ac99cae59f1f1f65f (#617). AP-11/12/15. SAC RECOVER_EVIDENCE. 141 en cola local y 309 candidatos fuera de selección. R188: 150 de Clasificar, 450 afirmaciones. R214: 36 bases de Construir más 9 semillas recompuestas hasta 150 con descarte. Quiz: 9 semillas, misma síntesis para proteger las 105 combinaciones. G por operación y estímulo normalizado sin colisiones exactas frente a 1312 filas PAA 5fce7ea3. H pendiente de idea-r244.json del M4 de Chromium, solo candidato en la ruta aislada. E y F por fuente y nivel. H15-03: en vez de repetir una revisión de 19, buildBatches(450) agrupa 309 por modalidad y nivel en 9 grupos. [Revisión](../certification/rdg/main-idea-r244.mjs) y [pruebas](../certification/rdg/test-main-idea-r244.mjs). B sin tomar la clave: 7 ambigüedades de anclas en Construir a 0 tras separar el boletín de feria y el de lluvia y precisar la función documental. 309 mutantes rechazados. 7.11 amplio por dependencia de instrumento e interfaz. Sin transferencia de PASS, sin tiempos activos comparables. Antes de adjudicar comparar la evidencia de M4 por ID y huella, confirmar entrega y verificar admisión en main. Coordinador 8dbfbbaf anterior, sincronización externa pendiente.

**Hallazgo · STEM-11 · Juegos R244** 28-dic-2026 · ADM Play · ADM y STEM v2.2 · main 705bb9e00155679861b2a827580dfa8ffc3b46bb → adm/ip-r244-activar-309. H-04-03 / H15-03 / H12-07/08. [CI #617](https://github.com/c2melendez/desafio-gramatical/actions/runs/52365905012) verificó la corrección de carga de M0 y M4 en 07f325fff609bdd1a3b6d268c637a8cca0f214b6, mismo árbol 2689c3ae672dc68a7c4e6473c6d1686c4767d041. [M1](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json) · 141 admitidos (+124), 309 adjudicables en 9 grupos con B por estímulo y H por ID (618 perfiles y 3372 rutas), sin PASS adicional. C09 abierto. PAA 5fce7ea3, 1312 entradas sin colisión exacta. 7.11 amplio por cambio de proveedor, conservar la selección y contrastar de nuevo CI, M4 y Pages de main antes de M2. MEASURE_AND_CONTINUE, sin ventana de coste ni ritmo activo comparable. Coordinador 8dbfbbaf, 75 pares, recibo 18067755711 anterior. Pendiente proyección del escritor programado y contraste SAC, sin REUSE.

### AP-11 · Idea principal · M2 · 28-dic-2026

141 anteriores y 309 decisiones por ID en nueve grupos. Verificar la cola de M2. [Recibo por ID](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json) · [Índice](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_ip244_m2_23b8adc7

28-dic-2026 · ADM Play · Idea principal · ADM/STEM v2.2 en Academia_Play 8dbfbbaf. Desde main 23b8adc7014503aa7edceafe5e182ef8892569d3 (#618), escritor adm/ip-r244-m2-23b8adc7. H-04-03 / H-05-04 / H12-07/08 / H15-03. La cola 18080636725 tenía 141 vigentes y 309 fuera de selección. RECOVER_EVIDENCE recuperó el escritor #618. La CI 52367770691 falló en estado_y_contratos. El manifiesto apuntaba a reading.ts 2d1bfda2. Corrección 38ab5cbe, blob 53f21e49 y proveedor R244 fijados. scripts/check_m0_contract_lock.py falló antes y pasó después con 19 archivos y cuatro pruebas negativas. CI 52371444940 superada. [CI de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52372771393) job 161993247640, M4 161993247590 artefacto 18081474572, cola 18081354990. [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52374795936) build 161999950392, deploy 162000939713, paquete 18083611552 y marcador exacto. Comparación de 3150 posiciones frente a 705bb9e0. Solo cambiaron las 309 previstas. 7.11 REVIEW_FULL_NATIVE_SCOPE por proveedor, selección y lector. MEASURE_AND_CONTINUE, nueve grupos, 3372 recorridos, 309 expedientes y decisiones individuales, 141 preservados. R244 amplía la comprobación de IP-03 a las operaciones IP-01 e IP-02 de Construir y Clasificar. Pruebas de compatibilidad, ambigüedad, mutantes y rechazo de recibos alterados en test-main-idea-r244.mjs. C09 abierto. Sin traslado a PAA 5fce7ea3, sin E2/E3 ni coste, tiempo activo o ahorro comparables. El índice de Idea principal tardó 5777 ms en la cola de 23b8adc7. El coordinador 18068075016 solo cubre cinco ejecuciones anteriores de Play, una fallida. El corte transversal 18067755711 observa f4467765 y 67a9b10d. La proyección automática posterior de fichas está pendiente. Recuperar la cola integrada y comprobar 450 vigentes y cero pendientes antes de contar la integración de M2.

### AP-11 · Idea principal · 28 dic 2026

ADM y STEM v2.2 · main `8a92b3de36c39776248a25fd86066b67fbc81daf` · `adm/ip-c09-e1-fcd3e4be` · 7.11 REVIEW. Juegos 450/450, 0 nuevos. RDG_READY y tres transferencias IP-T1 a IP-T3.

H11-10 · Se preservan los 450 Juegos de R243/R244. Los 177 expedientes PAA se vinculan individualmente a contenido, rúbrica, nivel y rol. Conservar la partición sin sumar objetivos compartidos. [Índice ip_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [E1](https://github.com/c2melendez/academia-paa-phuma/blob/de26075d28241c21f5b9ab89c39bcffd30e69015/qa/certification/evidence/ADM-ESPANOL-01-ip-c09-pages-e1.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52381293137) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52400590272). Verificar integración. Matriz 18092853675 en eb236dd5/8e2bfc7f. Bloques automáticos pendientes de sincronización. Se conserva la vigencia anterior sin nueva acreditación STEM.

### ADM Play · VC R252 · 2026-12-28 · H11-10

ADM y STEM v2.2 · main 614c35c5f6d02066fa2fa345a560c101a40e83e5 · [recibo](../../qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R252.json) · 7.11 REVIEW. El índice 18097135170 cubre 43 de 450. Conserva las 36 huellas de R242. En 2 de 7 bases R3 apunta al predecesor y se recupera la revisión de R236. El escritor adm/vocabulario-450-r252 agrupa 7 + 407 en nueve particiones con buildBatches. Prueba reproducible con node --import ./scripts/ts-resolve.mjs --test qa/certification/rdg/test-vocabulary-r252.mjs. Los controles rechazan estímulo ausente y opciones repetidas. Sin colisiones exactas con 1042 y 270 entradas de PAA en 18095385862.

RECOVER_EVIDENCE · MEASURE_AND_CONTINUE. Coordinador 52398595690, artefacto 18092853675, 40 + 35 pares únicos. Las revisiones observadas eb236dd5 y 8e2bfc7f difieren de ambos consumidores. Sin ventana comparable para VC. +0 PASS, tiempos activos y coste desconocidos. Pendiente recuperar M4 para cada huella, revisar A–H y comprobar activación y publicación por separado. Proyección de fichas pendiente del escritor.

28 dic · #621 · M1 f3569753, CI 52408632829, M4 18097571732 sobre 76aec451. 828 observaciones y 4386 recorridos. SAC detectó en 114 Quiz 59 claves de longitud extrema por caracteres y 22 por palabras. En Clasificar los 150 repetían la misma distribución de etiquetas. Se ajustaron los distractores y se aislaron los tres juicios. Resultado local 0, 0 y 42 respectivamente, 150 conjuntos sin permutas. Cambiaron 403 huellas. Revalidar M4 y Pages por checkout exacto. La selección sube de 43 a 450, sin admisión automática.

28 dic · H11-10 / H15-03 · excepción material en #621. CI 52409883057, job 162119188240, cola 18098376021. C02 reconstruía el texto de R242 desde nuevas bases. 152 discrepancias reproducidas. Se separa la fuente histórica de los contrastes contextuales, con 1785 controles y 0 bloqueos locales. M0 detectó pérdida de las reglas de tres fuentes. Se recuperaron 100 originales con el oráculo nativo y 75 de 150 distribuciones de etiquetas son completas. VC-04 sustituye al objetivo avanzado en 16 ejercicios intermedios por la condición que limita «provisional». Revalidar por ID y checkout, sin arrastrar las pruebas de M1.

### H11-10 · Vocabulario R252 · E1 por ID · 2026-12-28

La cola 18098819839 confirma 450 seleccionados frente a 43, 36 vigentes y 414 revisiones. Se resolvieron las siete bases y las 407 restantes. C02 corrigió 152 incoherencias al derivar desde el estímulo vigente y conservar las referencias históricas. 1.785 derivaciones, cero bloqueos. M4 18098832475, 828 observaciones y 4.386 recorridos. 414 decisiones A–H reproducibles, negativas de H, decisión y oráculo. Cotejo contra 1.042 y 270 registros PAA en 18095385862. Sin colisiones de ID, estímulo ni conjunto de opciones.

ADM Play · ADM y STEM v2.2 · main `23b616263aa4e054a2a33fa0f5058045e1d76c43` · `adm/vocabulario-450-e1-23b61626` · [decisiones por ID](../../qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R252-pass.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52412489424) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52413613413). 7.11 REVIEW del mecanismo, sin nueva acreditación. Control del producto por ID. Mantener C09 abierto, docente y empírico pendientes. Verificar cola tras la integración y contrastar las 14 posiciones de PAA en c9838134 sin transferir resultados. La matriz del coordinador 18092853675 refleja eb236dd5/8e2bfc7f. Proyección automática pendiente hasta actualizar los recibos de consumidor.

### ADM Play · R252 · verificación integrada · 28 dic 2026

H11-10. Los tres recibos contienen 15, 21 y 414 decisiones. La cola confirma el cierre del banco de Juegos, 450 identidades vigentes, sin sucesores ni revisiones pendientes.

ADM y STEM v2.2 · main 443bd2a68902c5a3eafcedb656d691db057c201b · adm/vocabulario-450-cola-443bd2a6 · 7.11 REVIEW de vigencia transversal. [Cola](https://github.com/c2melendez/desafio-gramatical/actions/runs/52416942435/artifacts/18102020859) · [continuidad y huellas](../certification/rdg/continuity-v244.json) · [rechazo de Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52419094836). M4 18102201096 y 18102066953 reproducen los 4.386 recorridos de Vocabulario de 18098832475. Conservar publicación 23b61626, verificar sucesor, C09 abierto. Proyección automática pendiente. Sin nueva acreditación de mecanismo.

### Vocabulario en contexto · 28 dic 2026 · H11-10

ADM y STEM v2.2 · 0a59a638 · Play main 270f7f16 → adm/vc-c09-270f7f16. Un solo escritor por partición. De 168 pendientes de E1 a 150 y 18 decisiones individuales con B independiente y A–H, sin incorporar las 14 versiones heredadas por segunda vez. 7.11 REVIEW_FULL_NATIVE_SCOPE. RECOVER_EVIDENCE y MEASURE_AND_CONTINUE. [Recibo E1](https://github.com/c2melendez/academia-paa-phuma/blob/93cd8fbd8de3e5f8594a9cfcda1e9ce5bfce7f1e/qa/certification/evidence/ADM-ESPANOL-01-vc-c09-pages-e1.json) · [Índice y dependencias](../certification/stem-adm-matrix-2026-12-16.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52421482518) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52430064967). Contenido contrastado con Pages. Verificar integración de metadatos y proyección por stem_sync.py. 18092853675 observó versiones anteriores. Sin transferencia de vigencia, E2, E3 ni activación del examen.

### Inferencias · 28 dic 2026 · 7.11 REVIEW_FULL_NATIVE_SCOPE

ADM y STEM v2.2 · 6e1296a60c8f9cd825904cc89e3876c09bf796f7 → adm/inferencias-450-certification-20261220. H11-10 / H14-03 / H15-03. 450 publicados cotejados, 426 pasajes. 228 tareas híbridas omitían validar la modalidad real. Se corrigió la selección y se rechazaron dos mutantes antes aceptados. Quiz con clave única más larga 148/150 → 0/150 en la proyección, 45 lecturas y 105 combinaciones. Falta contrastar transferencia y feedback de Clasificar y Construir, ejecutar H y adjudicar por ID. Sin activación. RECOVER_EVIDENCE en Play. INVESTIGATE MAT-ARIT-01 y REVIEW_CURRENT_PAGES NATURALES-01/SIM no son decisiones de Inferencias. MEASURE_AND_CONTINUE. 18093676280 sin ventana comparable. Horas activas, tasa y coste desconocidos. [Índice inference_m1 y pruebas por identidad](../certification/stem-adm-matrix-2026-12-16.json). C09 abierto, 0 altas. Verificar CI, integración y proyección posterior a 18092853675.

### 28 dic 2026 · AP · Inferencias · transferencia

H11-10 / H14-03 / H15-03 · #517, 07bc5b93. M0 52440063152 falló. Prueba en entorno Node y lectura de testigos por ruta de proyecto. M1 local reviewInferences: 450 ID en nueve grupos, 150 Quiz sin pista de longitud, 150 Clasificar con justificación y 150 Construir con distractor. Mutantes de duplicidad y secuencia rechazados. 7.11 RUN por cambio material. Recuperar M0, M4 (inference-450.json) y Pages para verificar H y adjudicar. MEASURE_AND_CONTINUE sin ventana SAC equivalente. Coste y tasa desconocidos. C09 abierto, cero PASS nuevos. [Recibo inference_m1](../certification/stem-adm-matrix-2026-12-16.json)

### Inferencias · M2 · STEM-11

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-11

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · AP · Lectura crítica · adm/lc-m1-1dfaa5ad · 8d0a19d59b41cba86822e864d99ebff377905a74 · ADM y STEM 2.2 · 7.11 REVIEW. H11-10/H14-03/H15-03. En 52460466526 M0 rechazó el pin de reading.ts y M3 comparó las cláusulas sin el separador correcto. C02 derivó 192 bloqueos por puntuación. Corrección candidata limitada a LC. C02 1.785 claves, 0 bloqueos y 22 avisos. M3 contrasta dos apariciones por fuente, 350 triples. 450 mutaciones rechazadas. Selector docente por ID. Conservar los ocho C09. Revalidar M4 y Pages del sucesor. Sin altas por CI. MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. [Recibo](../certification/stem-adm-matrix-2026-12-16.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52460466526).

**Hallazgo · STEM-11 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-11 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-11 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-11 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-11 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-11 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

29 dic 2026 · ADM AP · main 1cfb8e58a8938261fc10cf9e52852cd5659999c1 · ADM/STEM v2.2 · 7.11 REVIEW. CN-PC-01 · 324 de 450 ID fuera del mapa propuesto y 62 respuestas de ejemplificación sin puente explícito. Corregir la distinción caso/adición en CN-A3. Mapa calculado por operación en las nueve celdas, sin alterar estímulos. Corrección candidata, sin altas. Revalidar --uni, M4 y Pages. #49 y H14-03 pendientes hasta E1. H15-03 · SAC anterior MEASURE_AND_CONTINUE, sin serie compatible, tiempo activo y coste desconocidos. [Recibo](../certification/stem-adm-matrix-2026-12-16.json) · [Control](../certification/rdg/cn-games.mjs).

### 2026-12-29 · STEM-11 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-11 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H11-10/H14-03 · a04e4743 · CI 52654004369. El control histórico reutilizaba la clave A tras la reescritura. 248 incidencias reproducidas. Se fijan los 100 ID prioritarios de Corrección y se contrasta el estímulo actual y el linaje. high-impact-review.mjs revisó 53 originales prioritarios y 56 derivados, sin incidencias. Rechazó la clave mutada en la cola. Revalidar en CI. Sin altas.

29 dic 2026 · H11-10 · 2735d57a · puerta M0 52655306746. Se reprodujo una expectativa obsoleta de editorial-triage-147 en 7 sucesores. Se conserva la comprobación del original y se comprueban los 30 tríos activos de sujeto, regla y resultado. Verificar la suite en CI. Sin altas.

**Hallazgo · STEM-11 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-11 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H11-10/H15-03 · Play 484efea5. Una sola secuencia permitía responder Clasificar sin leer. Se alternan afirmaciones directas y de descarte, y se exige observar los seis patrones mixtos en cada nivel en bm-review.mjs. Revalidar M4 y los 150 ID de Clasificar. Sin altas.

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM Play · c2melendez/desafio-gramatical · adm/bm-m2-7ec15af0 · 324d1fbdd1a4e51b684e3d7beeb4894f3e472806 · ADM y STEM v2.2 · H15-03 / VIGENCIA-STEM-001. Biomoléculas M2, 7.11 DIAGNOSE → RUN. Job 163051306664 de 52685979596. El lector posterior al CAS falló con ENOBUFS al superar 1 MiB. El checkpoint de 1.126.618 bytes se leyó íntegro con el mismo límite de 32 MiB que usa el escritor. Se verificaron bytes, lectura pequeña y rechazo de objeto ausente. Revalidar el control de escritor canónico STEM-06 y la cola completa en CI. El remedio no cambia las decisiones ni el examen. PAA #444 integrado en f9ba8b97. Sin tasa SAC comparable. Proyección con contract QA 52687228175, artefacto 18214592184, previa a esta integración.

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-11 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-11 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-11 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-11 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-11 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-11 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-11 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-11 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-11 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-11 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-11 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-11 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · STEM y ADM v2.2 · main 47e36789fea991608e674d960aedd17f3efdf91b · EA-E-01 · H11-10, H14-03, H15-03. Elisión y adición. M4 de #660, artefacto 18307608939. La devolución de Construir mencionaba tres datos nuevos en 30 ID y opciones inexistentes en 50. Corregir E y revalidar H, preservar los ID y claves. Proveedor, contrato M0 y prueba rdg-elision.test.tsx. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC RECOVER_EVIDENCE sin tiempo comparable. Excepción material de M2. Candidato, sin altas. Esperar CI y Pages del sucesor para E1. Proyección transversal pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)
