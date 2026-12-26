# STEM-14 — Integridad de perfiles, contratos y dependencias sustantivas · ADM Play

**Corte de auditoría:** 2026-12-26 · **Rama observada:** `main` · **HEAD con observación:** `8337f8adbb92564a00df19b4ebba9fe9eedd8312` (observación inicial)  
**Estado histórico del índice 2026-12-16:** pendiente de adjudicación para STEM-14. **Resultado de esta auditoría:** implementación estructural observada en Play; vigencia actual REVALIDACIÓN PENDIENTE. Aceptación del producto: NO CONCEDIDA.

## 1. Alcance real e instrumentos nativos

- `qa/certification/rdg/validate.mjs`: validador estructural del perfil UNI (`validateUniReview`), exige `policy === 'REPASO-UNI-1.0'`, procedencia de fuente PHUMA/UNAH, investigación y perfiles con campos obligatorios. Comando vigente: `node qa/certification/rdg/validate.mjs <plan> --uni`.
- `qa/certification/rdg/test-validate.mjs`: pruebas nativas del validador, incluido `UNI profile required`.
- `qa/certification/rdg/continuity-v239.json`: continuidad vigente de Play (criterio 7.11), frentes Operaciones y Célula.
- `.github/workflows/ci.yml`: ejecuta `test-validate.mjs` en el job verificar; `.github/workflows/pages-docente.yml` conserva restricciones de confianza, evento, rama protegida y publicación.

## 2. Índice, planificador 7.11 y huellas

El planificador 7.11 y las huellas E2 se contrastan por separado; esta ficha no concede PASS ni REUSE. STEM-14 consume 01/02/05/06/07.

## 3. Recibos E1 contrastados

Pendientes de verificación CI para el commit que publica este observador.

## 4. Hallazgos

| ID | Hallazgo | Evidencia / límite | Estado |
|---|---|---|---|
| H14-01 | Contrato de perfil UNI presente en el validador nativo | `validate.mjs` contiene `validateUniReview`, `UNI profile required` y `REPASO-UNI-1.0`. | OBSERVADO |
| H14-02 | Dependencia consumida por PAA no acreditada en esta ventana | Play conserva el validador; PAA no declara `uni_review` ni consumo explícito del perfil validado. | REVALIDACIÓN PENDIENTE |
| H14-03 | Drift E1/E2 | Pendiente de renovar E1 sobre el HEAD sucesor que cambie los instrumentos. | REVALIDACIÓN PENDIENTE |

## 5. Limitaciones

- El observador es estático: no ejecuta `validate.mjs` con un plan real ni verifica rutas remotas.
- No se demostró en esta ventana una ruta completa con perfil validado en ambos consumidores.

## Observación local STEM-14 (2026-12-26)

Implementación observada: **True**. Vigencia de evidencia: **REVALIDACION_PENDIENTE**. Aceptación de producto: **NOT_GRANTED**. Hallazgos: ninguno en Play; la dependencia consumida por PAA y la ejecución real del validador quedan pendientes. Esta observación es estática y no concede PASS ni REUSE.
