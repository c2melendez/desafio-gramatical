# STEM-09 — Reutilización de evidencia entre etapas · ADM Play

**Corte observado:** 2026-12-23 · **Rama:** `main` · **HEAD observado:** `38f4b09d47a1eae3a5ebfea5dbf4519da19a64f1`  
**Estado:** PARCIAL · **Vigencia:** REVALIDACIÓN PENDIENTE para cierre STEM-09.  
**Autoridad:** STEM v2.2 §12 STEM-09 y perfil ADM v2.2. Esta ficha no concede PASS de producto, C09, adjudicación pedagógica, publicación ni permiso para omitir CI.

## Alcance y flujo real

Se contrastó el ensamblador 7.11 y su planificador de impacto, no solo el auditor horario:

- `qa/certification/rdg/criterion-impact.mjs` declara expresamente que usa el ensamblador 7.11 existente. Es planificación consultiva: no escribe ledger, no concede PASS, no ejecuta REUSE automático ni autoriza omitir CI.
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

**Resultado:** existe una arquitectura de huellas y equivalencias revisadas en el planificador 7.11, pero el propio planificador prohíbe convertirlas en REUSE automático. La evidencia encontrada no demuestra todavía una cadena E1 completa que pruebe consumo de un recibo STEM-09 una sola vez, con productor, consumidor, primer intento, artefacto/digest y dependencias transitivas, ni el efecto real de omisión selectiva en el consumidor. Por ello el mecanismo queda **PARCIAL**, no IMPLEMENTADO.

## Huellas E2 del consumidor (Git blob SHA en HEAD observado)

| Archivo | Git blob SHA |
|---|---|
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

**E1 STEM-09:** NO_VERIFICADO. No se declara run/job/artefacto ni se inventa un recibo.  
**Siguiente acción:** producir un recibo auténtico desde el flujo nativo y comprobar consumo/omisión en el consumidor, manteniendo fresca la verificación Pages cuando aplique.
