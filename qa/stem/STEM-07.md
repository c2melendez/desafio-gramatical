# STEM-07 — capacidades compartidas (Cell)

## Mecanismo

Exportación de huellas agregadas de capacidades guiadas del subtema Célula para consumo transversal por PAA PHUMA, sin transferencia de reactivos, claves ni decisiones de admisión.

## Instrumento Play

- `qa/certification/rdg/incremental-index.mjs` — función `cellProviderProjection(bytes, pool)`.
- `qa/stem/cell-provider.json` — artefacto v3 publicado (providerDigest `9a18e20a0c23dd097394be6953e261698349f3eeff10dd3aa31b49078ea7982f`).
- Plan: `qa/certification/rdg/plans/NATURALES-01-Celula.json` (4 objetivos CE-01–CE-04, 105 familias, 450 reactivos).
- Revalidación CE01: `qa/certification/rdg/evidence/NATURALES-01-CE01-current-revalidation.json` (9 sucesores CE01, digest `4f34cbc435751dc016653ad2c868fbbda700e1bf2fbe11b0f6bebc4bd0e5b262`).

## Contrato de exportación

Solo se exportan metadatos curriculares agregados: versión, mapping (objetivo → actividades guiadas + conteo de transferencias), checks (quiz_options, construction_choices, classification_statements, classification_feedback), plan_sha256, objetivos, familias, feedback, coverage (9 celdas modo×nivel). No se exportan prompts, respuestas, IDs de reactivos ni decisiones de admisión.

## Verificación nativa

- Test `STEM-07: public Cell capabilities agree with live games and Repaso without item data` en `qa/certification/rdg/test-incremental-index.mjs` (línea ~1455).
- La proyección se verifica contra el pool vivo (`scienceCE01FullCandidatePool`): 450 reactivos, 9 celdas (3 modos × 3 niveles), cuotas 30/50/70.
- CE01: 9 sucesores con digest exacto verificado; clasificaciones restantes verificadas por `assessCellR147`.
- Feedback causal obligatorio: empty explanations, CE01 model drift y wrong causal feedback fuera de CE01 son rechazados.
- `remaining.size===0` exige cobertura CE01 completa.

## Consumidor PAA

- `scripts/phuma-pair-baseline.mjs` → `observePlayCellProvider(fetch, cellStudy.records)`.
- `qa/certification/cell-current-parity.mjs` — `matchCellProvider(provider, records)`.
- Observación de solo capacidades: digest SHA-256 del provider, version 3, plan_sha256 `654b6ffca81205c23d50b422207c29728f0451590286143ddf0c4d37ae322dfa`.
- 150 registros de Estudio coinciden por objetivo (CE-01: 30, CE-02: 30, CE-03: 60, CE-04: 30).
- Test PAA: `STEM-07: absent and altered Play capabilities never propagate item data` (`tests/stem-adm-mechanisms.test.js`).

## Planificador 7.11

- `cellProviderProjection` se ejecuta en CI (verificar step 14) contra el pool vivo y el JSON publicado.
- El planificador 7.11 consume el índice RDG nativo; STEM-07 no crea PASS ni adjudica.
- El proveedor se publica en GitHub Pages como artefacto estático (revision-docente.txt = checkout exacto).

## Huellas y dependencias

- providerRevision: `9ee7b0b19aaa6baed0860779de3b1fb356e2ba9c`.
- providerDigest: `9a18e20a0c23dd097394be6953e261698349f3eeff10dd3aa31b49078ea7982f`.
- plan_sha256: `654b6ffca81205c23d50b422207c29728f0451590286143ddf0c4d37ae322dfa`.
- Vínculo a Play: `qa/stem/cell-provider.json` se lee desde `raw.githubusercontent.com` con `redirect: 'error'` y timeout 10s.

## Estado

- estado_legacy: IMPLEMENTADO.
- estado_vigencia: VIGENTE.
- Alcance: solo contrato agregado de enlaces guiados Cell. No incluye redistribución de motores, equivalencia de UI, otras rutas, claves, PASS de producto, C09, publicación ni derechos cross-repository.

## Residual

- Revalidar enlaces afectados ante cambios en plan, pool, R147, modelos CE01, bytes del proveedor, registros de Estudio, consumidor o entorno de prueba.
- Rechazar revisiones no coincidentes.
- Conservar decisiones independientes (no transferir PASS).

## Próxima acción

Mantener el contrato agregado. Revalidar solo por cambio de `cellProviderProjection`, `cell-provider.json`, pool vivo o consumidor PAA. No abrir nueva propuesta de contenido.