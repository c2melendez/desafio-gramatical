# STEM-08 · Productividad verificable y sentinel de restricciones heredadas · Play

**Parcial · 25 de diciembre de 2026**
Corte de main `f00d784acd20da727e2f22fda34e8391d8515984` (observación STEM-08 añadida en este corte; CI del corte en éxito).

## Auditoría independiente STEM-08 · corte 2026-12-25 · Play

**Alcance:** sentinel de restricciones heredadas (`policy_sentinel.py`), vista de productividad (`productivityReview`), invocación en CI y alcance de pruebas nativas. Es diagnóstico de trazabilidad: no concede PASS de producto, REUSE ni publicación.

### Alcance real implementado

- **Sentinel.** `scripts/policy_sentinel.py` (blob `337e38d89057225c6be5aa5d5778b805ddb8b02d`) implementa el sentinel STEM-08 de restricciones heredadas (solo advertencia, no gates).
- **Productividad.** `qa/certification/rdg/incremental-index.mjs` (blob `300c98c0a8618f053961103bcbc82422c2e02b67`) exporta `productivityReview`.
- **Pruebas.** `qa/certification/rdg/test-incremental-index.mjs` (blob `29626f17380044f305f4da80f2c66fb44b76daff`) contiene pruebas STEM-08 de productividad.
- **CI.** `.github/workflows/ci.yml` (blob `1e72cab4f95179f7b9e89c27fb13458e2e293a95`) invoca `policy_sentinel.py` y adjunta `stem-policy-drift.json`.
- **Alcance.** La vista conserva `PRODUCTIVITY_OBSERVATION_ONLY_NO_PASS`, `new_pass:0` y no cuenta candidatos ni CI verde como PASS.
- **Planificador 7.11.** `qa/certification/rdg/criterion-impact.mjs` (blob `99307e24202d208b83fa7f49723aa47ec99589bf`) se usa como planificador; declara STEM-08 fuera del binding del planificador (exclusión de alcance; observación, no PASS/REUSE).

### Trazabilidad, huellas y dependencias

| Archivo (E2 de main) | Blob SHA |
|---|---|
| `scripts/policy_sentinel.py` | `337e38d89057225c6be5aa5d5778b805ddb8b02d` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `.github/workflows/ci.yml` | `1e72cab4f95179f7b9e89c27fb13458e2e293a95` |
| `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |

- La matriz `qa/certification/stem-adm-matrix-2026-12-16.json` no declara STEM-08 como cierre de producto.
- No se concede PASS, REUSE ni publicación.
### Recibos contrastados

- **CI del corte.** Sobre la punta `f00d784acd20da727e2f22fda34e8391d8515984`: `Auditoría STEM horaria` run `51712847422` en éxito (pruebas job `159860850343`, auditor `159860926163`) y `Verificar Academia PHUMA Play` run `51712847438` en éxito (preflight `159860850150`, M4 navegador `159861066856`, verificar `159861066941`). Son ejecuciones del corte documental; no conceden PASS ni REUSE.

### Hallazgos

- **H-08-01 · Sentinel y vista observados.** `policy_sentinel.py` y `productivityReview` están implementados; la invocación en CI está presente. Estado: **OBSERVADO** (no equivale a PASS).
- **H-08-02 · No se miden tiempos reales.** La auditoría Play no ejecuta ventanas reales ni atribuye ahorro. Estado: **LÍMITE VIGENTE**.
- **H-08-03 · Exclusión de alcance del planificador 7.11.** `criterion-impact.mjs` declara STEM-08 fuera del binding del planificador (observación, no PASS/REUSE). Estado: **RESUELTA por exclusión de alcance**.
- **H-08-04 · Recibo E1 histórico no es del HEAD.** No hay recibo E1 del HEAD actual para STEM-08. Estado: **REVALIDACIÓN PENDIENTE**.

### Observación local STEM-08

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Sin discrepancias de las reglas locales STEM-08 en los archivos presentes. Esto no es PASS ni vigencia del HEAD.

### Recomendaciones y estado

- **R-08-01 — Mantener el sentinel como advertencia, no como gate.** Estado: **VIGENTE como límite de alcance**.
- **R-08-02 — No atribuir ahorro sin ventanas comparables.** Estado: **VIGENTE como límite de alcance**.
- **R-08-03 — Exclusión de alcance declarada en `criterion-impact.mjs`.** Estado: **RESUELTA por exclusión de alcance**.
- **R-08-04 — Renovar un E1 del HEAD actual con run, job y artefacto verificables.** Estado: **PENDIENTE**.
- **R-08-05 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** sentinel y vista de productividad observados en Play; la medición real y el vínculo 7.11 siguen pendientes. Estado de auditoría: **REVIEW localizado / revalidación pendiente**. No se concede PASS ni REUSE.