# STEM-05 · Evidencia incremental · Play

**Parcial · 24 de diciembre de 2026**
Corte de main `80f0395b2241576d2f2e811c3804d791060b3f6b` (CI del corte en éxito; observación STEM-05 empujada en este corte).

Ejecuté `node --import ./scripts/ts-resolve.mjs qa/certification/rdg/incremental-index.mjs`; produjo la cola de trabajo por ID y hash sin adjudicar ni promover ejercicios. Pasaron las pruebas de vinculación de bytes por criterio (`test-criterion-source-binding.mjs`) y del índice incremental (`test-incremental-index.mjs`). Conservar la cola generada; no avanza cursor ni concede PASS.

## Recibos verificados

- [m0-auditoria · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17708538893](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17708538893) · SHA-256 `e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`
- [phuma-rdg-incremental-work-queue · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17710830397](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17710830397) · SHA-256 `b2738883db1f0a0af306e92897ced563acf380461857f7bf502eb51f62fde802`

Observación técnica sin nuevos PASS, autorización de REUSE ni publicación.

## Auditoría independiente STEM-05 · corte 2026-12-24 · Play

**Alcance:** evidencia incremental por ID y hash, vinculación per-criterio a bytes de fuente, cola de trabajo y planificador 7.11. Contrasta índice STEM, huellas de fuente y dependencias, planificador 7.11, consumidores y recibos. Es diagnóstico de trazabilidad: no concede PASS de producto, REUSE ni publicación.

### Alcance real implementado

- **Índice incremental nativo.** `qa/certification/rdg/incremental-index.mjs` (blob `300c98c0a8618f053961103bcbc82422c2e02b67`) exporta `indexEvidence`, `evidence_fingerprint`, `dependency_hashes`, `prioritizePending` y `productionDispatch`. Separa `PRESERVAR_EVIDENCIA`, `REVALIDAR`, `RECONCILIAR_CANDIDATO`, `RESOLVER_BLOQUEO`, `ADJUDICAR_SUCESOR` y `REVISION_ORDINARIA`. No promueve PASS; conserva `new_pass:0` y `publication_authorized:false`.
- **Vinculación per-criterio a bytes de fuente.** `qa/certification/rdg/test-criterion-source-binding.mjs` (blob `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c`) contiene pruebas STEM-05 que leen los bytes de fuente de forma independiente y validan que un cambio invalide solo el ID afectado.
- **Pruebas del índice.** `qa/certification/rdg/test-incremental-index.mjs` (blob `29626f17380044f305f4da80f2c66fb44b76daff`) contiene pruebas STEM-05 del índice, la cola y el planificador.
- **Cola de trabajo en CI.** `.github/workflows/ci.yml` (blob `1e72cab4f95179f7b9e89c27fb13458e2e293a95`) invoca `incremental-index.mjs` una vez y publica el artefacto `phuma-rdg-incremental-work-queue` (`qa-rdg-work-queue.json`).
- **Planificador 7.11.** `qa/certification/rdg/criterion-impact.mjs` (blob `99307e24202d208b83fa7f49723aa47ec99589bf`) menciona STEM-05 en su alcance y aplica una política conservadora de dependencias: per-criterio cuando existe mapa de contrato; si no, todas las dependencias aplican a todos los criterios. No declara `graph_complete`.

### Trazabilidad, huellas, dependencias y planificador 7.11

| Archivo (E2 de main) | Blob SHA |
|---|---|
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/test-criterion-source-binding.mjs` | `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |

- Los blobs E2 de main coinciden con el checkout E1 `c174f978e12b5db6a96597c8c9fb95c5cf0951f7` del recibo histórico; la evidencia de ejecución se conserva, pero el recibo no es del HEAD actual `80f0395b`.
- Continuidad `criteria_revision: 7.11` frente a `plan.schema.json` con `schema_version: 7.8`: desfase ya registrado en STEM-02 y STEM-11.
- El planificador 7.11 no referencia recibos STEM-05 ni bytes actuales; solo menciona STEM-05 en su alcance textual.
- La matriz `qa/certification/stem-adm-matrix-2026-12-16.json` (blob `47deff1bce7670c753c1b7eac860ca70be5b2d28`) declara STEM-05 `IMPLEMENTADO / VIGENTE` con el E1 histórico, no con este HEAD.

### Recibos contrastados

- **Recibo E1 de la ficha.** Run `51444371861`, job `verificar` `158969963364` en éxito, checkout `c174f978e12b5db6a96597c8c9fb95c5cf0951f7`, evento `push`, intento 1; artefacto `m0-auditoria` `17708538893` no expirado con digest `sha256:e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`, igual al declarado. Artefacto `phuma-rdg-incremental-work-queue` `17710830397` con digest `sha256:b2738883db1f0a0af306e92897ced563acf380461857f7bf502eb51f62fde802`.
- **CI del corte.** Sobre la punta `80f0395b`: `Auditoría STEM horaria` run `51666587018` en éxito (pruebas job `159708442616`, auditor `159708643634`) y `Verificar Academia PHUMA Play` run `51666587045` en éxito (preflight `159708442782`, M4 navegador `159708647943`, verificar `159708648022`). Son ejecuciones del corte documental; no conceden PASS ni REUSE. La observación local STEM-05 ya tiene ejecución CI propia en este corte.

### Hallazgos

- **H-05-01 · Índice incremental observado.** El índice por ID y hash, la vinculación per-criterio a bytes de fuente, la cola de trabajo y la invocación única en CI están implementados. Estado: **OBSERVADO** (no equivale a PASS).
- **H-05-02 · El planificador 7.11 no vincula recibos ni bytes STEM-05.** Solo menciona STEM-05 en su alcance textual; no referencia la cola de trabajo ni los bytes actuales. Estado: **ABIERTA**.
- **H-05-03 · Desfase de esquema 7.11/7.8.** Continuidad 7.11 y `plan.schema.json` 7.8 conviven; ya registrado en STEM-02 y STEM-11. Estado: **ABIERTA**.
- **H-05-04 · Recibo E1 no es del HEAD.** El E1 es de `c174f978`; las huellas E2 coinciden con main, pero no hay recibo E1 del HEAD `80f0395b`. Estado: **REVALIDACIÓN PENDIENTE**.
- **H-05-05 · Solapamiento entre workflows sin medición.** Heredado de H-03-01; no hay instrumento ADM que mida pasos repetidos entre workflows. Estado: **ABIERTA** (ya registrado; no es regresión).
- **H-05-06 · Corte y recibo desactualizados en la ficha.** La ficha citaba corte `c174f978` y recibos del 23 de diciembre. Estado: **CORREGIDA** en esta actualización a `80f0395b`, con CI del corte en éxito y recibo E1 contrastado.

### Limitaciones y actualización de los instrumentos auditores

Antes, `implementation_audit.py` verificaba metadatos de run/job/artefacto y huellas E2 declaradas, pero no contrastaba el índice incremental, la vinculación per-criterio a bytes de fuente, la cola de trabajo en CI ni el vínculo STEM-05 en el planificador 7.11. Un recibo válido podía quedar `VERIFIED_METADATA` sin mostrar estas brechas.

Ahora `implementation_audit.py` emite una **Observación local STEM-05** cuando el checkout incluye `qa/certification/rdg/incremental-index.mjs`, `qa/certification/rdg/test-criterion-source-binding.mjs`, `qa/certification/rdg/criterion-impact.mjs` y `.github/workflows/ci.yml`. Detecta índice ausente, pruebas de bytes ausentes, invocación de CI ausente, guardia de no PASS ausente y planificador sin vínculo STEM-05. Separa implementación observada, vigencia de evidencia y aceptación de producto (`NOT_GRANTED`); no concede PASS ni REUSE.

**Pruebas locales:** `test_implementation_audit.py` **54/54 OK**. La observación local real devuelve: implementación observada `True`; sin hallazgos de las reglas locales; vigencia `REVALIDACION_PENDIENTE`; aceptación `NOT_GRANTED`.

### Recomendaciones y estado

- **R-05-01 — Actualizar corte y recibos de la ficha.** Estado: **CUMPLIDA** con esta entrada; sin conceder PASS ni REUSE.
- **R-05-02 — Incorporar la observación STEM-05 al auditor con pruebas positivas y negativas.** Estado: **CUMPLIDA** (54/54 en local; CI del corte en éxito).
- **R-05-03 — Vincular los recibos y bytes STEM-05 al planificador 7.11 o declarar formalmente su exclusión de alcance.** Estado: **PENDIENTE**.
- **R-05-04 — Renovar un E1 del HEAD actual con run, job, artefacto `phuma-rdg-incremental-work-queue` y digest verificables.** Estado: **PENDIENTE**.
- **R-05-05 — Reconciliar 7.11/7.8 en esquema, ensamblador y lectores con migración y pruebas.** Estado: **PENDIENTE** (heredada de R-04-05).
- **R-05-06 — Extender el observador de solapamiento a pasos repetidos entre workflows, sin crear ledger paralelo.** Estado: **PENDIENTE** (heredada de R-03-03).
- **R-05-07 — Mantener la cola por ID y hash, la guardia de no PASS y no atribuir ahorro temporal.** Estado: **VIGENTE como límite de alcance**.
- **R-05-08 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** evidencia incremental observada en Play con índice por ID y hash, vinculación per-criterio a bytes de fuente y cola de trabajo; el vínculo 7.11 funcional y la renovación del recibo al HEAD siguen pendientes. Estado de auditoría: **REVIEW localizado / revalidación pendiente**. No se revoca el cierre histórico de la matriz ni se concede PASS.
<!-- stem-sync:v1 -->
## Sincronización documental · AP-05

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / PARCIAL · H-05-02 · #571, observación de 18 afirmaciones conservadas en 9 ID de Célula. B histórico UNBOUND por 10 vínculos ausentes. R-05-03 pendiente. Revalidar la primera afirmación con evidencia independiente cuando corresponda.
- Huella de la entrada local · `1b93bda504a6dd142dce276539a81f3bea4ee6b670595f3e69174349fab18577`
- Acción del informe · WAIT_EXISTING run 51478703304 attempt 1; preservar productor exacto y recuperar su resultado, sin nuevo despacho equivalente; trabajo independiente continúa; Verificar REUSE por criterio y cubrir todas las cohortes

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-05 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

- [CI 160889802140](https://github.com/c2melendez/desafio-gramatical/actions/runs/52034825407/job/160889802140) · [ZIP 17946430587](https://github.com/c2melendez/desafio-gramatical/actions/runs/52034825407/artifacts/17946430587) · SHA-256 `c5b78400c90fc6a38584cc3667915e454a3f33d36e9caa12bf9cffd593b5cc96`

H-05-04 · El auditor aceptaba como VERIFIED_METADATA artefactos de otro repositorio, run o checkout y digest ausente. Cuatro fallos reproducidos por consumidor. R-05-03 sigue abierta. Se aplica el control local de STEM-01 a STEM-05 y se excluyen recibos REVIEW de la comparación E2. Probar con python -m unittest discover -s .github/scripts y verificar en CI antes de integrar. El recibo de main documenta la entrada, no certifica el parche. rdg/continuity-v242.json · cola incremental · Célula Juegos COMPLETE_COHORT histórico, 450 publicados en el corte previo, sin verificación actual.

H-05-02 · Tres pruebas de fuente superadas con node --test qa/certification/rdg/test-criterion-source-binding.mjs. El recibo histórico CE01 no cubre el grafo actual. No cambiar los pines para forzar coincidencia.

**Próxima acción** 26-dic-2026 · AP-05 · main b829d3eb · REVIEW. H-05-04 / R-05-03 · corrección candidata de identidad E1. CE01 B UNBOUND, sin fresh_recheck. Revisar grafo y runtime de los nueve sucesores. Operaciones B CI_CHECKOUT_MATCH se conserva.

[Trabajo 160897690720](https://github.com/c2melendez/desafio-gramatical/actions/runs/52037315479/job/160897690720)

Cabeza 9441469be50f3b55bf65a9fa0f5243152eca00b4 · revisión de integración del PR 342b997533840747041d785bd127852734e60e45. Pruebas del auditor en éxito. Auditor programado omitido en PR. Sin transferencia al siguiente SHA.

**Próxima acción** Pruebas del auditor en éxito. Auditor programado omitido en PR.

### Contraste tras integración · AP-05 · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52039052501/job/160903309531) · 23/23 metadatos, 57/88 huellas en el conjunto de fichas. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_2ec58c71. Vigencia pendiente. Sin aceptación de producto.

[Trabajo 160903451576](https://github.com/c2melendez/desafio-gramatical/actions/runs/52039052629/job/160903451576) · [ZIP 17947499128](https://github.com/c2melendez/desafio-gramatical/actions/runs/52039052629/artifacts/17947499128) · SHA-256 `fb2594bc5edfb387fb36afdcdc0e7e17e5ef1a70688f91d64f978b47c08abe71`

**Próxima acción** 26-dic-2026 · AP-05 · main 2ec58c71 · REVIEW. H-05-04 · procedencia E1 integrada. R-05-03 pendiente. 2329 entradas y despacho idénticos. CE01 B sigue UNBOUND, diez vínculos históricos ausentes. Revalidar con fuentes actuales.


### ADM · AP-05 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 4 metadatos verificados, 7 huellas verificadas y 0 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

[phuma-rdg-incremental-work-queue](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913509/job/160909346156) · [ZIP 17948407446](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913509/artifacts/17948407446) · SHA-256 `9deee026468ce26d652728b8ceded31fe749bf856842d4f9e9a217fdad8d8895`

| Fuente observada | Blob Git | Artefacto |
|---|---|---|
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` | E1=17948407446 |
| `qa/certification/rdg/criterion-impact.mjs` | `4c0c6c60fa0f8baa006b63ae72ed41801e0d5075` | E1=17948407446 |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` | E1=17948407446 |

python -m unittest discover -s .github/scripts · Stem05SourceBindingTests · 6 fallos antes, 79 pruebas correctas después. E1 acredita la entrada. Confirmar el parche con el auditor de main. Las filas antiguas ambiguas requieren cotejo individual.

**Próxima acción** 26-dic-2026 · AP-05 · main 23243356 · REVIEW. Δ 0 cierres. H-05-04 · R-05-03 abierta. El primer E1 podía atribuir E2 a otro SHA. Corrección candidata en 01/05. Exigir referencia por artefacto si hay varios SHA. Confirmar la salida integrada.

### AP-05 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 5 metadatos y 3 huellas verificadas, 7 filas REVIEW. H-05-04 · lector E2 integrado. R-05-03 pendiente por fuentes incompletas. Δ 0 cierres. Sin PASS ni REUSE.

[Cola E1](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024411/artifacts/17949974604) · H-05-02 / R-05-03 · CORREGIDA_CANDIDATA en cell-ce01-dependency-evidence.mjs e incremental-index.mjs. Grafo exacto de 18 archivos verificado, igual en 17948407446 y 17949974604. La referencia antigua devolvía null. Nueva observación de las dos afirmaciones conservadas por ID solo en verificar, con productor, oráculo y entorno exactos. Control local de 9 ID y 18 afirmaciones, 20 negativos de entorno, importación y huellas. Mantener fresh_recheck agregado nulo y primera afirmación sin nueva adjudicación. Verificar node_identity.retained_assertions en el ZIP de main y conservar el control amplio.

REVIEW · stem_sync.py bloqueado en UNI STEM-02, blob 85e6dd6c0c4fa10daa623627290b1152a44540f9, byte 0xf3 en posición 86. Coordinador UNI debe revisar codificación y restaurar bloque UTF-8. Recalcular las 75 celdas con SINCRONIZACION.md. Conservar HTML anterior y corte 51479359723.

### AP-05 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 5 metadatos y 3 huellas verificadas, 7 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

[Productor STEM-05](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986198/job/160935420656) · [ZIP 17951598727](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986198/artifacts/17951598727) · SHA-256 `13a618f45f1bf916721b0cd96f216bd4f7495fd2f8cec72ba67de4586d705ae2`

**Próxima acción** AP-05 · eeb5a056 · H-05-02 · #571, observación de 18 afirmaciones conservadas en 9 ID de Célula. B histórico UNBOUND por 10 vínculos ausentes. R-05-03 pendiente. Revalidar la primera afirmación con evidencia independiente cuando corresponda.

H-05-04 · Procedencia E1 y E2 del productor. La auditoría se cita por separado.

| Fuente | Blob | Recibo |
|---|---|---|
| `qa/certification/rdg/cell-ce01-dependency-evidence.mjs` | `26da6dd7cac1f99d0bf2f6f01c889856f779b36e` | E1=17951598727 |
| `qa/certification/rdg/incremental-index.mjs` | `3206da09ba03fa1cbdc867c67be2cb346e03774d` | E1=17951598727 |
| `qa/certification/rdg/test-incremental-index.mjs` | `067ffc8e28b68c03e5522eefbf4bd8b46782904d` | E1=17951598727 |

### AP-05 · 27-dic-2026 · ADM · vigencia de evidencia

Main `5c0418c5133bc4f4e5c783d9a601ac11805a4593` · STEM y ADM v2.2 · Academia_Play 9455d14c · [índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_05.

[Productor 7.11](https://github.com/c2melendez/desafio-gramatical/actions/runs/52150633715/job/161260790585) · [ZIP 17993165044](https://github.com/c2melendez/desafio-gramatical/actions/runs/52150633715/artifacts/17993165044) · intento 1 · SHA-256 `45083ef5324be15efacbc986b3aac575923633923c4eaa1f7e6a4ff810c38727`

| Entrada observada | Blob Git | Recibo |
|---|---|---|
| `qa/certification/rdg/criterion-impact.mjs` | `373801bf5ea791131fe7c4b583e4ef88c5d07799` | E1=17993165044 |
| `qa/certification/rdg/incremental-index.mjs` | `5f141c825255ad2dc0775cf940ce9832bffb8bdd` | E1=17993165044 |
| `qa/certification/rdg/test-incremental-index.mjs` | `c6a628f8cadeb5ed8668f85d41da826cafbb2459` | E1=17993165044 |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` | E1=17993165044 |
| `qa/certification/rdg/cell-ce01-dependency-evidence.mjs` | `26da6dd7cac1f99d0bf2f6f01c889856f779b36e` | E1=17993165044 |
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` | E1=17993165044 |
| `qa/certification/rdg/test-criterion-source-binding.mjs` | `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c` | E1=17993165044 |

H-05-01/02 · R-05-02/03 · 2.329 ID en siete frentes. 10.800 criterios con fuente vinculada, 6.858 ausentes, 902 históricos y 72 con política incompleta. La comparación conserva el baseline admitido. Lee los bytes de fuente, contrasta A–H por ID y la huella del conjunto de dependencias. En `qa/certification/rdg/test-incremental-index.mjs` y `.github/scripts/test_implementation_audit.py` se prueban sustituciones, duplicados, referencias caducadas y desconexión del consumidor. Corrección candidata hasta comprobar E1 integrado.

H-05-03 · R-05-05 · Célula B conserva diez vínculos históricos ausentes. Las 18 afirmaciones observadas no adjudican la primera. 7.8 identifica el esquema del plan y 7.11 los criterios. H-05-05 · R-05-06 · mantener las mediciones de STEM-03 y M0. Sin ventanas SAC comparables ni ahorro atribuido. R-05-07/08 · Δ 0 ID, sin PASS ni REUSE.

**Próxima acción** H-05-04/06 · R-05-01/04 · Cotejar la salida stem05 con el ZIP integrado y sus controles. Mantener revisión amplia ante fuentes o dependencias incompletas. Recuperar ejecuciones equivalentes. Consultar el [consolidado](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/stem/Auditoria-STEM-UNI-ADM-SCI.html) para la verificación transversal. Proyección automática pendiente.


28-dic-2026 · ADM Play · AP-05 H-05-04/06 y AP-15 H15-03 · IP-03 #615 adm/run-20261228-ip03-admitir-19 fe39371e99278775df0d19f56295bd09bd3613fa sobre f4467765. ADM/STEM v2.2 8dbfbbaf. [Preflight 52339612493](https://github.com/c2melendez/desafio-gramatical/actions/runs/52339612493/job/161879269211) falló en cuatro controles del índice (870, 895, 987, 1050). El diagnóstico temporal M0 alteró ci.yml de 89329a97 a 06c7fed5 e invalidó Operaciones y CE01. R-05-01/04 · retirar solo el diagnóstico restaura el archivo exacto de main. Corrección candidata, verificar positivos y negativos STEM-05, C02, M0, cola y M4 del nuevo checkout. 7.11 REVIEW_FULL_NATIVE_SCOPE. RECOVER_EXISTING, MEASURE_AND_CONTINUE sin costes ni ritmo comparables. 17 previos, 19 pendientes, cero altas. No admitir sin Pages exacto y cotejo individual. C09 abierto. Proyección pendiente del coordinador 18067755711.

28-dic-2026 · ADM Play IP-03 · H15-03 / H-04-03 / H-05-04 · #615 adm/run-20261228-ip03-admitir-19 a08de8b36d7aef0afe5383c0053c45cf6e9b43bb, checkout 309d0065c91527d9d56093c484d2a18288be48d0. ADM/STEM v2.2 8dbfbbaf. [CI 52341282482](https://github.com/c2melendez/desafio-gramatical/actions/runs/52341282482) preflight 161884990636 y C02 superados. Cola 18068089801 y M4 18069667644 cotejados por ID y huella. 17 conservados, 19 REVIEW de 36. prepareIdea completa 19 expedientes 7.11, independentMeaning resuelve 19 sin clave, 19 negativos, 152 elecciones dentro de 1428. 14 pruebas locales. Plan UNI 0078c94b, tres perfiles por inspectPlan. PAA 67a9b10d, 1042 y 270 sin identidad exacta por pasaje, opción o ID. El job 161885284974 falló en lectura-quiz y la matriz 18069008517 en los tres niveles. Los dos recorridos buscaban botones antes de confirmar A/B/C. Se corrige la interacción sin saltar rondas. M0 161885284858 bloqueado, log no recuperable. R-04-05 · observeNativeM0 conserva diagnóstico acotado de fallos en cola, no cambia la decisión amplia. Positivo, negativo y compatibilidad en test-incremental-index.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. MEASURE_AND_CONTINUE sin coste comparable. Recuperar CI, M0 y M4 antes de integrar. Pages y adjudicación pendientes. Cero altas, C09 abierto, proyección de fichas pendiente.

### IP-03 · AP-05 · 28-dic-2026

28-dic-2026 · ADM Play · ADM y STEM v2.2 · main dbcb7cf703658eeebc237ae5e58935774c7a79aa → adm/ip03-450-dbcb7cf7. IP-03, Juegos. [Recibo individual](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-19-receipt.json) y [M4](https://github.com/c2melendez/desafio-gramatical/actions/runs/52352454715/job/161923544237). H12-07/08 y H15-03 de #616: job y run ligados, CI y [marcador](https://github.com/c2melendez/desafio-gramatical/actions/runs/52353814423/job/161929346260) correctos en este SHA. Mantener negativos de identidad y observar intermitencia Firefox, sin cierre global. SHA256 en recibo y dependencias del contrato R2 por ID. REVISIÓN AMPLIA 7.11 por grafo incompleto, sin trasladar PASS. Cola 18074981704: 17 vigentes y 19 en revisión → 36 en el índice local tras 152 elecciones. Inventario 450/450 cotejado contra Pages y 1312 entradas PAA 5fce7ea3 por ID y estímulo normalizado, sin colisiones exactas. Sin inferir ausencia de paráfrasis. SAC Play COMPLETE_COHORT, MEASURE_AND_CONTINUE. PAA INVESTIGATE pertenece a Operaciones. [Coordinador](https://github.com/c2melendez/Academia_Play/actions/runs/52334974845/artifacts/18067755711) 8dbfbbaf: 75 pares únicos, PLAY f4467765 y SIM 67a9b10d anteriores. No cubre este recibo. Tiempo académico, coste, ahorro y tasa comparables UNKNOWN. Verificar cola integrada, conservar activos y sincronizar por stem_sync.py cuando el corte común lo permita.

**Hallazgo · STEM-05 · Juegos R244** 28-dic-2026 · ADM Play · ADM y STEM v2.2 · main 705bb9e00155679861b2a827580dfa8ffc3b46bb → adm/ip-r244-activar-309. H-04-03 / H15-03 / H12-07/08. [CI #617](https://github.com/c2melendez/desafio-gramatical/actions/runs/52365905012) verificó la corrección de carga de M0 y M4 en 07f325fff609bdd1a3b6d268c637a8cca0f214b6, mismo árbol 2689c3ae672dc68a7c4e6473c6d1686c4767d041. [M1](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json) · 141 admitidos (+124), 309 adjudicables en 9 grupos con B por estímulo y H por ID (618 perfiles y 3372 rutas), sin PASS adicional. C09 abierto. PAA 5fce7ea3, 1312 entradas sin colisión exacta. 7.11 amplio por cambio de proveedor, conservar la selección y contrastar de nuevo CI, M4 y Pages de main antes de M2. MEASURE_AND_CONTINUE, sin ventana de coste ni ritmo activo comparable. Coordinador 8dbfbbaf, 75 pares, recibo 18067755711 anterior. Pendiente proyección del escritor programado y contraste SAC, sin REUSE.

### AP-05 · Idea principal · M2 · 28-dic-2026

Se revalidaron los criterios por huella y los 450 modelos. No reutilizar por nombre de familia. [Recibo por ID](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json) · [Índice](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_ip244_m2_23b8adc7

28-dic-2026 · ADM Play · Idea principal · ADM/STEM v2.2 en Academia_Play 8dbfbbaf. Desde main 23b8adc7014503aa7edceafe5e182ef8892569d3 (#618), escritor adm/ip-r244-m2-23b8adc7. H-04-03 / H-05-04 / H12-07/08 / H15-03. La cola 18080636725 tenía 141 vigentes y 309 fuera de selección. RECOVER_EVIDENCE recuperó el escritor #618. La CI 52367770691 falló en estado_y_contratos. El manifiesto apuntaba a reading.ts 2d1bfda2. Corrección 38ab5cbe, blob 53f21e49 y proveedor R244 fijados. scripts/check_m0_contract_lock.py falló antes y pasó después con 19 archivos y cuatro pruebas negativas. CI 52371444940 superada. [CI de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52372771393) job 161993247640, M4 161993247590 artefacto 18081474572, cola 18081354990. [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52374795936) build 161999950392, deploy 162000939713, paquete 18083611552 y marcador exacto. Comparación de 3150 posiciones frente a 705bb9e0. Solo cambiaron las 309 previstas. 7.11 REVIEW_FULL_NATIVE_SCOPE por proveedor, selección y lector. MEASURE_AND_CONTINUE, nueve grupos, 3372 recorridos, 309 expedientes y decisiones individuales, 141 preservados. R244 amplía la comprobación de IP-03 a las operaciones IP-01 e IP-02 de Construir y Clasificar. Pruebas de compatibilidad, ambigüedad, mutantes y rechazo de recibos alterados en test-main-idea-r244.mjs. C09 abierto. Sin traslado a PAA 5fce7ea3, sin E2/E3 ni coste, tiempo activo o ahorro comparables. El índice de Idea principal tardó 5777 ms en la cola de 23b8adc7. El coordinador 18068075016 solo cubre cinco ejecuciones anteriores de Play, una fallida. El corte transversal 18067755711 observa f4467765 y 67a9b10d. La proyección automática posterior de fichas está pendiente. Recuperar la cola integrada y comprobar 450 vigentes y cero pendientes antes de contar la integración de M2.

### Vocabulario en contexto · 28 dic 2026 · VC E1

ADM y STEM v2.2 · 0a59a638 · Play main 270f7f16 → adm/vc-c09-270f7f16. Comparar por ID las versiones de 450 Juegos y 168 reactivos, sin recertificar Juegos. 7.11 REVIEW_FULL_NATIVE_SCOPE. RECOVER_EVIDENCE y MEASURE_AND_CONTINUE. [Recibo E1](https://github.com/c2melendez/academia-paa-phuma/blob/93cd8fbd8de3e5f8594a9cfcda1e9ce5bfce7f1e/qa/certification/evidence/ADM-ESPANOL-01-vc-c09-pages-e1.json) · [Índice y dependencias](../certification/stem-adm-matrix-2026-12-16.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52421482518) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52430064967). Contenido contrastado con Pages. Verificar integración de metadatos y proyección por stem_sync.py. 18092853675 observó versiones anteriores. Sin transferencia de vigencia, E2, E3 ni activación del examen.

### Inferencias · 28 dic 2026 · 7.11 REVIEW_FULL_NATIVE_SCOPE

ADM y STEM v2.2 · 6e1296a60c8f9cd825904cc89e3876c09bf796f7 → adm/inferencias-450-certification-20261220. H11-10 / H14-03 / H15-03. 450 publicados cotejados, 426 pasajes. 228 tareas híbridas omitían validar la modalidad real. Se corrigió la selección y se rechazaron dos mutantes antes aceptados. Quiz con clave única más larga 148/150 → 0/150 en la proyección, 45 lecturas y 105 combinaciones. Falta contrastar transferencia y feedback de Clasificar y Construir, ejecutar H y adjudicar por ID. Sin activación. RECOVER_EVIDENCE en Play. INVESTIGATE MAT-ARIT-01 y REVIEW_CURRENT_PAGES NATURALES-01/SIM no son decisiones de Inferencias. MEASURE_AND_CONTINUE. 18093676280 sin ventana comparable. Horas activas, tasa y coste desconocidos. [Índice inference_m1 y pruebas por identidad](../certification/stem-adm-matrix-2026-12-16.json). C09 abierto, 0 altas. Verificar CI, integración y proyección posterior a 18092853675.

### 28 dic 2026 · AP · Inferencias · transferencia

H11-10 / H14-03 / H15-03 · #517, 07bc5b93. M0 52440063152 falló. Prueba en entorno Node y lectura de testigos por ruta de proyecto. M1 local reviewInferences: 450 ID en nueve grupos, 150 Quiz sin pista de longitud, 150 Clasificar con justificación y 150 Construir con distractor. Mutantes de duplicidad y secuencia rechazados. 7.11 RUN por cambio material. Recuperar M0, M4 (inference-450.json) y Pages para verificar H y adjudicar. MEASURE_AND_CONTINUE sin ventana SAC equivalente. Coste y tasa desconocidos. C09 abierto, cero PASS nuevos. [Recibo inference_m1](../certification/stem-adm-matrix-2026-12-16.json)

### Inferencias · M2 · STEM-05

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-05

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-05 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-05 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-05 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-05 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-05 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · H14-03 · 7d2428eb, job 162694654909. El pin M0 de Sociales invalidó la lectura histórica de LC. Se comprobó la diferencia exacta del manifiesto (solo proveedor y nota) y se acotó la compatibilidad a los dos hashes en ih_successor. observe_lc_m1 pasó de REVIEW a MATCHED localmente, la mutación de un byte conserva REVIEW. Revalidar en CI. La representación numérica de los 64 registros se conserva. Sin transferencia de PASS.

29 dic 2026 · 7d2428eb · H14-03 / H11-10 · 72 inversiones de fichas A/B con el mismo foco en Juegos IH-02. Nuevos indicios de aplicación. 378 huellas conservadas. M4 18168607318 queda histórico. Control negativo de inversión y oráculo desde el estímulo. Revalidar CI, H y Pages antes de P2. Sin admisión. H15-03 MEASURE_AND_CONTINUE, sin ventana IH comparable. [ih_g_repair](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.

29 dic 2026 · ADM Play · desafio-gramatical · adm/run-20261229-independencia-c09 · 8be4246b07e1f062b4d7552d9f24f823a5ef9bff · ADM y STEM v2.2. VIGENCIA-STEM-001 / H14-03 / H15-03. 7.11 DIAGNOSE → RUN. La auditoría 52591237731, job 162733022795, detectó seis regresiones. Faltaba conciliar las huellas SHA-256 y Git de incremental-index.mjs y vocabulary-r242.mjs tras añadir Independencia. Se acotó la transición a versiones exactas en .github/scripts/implementation_audit.py. Siete pruebas locales correctas en .github/scripts/test_implementation_audit.py, con mutaciones y compatibilidad de Lectura crítica, Genética, Vocabulario e Inferencias. Pendientes CI remota, integración y verificación en main. Sin nuevas admisiones por la corrección. Proyección del coordinador pendiente.


### 2026-12-29 · STEM-05 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-05 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

CN-STEM05-01 · 29 dic 2026. La revisión e86488d2 de vocabulary-r242.mjs dejó Inferencias y Vocabulario en REVIEW por la lista de huellas de observe_reading_e1. Tras comprobar el cambio acotado a Conectores se agregó la huella exacta. Ambos recibos vuelven a MATCHED localmente. Verificar en CI la compatibilidad y el rechazo de cambios ajenos.

**Hallazgo · STEM-05 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-05 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-05 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM Play · c2melendez/desafio-gramatical · adm/bm-m2-7ec15af0 · 324d1fbdd1a4e51b684e3d7beeb4894f3e472806 · ADM y STEM v2.2 · H15-03 / VIGENCIA-STEM-001. Biomoléculas M2, 7.11 DIAGNOSE → RUN. Job 163051306664 de 52685979596. El lector posterior al CAS falló con ENOBUFS al superar 1 MiB. El checkpoint de 1.126.618 bytes se leyó íntegro con el mismo límite de 32 MiB que usa el escritor. Se verificaron bytes, lectura pequeña y rechazo de objeto ausente. Revalidar el control de escritor canónico STEM-06 y la cola completa en CI. El remedio no cambia las decisiones ni el examen. PAA #444 integrado en f9ba8b97. Sin tasa SAC comparable. Proyección con contract QA 52687228175, artefacto 18214592184, previa a esta integración.

30 dic 2026 · ADM v2.2 / STEM v2.2 · c2melendez/desafio-gramatical main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5 → adm/averages-m1-f38601dd · MATEMATICAS-04 Promedios M1 · H11-10/H14-03/H15-03. Cola 52691235820, 450 plazas sin adjudicación. 392 enunciados diferentes y afirmaciones constantes. Conservar ID. Reparación aislada en averages-games.mjs, 450 enunciados y huellas de datos distintos. Plan UNI de tres perfiles y Repaso candidato. Prueba en scripts/audit-shared-review-browser.mjs, exigir recorrido por ID y rechazar claves alteradas. 7.11 REVIEW_FULL_NATIVE_SCOPE. SAC REVIEW_CURRENT_PAGES es de NATURALES-01, sin ventana AV comparable. MEASURE_AND_CONTINUE. Coste y tasa UNKNOWN. Contract QA 52696253493, recibo 18218975202, 75 pares. PAA REVIEW_REQUIRED. REVIEW hasta comprobar CI, E1, PC/PF y exclusividad bilateral. Sin RDG_READY ni admisión. Siguiente paso, recuperar el intento por SHA, verificar mutantes y evaluar por ID.


### STEM-05 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-05 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-05 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-05 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-05 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-05 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · DD-05-01 · Play 5d6fabaf · [auditoría 52793331731](https://github.com/c2melendez/desafio-gramatical/actions/runs/52793331731) · cinco fallos por la huella de vocabulary-r242.mjs en observe_reading_e1. Único cambio de la lista, Dispersión de datos. Incorporar la sucesión 02f35502 → 6f782456 y rechazar una mutación no registrada. Validar Inferencias y los consumidores posteriores en la CI del PR. Sin cambio del producto ni de las decisiones.

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1. TG-05-01 · Play #652, 3e3fcf0c, auditoría 52826627476, job 163525531147. Seis regresiones históricas por omitir la huella de vocabulary-r242.mjs en observe_reading_e1. Solo cambia la inclusión del subtema en el perfil. Se incorpora el blob 97d0aea76c7671eaf0c3535892c4257cec9eef4c sin alterar los 17 recibos previos. Corrección candidata. Exigir coincidencia histórica y rechazo del sucesor mutado antes de integrar.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-05 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

PT-H-01 · 30 dic 2026 · PR 653, M0 52836707452. Diagnóstico 52838350605 de ec7d6882. El negativo de Operaciones usaba Potencias ya habilitado. Comprobar la nueva ruta y conservar negativo sobre MCD y MCM. M4 18277337353, 1800 recorridos y cuatro perfiles de Repaso. Revalidar CI sin trasladar resultados a main.

**Hallazgo · STEM-05 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-05 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-05 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


30 dic 2026 · OT-05-01 · Play adm/ot-m1-2722a374 0ff16bd84162b1876c528023e17084983b50c30c · CI 52886900312 M0 bloqueado. scripts/check_m0_contract_lock.py reproduce deriva única de writing.ts. PR #658 · 450 ID de Organización textual conservados. Sin diferencias en Corrección, Conectores y Elisión y adición. M4 52886900312. Control de secuencia, causa y alcance. Registrar también el proveedor y rechazar deriva de ambos. Revalidar M0 y observadores históricos en CI. Candidato, sin PASS adicional. SAC sin nueva ventana comparable.


30 dic 2026 · OT-05-02 · H14-03 · Play adm/ot-m1-2722a374 8d35cdf8c266138205c073a90b4687706409d0ab. CI 52899273862, diagnóstico aislado 52900556379 artefacto 18303761015. Solo dependencias_completas falló. ws de desarrollo 8.23.2 → 8.23.4. Integridad y auditorías 52901487968. Sin cambio de política ni de dependencias de producción. Revalidar sucesión exacta desde MC-03, rechazo de deriva y M0 en integración. Sin PASS adicional. SAC sin nueva ventana comparable.


### Organización textual · STEM-05 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-05 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)

**STEM-05 · EA · verificación de Pages**

31 dic 2026 · ADM y STEM v2.2 · Elisión y adición · c2melendez/desafio-gramatical main 9a3bbd6c2d851978cddec93083ea5f6738046090. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18311858175 · 900 registros y 4200 recorridos. Repaso y transferencia coinciden con el módulo publicado. Tres pruebas del lector. Cola de 9900 reutilizables, sin revalidaciones. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance EA. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ea_e1. El flujo del coordinador mide otro alcance y no acredita rendimiento de EA. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ea_pages_20261231](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52923687711) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52921935817).

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 20cd39ffe69f223c39c557a7aa2042ac7c24ee5a → adm/gi-m1-20cd39ff · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_m1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 1800 recorridos M4.Sin admisión. Recuperar CI, M4 y Pages. SAC MEASURE_AND_CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente. Examen deshabilitado.

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 2bf688c16111fa928d7848c32c1ae6d48bf244bd → adm/gi-e1-2bf688c1 · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_e1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 4200 recorridos M4. Corrección del conteo preliminar de M1 (1800) por las seis permutaciones de orden. #664 matriz truncada en 2492631a, restaurada y verificada en 34046cd2. M4 164173620694 Firefox NS_BINDING_ABORTED en Independencia, no reproducido en 164180706846 al repetir solo M4 sin cambios. Vigilar recurrencia. CI 53024711315 y Pages 53026557870. E1 individual. Confirmar integración y marcador sucesor. Compatibilidad M1→E1 corregida tras detectar recursión local entre lectores de huellas. Verificar ambos sentidos y negativos. SAC CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente por divergencia UN-01 fuera del alcance ADM. Conciliar en el coordinador antes de sincronizar. Examen deshabilitado.

31 dic 2026 · H14-03 / H15-03 · Generalización e integración · ADM Play · PR #665 c7ac86fa56f1788c2e22a06749bd9f79a9233669. REVIEW_FULL_NATIVE_SCOPE. Job 164194942010, siete regresiones por omisión del blob 301e30fa de vocabulary-r242.mjs en el lector de Inferencias. La revisión agrega el alcance a los dos selectores. Se admite exclusivamente la transición 31fcc532 → 301e30fa y se rechazan mutaciones. Ver Generalizatione1Test y ElisionE1Test. Job 164195332933, espera de window.ce01 agotada en audit-cell-r2-browser.mjs:40. Causa no confirmada. Revalidar M4 sin relajar la puerta. Corrección candidata sin PASS adicional. SAC del corte local CONTINUE, sin ventana comparable del coordinador. Proyección de fichas pendiente del coordinador. [gi_e1](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-31 · STEM-05 · [Lenguaje figurado m1](../certification/stem-adm-matrix-2026-12-16.json) · lf_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main d0fe024a5e605a261335e8ca37ad08aff2772f60 · ADM y STEM v2.2 · Lenguaje figurado · PHUMA pp. 6 y 62, calibración limitada. LF-01 a LF-03 · H11-10/H14-03/H15-03. Sentido contextual, efecto y límites de la interpretación. LF-01-01 · 24 repeticiones de pasaje en origen. Controlar unicidad y preservar los ID. STEM-02 de UNI requiere conciliación externa por edición concurrente. 450 ID previos y 426 pasajes en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52926246330 anterior a ambos consumidores, sin SAC comparable. Material de revisión sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18313004154 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo.
