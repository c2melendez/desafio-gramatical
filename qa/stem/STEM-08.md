# STEM-08 — productividad neta (Play)

## Mecanismo

Medición de aceptación neta (PASS semánticos netos) y tiempo activo por alcance, separando neto/integrado/publicado. Las candidaturas y CI verde nunca suman. Dos ventanas consecutivas sin avance exigen intervención. Observación de solo lectura, sin adjudicación ni PASS.

## Instrumento Play

- `qa/certification/rdg/incremental-index.mjs` — funciones `productivityReview` y `cellGamesPace`.
- `scripts/policy_sentinel.py` — sentinel de deriva de política en CI.
- Macro projection — proyección macro de cobertura.
- `qa/certification/rdg/plans/` — planes de rutas.

## Contrato de exportación

- Entradas: ventanas observadas con net_semantic_pass, integrated, published, candidates, ci_green, revoked, eligible, eligible_published, active_seconds, window_id, comparison_scope.
- Salida: authority PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS, status (MEASURE/CONTINUE/INTERVENTION_REQUIRED), net_semantic_pass, integrated, published, candidates, ci_green, revoked, eligible_to_published, rate, active_hours, wall_hours.
- Candidaturas y CI verde nunca se incluyen en el PASS.
- Revocaciones se restan del neto.
- Ventanas sin avance consecutivas → INTERVENTION_REQUIRED.

## Verificación nativa

- Test `STEM-08 Play: productivity separates net/integrated/published and candidates or green CI never add` en `qa/certification/rdg/test-incremental-index.mjs`.
- Test `STEM-08: unknown windows, revocation and conversion stay distinct from net gain`.
- Test `STEM-08: reconcile losses with recorded revocations and exclude missing counts`.
- Test `STEM-08: complete Cell selection is not a stalled open cohort; invalidate the scoped observation on drift`.
- `cellGamesPace`: verifica proof hash, front binding, Pages verification, diagnosis decision.
- Macro denominator: 40500, subtopics_observed 2 de 90, status MEASURE.

## Consumidor PAA

- `scripts/phuma-pair-baseline.mjs` → `productivityReview(ledger.productivity_observations)`.
- `qa/certification/macro-coverage.mjs` — `productivityReview` (PAA-side).
- `cellPaceAction` — acción de ritmo Cell.
- Test PAA: `STEM-08 PAA: productivity separates net/integrated/published and candidates or green CI never add`.

## Huellas y dependencias

- Macro denominator: 40500.
- Inventory positions: 40500.
- Unique inventory IDs: 40500.
- Subtopics observed: 2 de 90.
- Confirmed minimum: 936.
- Remaining upper bound: 39564.
- Cell games: published 450/450, windows_observed 3, live_verified_now false, new_pass 0.
- Productivity status: MEASURE, windows_observed 0, net_semantic_pass null, new_pass 0.
- pace.py: COMPLETE_COHORT, net 0 across two windows.

## Planificador 7.11

- `productivityReview` se ejecuta en CI (verificar step).
- `policy_sentinel.py` genera artefacto `stem-policy-drift`.
- El planificador 7.11 consume el índice RDG nativo; STEM-08 no crea PASS ni adjudica.
- pace.py devuelve diagnóstico de ritmo (MEASURE/CONTINUE/INTERVENTION_REQUIRED).

## Estado

- estado_legacy: IMPLEMENTADO.
- estado_vigencia: VIGENTE.
- Alcance: solo medición de productividad neta por alcance. No incluye creación de PASS, adjudicación, publicación ni derechos cross-repository.

## Residual

- Revalidar ante cambios en ventanas observadas, revocaciones, conversiones, proof hashes, Pages artifacts, macro projection o entorno de prueba.
- Rechazar revisiones no coincidentes.
- Conservar decisiones independientes (no transferir PASS).

## Próxima acción

Mantener la medición de solo lectura. Revalidar solo por cambio de `productivityReview`, `cellGamesPace`, proof binding o Pages artifacts. No abrir nueva propuesta de contenido.