# STEM-12 — Aislamiento seguro y navegador real

<badge color="warning">REVALIDACIÓN PENDIENTE</badge>

**Estado:** el job M4 concluyó success y el artefacto está adjunto, pero el informe integral de navegador tiene estado FAIL.  
**Autoridad:** OBSERVATION_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH.

## E1 — Recibo

- [M4 real browser 159077537244](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077537244) · [ZIP 17723585957](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723585957) · SHA-256 `46deb7b7f031c677cb9e997b67753c56f15406a7fe2bb039ce13e8338540d504` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d

## Resultado contrastado con el artefacto

El archivo `m4-browser-evidence/report.json` declara `status=FAIL` por `firefox: page.goto NS_BINDING_ABORTED` en la ruta `/blandas?subtema=Respeto&modo=quiz&nivel=principiante`. Los 88 checks registrados aparecen en true; no se registran solicitudes de terceros, errores HTTP ni errores de página. La conclusión success del job no sustituye el estado FAIL del informe.

## Límites y siguiente acción

Realizar una revalidación dirigida de la navegación Firefox afectada. No repetir toda la campaña ni convertir el resultado en PASS mientras el informe integral siga FAIL. No hay aceptación de producto ni medición de ahorro.
