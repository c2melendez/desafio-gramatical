# STEM-10 — Selección de regresión por impacto · ADM Play

**Corte E1:** 2026-12-24 · **Checkout de ejecución:** `f8ba8995c536e171aa9185a45ec55ea6549f0624` · **Rama:** `main`  
**Estado heredado del índice:** IMPLEMENTADO — VIGENTE (alcance histórico). **Estado actual contrastado:** PARCIAL · **Vigencia:** REVALIDACIÓN PENDIENTE para selección integral de regresión por impacto.  
**Autoridad:** STEM v2.2 §12 STEM-10 y perfil ADM v2.2. Esta ficha no concede PASS de producto, adjudicación, publicación ni permiso para omitir CI.

## Alcance revisado y resultado

La revisión distingue tres mecanismos que no deben confundirse:

1. **Preflight de lint por rutas modificadas.** `scripts/preflight-changed-lint.sh` calcula un plan conservador `none / changed / full`. El plan `changed` limita el lint temprano a archivos TypeScript/JavaScript modificados; `none` solo elimina ese lint temprano cuando no hay archivos lintables que revisar; base ausente, diff no confiable, cambios mixtos, datos/contratos/índices/oráculos/configuración o entradas no clasificadas llevan a `full`. `scripts/test-preflight-changed-lint.sh` prueba selección, fallback, cambios mixtos y propagación de fallos.
2. **Índice y planificador 7.11 por ID/criterio.** `qa/certification/rdg/incremental-index.mjs` compara huellas de contenido, inventario y dependencias; un cambio de fuente/dependencia reabre la evidencia afectada. `qa/certification/rdg/criterion-impact.mjs` planifica candidatos de impacto y devuelve autoridad consultiva `CRITERION_IMPACT_SHADOW_NO_PASS_NO_REUSE`. No selecciona suites CI por rutas ni autoriza saltar pruebas.
3. **Runner M0.** `scripts/qa_m0.py` conserva las etapas requeridas y ejecuta la suite completa `bun run test`; `run_regression_pair()` comparte una sola ejecución dentro del mismo proceso para dos obligaciones equivalentes. El runner declara expresamente que no hay caché histórica ni reutilización entre jobs. No se debe presentar esa compartición intraproceso como regresión selectiva o reutilización cross-job.

**Dictamen:** Play tiene selección de alcance para lint temprano y selección de evidencia por ID/criterio, pero no una selección integral de regresión que permita omitir etapas M0 en función de archivos modificados. La suite M0 completa permanece obligatoria y se ejecuta. Se conserva el estado histórico heredado sin transferirlo a la implementación actual.

## Índice, fuentes y dependencias

- `qa/certification/rdg/continuity-v242.json` declara `criteria_revision: 7.11`.
- `qa/certification/rdg/plan.schema.json` conserva `schema_version: 7.8`. La discrepancia se mantiene como REVIEW: antes de ampliar decisiones por impacto debe reconciliarse el contrato/validador efectivo; no se presume equivalencia de versiones.
- El contrato `qa/certification/rdg/contracts/MAT-ARIT-01-R4.json` declara huellas de dependencias del frente R4. Son huellas locales al contrato, no un grafo global de regresión de todo ADM.
- El planificador 7.11 valida contexto y dependencias; su salida es consultiva, sin PASS, REUSE ni publicación. No hay una regla que convierta automáticamente un diff de repositorio en omisión de pruebas.
- El preflight solo gobierna el lint temprano. `.github/workflows/ci.yml` mantiene el runner M0 y los controles posteriores como obligaciones independientes.

## Recibo E1 contrastado

- [Run CI 51512932866](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866): SUCCESS, intento 1, checkout `f8ba8995c536e171aa9185a45ec55ea6549f0624`.
- Recibo E1 auditable: [verificar 159198715937](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866/job/159198715937) · [m0-inventario 17739105945](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866/artifacts/17739105945) · SHA-256 `62acc196681341835d13374c347912d0f308db6577752a31360781aa5345a1f1`. El artefacto pertenece al job M0 del mismo run; no es salida del preflight.
- [Job preflight 159198422001](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866/job/159198422001): SUCCESS. El job ejecutó las pruebas del selector `test-preflight-changed-lint.sh` (26 casos aprobados), con los escenarios de cambios y fallback.
- [Job verificar 159198715937](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866/job/159198715937): SUCCESS; incluye la ejecución nativa M0 y sus verificaciones de cierre.
- [Artefacto m0-inventario 17739105945](https://github.com/c2melendez/desafio-gramatical/actions/runs/51512932866/artifacts/17739105945) · SHA-256 `62acc196681341835d13374c347912d0f308db6577752a31360781aa5345a1f1`. Es el artefacto de inventario M0 del mismo run; no es una salida producida por el job preflight ni se usa para afirmar selección de regresión.
- Los blobs E2 de los instrumentos relevantes se cotejaron contra el checkout E1 `f8ba8995`; los seis archivos centrales de preflight, runner, CI y planificador conservan el mismo blob que en ese checkout.

## Casos cubiertos y límites

| Caso | Resultado nativo observado | Límite |
|---|---|---|
| Archivo lintable modificado | Lint temprano solo sobre el conjunto modificado | No omite M0 |
| Base ausente / diff no confiable | Fallback a lint completo | Conservador |
| Contrato, índice, fuente, oráculo o cambio mixto | Fallback amplio | No hay selección parcial de la suite M0 |
| Cambio de dependencia en índice 7.11 | Evidencia por ID se reabre | No es selección de tests por ruta |
| Dos obligaciones M0 equivalentes | Una ejecución compartida intraproceso | No es caché ni reutilización entre jobs |
| Error/timeout de la suite completa | Fallo bloqueante | No se acepta resultado sintético |

**No se acredita** una matriz de mutantes por ruta ni un conjunto mínimo de suites ejecutadas para cada clase de cambio. La ausencia de esa evidencia no es regresión: el sistema conserva fallback completo y no omite controles obligatorios.

## Huellas E2 del checkout E1

| Archivo | Git blob SHA |
|---|---|
| `scripts/preflight-changed-lint.sh` | `afee2e13bfc892e099d4a583f1468df061e49051` |
| `scripts/test-preflight-changed-lint.sh` | `88a5ae0be178e748fd21ddc1acc62c04bce7c21c` |
| `scripts/qa_m0.py` | `03532a5bfa15789aab7f4f58c00ec8a091a42c65` |
| `scripts/test_qa_m0.py` | `dc8c842e35794d3cfd1ed2b85aa6921b9411fcbf` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` |
| `qa/certification/rdg/contracts/MAT-ARIT-01-R4.json` | `5ee9548ef620a7b67c3b1c0df8d553360469c283` |
| `qa/certification/rdg/test-criterion-source-binding.mjs` | `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |

## Observación local STEM-10

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Sin discrepancias de las reglas locales STEM-10 en los archivos presentes (selector de preflight, pruebas, invocación en CI, guarda sin PASS y vínculo del planificador 7.11). Esto no es PASS ni vigencia del HEAD; no acredita selección integral de suites ni omisión M0.

## Recibos E1 del corte STEM-10 (2026-12-26)

- Run Verificar Academia PHUMA Play [51904320005](https://github.com/c2melendez/desafio-gramatical/actions/runs/51904320005): SUCCESS, intento 1, checkout `9477309482234fcfa3ca3cf156cd60c3c851c885`. Jobs preflight 160474804782, verificar 160474931789 y M4 160474931864, en éxito.
- Artefacto m0-inventario [17895106811](https://github.com/c2melendez/desafio-gramatical/actions/runs/51904320005/artifacts/17895106811) · SHA-256 `1f83a6389e6ff0d78c65c87dc150540b0a7978520b17e9538ce4c7f7d8d45ae9`, no expirado.
- Run Auditoría STEM horaria [51904320015](https://github.com/c2melendez/desafio-gramatical/actions/runs/51904320015): SUCCESS, intento 1. Jobs test 160474804690 y audit 160474857431, en éxito.
- Run Revisión docente - GitHub Pages [51905289116](https://github.com/c2melendez/desafio-gramatical/actions/runs/51905289116): SUCCESS, intento 1.

Estos recibos documentan la ejecución del corte; no conceden PASS ni acreditan selección integral de suites.

## Instrumentación y continuidad

Huellas E2 de los lectores actualizados: `.github/scripts/implementation_audit.py` `dab65e4e88337e5853d59cd7a04d134c04e61e1f`; `.github/scripts/test_implementation_audit.py` `45c550c8daba3492a6bf9b0e6ea9e70fae48d66c`. El lector incluye STEM-10 sin añadir IDs ausentes ni alterar los cierres previos.

El auditor nativo `.github/scripts/implementation_audit.py` incorpora STEM-10 al lector de recibos y huellas; `.github/scripts/test_implementation_audit.py` prueba el parseo del recibo y de la huella E2. No se creó un segundo planificador, ledger, workflow o gate.

**E1 STEM-10:** VERIFIED para el preflight de lint y ejecución M0 del checkout indicado; NO_VERIFICADO para selección integral de suites de regresión por impacto.  
**Siguiente acción:** reconciliar la versión 7.11/7.8 del esquema y, si se desea reducir la suite M0, aportar una matriz completa de impacto y pruebas de mutación que pruebe cobertura equivalente antes de permitir cualquier omisión.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-10

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `11fd7e6eaa5ca3059e4dce8df1715e8fbfb15f99d152d415be43657468e3eabc`
- Acción del informe · Seleccionar regresión mínima con fallback amplio ante grafo incompleto

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-10 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-10 · main b829d3eb · REVIEW. Δ 0. Revalidate only criterion-impact/index/oracle contract changes.

H-09-ADM-PAGES · pages-docente.yml clasificaba el diff de este PR como publicable por las fichas y auditores. R-09-ADM-PAGES en validación. Al ejecutar las funciones Bash del workflow, el conjunto exacto pasó de publicar a omitir. Alcance vacío, mixto o desconocido conserva la ruta de publicación y sus controles. Sin cambios de permisos ni producto.

**Próxima acción** H-09-ADM-PAGES · publicación indebida por metadatos STEM. Corrección candidata en publication_scope. Verificar alcance y deploy omitido en main.


### ADM · AP-10 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 1 metadatos verificados, 12 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-10 · main 23243356 · REVIEW. Δ 0 cierres. Revalidate only criterion-impact/index/oracle contract changes. H-09-ADM-PAGES · publicación indebida por metadatos STEM. Corrección candidata en publication_scope. Verificar alcance y deploy omitido en main.

### AP-10 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 1 metadatos y 12 huellas verificadas, 0 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-10 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 1 metadatos y 12 huellas verificadas, 0 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-10 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-10 · 27-dic-2026 · regresión por impacto

STEM y ADM v2.2 · Academia_Play 939abc39 · c2melendez/desafio-gramatical · main `c7dc41d0e244bce5c46c530ae21888f29eb2a302` · [índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_10.

El preflight comprueba base, checkout y primer padre de PR. Runner, índice, oráculo y dependencias compartidas fuerzan lint completo. El fallo 17 se propaga tanto en changed como en full. M0 y M4 conservan su alcance. Prueba local `bash scripts/test-preflight-changed-lint.sh` (exit 0). H-10-ADM · El lector aceptaba nombres en comentarios. Ahora compara 8 blobs y rechaza cada mutación por separado. R-10-ADM · Conservar la cobertura amplia ante entradas desconocidas. [CI de referencia](https://github.com/c2melendez/desafio-gramatical/actions/runs/52211201626/job/161455294473) · [inventario M0](https://github.com/c2melendez/desafio-gramatical/actions/runs/52211201626/artifacts/18015684612) · SHA-256 `0649bfada58fd0f50e67810e9824fb8dbdaf5bf5c7116308e21b2db311ac4633`. El artefacto es anterior al cambio y no certifica el selector nuevo.

**Próxima acción** REVIEW · verificar CI del sucesor y reconciliar el lector transversal. 7.11 RUN técnico, Δ 0 ID, sin PASS, REUSE ni publicación. Sin ventanas SAC comparables. Se mantienen los pendientes anteriores.

[PR #594 · primer control M0](https://github.com/c2melendez/desafio-gramatical/actions/runs/52214891775/job/161467290458) falló. Se reprodujo el fallo del repositorio de prueba con GITHUB_SHA ajeno y se corrigió su entorno. La huella anterior se conserva en fixture_predecessor. Sin cambios en el runner M0.

### AP-10 · cierre técnico · 27-dic-2026 · 21:47 Honduras

IMPLEMENTADO · [PR #594](https://github.com/c2melendez/desafio-gramatical/pull/594) · main abe830103938b871a9ef3742a3f933fe1b4b42dc · [preflight](https://github.com/c2melendez/desafio-gramatical/actions/runs/52217539461/job/161475559460) · [M0](https://github.com/c2melendez/desafio-gramatical/actions/runs/52217539461/job/161475768153) · intento 1 · 31 obligaciones. ZIP 18019167898 SHA-256 b3de49c1ff4e8d6c407201266b568e20e54e9a64b38c2c5340968a1af7de9473.

El [lector transversal](https://github.com/c2melendez/Academia_Play/actions/runs/52219077992/artifacts/18019327612) verificó PLAY_EARLY_LINT y los tres controles del planificador. H-10-ADM corregido. R-10-ADM verificada en este checkout. Ante cambios materiales revisar las huellas, mantener M0 completo y medir con ventanas comparables. Sin PASS ni REUSE académicos.

### Inferencias · M2 · STEM-10

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-10

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-10 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-10 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-10 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-10 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-10 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.

29 dic 2026 · ADM Play · desafio-gramatical · adm/run-20261229-independencia-c09 · 8be4246b07e1f062b4d7552d9f24f823a5ef9bff · ADM y STEM v2.2. VIGENCIA-STEM-001 / H14-03 / H15-03. 7.11 DIAGNOSE → RUN. La auditoría 52591237731, job 162733022795, detectó seis regresiones. Faltaba conciliar las huellas SHA-256 y Git de incremental-index.mjs y vocabulary-r242.mjs tras añadir Independencia. Se acotó la transición a versiones exactas en .github/scripts/implementation_audit.py. Siete pruebas locales correctas en .github/scripts/test_implementation_audit.py, con mutaciones y compatibilidad de Lectura crítica, Genética, Vocabulario e Inferencias. Pendientes CI remota, integración y verificación en main. Sin nuevas admisiones por la corrección. Proyección del coordinador pendiente.


### 2026-12-29 · STEM-10 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-10 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

CN-STEM05-01 · 29 dic 2026. La revisión e86488d2 de vocabulary-r242.mjs dejó Inferencias y Vocabulario en REVIEW por la lista de huellas de observe_reading_e1. Tras comprobar el cambio acotado a Conectores se agregó la huella exacta. Ambos recibos vuelven a MATCHED localmente. Verificar en CI la compatibilidad y el rechazo de cambios ajenos.

**Hallazgo · STEM-10 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-10 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-10 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM Play · c2melendez/desafio-gramatical · adm/bm-m2-7ec15af0 · 324d1fbdd1a4e51b684e3d7beeb4894f3e472806 · ADM y STEM v2.2 · H15-03 / VIGENCIA-STEM-001. Biomoléculas M2, 7.11 DIAGNOSE → RUN. Job 163051306664 de 52685979596. El lector posterior al CAS falló con ENOBUFS al superar 1 MiB. El checkpoint de 1.126.618 bytes se leyó íntegro con el mismo límite de 32 MiB que usa el escritor. Se verificaron bytes, lectura pequeña y rechazo de objeto ausente. Revalidar el control de escritor canónico STEM-06 y la cola completa en CI. El remedio no cambia las decisiones ni el examen. PAA #444 integrado en f9ba8b97. Sin tasa SAC comparable. Proyección con contract QA 52687228175, artefacto 18214592184, previa a esta integración.

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-10 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-10 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-10 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-10 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-10 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-10 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-10 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-10 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-10 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-10 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-10 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-10 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)

**STEM-10 · EA · verificación de Pages**

31 dic 2026 · ADM y STEM v2.2 · Elisión y adición · c2melendez/desafio-gramatical main 9a3bbd6c2d851978cddec93083ea5f6738046090. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18311858175 · 900 registros y 4200 recorridos. Repaso y transferencia coinciden con el módulo publicado. Tres pruebas del lector. Cola de 9900 reutilizables, sin revalidaciones. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance EA. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ea_e1. El flujo del coordinador mide otro alcance y no acredita rendimiento de EA. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ea_pages_20261231](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52923687711) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52921935817).

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 20cd39ffe69f223c39c557a7aa2042ac7c24ee5a → adm/gi-m1-20cd39ff · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_m1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 1800 recorridos M4.Sin admisión. Recuperar CI, M4 y Pages. SAC MEASURE_AND_CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente. Examen deshabilitado.

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 2bf688c16111fa928d7848c32c1ae6d48bf244bd → adm/gi-e1-2bf688c1 · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_e1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 4200 recorridos M4. Corrección del conteo preliminar de M1 (1800) por las seis permutaciones de orden. #664 matriz truncada en 2492631a, restaurada y verificada en 34046cd2. M4 164173620694 Firefox NS_BINDING_ABORTED en Independencia, no reproducido en 164180706846 al repetir solo M4 sin cambios. Vigilar recurrencia. CI 53024711315 y Pages 53026557870. E1 individual. Confirmar integración y marcador sucesor. Compatibilidad M1→E1 corregida tras detectar recursión local entre lectores de huellas. Verificar ambos sentidos y negativos. SAC CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente por divergencia UN-01 fuera del alcance ADM. Conciliar en el coordinador antes de sincronizar. Examen deshabilitado.

31 dic 2026 · H14-03 / H15-03 · Generalización e integración · ADM Play · PR #665 c7ac86fa56f1788c2e22a06749bd9f79a9233669. REVIEW_FULL_NATIVE_SCOPE. Job 164194942010, siete regresiones por omisión del blob 301e30fa de vocabulary-r242.mjs en el lector de Inferencias. La revisión agrega el alcance a los dos selectores. Se admite exclusivamente la transición 31fcc532 → 301e30fa y se rechazan mutaciones. Ver Generalizatione1Test y ElisionE1Test. Job 164195332933, espera de window.ce01 agotada en audit-cell-r2-browser.mjs:40. Causa no confirmada. Revalidar M4 sin relajar la puerta. Corrección candidata sin PASS adicional. SAC del corte local CONTINUE, sin ventana comparable del coordinador. Proyección de fichas pendiente del coordinador. [gi_e1](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-31 · STEM-10 · [Lenguaje figurado m1](../certification/stem-adm-matrix-2026-12-16.json) · lf_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main d0fe024a5e605a261335e8ca37ad08aff2772f60 · ADM y STEM v2.2 · Lenguaje figurado · PHUMA pp. 6 y 62, calibración limitada. LF-01 a LF-03 · H11-10/H14-03/H15-03. Sentido contextual, efecto y límites de la interpretación. LF-14-02 · Cuatro pruebas M2 y M3 identificaron pérdida de referencias y claves compuestas. Se recuperan los enlaces por ID y se resuelven las tres fuentes por separado. Controlar independencia por columna y mutación de la clave. 16 pruebas de regresión locales correctas. LF-01-01 · 24 repeticiones de pasaje en origen. Controlar unicidad y preservar los ID. STEM-02 de UNI requiere conciliación externa por edición concurrente. 450 ID previos y 426 pasajes en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52926246330 anterior a ambos consumidores, sin SAC comparable. Material de revisión sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18313004154 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo.


### Lenguaje figurado · STEM-10 · lf_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 544c0cc271c0faa180ebfe4fd4420cf6ef666d51 · ADM y STEM v2.2 · Lenguaje figurado LF-01 a LF-03. PHUMA pp. 6 y 62. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. LF-14-04 · Diagnóstico 53066860932, matriz completa de 10800 entradas superó el límite de cadena en Node. Emitir por frente en incremental-index.mjs, probar salida completa, parcial y fallo de escritura en test-incremental-index.mjs. Confirmar cola y 10350 huellas tras integrar. LF-14-03 · PR 667, ejecución 53064950094, JSON truncado en continuidad y matriz de la rama. Blobs cotejados tras transferencia por bloques en caba0d4f, preflight y auditoría correctos. LF-14-02 y LF-01-01 · 450 pasajes únicos. Se verificaron las tres fuentes de las claves compuestas, etiquetas y órdenes. 4500 recorridos Chromium y seis tareas en dos motores y dos perfiles. Vigilar referencias en cada cambio del proveedor. CI 53061392357 y Pages 53062854192 verificados con marcador y contenido. A–H con B independiente. 0 → 450 decisiones locales. Confirmar E1 tras integración. H14-03 · conservar 23 cierres y 10350 huellas. H15-03 · CONTINUE. Coordinador 52926246330, matriz 18313004154, 40+35. PLAY y SIM REVIEW por revisiones anteriores. SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Pendiente sincronizar cinco fuentes por divergencia externa y conciliar STEM-02 UNI. Docente, H físico y calibración pendientes. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Figurative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/lf-admission.mjs


### Lectura comparada · STEM-10 · cm_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 83d2f1e17cfe30ade65ec958cb1c49feb21eafe4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-05-01 · M0 53072530009 y diagnóstico 53073657268 aislaron tres fallos editoriales. Retiradas las pistas ordinales, 150 casos M3 con tres fuentes y 50 claves triples contrastadas por columna. Revalidar CI y M4. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/cm-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs


### Lectura comparada · STEM-10 · cm_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2d2ea882703afefce965003765112a9a61e5abf4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-05-01 · M0 53072530009 y diagnóstico 53073657268 aislaron tres fallos editoriales. Retiradas las pistas ordinales, 150 casos M3 con tres fuentes y 50 claves triples contrastadas por columna. Revalidar CI y M4. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. CI 53076204167, Pages 53077519582, marcador y contenido exactos. A–H con B independiente. 0 → 450 decisiones. Volver a verificar tras integrar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Comparative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/cm-admission.mjs


### Análisis de textos · STEM-10 · ax_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e7a5e827a243c855ef3b03789da41d21438a8329 · ADM y STEM v2.2 · Análisis de textos AX-01 a AX-03 · finalidad, concesión y evidencia causal. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. AX-01-01 · 426 pasajes distintos para 450 ID en readingPool. Renovación del proveedor con linaje conservado. CM-05-01 · control de tres fuentes y columnas equilibradas en M3. Verificar unicidad, M0 y M4 en main. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 25 cierres y 11250 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53077601531, matriz 18375783401, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/ax-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-textanalysis.test.tsx · qa/certification/rdg/ax-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · AX-H-02 · PR #670, 3a644f1215e5c7fb8f132d090d3705713a5c8b1b. M0 53087385767, regresion_suite_existente fallida. src/test/clarity-competency-audit.test.ts exige título comparativo en M3. 150 discrepancias → 0 en proveedor corregido. Control local con 450 ID del artefacto M4 18381656039, 4500 recorridos previos, oráculo AX y alternativas negativas. Conservar etiquetas y fuentes. Corrección candidata, revalidar M0 y M4 antes de admitir. H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE, RECOVER_EVIDENCE, sin ventana AX comparable. Contratos 53089672970, matriz 18382231034, 75 pares, PLAY e7a5e827, SIM f4b39aa8. Proyección del corte pendiente. Sin altas.

### Análisis de textos · STEM-10 · ax_e1

2026-12-31 · ADM AP · c2melendez/desafio-gramatical main 3fd9133abf6faa21d3417a1784d00500d88128d0 · ADM y STEM v2.2. AX-01–03, finalidad, concesión y causalidad. 7.11 REVIEW_FULL_NATIVE_SCOPE. AX-01-01 y AX-H-02 · 627 estímulos distintos en Juegos, Estudio y Simulacro. Corrección de títulos M3 y control de las tres fuentes en Play. G → H → E → F, A–H individual, B desde el texto, variantes controladas. CI 53093494687, Pages 53094968199, marcador exacto y contenido cotejado. H14-03 · conservar los 25 cierres previos. H15-03 · CONTINUE, 0 → 450 en el expediente. Contract QA 53095121034, matriz 18383477790, 75 pares. PLAY 3fd9133a, SIM e6f087cb. Revisión pendiente de pin Play y contrato SIM. Muestra de cinco ejecuciones por consumidor, 6594 s de runner Play, 3097 PAA y 2744 coordinador. No equivalen a horas activas. Proyección --adm-only detenida por cambios externos. Solicitar sincronización completa al coordinador. Sin tasa activa, ahorro ni SAC comparable del coordinador. Sin cambio de dictamen de mecanismo. Verificar integración y proyección del coordinador. Docente, H físico y calibración pendientes. Examen global deshabilitado.

[Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Evidencia](../../qa/certification/rdg/evidence/ESPANOL-01-TextAnalysis-450-pass.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/53093494687) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/53094968199)

**STEM-10 · AX · verificación de Pages**

1 ene 2027 · ADM y STEM v2.2 · Análisis de textos · c2melendez/desafio-gramatical main 72782bdff69485e203e1efefd7edbc4c00deeeb4. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18384559713 · 900 registros y 4500 recorridos. Repaso y transferencia coinciden con el módulo publicado. Dos pruebas del lector. Cola de 11700 reutilizables, sin revalidaciones. H14-03 · sucesor de vocabulary-r242.mjs comprobado en la cola con los 25 cierres previos. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance AX. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ax_e1. El corte 53095121034 de coordinación antecede a los cierres en ambas ramas. El flujo del coordinador mide otro alcance y no acredita rendimiento de AX. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ax_pages_20270101](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/53099608551) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/53098097685).

**Hallazgo · STEM-10 · Categorías gramaticales m1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 53852d7f3a40c29cf89e981223d7317570352959 · adm/cg-m1-53852d7f · 7.11 REVIEW_FULL_NATIVE_SCOPE · Categorías gramaticales. H11-10/H14-03/H15-03. 450 ID, tres modalidades de gramática. Variación y oráculo por modalidad. Cola previa 11700 reutilizables (53098097685/18385826059). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo cg_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-10 · Categorías gramaticales e1**

1 ene 2027 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 3a6578cbb473faaac60b251aaddd47de8fec3696 · adm/cg-e1-3a6578cb · 7.11 REVIEW_FULL_NATIVE_SCOPE · Categorías gramaticales. H11-10/H14-03/H15-03. 450 ID, tres modalidades de gramática. Variación y oráculo por modalidad. Cola previa 11700 reutilizables (53098097685/18385826059). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 53095121034 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. H14-03 · M0 y M3 resueltos en 53118748235. Contrato 59, 27 anclajes y huella q verificados. Se añade el perfil Gramática y semántica al lector incremental tras rechazo en p1. Sucesión acotada de vocabulary-r242.mjs. Revalidar 450 y conservar 11700. [Recibo cg_e1](../certification/stem-adm-matrix-2026-12-16.json).
