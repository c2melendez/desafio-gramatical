# STEM-13 — Continuidad de ramas y selector vivo

**Estado de observación:** IMPLEMENTADO — VIGENTE para el contrato de selección probado; no se usa un nombre histórico de rama como autoridad.  
**Autoridad:** OBSERVATION_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH.

## E1 — Recibo

- [verify 159077540158](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077540158) · [ZIP 17723227522](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723227522) · SHA-256 `996c67490c6690c6f7535ce2c5a926a1ea75763e10ba2a09d768e2cb5213e8fe` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d

## E2 — Huellas de fuente y planificador 7.11

- SOURCE-FINGERPRINT path=qa/certification/rdg/continuity-v242.json blob=3e571d86470957b40647e37a168f014a60ee10db
- SOURCE-FINGERPRINT path=qa/certification/rdg/continuity-cas.mjs blob=3c5c659b43eefed4ef6085336c68e422c1900583
- SOURCE-FINGERPRINT path=qa/certification/rdg/incremental-index.mjs blob=300c98c0a8618f053961103bcbc82422c2e02b67
- SOURCE-FINGERPRINT path=qa/certification/rdg/production-batches.mjs blob=6fbf42256050a192ad4c60e847b9143521feaf02
- PLANNER-FINGERPRINT path=qa/certification/rdg/continuity-v242.json blob=3e571d86470957b40647e37a168f014a60ee10db revision=7.11 policy_version=8.0

## Resultado y límites

El selector de PAA permanece basado en contenido/alcance; las ramas históricas no se usan como autoridad. Revalidar ante cambios de contrato sucesor, SHA, escritor o dependencias. No concede PASS, REUSE, C09 ni despacho.
