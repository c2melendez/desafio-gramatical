# STEM-14 — Integridad estructural de perfiles y consumo

**Estado de observación:** IMPLEMENTADO — VIGENTE en validación estructural; integración consumidora en REVIEW.  
**Autoridad:** OBSERVATION_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH.

## E1 — Recibo

- [M4 real browser 159077537244](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077537244) · [ZIP 17723585957](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723585957) · SHA-256 `46deb7b7f031c677cb9e997b67753c56f15406a7fe2bb039ce13e8338540d504` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d

## E2 — Huellas de fuente y planificador 7.11

- SOURCE-FINGERPRINT path=qa/certification/rdg/continuity-v242.json blob=3e571d86470957b40647e37a168f014a60ee10db
- SOURCE-FINGERPRINT path=qa/certification/rdg/validate.mjs blob=edb17ed102ca22d2b93520e669c9918f0f14fd6d
- SOURCE-FINGERPRINT path=src/routes/index.tsx blob=6f0e0e0252ca8dde8a3247efa90bddeb4f340d1d
- SOURCE-FINGERPRINT path=src/lib/rdg/review-support.ts blob=4238c3ee1274be28065a0a0b4454df69afa68e7e
- SOURCE-FINGERPRINT path=qa/certification/rdg/contracts/MAT-ARIT-01-R5.json blob=c61a07c3236028ab441151b2a788f571c3a97e05
- SOURCE-FINGERPRINT path=qa/certification/rdg/contracts/NATURALES-01-Celula-R4.json blob=26d382d49b250efb8a390d8403b754cf629f71ce
- PLANNER-FINGERPRINT path=qa/certification/rdg/continuity-v242.json blob=3e571d86470957b40647e37a168f014a60ee10db revision=7.11 policy_version=8.0

## Resultado y límites

MAT-ARIT-01-R6 (8 perfiles) y NATURALES-01-Celula-R4 (4 perfiles) obtienen únicamente `PASS_STRUCTURAL`. El consumidor PAA reporta `same_plan=false` para ambos perfiles y `same_component=false` para R6; la promoción queda REVIEW. No se autoriza ruta, RDG_READY, publicación ni PASS académico. La huella de perfiles se tomó del artefacto M4 en checkout 3d99d26d642ede0f92fe1755ab1b37275b4b088d.
