# STEM-09 — Reutilización de evidencia entre etapas · ADM Play

## AP-09 · 28-dic-2026 · IMPLEMENTADO en el corte transversal

[Recibo 18036890938](https://github.com/c2melendez/Academia_Play/actions/runs/52262064801/artifacts/18036890938) · [Play #603](https://github.com/c2melendez/desafio-gramatical/pull/603) · [Academia_Play #369](https://github.com/c2melendez/Academia_Play/pull/369) · [Detalle bilateral](Auditoria-STEM-UNI-ADM-SCI.html#adm-revalidacion-09).

**H-09-ADM-JSON y H-09-ADM-PAGES.** Correcciones R-09-ADM-JSON y R-09-ADM-PAGES integradas y verificadas para `178c299cf67c5161b29d45ee8b7bfaa9a2c3e22b`. [M0](https://github.com/c2melendez/desafio-gramatical/actions/runs/52259247156/artifacts/18036605158) se consumió una vez en [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52260678491). El marcador servido coincidió. La cola conserva 2.329 ID y sus huellas. Revalidar ante cambios del productor, del consumidor, de los oráculos o de la publicación. Verificar por separado cualquier sucesor documental y conservar el SHA servido. Sin nuevos PASS ni REUSE académicos.


## AP-09 · 28-dic-2026 · revisión de recibos M0

ADM y STEM v2.2 · Academia_Play 520148b7 · [informe anterior](https://github.com/c2melendez/Academia_Play/actions/runs/52250477876/artifacts/18032365630) · PARCIAL. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261228_09. Entrada main `3b1d94f17a9f6f152be1834ebdd13be1661a89c4` · [productor](https://github.com/c2melendez/desafio-gramatical/actions/runs/52252487232/job/161587014319) · [ZIP 18032533501](https://github.com/c2melendez/desafio-gramatical/actions/runs/52252487232/artifacts/18032533501) · intento 1 · SHA-256 `60c8b4b6ca84ea590b0c3f1412b6a3b27e9df6af3a9d92b4ec267c960bfca6b4`.

**H-09-ADM-JSON · R-09-ADM-JSON.** El lector aceptaba dos valores de module en la copia de prueba aunque la decisión dependía del orden. El ZIP original permanece intacto. `scripts/wait-exact-ci.mjs` exige claves únicas y números finitos antes de usar el informe. `src/test/wait-exact-ci.test.ts` cubre un recibo ambiguo con el digest recalculado y el control negativo de integridad. El auditor exige la entrada actual si existe. Las pruebas locales aceptaron el original y rechazaron la mutación. Corrección candidata hasta verificar el sucesor. 31 obligaciones de M0, 29 ejecuciones. Mantener M4, compilación aislada y prueba de navegador de Pages.

**H-09-ADM-PAGES · R-09-ADM-PAGES.** [Build](https://github.com/c2melendez/desafio-gramatical/actions/runs/52253900968/job/161591358894) correcto y [deploy](https://github.com/c2melendez/desafio-gramatical/actions/runs/52253900968/job/161592383169) omitido por alcance. El contrato de publicación no cambia. Se conservan los recibos previos y las huellas compartidas de linaje. Cola 7.11 · 2329 ID, Δ 0. Sin ventanas SAC comparables, PASS ni REUSE académico.

**Próxima acción** Validar CI, consumo único, pruebas específicas, despliegue y marcador del mismo checkout. Sin transferencia académica. Ver el [consolidado](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/stem/Auditoria-STEM-UNI-ADM-SCI.html) para la decisión transversal y la duración observada.

### Historial de cierres

## AP-09 · IMPLEMENTADO · 27/12/2026 · 20:30 Honduras

Cierre técnico del checkout [`2092a3c4e623a11865c9e67a8f4c10286af3e9ac`](https://github.com/c2melendez/desafio-gramatical/commit/2092a3c4e623a11865c9e67a8f4c10286af3e9ac) · [PR #592](https://github.com/c2melendez/desafio-gramatical/pull/592) · [matriz transversal 18015781725](https://github.com/c2melendez/Academia_Play/actions/runs/52209622749/artifacts/18015781725).

- E1 de push a main, intento 1 · [run 52207376534](https://github.com/c2melendez/desafio-gramatical/actions/runs/52207376534) · [job 161443125313](https://github.com/c2melendez/desafio-gramatical/actions/runs/52207376534/job/161443125313) · [ZIP 18013988948](https://github.com/c2melendez/desafio-gramatical/actions/runs/52207376534/artifacts/18013988948) · SHA-256 `ef317b62141933d505c13c44850b7bac54bb8d23e4990a942dc005c7f8435542`.
- [Build 161445945835](https://github.com/c2melendez/desafio-gramatical/actions/runs/52208316184/job/161445945835) · [deploy 161446894307](https://github.com/c2melendez/desafio-gramatical/actions/runs/52208316184/job/161446894307) · marcador servido igual al checkout en el primer intento.
- M0 cubrió 31 obligaciones en 29 ejecuciones. Pages cotejó el ZIP y recalculó sus dos informes independientes. M4 y las pruebas del sitio se conservaron. Comprobación del recibo en 870 ms. Desde el inicio de CI hasta el fin del despliegue transcurrieron 607 s.

El cierre corresponde al SHA citado. Ante cambios de productor, consumidor, dependencias u omisiones, volver a contrastar el recibo. Sin transferencia de PASS ni REUSE académico.

## Antecedentes previos al cierre

**Corte observado:** 2026-12-25 · **Rama:** `main` · **HEAD observado:** `2bb2cfbfb2b153bf0c2c05200841d122221b3e81`  
**Estado heredado del índice:** IMPLEMENTADO — VIGENTE. **Estado actual contrastado:** PARCIAL · **Vigencia:** REVALIDACIÓN PENDIENTE para el alcance ampliado. Se conserva el antecedente y no se revoca automáticamente; el código vigente debe demostrar el consumo efectivo.  
**Autoridad:** STEM v2.2 §12 STEM-09 y perfil ADM v2.2. Esta ficha no concede PASS de producto, C09, adjudicación pedagógica, publicación ni permiso para omitir CI.

## Alcance y flujo real

Se contrastó el ensamblador 7.11 y su planificador de impacto, no solo el auditor horario:

- `scripts/qa_m0.py` es el runner actual de M0. Su `run_regression_pair()` comparte una única ejecución entre dos obligaciones equivalentes dentro del mismo proceso, pero declara explícitamente: “No historical cache, no cross-job reuse, no second execution claim.” Esto no es reutilización transversal entre CI, adjudicación y Pages.
- `qa/certification/rdg/incremental-index.mjs` conserva huellas de contenido, dependencias y evidencia de publicación por ID; es un índice nativo y no una autorización genérica para saltar ejecuciones.
- `qa/certification/rdg/criterion-impact.mjs` declara expresamente que usa el ensamblador 7.11 existente. Es planificación consultiva: no escribe ledger, no concede PASS, no ejecuta REUSE automático ni autoriza omitir CI.
- **Planificador 7.11 (alcance).** `qa/certification/rdg/criterion-impact.mjs` se usa como planificador; declara STEM-09 fuera del binding automático de REUSE (exclusión de alcance; `reuse_authorized:false`, `publication_authorized:false`; observación, no PASS/REUSE).
- `qa/certification/rdg/adjudication.mjs` acepta revisiones 7.9, 7.10 y 7.11; para 7.11 admite dependencias por criterio A–H, exige que estén declaradas en el contexto y coteja cada recibo con las huellas del contexto. Conserva controles de identidad, alcance, revisión y dependencia.
- La huella de ejecución revisada de Operaciones B incluye el ejecutor visible, los dos oráculos hoja, el resolver TypeScript, `.github/workflows/ci.yml` y `package.json`. El planificador contiene equivalencias direccionales revisadas para manifiestos Node y variantes específicas del workflow; no son equivalencias universales.
- `.github/workflows/ci.yml` y `.github/workflows/pages-docente.yml` son obligaciones distintas. La primera no sustituye la construcción/publicación Pages, el verificador del sitio ni la comparación de `revision-docente.txt` servido con el checkout autorizado.
- El índice de continuidad vigente observado es `qa/certification/rdg/continuity-v242.json`, con `criteria_revision: 7.11`. En contraste, `qa/certification/rdg/plan.schema.json` conserva `schema_version: 7.8`. No se presume que ambos archivos tengan idéntico alcance: es una discrepancia de versión que requiere reconciliar la ruta efectiva del planificador y sus validadores antes de declarar equivalencia de contrato. El índice conserva el estado nativo de los frentes; no es recibo de ejecución ni autoridad para saltar controles.

## Hallazgos de reutilización

| Etapa / obligación | Evidencia reutilizable | Control que permanece fresco |
|---|---|---|
| Ensamblaje/adjudicación | Dependencias declaradas y recibos exactos por criterio, solo tras revisión local | Identidad individual, autoridad, vigencia y adjudicación nativa |
| Operaciones B | Equivalencia de entradas de ejecución revisada y acotada | Oráculo desde estímulo, dominio, ramas y negativos aplicables |
| CI | Solo subcomprobaciones cuya equivalencia de entrada y salida se demuestre | CI del SHA actual y pruebas afectadas por cambios |
| Pages | Ninguna equivalencia automática con CI | Build, deploy, verificación del sitio y revisión servida exacta |
| Publicación | Marcador/revisión del SHA publicado puede reutilizarse solo si el checkout servido es idéntico | Verificación del destino y de la revisión cuando cambie el contenido publicado |

**Resultado:** el índice conserva un antecedente heredado `IMPLEMENTADO — VIGENTE`, pero el código actual de `scripts/qa_m0.py` no realiza reutilización cross-job ni entre CI y Pages; su compartición es intraproceso y local al runner. El planificador 7.11 añade revisión de recibos/dependencias, pero declara autoridad consultiva y no habilita REUSE automático. No se encontró una cadena E1 actual que demuestre consumo único entre productor y consumidor en Play. Se mantiene **PARCIAL / REVALIDACIÓN PENDIENTE** para el alcance actual, sin revocar el estado histórico hasta reconciliar su versión y ámbito.

## Huellas E2 del consumidor (Git blob SHA en HEAD observado)

| Archivo | Git blob SHA |
|---|---|
| `scripts/qa_m0.py` | `03532a5bfa15789aab7f4f58c00ec8a091a42c65` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| `qa/certification/rdg/adjudication.mjs` | `b3f71ec18b2299094229e87221bb2a2013380262` |
| `qa/certification/rdg/operations-b-executor.mjs` | `cce73426d05ceba2439c50f954668900eeb2b5ac` |
| `scripts/ts-resolve.mjs` | `7bd5fb415d488aa654981413e93ed040b7ea02fe` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `.github/workflows/pages-docente.yml` | `3a1c9934ab43f3d0207249e3bd207771449a44ca` |
| `package.json` | `bfc7037c7192c6737eeeee374511ffa398a657b1` |
| `bun.lock` | `92c530b16019cd852f9471023b3b9a749c8e0758` |

Estas son huellas E2 del HEAD consultado; no se presentan como huellas de un checkout E1 ni como recibos de ejecución. El auditor debe contrastarlas contra el checkout E1 declarado en el recibo antes de marcar VERIFIED_SOURCE.

## Pruebas requeridas para cerrar

1. Recibo E1 de un run exitoso del primer intento, con job, checkout, evento y productor autorizados.
2. Artefacto del mismo run, identificador, nombre y digest cotejados; contenido del artefacto inspeccionado para verificar cobertura y omisiones.
3. Huella transitiva de ejecutor, oráculos, fixtures, resolver, workflow, manifiesto/lockfile, runtime y configuración relevante; identidad y multiplicidad por obligación.
4. Positivo: recibo compatible se consume una sola vez y omite únicamente la subcomprobación duplicada permitida.
5. Negativos: checkout distinto, run/job/attempt ajeno, artefacto ausente/expirado/alterado, digest distinto, dependencia transitiva modificada, fixture/oráculo modificado y omisión nueva bloquean REUSE.
6. Verificación independiente de CI, Pages build/deploy, verificador del sitio y `revision-docente.txt` servido, según el alcance que cambie.

## Instrumentación y continuidad

El auditor `.github/scripts/implementation_audit.py` debe leer esta ficha y verificar sus recibos/huellas contra E1; sus resultados son metadatos, no adjudicación. Las pruebas correspondientes deben demostrar que STEM-09 se procesa sin alterar los cierres históricos STEM-01–08 ni aceptar IDs o estados desconocidos. No se ha creado ledger, workflow, gate o planificador paralelo.

## Observación local STEM-09

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Sin discrepancias de las reglas locales STEM-09 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.

**E1 STEM-09:** NO_VERIFICADO. No se declara run/job/artefacto ni se inventa un recibo.  
**Siguiente acción:** producir un recibo auténtico desde el flujo nativo y comprobar consumo/omisión en el consumidor, manteniendo fresca la verificación Pages cuando aplique.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-09

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · PARCIAL
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.
- Huella de la entrada local · `1fb043be728514d50b6049147a59d28c3eab54080064ad5ed3c17cba01157331`
- Acción del informe · Consumir recibo equivalente una vez y separar pruebas, build y publicación

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->

### Continuidad ADM · AP-09 · 26-dic-2026 · b829d3eb

[Índice y checkpoint](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_b829d3eb · STEM y ADM v2.2. [Corte transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) anterior al consumidor. Se conserva el dictamen histórico y cada pendiente. Sin nueva aceptación ni reutilización.

**Próxima acción** 26-dic-2026 · AP-09 · main b829d3eb · REVIEW. Δ 0. Conservar el binding exacto; revalidar solo por cambio de wait-exact-CI o Pages.

H-09-ADM-PAGES · pages-docente.yml clasificaba el diff de este PR como publicable por las fichas y auditores. R-09-ADM-PAGES en validación. Al ejecutar las funciones Bash del workflow, el conjunto exacto pasó de publicar a omitir. Alcance vacío, mixto o desconocido conserva la ruta de publicación y sus controles. Sin cambios de permisos ni producto.

**Próxima acción** H-09-ADM-PAGES · publicación indebida por metadatos STEM. Corrección candidata en publication_scope. Verificar alcance y deploy omitido en main.

### Contraste tras integración · AP-09 · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52039052501/job/160903309531) · 23/23 metadatos, 57/88 huellas en el conjunto de fichas. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_2ec58c71. Vigencia pendiente. Sin aceptación de producto.



**Próxima acción** 26-dic-2026 · AP-09 · main 2ec58c71 · REVIEW. H-09-ADM-PAGES · filtro integrado. Verificar omisión del deploy para cambios exclusivos STEM y mantener build y controles mixtos.


### ADM · AP-09 · 26-dic-2026 · 23243356

[Auditor de entrada](https://github.com/c2melendez/desafio-gramatical/actions/runs/52040913529/job/160909251209) · 0 metadatos verificados, 0 huellas verificadas y 10 filas REVIEW. [Continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_23243356. STEM/ADM v2.2. 7.11 conservador. Coordinador PARCIAL, vigencia PARCIAL en 1a6416b6. Se conserva el historial local. Sin nueva aceptación.

**Próxima acción** 26-dic-2026 · AP-09 · main 23243356 · REVIEW. Δ 0 cierres. CI correcta. Sin nuevo deploy acreditado. Conservar comprobación de alcance mixto y marcador exacto.

### AP-09 · 26-dic-2026 · 617a6d78

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52047024390/job/160929002115) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_617a6d78. Tras #570, 0 metadatos y 0 huellas verificadas, 10 filas REVIEW. Sin cambio de implementación. Conservar pendiente y acción del corte anterior. Δ 0 cierres. Sin PASS ni REUSE.

### AP-09 · verificación tras integración · 26-dic-2026

[Auditor de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52048986119/job/160935333405) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261226_eeb5a056 · 0 metadatos y 0 huellas verificadas, 10 filas REVIEW. Sin nuevos cierres, PASS ni REUSE.

**Próxima acción** AP-09 · eeb5a056 · Sin cambio de dictamen. Conservar las obligaciones y acciones anteriores hasta verificar su resolución.

### AP-09 · 27 de diciembre de 2026 · ADM

STEM y ADM v2.2 · Academia_Play 54c44476 · c2melendez/desafio-gramatical · main `f2b20e7e5d7c7c7ee4f89370ad2b8f8ea49df43c`
- [Trabajo 161364165540](https://github.com/c2melendez/desafio-gramatical/actions/runs/52182806959/job/161364165540) · [ZIP 18005831814](https://github.com/c2melendez/desafio-gramatical/actions/runs/52182806959/artifacts/18005831814) · SHA-256 `e38e796f2eb8c5ad07df43befc70e04999b55b359eaa5cfaa87f5fd30ca881d6`

**H-09-ADM-PAGES · R-09-ADM-PAGES.** [Build y smoke](https://github.com/c2melendez/desafio-gramatical/actions/runs/52183841964/job/161367366901) correctos. [Deploy](https://github.com/c2melendez/desafio-gramatical/actions/runs/52183841964/job/161368032036) omitido por alcance documental. El filtro está verificado en este corte. M0 compartió regresión y mutaciones en el mismo proceso, 31 obligaciones y 29 ejecuciones. Pages consumió CI_EXACTO_RECIBO con preflight, verificar y M4 del mismo intento. Conservó la compilación estática y la prueba de navegador.

**STEM09_SOURCE_DRIFT.** El auditor anterior aceptaba nombres en comentarios. Ahora contrasta 11 huellas del [índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_20261227_09. Prueba de alteración de cada entrada en `.github/scripts/test_implementation_audit.py`. El planificador 7.11 excluye la reutilización académica. Δ 0 ID, sin PASS, REUSE ni estimación de ahorro global.

**Próxima acción** Contrastar el recibo sucesor y el [consolidado](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/stem/Auditoria-STEM-UNI-ADM-SCI.html). Revalidar si cambia alguna dependencia. Mantener pendiente la publicación hasta verificar el marcador servido del checkout en un despliegue autorizado.

28-dic-2026 · Play main 5e4aca13b1c1f2d84eee929da1f2f8ac8aa4b9bf · ADM y STEM v2.2 · AP-09, AP-12 H12-07/08 y AP-15 H15-03. IP-03 #615 integrado. [CI 52346349255](https://github.com/c2melendez/desafio-gramatical/actions/runs/52346349255), M0 161902602651 ZIP 18072845423, 935 pruebas. Cola 18072776037, 17 conservados y 19 conciliados. M4 161902602591 interrumpido por NS_BINDING_ABORTED en Firefox al pasar de Sociales a Respeto. M4 161907544232 intento 2 en éxito, 18070384855 con 1428 recorridos. [Pages 52349099634](https://github.com/c2melendez/desafio-gramatical/actions/runs/52349099634/job/161911790142) rechazó M0 por intento 2 según wait-exact-ci.mjs. Conservar esa protección. Aislar cada ruta en su página, mismo contexto, origen, señales de red y errores. Control local con dos páginas y tres señales negativas. Exigir primer intento completo y marcador exacto. 7.11 REVIEW_FULL_NATIVE_SCOPE, MEASURE_AND_CONTINUE, sin altas ni ahorro estimado. C09 abierto. PAA #422 integrado y Pages 52346235434 verificado en 5fce7ea3 sin admisión de IP-01/02. Proyección de fichas pendiente.

28-dic-2026 · AP-09, AP-12 H12-07/08 y AP-15 H15-03. #616 adm/ip03-m4-aislar-navegacion 049ab489788884cec46629e798425e5fdcdc8b2f. REVERT_AND_DIAGNOSE. La navegación aislada pasó, pero [M4 161913180295](https://github.com/c2melendez/desafio-gramatical/actions/runs/52349417647/job/161913180295) detectó dependencia obsoleta de Célula en cell-r212-reviewed.ts:443. Se restaura 037ff95f53424547356a0154f5948db00427ea92 sin cambiar el contrato. Fallo de Firefox intermitente pendiente de observar. 7.11 amplio. IP-03 aceptó un job H alterado en reproducción local. Se exige correspondencia entre run y job M4 y la prueba de publicación, además del nombre del artefacto. Tres negativos nuevos y compatibilidad con los 17 registros. Verificar en CI y Pages del SHA exacto. Sin altas.

### IP-03 · AP-09 · 28-dic-2026

28-dic-2026 · ADM Play · ADM y STEM v2.2 · main dbcb7cf703658eeebc237ae5e58935774c7a79aa → adm/ip03-450-dbcb7cf7. IP-03, Juegos. [Recibo individual](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R243-19-receipt.json) y [M4](https://github.com/c2melendez/desafio-gramatical/actions/runs/52352454715/job/161923544237). H12-07/08 y H15-03 de #616: job y run ligados, CI y [marcador](https://github.com/c2melendez/desafio-gramatical/actions/runs/52353814423/job/161929346260) correctos en este SHA. Mantener negativos de identidad y observar intermitencia Firefox, sin cierre global. SHA256 en recibo y dependencias del contrato R2 por ID. REVISIÓN AMPLIA 7.11 por grafo incompleto, sin trasladar PASS. Cola 18074981704: 17 vigentes y 19 en revisión → 36 en el índice local tras 152 elecciones. Inventario 450/450 cotejado contra Pages y 1312 entradas PAA 5fce7ea3 por ID y estímulo normalizado, sin colisiones exactas. Sin inferir ausencia de paráfrasis. SAC Play COMPLETE_COHORT, MEASURE_AND_CONTINUE. PAA INVESTIGATE pertenece a Operaciones. [Coordinador](https://github.com/c2melendez/Academia_Play/actions/runs/52334974845/artifacts/18067755711) 8dbfbbaf: 75 pares únicos, PLAY f4467765 y SIM 67a9b10d anteriores. No cubre este recibo. Tiempo académico, coste, ahorro y tasa comparables UNKNOWN. Verificar cola integrada, conservar activos y sincronizar por stem_sync.py cuando el corte común lo permita.

**Hallazgo · STEM-09 · Juegos R244** 28-dic-2026 · ADM Play · ADM y STEM v2.2 · main 705bb9e00155679861b2a827580dfa8ffc3b46bb → adm/ip-r244-activar-309. H-04-03 / H15-03 / H12-07/08. [CI #617](https://github.com/c2melendez/desafio-gramatical/actions/runs/52365905012) verificó la corrección de carga de M0 y M4 en 07f325fff609bdd1a3b6d268c637a8cca0f214b6, mismo árbol 2689c3ae672dc68a7c4e6473c6d1686c4767d041. [M1](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-m1.json) · 141 admitidos (+124), 309 adjudicables en 9 grupos con B por estímulo y H por ID (618 perfiles y 3372 rutas), sin PASS adicional. C09 abierto. PAA 5fce7ea3, 1312 entradas sin colisión exacta. 7.11 amplio por cambio de proveedor, conservar la selección y contrastar de nuevo CI, M4 y Pages de main antes de M2. MEASURE_AND_CONTINUE, sin ventana de coste ni ritmo activo comparable. Coordinador 8dbfbbaf, 75 pares, recibo 18067755711 anterior. Pendiente proyección del escritor programado y contraste SAC, sin REUSE.

### AP-09 · Idea principal · M2 · 28-dic-2026

CI y Pages sobre idéntico checkout. Revalidar el marcador si se publica M2. [Recibo por ID](../certification/rdg/evidence/ESPANOL-01-Idea-principal-R244-pass.json) · [Índice](../certification/stem-adm-matrix-2026-12-16.json) · stem_revalidation_ip244_m2_23b8adc7

28-dic-2026 · ADM Play · Idea principal · ADM/STEM v2.2 en Academia_Play 8dbfbbaf. Desde main 23b8adc7014503aa7edceafe5e182ef8892569d3 (#618), escritor adm/ip-r244-m2-23b8adc7. H-04-03 / H-05-04 / H12-07/08 / H15-03. La cola 18080636725 tenía 141 vigentes y 309 fuera de selección. RECOVER_EVIDENCE recuperó el escritor #618. La CI 52367770691 falló en estado_y_contratos. El manifiesto apuntaba a reading.ts 2d1bfda2. Corrección 38ab5cbe, blob 53f21e49 y proveedor R244 fijados. scripts/check_m0_contract_lock.py falló antes y pasó después con 19 archivos y cuatro pruebas negativas. CI 52371444940 superada. [CI de main](https://github.com/c2melendez/desafio-gramatical/actions/runs/52372771393) job 161993247640, M4 161993247590 artefacto 18081474572, cola 18081354990. [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52374795936) build 161999950392, deploy 162000939713, paquete 18083611552 y marcador exacto. Comparación de 3150 posiciones frente a 705bb9e0. Solo cambiaron las 309 previstas. 7.11 REVIEW_FULL_NATIVE_SCOPE por proveedor, selección y lector. MEASURE_AND_CONTINUE, nueve grupos, 3372 recorridos, 309 expedientes y decisiones individuales, 141 preservados. R244 amplía la comprobación de IP-03 a las operaciones IP-01 e IP-02 de Construir y Clasificar. Pruebas de compatibilidad, ambigüedad, mutantes y rechazo de recibos alterados en test-main-idea-r244.mjs. C09 abierto. Sin traslado a PAA 5fce7ea3, sin E2/E3 ni coste, tiempo activo o ahorro comparables. El índice de Idea principal tardó 5777 ms en la cola de 23b8adc7. El coordinador 18068075016 solo cubre cinco ejecuciones anteriores de Play, una fallida. El corte transversal 18067755711 observa f4467765 y 67a9b10d. La proyección automática posterior de fichas está pendiente. Recuperar la cola integrada y comprobar 450 vigentes y cero pendientes antes de contar la integración de M2.

### AP-09 · Idea principal · 28 dic 2026

ADM y STEM v2.2 · main `8a92b3de36c39776248a25fd86066b67fbc81daf` · `adm/ip-c09-e1-fcd3e4be` · 7.11 REVIEW. Juegos 450/450, 0 nuevos. RDG_READY y tres transferencias IP-T1 a IP-T3.

Pages 52394535617 omitió 27 reservados del total esperado. #424 valida 591 IDs y 2.364 recorridos al 200 %. Conservar control de las 41 sustituciones y de las 177 huellas. Proporciones conserva el auditor padre exacto. [Índice ip_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [E1](https://github.com/c2melendez/academia-paa-phuma/blob/de26075d28241c21f5b9ab89c39bcffd30e69015/qa/certification/evidence/ADM-ESPANOL-01-ip-c09-pages-e1.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52381293137) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52400590272). Verificar integración. Matriz 18092853675 en eb236dd5/8e2bfc7f. Bloques automáticos pendientes de sincronización. Se conserva la vigencia anterior sin nueva acreditación STEM.

### AP-09 · Vocabulario R252 · E1 por ID · 2026-12-28

PR #621, cabeza 80ea0f45c41b17d4d54ac7c834fbf69f90e0ab3c, CI 52411102828. La CI de main y el despliegue corresponden al mismo checkout. Build 162131485923, deploy 162132379010, marcador servido exacto y 450 ID cotejados en el artefacto 18098563950. Prueba negativa de marcador en test-vocabulary-r252.mjs. No atribuir una nueva publicación a un cambio de recibos.

ADM Play · ADM y STEM v2.2 · main `23b616263aa4e054a2a33fa0f5058045e1d76c43` · `adm/vocabulario-450-e1-23b61626` · [decisiones por ID](../../qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R252-pass.json) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52412489424) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52413613413). 7.11 REVIEW del mecanismo, sin nueva acreditación. Control del producto por ID. Mantener C09 abierto, docente y empírico pendientes. Verificar cola tras la integración y contrastar las 14 posiciones de PAA en c9838134 sin transferir resultados. La matriz del coordinador 18092853675 refleja eb236dd5/8e2bfc7f. Proyección automática pendiente hasta actualizar los recibos de consumidor.

### ADM Play · R252 · verificación integrada · 28 dic 2026

AP-09. La primera CI de #623 agotó la espera de window.ce01 en scripts/audit-cell-r2-browser.mjs:40. M4 se recuperó. verifyM0Archive rechaza el segundo intento por diseño, incluso con CI SUCCESS. Mantener el gate probado en src/test/wait-exact-ci.test.ts y confirmar el siguiente checkout.

ADM y STEM v2.2 · main 443bd2a68902c5a3eafcedb656d691db057c201b · adm/vocabulario-450-cola-443bd2a6 · 7.11 REVIEW de vigencia transversal. [Cola](https://github.com/c2melendez/desafio-gramatical/actions/runs/52416942435/artifacts/18102020859) · [continuidad y huellas](../certification/rdg/continuity-v244.json) · [rechazo de Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52419094836). M4 18102201096 y 18102066953 reproducen los 4.386 recorridos de Vocabulario de 18098832475. Conservar publicación 23b61626, verificar sucesor, C09 abierto. Proyección automática pendiente. Sin nueva acreditación de mecanismo.

### Vocabulario en contexto · 28 dic 2026 · VC E1

ADM y STEM v2.2 · 0a59a638 · Play main 270f7f16 → adm/vc-c09-270f7f16. El rechazo de 52419094836 queda en el historial. El sucesor 52421482518 acredita 645528a4. Marcadores de ambos consumidores verificados. 7.11 REVIEW_FULL_NATIVE_SCOPE. RECOVER_EVIDENCE y MEASURE_AND_CONTINUE. [Recibo E1](https://github.com/c2melendez/academia-paa-phuma/blob/93cd8fbd8de3e5f8594a9cfcda1e9ce5bfce7f1e/qa/certification/evidence/ADM-ESPANOL-01-vc-c09-pages-e1.json) · [Índice y dependencias](../certification/stem-adm-matrix-2026-12-16.json) · [Play](https://github.com/c2melendez/desafio-gramatical/actions/runs/52421482518) · [PAA](https://github.com/c2melendez/academia-paa-phuma/actions/runs/52430064967). Contenido contrastado con Pages. Verificar integración de metadatos y proyección por stem_sync.py. 18092853675 observó versiones anteriores. Sin transferencia de vigencia, E2, E3 ni activación del examen.

### Inferencias · M2 · STEM-09

H11-10 / H14-03 / H15-03 · 28 dic 2026 · ADM AP · main fba154b314385b40d36d9cd8060631eb4037ea25 · ADM/STEM 2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Inferencias M2 recupera CI 52444641672 y Pages 52445905651 del mismo checkout. 450 decisiones individuales, 0 altas de contenido. vitest run src/test/inference-c09.test.ts verifica identidad y rechaza deriva. 18093576317 MEASURE sin ventana comparable. Play archive too large. MEASURE_AND_CONTINUE. Coste, tasa, cola temporal y retrabajo UNKNOWN. H11-10 / H14-03 / H15-03 · M1 sin adjudicar. M2 cotejo E1 individual, tres objetivos, transferencia y exclusividad. Conservar 7 cierres. Revalidar cambios de contenido, interfaz, oráculo o contrato. Sin dictamen docente ni empírico. Proyección pendiente. [Recibo in_c09_e1](../certification/stem-adm-matrix-2026-12-16.json)

### Lectura crítica · M1 · STEM-09

28 dic 2026 · ADM AP · main 1dfaa5ad75db8e40b55c2672be61a31ff624b776 · ADM/STEM 2.2 · 7.11 REVIEW. H11-10 / H14-03 / H15-03. 450 ID en nueve grupos. 134 ajustes de distractores. La clave de longitud máxima pasa de 132 a 2 de 150. 450 mutaciones rechazadas. 2250 recorridos por ancho. Contrastar C y G de los compuestos y H en M4. Prueba local en Chromium a 1365 y 390 px. node --import ./scripts/ts-resolve.mjs qa/certification/rdg/lc-check.mjs. C09 abierto. Sin PASS, REUSE ni aprobación docente. Falta E1 integrado y proyección de stem_sync. [Recibo lc_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-09 · seguimiento M2**

29 dic 2026 · ADM AP · main a90d4a19a2ccf656b3e68b9fbd184a1a5f830c03 · adm/lc-c09-a90d4a19 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Lectura crítica. 450 ID en nueve grupos, 450 negativos de oráculo y 4.500 recorridos Chromium. CI 52463857373 y Pages 52465117197, marcador y 450 huellas de 79db77df. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana LC comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo lc_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/critical-c09.test.ts).

**Hallazgo · STEM-09 · seguimiento M1**

29 dic 2026 · ADM AP · main 273f6cec572e221aac95d05add842e87bc89f06c · adm/ge-m1-273f6cec · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID. GE-01 a GE-05 en el banco heredado. 25 permutaciones de Construir sustituidas con el mismo ID. 450 soluciones desde estímulo y 900 negativos en ge-check.mjs. El índice detectó deriva de R230, se limita la reconstrucción histórica a dos enlaces GE exactos. Contrastar Célula y los nueve cierres. SAC sin ventana GE comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ge_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic · H14-03/H15-03 · 2d4dc7f · 52474552526 rechazó deriva del consumidor de Célula. Reconstrucción aislada de dos imports con triple pin y revalidación por ID. Cuatro pruebas CE01, negativos de ruta/inventario/proveedor y 4050 vigentes. Verificar CI y M4.

29 dic · H14-03/H15-03 · 2bb8ffe · 52475026136. Corregido el separador de Construir en la prueba M4. El paso de validación falló sin log recuperable. Hipótesis CE01: el productor exigía los dos enlaces anteriores para las afirmaciones conservadas. Contraste exacto en árbol y checkout, sin extender autorización. 4 pruebas CE01 y 20 guard locales. Verificar productor y M4.

**Hallazgo · STEM-09 · seguimiento M2**

29 dic 2026 · ADM AP · main ec37920fe21519219f08882cc0ce9d0c6b63dcd9 · adm/ge-m2-ec37920f · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Genética. 450 ID en nueve grupos, 900 negativos de oráculo y 4.500 recorridos Chromium. CI 52552320512 y Pages 52553945144, marcador y 450 huellas de ec37920fe21519219f08882cc0ce9d0c6b63dcd9. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana GE comparable, MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin aprobación docente ni empírica. Proyección programada pendiente. [Recibo ge_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/genetics-c09.test.ts).

**Hallazgo · STEM-09 · seguimiento M1**

29 dic 2026 · ADM AP · main b3ebf5ed2902d33ff15160f57f810d9ea15a8cfa · adm/ih-repaso-b3ebf5ed · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Independencia. H14-03 recurrente. CI 52570489039 detectó el registro compartido y el pin STEM-03 obsoletos. Corrección candidata con test de deriva e ih-review.mjs. IH-01–03, 450 ID con cinco asociaciones insuficientes sustituidas por secuencia, efecto y contraste. ih-games.mjs y 450 negativos. Confirmar M4 y E1 antes de admisión. SAC sin ventana IH comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo ih_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM STEM-09 · 7.11 REVIEW_FULL_NATIVE_SCOPE · [f636d428](https://github.com/c2melendez/desafio-gramatical/actions/runs/52577529277) · H14-03 · M4 18168607318, 3 guiados + 3 transferencias × 4 perfiles y 450 ID, 900 rutas correctas y 3600 negativas. M0 162685896205 rechazó sociales.tsx 435d2e0f por pin 7dbe0d11. Actualización candidata del manifiesto tras cotejar el proveedor IH y negativos. El diagnóstico en ci.yml 94296f5c invalidó STEM-05, revertido en f636d428 con preflight correcto. Verificar los 22 contratos en CI y Pages antes de RDG_READY. H15-03 · MEASURE_AND_CONTINUE. Sin ventana SAC IH equivalente. La acción REVIEW_CURRENT_PAGES de NATURALES-01/SIM queda separada. Coste, ahorro y horas activas desconocidos. Sin PASS nuevo. Proyección pendiente por identidad UNI en 18156969371. Coordinador debe distinguir curriculum/mm110 de main. [Recibo ih_followup_f636d428](../certification/stem-adm-matrix-2026-12-16.json).


29 dic 2026 · ADM AP · c2melendez/desafio-gramatical main abfc98da88d0c7d945cfd7956357f1f8771a8856 · adm/run-20261229-independencia-c09 · ADM y STEM v2.2 · H11-10 / H14-03 / H15-03. Independencia, Repaso + 450 Juegos. 7.11 RUN por corrección IH-02 y cambio de admisión. CI 52588527378, Pages 52590199309, marcador exacto. De 0 a 450 decisiones individuales propuestas tras cotejo de huellas. Examen global inactivo. Integración, cola posterior y nueva publicación pendientes de verificación. Docente pendiente y sin validación empírica. Evidencia qa/certification/rdg/continuity-v244.json, pruebas src/test/independence-c09.test.ts. SAC MEASURE_AND_CONTINUE sin ventana equivalente de consumidor y coordinador. Tiempo activo, tasa neta y coste UNKNOWN. Contract QA 52398595690, artefacto 18156969371, 75 pares. Proyección pendiente: UNI declara el SHA del coordinador en vez de curriculum/mm110. Corregir en el coordinador y repetir stem_sync.py con recibo compatible. Conservar controles amplios y revalidar por impacto.


### 2026-12-29 · STEM-09 · [Conectores M1](../certification/stem-adm-matrix-2026-12-16.json) · cn_m1

Play · Repaso 3+3 y 450 Juegos · 5f3694913eab7611b3c58b86b892ac208c4464fb main · ADM y STEM v2.2. #49 · 105 pistas en clasificación, reconstrucción de las tres familias y 450 enunciados distintos. Corrección candidata. CN-STEM03-01 · 52616156193 detectó el pin desactualizado en criterion-impact.mjs tras añadir Conectores a dos listas de Pages. CN-C02-01 · 52617638166 detectó 145 claves heredadas que ya no corresponden al estímulo nuevo. semantic-lineage.mjs fija el mapa de 450 procedencias y recalcula la clave. C02 local sin bloqueos, 1890 derivados, 9450 validados en traceability.mjs con nueve mutaciones. Se cotejó el delta y se conserva la separación de obligaciones de build y CI. Revalidar con test-incremental-index.mjs y mutaciones de cada dependencia. qa/certification/rdg/cn-games.mjs · scripts/audit-shared-review-browser.mjs · Chromium 1365 y 390, 4200 recorridos locales. 7.11 REVIEW por contenido nuevo. H11-10 y H14-03 abiertos hasta contrastar linaje, controles negativos y Pages por ID. H15-03 MEASURE_AND_CONTINUE, cero altas acreditadas en la ventana inicial. Sin serie del coordinador para esta cohorte. contract QA 52398595690 a otra revisión. Proyección programada pendiente. Sin dictamen ni H físico.

### 2026-12-29 · STEM-09 · Conectores M2

29 dic 2026 · ADM AP · Conectores · c2melendez/desafio-gramatical main cb9c5419fb1c6b8ccddf1b398aa63ac37a3e0988 · ADM/STEM v2.2 · H11-10/H14-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. CN-PC-01 · 324 desajustes de objetivo y 62 casos de ejemplificación. Puente en CN-A3 y mapa corregido. Repaso 3+3 en cuatro perfiles y 450 Juegos, 900 observaciones, 4.200 recorridos. CN-C02-01 y CN-STEM03-01 · conservar el control de linaje y los pines del flujo de Pages de #635. CI 52624939345, Pages 52626284996, artefacto 18189198143. E1 individual. Examen global deshabilitado. Dictamen docente y H físico pendientes. Revalidar integración, cola y publicación del sucesor ante cambio de contenido, fuente, contrato, índice, interfaz u oráculo. H15-03 · SAC sin tendencia comparable. Ventana local desde el push del contenido hasta el cotejo bilateral. Coste, tiempo activo y ahorro desconocidos. Coordinador 52398595690 intento 2, sin ventana conjunta. Proyección pendiente por identidad de UNI. STEM-05 · 18156969371 tiene 40+35 pares únicos pero las 15 celdas UNI indican 0a59a638 en vez de fdc7677b. stem_sync.py rechazó la matriz y se conservó la anterior. 11 pruebas del sincronizador. Solicitar al coordinador corregir la identidad del consumidor y proyectar un recibo válido. SIM requiere revisión de scripts/qa-module.mjs. Sin transferencia de vigencia. [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [E1](../../qa/certification/rdg/evidence/ESPANOL-03-Conectores-450-pass.json) · [Control](../../src/test/connectors-c09.test.ts).

**Hallazgo · STEM-09 · seguimiento M1**

29 dic 2026 · ADM AP · main 6be14d62257fe39cbf9fc528726c5265b4b68ed1 · adm/co-m1-6be14d62 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. CO-01–03. 210 enunciados con caso resuelto en Quiz y Clasificar. Se sustituyen las tres familias, se conserva el linaje y se contrasta el orden en Construir. co-games.mjs, semantic-lineage.mjs y validate.mjs --uni. Comprobar H, marcador e integridad bilateral. SAC sin ventana CO comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo co_m1](../certification/stem-adm-matrix-2026-12-16.json).

**Hallazgo · STEM-09 · seguimiento M2**

29 dic 2026 · ADM AP · main 6d3c0988dc54c08448d4295efaf4e9af362dbe01 · adm/co-m2-6d3c0988 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Corrección. 450 ID en nueve grupos, 900 distractores, 150 inversiones y 4.200 recorridos Chromium. CI 52658110464 y Pages 52659271267, marcador y 450 huellas de 6d3c0988dc54c08448d4295efaf4e9af362dbe01. M2 por ID resuelve la falta de decisión en M1. Confirmar integración y nueva proyección de admisiones. Examen deshabilitado. SAC sin ventana CO comparable, MEASURE_AND_CONTINUE. Sin tasa activa ni coste comparables. Sin aprobación docente ni empírica. Proyección programada pendiente. Corte transversal #52656953686, 75 pares. Conciliación REVIEW. Play previo a M1, 2 fallos en 5 ejecuciones observadas. Revisar STEM-01 y 04 con el sucesor. Sin transferir vigencia. Reconciliar con el siguiente corte del coordinador. [Recibo co_c09_e1](../certification/stem-adm-matrix-2026-12-16.json) · [Prueba](../../src/test/correction-c09.test.ts).

**Hallazgo · STEM-09 · seguimiento M1**

29 dic 2026 · ADM AP · main a7dac95084ee5da3c58f5e703fb8547dde321ed1 · adm/bm-m1-a7dac950 · ADM y STEM v2.2 · 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10/H14-03/H15-03 · Biomoléculas. 450 ID estables, 425 enunciados previos. Se reconstruyen 450 con evidencia de composición, comparaciones de proteínas o alcance de secuencia y se rechazan 450 claves mutadas. Plan #397 LIMITADA. Prueba en qa/certification/rdg/bm-review.mjs. SAC sin ventana BM comparable. MEASURE_AND_CONTINUE. Tasa, coste y horas activas desconocidos. Sin PASS ni aprobación docente. Verificar CI, H, marcador e identidad en Pages y adjudicar por ID. Proyección programada pendiente. [Recibo bm_m1](../certification/stem-adm-matrix-2026-12-16.json).

29 dic 2026 · ADM AP · d4983b753b3c3b52b55d1cb50bf0ba9828684e30 · H11-10/H14-03/H15-03 · BM-01. La masa era decorativa. Ahora se comparan dos indicios. Invertir mayor/menor invalida la clave. 90 Juegos. M0 18210149080, CE01 52682172108 conserva 17949974604 solo para el manifiesto original y preflight 52681629941. minimatch de desarrollo 11.0.25, actualizado vínculo exacto del manifiesto en criterion-impact.mjs. Revalidar STEM-05, M0 y M4. Prueba bm-review.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE. Candidata, sin altas. QA 18210667304 bilateral REVIEW, SIM anterior. SAC MEASURE_AND_CONTINUE, horas, coste y ahorro desconocidos. Proyección pendiente. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)

29 dic 2026 · ADM AP · adm/bm-m2-7ec15af0 sobre 7ec15af03d89a60f44569e82ef6992d4ec22d91e · ADM y STEM v2.2 · H11-10/H14-03/H15-03 · Biomoléculas. 7.11 REVIEW_FULL_NATIVE_SCOPE. M0 y STEM-05 revalidados. 52685653028 detectó truncamiento en el traslado de continuity-v244.json. Se restituyó el JSON completo y se contrastó el linaje exacto de Corrección tras 52685653082. Se corrigió el inventario actual de 0 a 450 huellas coincidentes en incremental-index.mjs mediante el proveedor de Naturales. Rechazo de clave, marcador, ID faltante y huella alterada. CI 52683599982 y Pages 52685024072 coinciden. Cola 450 → 0 al integrar. MEASURE_AND_CONTINUE hasta la adjudicación, tiempo activo, ahorro y coste desconocidos. Proyección automática pendiente. Mantener examen inactivo y separar la evaluación humana. [Recibo](../certification/stem-adm-matrix-2026-12-16.json)


### STEM-09 · [Promedios · av_m1](../certification/stem-adm-matrix-2026-12-16.json)

30 dic 2026 · ADM Play · adm/averages-m1-f38601dd · 7006bc4a2b5d7bfafab3a6221decddf6c56d8ed5 · ADM y STEM v2.2. AV-STEM05-01 · 52697386231 reprodujo deriva al ampliar M4. Se vincula el sucesor exacto sin dispensar mutaciones. Las 450 salidas del proveedor coinciden con el candidato. M4 previo 18218702525 · 900 comprobaciones, 2 perfiles por juego. Se conecta Repaso y se conserva el orden de IDs. 7.11 REVIEW por nueva ruta. H11-10/H14-03 requieren CI, marcador y conciliación E1 por ID. H15-03 MEASURE_AND_CONTINUE, sin serie coordinada equivalente. Contract QA 52696253493 sobre main f38601dd2d2cd05bdd5550cdefb1120e6124d6d5, sin trasladar vigencia a PR. Pruebas de deriva y compatibilidad en .github/scripts. Candidato sin dictamen, proyección automática pendiente.


### 2026-12-30 · STEM-09 · [Promedios E1](../certification/stem-adm-matrix-2026-12-16.json) · av_c09_e1

AP · Promedios · 30 dic 2026 · main 3eb6f09bb72d669bd4889edf9bf6a3eb1dd8c6fc · ADM y STEM v2.2. AV-STEM05-01 · recurrencia E1 en vocabulary-r242.mjs. Cinco pruebas rechazaron la extensión de alcance a Promedios (e82dd7bf). Reconocer solo este sucesor y repetir pruebas de compatibilidad y deriva de Inferencias y Vocabulario. M1 · restaurado el control de deriva sobre M4. Se reutilizó la lectura de blobs de PAA acotada a revisión e índice. 450 decisiones, 900 registros y 1800 recorridos. E1 en Pages, ejecución 52702685872 y CI 52701255530. 7.11 REVIEW por contenido sustituido. qa/certification/rdg/av-admission.mjs · incremental-index.mjs. H11-10 y H14-03 · cotejar integración y marcador sucesor. H15-03 · MEASURE_AND_CONTINUE en ventana inicial, sin serie equivalente del coordinador ni ahorro inferido. Sin aprobación docente ni H físico. Proyección automática pendiente.


### 2026-12-30 · STEM-09 · [Probabilidad m1](../certification/stem-adm-matrix-2026-12-16.json) · pb_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 1de819d8ed20fc150fb5dc3e6086900fffb6e663 · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### 2026-12-30 · STEM-09 · [Probabilidad e1](../certification/stem-adm-matrix-2026-12-16.json) · pb_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 0649e7a6059d3e2303346eb47fae34146deeac9a · ADM y STEM v2.2 · Probabilidad · PAA complementaria, calibración limitada. PB-G-01 · 450 ID previos, 376 enunciados. Mantener ID y recalcular desde el enunciado. Repaso probado en 24 alternativas. PB-05-01 · Control de cambios en archivos compartidos con Promedios mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-probability.test.tsx · qa/certification/rdg/probability-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente. SAC CONTINUE · 450 decisiones en recibo local. CI 52768634767 y Pages 52770293745 verificados. PB-05-01 · verificar compatibilidad del nuevo alcance de vocabulary-r242 con los lectores previos.


### 2026-12-30 · STEM-09 · [Dispersión de datos m1](../certification/stem-adm-matrix-2026-12-16.json) · dd_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e1883fc10804577c2d1e912a12e2a09d2bfe4598 · ADM y STEM v2.2 · Dispersión de datos · PHUMA pp. 7, 57 y 59, calibración limitada. DD-G-01 · 450 ID previos, 400 enunciados. Se conservan los ID y se cotejan por distancias entre pares. Repaso probado en 24 alternativas. DD-05-01 · Verificar cambios en archivos compartidos con Probabilidad mediante sucesión exacta y prueba de mutación. Conservar los pendientes previos. src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52696253493 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Proyección programada pendiente.


### Dispersión de datos · STEM-09 · E1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main f7a20e48de7649d3eb715df434ac6a649869209e · ADM y STEM v2.2 · Dispersión de datos. PHUMA pp. 7, 57 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. DD-G-01 · 450 enunciados distintos y verificados en el módulo publicado. Repaso 3+3, cuatro perfiles. M4 18258055098, 900 observaciones, 1800 recorridos. DD-05-02 · report.json omite la dependencia de la ruta. Se contrastó el módulo compilado con la fuente y su huella M1. Manifiesto M4 ampliado con módulo, plan, proveedor y oráculo. Verificar la huella en el próximo artefacto. DD-05-01 · sucesión exacta de huellas y mutantes de recibo. 0 → 450 decisiones A–H por ID, B por distancias entre pares. CI 52787447790, Pages 52789609759, marcador exacto. Comparación bilateral de 624 estímulos. Integración E1 por verificar. Dictamen docente pendiente, sin prueba física ni empírica. Examen global desactivado. H15-03 · CONTINUE en ventana local de CI a adjudicación. Contract QA 52788644770, matriz 18256167891, 40+35 pares. SIM en revisión de contrato. Coordinador 18255453522 sin miembros comparables. Tiempo activo, coste y ahorro desconocidos. Conservar historial, comprobar cola y Pages tras integración. Proyección programada pendiente, sin autorización de REUSE ni PASS de mecanismo.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Dispersion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-dispersion.test.tsx · qa/certification/rdg/dispersion-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/dd-admission.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main e8dae6646cd8ec2bd25cc89559b0d259986ac7dc · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-G-01 · 19 ternas repetidas corregidas conservando ID. 450 ternas distintas, 450 controles positivos y mutación de barras por ID. H14-03 · plan --uni estructural, 3 actividades y 3 transferencias. H15-03 · recuperar M4, confirmar RDG_READY, CI y Pages, adjudicar por ID. 0 altas. Contract QA 52799716937, matriz 18260403639 (40+35), AP interoperable y SIM en revisión al corte previo a #451. Sin transferencia. Coste, tiempo activo y ahorro desconocidos. Proyección programada pendiente. Sin PASS de mecanismo ni dictamen docente. TG-H-01 · M4 52820335166, job 163504546007, artefacto 18270562343. Faltó summary al llegar a Conecta las ideas. Se incorporan los tres pasos y prueba directa de transición sin apoyo. Corrección candidata, revalidar en los cuatro perfiles.

[Recibo e índice](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 98bde531c07e8c442829b3036890a3d7ea9d8ab1 · ADM y STEM v2.2 · Tablas y gráficas. PHUMA pp. 7, 55, 56 y 59. 7.11 REVIEW_FULL_NATIVE_SCOPE. H11-10 · TG-H-01 · fallo en 52820335166 por síntesis ausente, reproducción negativa y transición corregida en a81dabdc. Cuatro perfiles válidos en 52822082089 y en main. 1350 alturas y etiquetas cotejadas localmente. TG-G-01 · 19 colisiones corregidas y verificadas. 450 ternas únicas, oráculo de barras, pruebas de claves y mutantes por ID. M4 18271667089 · 900 registros y 1800 recorridos. Repaso 3+3 en cuatro perfiles. H14-03 · tres objetivos y transferencia sin pistas. A–H individual 0 → 450. CI 52823985663, Pages 52825787387, marcador exacto. C09 bilateral 621 ID. E1 pendiente de integración y relectura de cola. Examen global desactivado. Docente pendiente, sin prueba física ni empírica. H15-03 · CONTINUE local desde CI hasta adjudicación. Contract QA 52819303106, 18269458478 (40+35). AP interoperable, SIM en revisión. Reconciliación REVIEW. Vigencia pendiente STEM-01 y 04 en ese corte. Muestra 18269662879 de cinco ejecuciones por consumidor (4251 s Play, 2909 s PAA) sin equivalencia de cohorte. Tiempo activo, coste y ahorro desconocidos. Conservar historial. Verificar proyección programada y Pages tras integración. Sin PASS de mecanismo. Cola 18269599882 con 17 frentes sin TG. RECOVER_EVIDENCE atendido con los artefactos del mismo SHA. H15-03 · 450 decisiones, 0 pendientes locales. M4 y Pages deben verificarse en el sucesor E1.

[Recibo](../../qa/certification/rdg/evidence/MATEMATICAS-04-Tables-450-pass.json) · [Índice y continuidad](../../qa/certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-tables.test.tsx · qa/certification/rdg/tables-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/tg-admission.mjs

**Hallazgo · STEM-09 · Potencias m1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 13583046c6c71fd3aa027737a8d6220955dc4003 · adm/pt-m1-13583046 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Sin admisión en M1. Verificar CI, marcador, H web y adjudicar por ID. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_m1](../certification/stem-adm-matrix-2026-12-16.json).

PT-H-01 · 30 dic 2026 · PR 653, M0 52836707452. Diagnóstico 52838350605 de ec7d6882. El negativo de Operaciones usaba Potencias ya habilitado. Comprobar la nueva ruta y conservar negativo sobre MCD y MCM. M4 18277337353, 1800 recorridos y cuatro perfiles de Repaso. Revalidar CI sin trasladar resultados a main.

**Hallazgo · STEM-09 · Potencias e1**

30 dic 2026 · ADM/STEM v2.2 · c2melendez/desafio-gramatical main 1cd9e4b76ce855445d2a3be40a22a7ea28198780 · adm/pt-e1-1cd9e4b7 · 7.11 REVIEW_FULL_NATIVE_SCOPE · Potencias. H11-10/H14-03/H15-03. 450 ID, 233 enunciados iniciales. Variación y oráculo por modalidad. Cola previa 8100 reutilizables (52829867458/18274046611). Adjudicación por ID tras M1. Verificar integración bilateral y despliegue final. SAC MEASURE_AND_CONTINUE. Sin tasa activa comparable. Corte 52821505860 anterior al consumidor. Proyección programada pendiente. Sin aval docente ni prueba física. [Recibo pt_e1](../certification/stem-adm-matrix-2026-12-16.json).

30 dic 2026 · ADM/STEM v2.2 · AP c2melendez/desafio-gramatical main 11b2b27c6112c7e10720e285153d83a6b095d446 → adm/mc-m1-11b2b27c. H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE · MCD y MCM. Cola 52846542728, 406 enunciados únicos en 450 plazas. Conservar IDs, reparar familias y comprobar por enumeración en factors-games.mjs. Repaso MC-01 a MC-03 con transferencia sin ayuda. PAA #455 separada. 450 enunciados distintos tras reparación. Sin admisión. Recuperar CI, M4 y Pages antes de adjudicar. SAC MEASURE_AND_CONTINUE, tasa activa desconocida. 52821505860/18270817288 anterior al consumidor, proyección pendiente.

30 dic 2026 · ADM y STEM v2.2 · AP c2melendez/desafio-gramatical main 434fb183404fdd25744aac35921a492c169f946c. H11-10/H14-03/H15-03 · MC-01 a MC-03. 7.11 REVIEW_FULL_NATIVE_SCOPE. MCD y MCM · Play #655 integrado. CI 52855314644. M4 18284332366 con cuatro perfiles y 1800 recorridos. M0 18284117734 con dos fallos de bun audit. Pages 52857368382 omitida. Requiere corregir js-yaml y ws con autorización de seguridad y comprobar la nueva CI, M4 y Pages. Sin admisión ni cierre 20. Examen deshabilitado. SAC MEASURE_AND_CONTINUE, coste y tasa activa desconocidos. 52821505860/18270817288 previo. stem_sync.py --matrix-only sin cambios, --adm-only detenido en UN-01. Pendiente del coordinador tras sincronización global. Ver mc_review en qa/certification/stem-adm-matrix-2026-12-16.json.

30 dic 2026 · ADM Play · STEM v2.2 · MC-03 · H14-03 · PR #656 f37cf26 · REVIEW_FULL_NATIVE_SCOPE. CI 52870196669, job 163673435193. El cambio de js-yaml y ws en bun.lock invalida 22 pruebas encadenadas desde Biomoléculas. Se registra solo la transición exacta del blob y SHA-256 en mc_m1_pins con control negativo. Corrección candidata. Revalidar STEM, M0, M4 y Pages antes de admitir. SAC de mc_review sin ventana comparable. Sin PASS adicional. [mc_lock_review](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-30 · STEM-09 · [MCD y MCM e1](../certification/stem-adm-matrix-2026-12-16.json) · mc_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 6e70aa17235086b980b5296b1b376a91a679150e · ADM y STEM v2.2 · MCD y MCM · PHUMA p. 7, calibración limitada. MC-01 a MC-03 · H11-10/H14-03/H15-03. Enumeración independiente de divisores o múltiplos, incluso tras un umbral. 450 ID. M0 y 22 regresiones de huella en #656, revalidación tras el cambio exacto de bun.lock. src/test/rdg-factors.test.tsx · qa/certification/rdg/factors-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Admisión individual sobre E1. Verificar integración y despliegue sucesor. Sin examen global, dictamen docente ni medición física H. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. SAC CONTINUE · 450 decisiones en recibo local. CI 52877197741 y Pages 52878900894 verificados. MC-03 · cotejar cambio de alcance de vocabulary-r242 con los lectores previos. H14-03 · observe_pt_e1 omitía la transición de las huellas de continuidad e índice. Factorse1Test rechazó la revisión. Se aplica mc_m1_pins a Potencias. Factorse1Test y PowersE1Test pasan con control negativo. La publicación de b37216e y 86905ff fue bloqueada por cambios concurrentes de PDF. Se verificó 6e70aa1, sin cambios de contenido MC. PR #656 y M0 recuperados.


### 2026-12-30 · STEM-09 · [Organización textual m1](../certification/stem-adm-matrix-2026-12-16.json) · ot_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 2722a374f1ab9b4d2afdd5355f10af238aaefa8d · ADM y STEM v2.2 · Organización textual · PHUMA p. 6, calibración limitada. OT-01 a OT-03 · H11-10/H14-03/H15-03. Secuencia, causalidad y alcance de una conclusión. 450 ID previos y 432 estímulos en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-organization.test.tsx · qa/certification/rdg/organization-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52821505860 anterior a ambos consumidores, sin SAC comparable. Candidatos locales sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18270817288 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo. H14-03 · OT-C02 · bce6672 · 52885182553/163723779948. Se derivaban claves antiguas en 211 casos. semantic-lineage.mjs conserva la huella de los 450 vínculos y deriva del estímulo visible. Antes 211 bloqueos. Después 0, 2100 derivaciones. Mutaciones rechazadas por OT_SOURCE_ID_DRIFT e inspectOT. Las 26 pruebas de huellas afectadas exigen el sucesor exacto de C02 en ot_m1_pins. Candidato pendiente de CI. TypeScript global fuera de puerta con 5434 diagnósticos idénticos a la base.


### Organización textual · STEM-09 · ot_e1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 4caaf5f670004187647a78d42e779e04fb905c7c · ADM y STEM v2.2 · Organización textual. PHUMA pp. 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de admisión y grafo incompleto. OT-05-02 · ws de desarrollo 8.23.4 comprobado en 52901487968 y CI 52901642388. OT-05-01 · CI 52886900312 bloqueada por la huella de writing.ts. Contrato ampliado al proveedor y revalidado en #658. Corrige la referencia histórica organization-games.mjs, la ruta es ot-games.mjs. OT-01 a 03 · 4.200 recorridos, dos tamaños. Repaso en dos motores. DD-05-01 · comprobar sucesión de vocabulary-r242.mjs y rechazo de deriva. CI 52903194386 y Pages 52904613349 con marcador exacto. A–H y B por ID, 0 → 450 decisiones, 627 ternas exclusivas. H11-10/H14-03 · conservar los 20 cierres, confirmar integración, cola y despliegue de main. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-03-Organizacion-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-organization.test.tsx · qa/certification/rdg/ot-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/ot-admission.mjs


### Organización textual · STEM-09 · ea_m1

30 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bab6209f270c9cbd5fb18dec573e43a788ba1a60 · ADM y STEM v2.2 · Elisión y adición. PHUMA pp. 6, 14 y 16. EA-01 a 03 · redundancia, omisión y alcance. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. OT-05-01 · comprobar M0 sobre el proveedor y conservar el linaje de los 450 ID. Verificar cada alternativa y las seis permutaciones en construcción. Proyección inicial sin dictamen. Confirmar CI, marcador y contenido de Pages antes de E1. H14-03 · conservar los 21 cierres y las 9450 huellas. Docente y H físico pendientes, sin calibración empírica. Examen desactivado. H15-03 · MEASURE_AND_CONTINUE. Contract QA 52821505860, matriz 18270817288, 40+35 pares. PLAY y SIM en REVIEW, SIM con revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro medido. Sin PASS ni REUSE de mecanismo. Sincronización de fichas pendiente del coordinador por divergencia externa.

[Fuente](../../qa/certification/rdg/ea-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-elision.test.tsx · qa/certification/rdg/ea-games.mjs · scripts/audit-shared-review-browser.mjs


31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main bf3d09743d85900f3546090e186c7e7843bd0ba1 · ADM y STEM v2.2 · Elisión y adición. PHUMA 6, 14 y 16. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. EA-01 a EA-03. EA-E-01 · H11-10. #661 corrige 30 explicaciones de redundancia y 50 de omisión en Construir. 450 ID y respuestas conservados. El proveedor remite al dato visible. 4200 recorridos en Chromium, Repaso y transferencia en Chromium y Firefox. M0 y M4 revalidados. EA-PUB-01 · El control de main detuvo el deploy anterior 52915977997/163827210326 tras #661. No repetir la publicación obsoleta. Verificar marcador y contenido del sucesor. CI 52916809133 y Pages 52918309717, marcador exacto. 0 → 450 decisiones individuales A–H y B en E1. H14-03 · transición exacta de huellas, conservar los 21 cierres anteriores y rechazar deriva. H15-03 · SAC local CONTINUE. Sin medición activa ni ahorro. Contract QA 52914842915, matriz 18308912658 observa Play 47e36789 antes de la corrección y PAA dc72e7c4 tras su integración. SIM con revisión de contrato. No autoriza REUSE ni PASS de mecanismo. Proyección de fichas pendiente del coordinador por divergencia externa. Verificar integración y próxima cola. Examen global desactivado. Docente, H físico y medición empírica pendientes.

[Recibo E1](../../qa/certification/rdg/evidence/ESPANOL-03-Elision-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · [Pruebas](../../src/test/rdg-elision.test.tsx)

**STEM-09 · EA · verificación de Pages**

31 dic 2026 · ADM y STEM v2.2 · Elisión y adición · c2melendez/desafio-gramatical main 9a3bbd6c2d851978cddec93083ea5f6738046090. 450 ID en el módulo desplegado, el proveedor, las decisiones y la cola. M4 18311858175 · 900 registros y 4200 recorridos. Repaso y transferencia coinciden con el módulo publicado. Tres pruebas del lector. Cola de 9900 reutilizables, sin revalidaciones. H11-10, H14-03 y H15-03 · cotejo posterior a E1. Marcador exacto. 7.11 REVIEW del alcance EA. Se conserva el C09 integrado sin sumar otro cierre. SAC CONTINUE solo en la ventana de ea_e1. El flujo del coordinador mide otro alcance y no acredita rendimiento de EA. Mantener separados los pendientes de vigencia transversal, revisión docente, H físico, lector de pantalla y medición empírica. Próxima acción, revalidar solo ante cambio de huella y conciliar el siguiente corte del coordinador. [Índice y continuidad · ea_pages_20261231](../certification/stem-adm-matrix-2026-12-16.json) · [Pages](https://github.com/c2melendez/desafio-gramatical/actions/runs/52923687711) · [CI](https://github.com/c2melendez/desafio-gramatical/actions/runs/52921935817).

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 20cd39ffe69f223c39c557a7aa2042ac7c24ee5a → adm/gi-m1-20cd39ff · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_m1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 1800 recorridos M4.Sin admisión. Recuperar CI, M4 y Pages. SAC MEASURE_AND_CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente. Examen deshabilitado.

31 dic 2026 · ADM AP c2melendez/desafio-gramatical main 2bf688c16111fa928d7848c32c1ae6d48bf244bd → adm/gi-e1-2bf688c1 · ADM/STEM v2.2 · H11-10/H14-03/H15-03 · 7.11 REVIEW_FULL_NATIVE_SCOPE. Generalización e integración · gi_e1. 450 ID conservados. Adaptar las tres modalidades al control de categoría, alcance e integración. Verificar gi-games.mjs y 4200 recorridos M4. Corrección del conteo preliminar de M1 (1800) por las seis permutaciones de orden. #664 matriz truncada en 2492631a, restaurada y verificada en 34046cd2. M4 164173620694 Firefox NS_BINDING_ABORTED en Independencia, no reproducido en 164180706846 al repetir solo M4 sin cambios. Vigilar recurrencia. CI 53024711315 y Pages 53026557870. E1 individual. Confirmar integración y marcador sucesor. Compatibilidad M1→E1 corregida tras detectar recursión local entre lectores de huellas. Verificar ambos sentidos y negativos. SAC CONTINUE. Tiempo activo y coste desconocidos. Coordinador 52926246330/18313004154 previo, proyección pendiente por divergencia UN-01 fuera del alcance ADM. Conciliar en el coordinador antes de sincronizar. Examen deshabilitado.

31 dic 2026 · H14-03 / H15-03 · Generalización e integración · ADM Play · PR #665 c7ac86fa56f1788c2e22a06749bd9f79a9233669. REVIEW_FULL_NATIVE_SCOPE. Job 164194942010, siete regresiones por omisión del blob 301e30fa de vocabulary-r242.mjs en el lector de Inferencias. La revisión agrega el alcance a los dos selectores. Se admite exclusivamente la transición 31fcc532 → 301e30fa y se rechazan mutaciones. Ver Generalizatione1Test y ElisionE1Test. Job 164195332933, espera de window.ce01 agotada en audit-cell-r2-browser.mjs:40. Causa no confirmada. Revalidar M4 sin relajar la puerta. Corrección candidata sin PASS adicional. SAC del corte local CONTINUE, sin ventana comparable del coordinador. Proyección de fichas pendiente del coordinador. [gi_e1](../certification/stem-adm-matrix-2026-12-16.json)


### 2026-12-31 · STEM-09 · [Lenguaje figurado m1](../certification/stem-adm-matrix-2026-12-16.json) · lf_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main d0fe024a5e605a261335e8ca37ad08aff2772f60 · ADM y STEM v2.2 · Lenguaje figurado · PHUMA pp. 6 y 62, calibración limitada. LF-01 a LF-03 · H11-10/H14-03/H15-03. Sentido contextual, efecto y límites de la interpretación. LF-14-02 · Cuatro pruebas M2 y M3 identificaron pérdida de referencias y claves compuestas. Se recuperan los enlaces por ID y se resuelven las tres fuentes por separado. Controlar independencia por columna y mutación de la clave. 16 pruebas de regresión locales correctas. LF-01-01 · 24 repeticiones de pasaje en origen. Controlar unicidad y preservar los ID. STEM-02 de UNI requiere conciliación externa por edición concurrente. 450 ID previos y 426 pasajes en el cribado inicial. Contrastar textos y orden por dependencia en las nueve combinaciones. src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto de Play. Revisión local completa del subtema en cada consumidor. H15-03 · MEASURE_AND_CONTINUE. Coordinador 52926246330 anterior a ambos consumidores, sin SAC comparable. Material de revisión sin dictamen. Cotejar CI, M4 y Pages por SHA antes de E1. Sin autorización de REUSE ni PASS de mecanismo. Matriz 18313004154 verificada. Proyección programada pendiente por divergencia externa en --adm-only. Coordinador debe sincronizar las cinco fuentes y verificar de nuevo.


### Lenguaje figurado · STEM-09 · lf_e1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 544c0cc271c0faa180ebfe4fd4420cf6ef666d51 · ADM y STEM v2.2 · Lenguaje figurado LF-01 a LF-03. PHUMA pp. 6 y 62. 7.11 REVIEW_FULL_NATIVE_SCOPE por grafo incompleto. LF-14-04 · Diagnóstico 53066860932, matriz completa de 10800 entradas superó el límite de cadena en Node. Emitir por frente en incremental-index.mjs, probar salida completa, parcial y fallo de escritura en test-incremental-index.mjs. Confirmar cola y 10350 huellas tras integrar. LF-14-03 · PR 667, ejecución 53064950094, JSON truncado en continuidad y matriz de la rama. Blobs cotejados tras transferencia por bloques en caba0d4f, preflight y auditoría correctos. LF-14-02 y LF-01-01 · 450 pasajes únicos. Se verificaron las tres fuentes de las claves compuestas, etiquetas y órdenes. 4500 recorridos Chromium y seis tareas en dos motores y dos perfiles. Vigilar referencias en cada cambio del proveedor. CI 53061392357 y Pages 53062854192 verificados con marcador y contenido. A–H con B independiente. 0 → 450 decisiones locales. Confirmar E1 tras integración. H14-03 · conservar 23 cierres y 10350 huellas. H15-03 · CONTINUE. Coordinador 52926246330, matriz 18313004154, 40+35. PLAY y SIM REVIEW por revisiones anteriores. SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Pendiente sincronizar cinco fuentes por divergencia externa y conciliar STEM-02 UNI. Docente, H físico y calibración pendientes. Examen desactivado.

[Fuente](../../qa/certification/rdg/evidence/ESPANOL-01-Figurative-450-pass.json) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-figurative.test.tsx · qa/certification/rdg/lf-games.mjs · scripts/audit-shared-review-browser.mjs · qa/certification/rdg/lf-admission.mjs


### Lectura comparada · STEM-09 · cm_m1

31 dic 2026 · ADM AP · c2melendez/desafio-gramatical · main 83d2f1e17cfe30ade65ec958cb1c49feb21eafe4 · ADM y STEM v2.2 · Lectura comparada CM-01 a CM-03 · meta, contraste de decisiones y límites de consultas. PHUMA p. 6. 7.11 REVIEW_FULL_NATIVE_SCOPE por cambio de proveedor y grafo incompleto. CM-01-01 · 450 ID iniciales y 426 pasajes distintos, algunos sin segunda lectura. Contrastar cada par con un oráculo por función, retener el linaje y verificar etiquetas y orden. LF-14-04 · probar otra vez la cola por frentes. Proyección de revisión sin admisión. Exigir evidencia por ID y despliegue antes de adjudicar. H14-03 · conservar 24 cierres y 10800 huellas. H15-03 · MEASURE_AND_CONTINUE. Contract QA 53071626092, matriz 18373568064, 40+35. PLAY y SIM REVIEW, SIM requiere revisión de contrato. Sin SAC comparable del coordinador, tiempo activo ni ahorro. Sin PASS de mecanismo. Proyección de fichas pendiente del coordinador. Docente y H físico pendientes, sin calibración empírica. Examen desactivado.

[Fuente](../../qa/certification/rdg/cm-games.mjs) · [Índice y continuidad](../certification/stem-adm-matrix-2026-12-16.json) · src/test/rdg-comparative.test.tsx · qa/certification/rdg/cm-games.mjs · scripts/audit-shared-review-browser.mjs
