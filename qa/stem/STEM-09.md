# STEM-09 — Vinculación exacta de ejecución CI

**Estado de observación:** IMPLEMENTADO — VIGENTE para el mecanismo de identidad run/attempt/checkout/job/artifact.  
**Autoridad:** OBSERVATION_ONLY_NO_PASS_NO_REUSE_NO_DISPATCH.  
**Fuente nativa:** `qa/certification/stem-adm-matrix-2026-12-16.json`, bloque `stem_revalidation_20261223_followup`.

## Alcance y resultado

Se verifica la identidad exacta del checkout y del intento, y la asociación de los jobs y artefactos al mismo run. El run de revalidación terminó correctamente en el intento 2. Pages no era requisito del delta actual: el último marcador publicado corresponde a un SHA anterior y no se cuenta como publicación actual.

El job M4 terminó con conclusión success, pero su informe completo de navegador registra una incidencia Firefox; esa incidencia se documenta en STEM-12 y no se transforma en PASS de STEM-09.

## E1 — Recibos

- [preflight 159077539397](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077539397) · [ZIP 17723995427](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723995427) · SHA-256 `2fdfd93f4b00ab5fe662859ca2997b2c55844b6f6385ab696d9ca88131251f7` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d
- [verify 159077540158](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077540158) · [ZIP 17724015042](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17724015042) · SHA-256 `fb8a621254774d57d9d8c76005d72d600c4cd929bf781395b5e50713a58a1843` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d
- [M4 real browser 159077537244](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/job/159077537244) · [ZIP 17723585957](https://github.com/c2melendez/desafio-gramatical/actions/runs/51475040932/artifacts/17723585957) · SHA-256 `46deb7b7f031c677cb9e997b67753c56f15406a7fe2bb039ce13e8338540d504` attempt=2 checkout=3d99d26d642ede0f92fe1755ab1b37275b4b088d

## Límites y siguiente acción

No concede PASS, REUSE, aceptación de producto ni equivalencia transversal. Mantener el binding exacto y revalidar únicamente si cambia `wait-exact-ci.mjs`, el contrato de workflow o la relación run/attempt/artifact.
