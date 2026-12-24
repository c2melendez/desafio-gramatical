# STEM-11 — Lotes, continuidad y escritor exclusivo

**Estado de observación:** IMPLEMENTADO — VIGENTE en el alcance probado; no acredita un lease de producto multi-runner.  
**Autoridad:** OBSERVATION_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH.

## Resultado

Se conserva la continuidad por ID, la partición de lotes y el CAS en remotos aislados. El recibo corresponde al checkout exacto. No se infiere un lease de GitHub entre runners ni se abre un intento nuevo por espera.

## E1 — Recibo

- [verify 159077540158](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077540158) · [ZIP 17723227522](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723227522) · SHA-256 `996c67490c6690c6f7535ce2c5a926a1ea75763e10ba2a09d768e2cb5213e8fe` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d

## E2 — Huellas de fuente

- SOURCE-FINGERPRINT path=qa/certification/rdg/continuity-cas.mjs blob=3c5c659b43eefed4ef6085336c68e422c1900583
- SOURCE-FINGERPRINT path=qa/certification/rdg/incremental-index.mjs blob=300c98c0a8618f053961103bcbc82422c2e02b67
- SOURCE-FINGERPRINT path=qa/certification/rdg/production-batches.mjs blob=6fbf42256050a192ad4c60e847b9143521feaf02

## Límites y siguiente acción

Recuperar el estado en el head remoto exacto y conservar el escritor exclusivo por IDs/archivos. No crear un intento por espera; revalidar ante cambios del contrato de lotes o continuidad. No se declara PASS de producto.
