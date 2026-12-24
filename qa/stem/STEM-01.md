# STEM-01 — autoridad e interoperabilidad (Play)

## Mecanismo

Registro de autoridad local, fuente, versión, dependencia Repaso/banco y contrato de puntuación para el subtema Célula. Interoperabilidad entre líneas (UNI, ADM, SCI) sin propagación de cambios entre repositorios. Cada línea mantiene su autoridad independiente.

## Instrumento Play

- `qa/certification/rdg/incremental-index.mjs` — índice RDG nativo.
- `qa/certification/rdg/production-batches.mjs` — lotes de producción.
- `qa/certification/rdg/adjudication.mjs` — adjudicación de reactivos.
- `src/test/rdg-cell-ce01-classification.test.ts` — tests de clasificación CE01.

## Contrato de exportación

- Autoridad local registrada: HEAD, PR, CI, Pages.
- Fuente: matriz ADM de 15 celdas.
- Versión: 7.11.
- Dependencia Repaso/banco: registros de Estudio y juegos.
- Contrato de puntuación: 8 modelos (A-H).
- No se propagan cambios entre líneas (UNI, ADM, SCI independientes).

## Verificación nativa

- Test `STEM-01: all current fronts use 7.11, historical adapters retain exact 7.10 context` en `qa/certification/rdg/test-incremental-index.mjs`.
- Test `STEM-01/06 admission dispatch and work batching share the exact native eligibility predicate`.
- Revalidación en CI run 49820572340 (preflight 153501503297, verificar 153501627586).
- Artefacto: phuma-rdg-incremental-work-queue 17012355315, digest sha256:23c6da8fdce922bf926b726dc6b87e11d459b5332807dbe0196e94624338f4aa.
- Pages run 49821948306, build 153506428146, deploy 153507517499.
- Public revision-docente.txt equals 7b0cd745aabec9eb2cbdaddfbe51d6321c5d02fb.

## Consumidor PAA

- `qa/certification/adjudication-current.mjs` — adjudicación actual.
- `qa/certification/incremental-index.mjs` — índice incremental.
- `qa/certification/current-continuity-cursor.mjs` — cursor de continuidad.
- `scripts/phuma-pair-baseline.mjs` — baseline de pareja.
- Test PAA: `STEM-01/05 current native consumer preserves actual bank evidence and routes every ID once`.

## Huellas y dependencias

- Play HEAD: 7b0cd745aabec9eb2cbdaddfbe51d6321c5d02fb.
- PAA HEAD: 5771f2b497352605dc75e086fb2f85b9bf0a124c.
- Coordinator: 16784303847, sha256:5f3509344b73dea4249c06fce36637aac6bc12e85737141f1405668d207ed737.
- ADM_REVIEW pins: e8cad8d4b395a7e5d80a0b593adcceb2e928635a (Play), 02889ab9461a21c9b8d11626ce65c41499982eb2 (SIM).
- Mandato v2.2: ba4666a5089d04dafd6d1309e2ecab790452e775.

## Planificador 7.11

- `incremental-index.mjs` se ejecuta en CI (verificar step).
- El planificador 7.11 consume el índice RDG nativo.
- STEM-01 no crea PASS ni adjudica; registra autoridad local.
- Reconciliación de reader/schema/pins pendiente en scope autorizado.

## Estado

- estado_legacy: IMPLEMENTADO.
- estado_vigencia: VIGENTE.
- Alcance: solo autoridad e interoperabilidad local. No incluye propagación de cambios entre líneas, creación de PASS ni adjudicación.

## Residual

- Reconciliar reader/schema/pins en scope autorizado.
- Revalidar ante cambios en HEAD, PR, CI, Pages, matrices o mandatos.
- Rechazar revisiones no coincidentes.
- Conservar decisiones independientes (no transferir PASS).

## Próxima acción

Mantener la autoridad local. Reconciliar reader/schema/pins en scope autorizado. No reabrir sin cambio material. No abrir nueva propuesta de contenido.