# STEM-06 — Continuidad y recuperación (ADM · Academia PHUMA Play)

**Estado del mecanismo:** IMPLEMENTADO.  
**Estado de cierre del alcance ADM-Play:** REVISIÓN PARCIAL; no equivale a aceptación del producto ni concede PASS académico.

## Contrato verificado

STEM-06 conserva una única identidad de intento y separa la observación del estado, la adjudicación M1/M2 y la reclamación explícita del escritor.

- `qa/certification/rdg/continuity-cas.mjs` implementa lectura del intento compartido, publicación CAS y reclamación con comparación de `expectHead`. `claimRdgWriter` exige que el HEAD local y la punta remota coincidan con el SHA esperado.
- `qa/certification/rdg/production-batches.mjs` conserva la identidad del intento, los momentos M1/M2 y la exclusividad por alcance/IDs/archivos.
- `qa/certification/rdg/incremental-index.mjs` resuelve el checkpoint vigente y alimenta la reconciliación antes de permitir una reclamación.
- `claimRdgWriter` exige una selección P2 congelada y un único lote compatible. Las rutas P0/P1 no se promueven a P2.
- La apertura inicial es explícita mediante `openFirst`; una espera o reintento no crea automáticamente otro intento ni renueva la propiedad.
- El planificador referenciado por `qa/certification/batch-state.json` es `qa/certification/rdg/continuity-v242.json`, revisión de criterios **7.11**, política **8.0**. La acción C09 conserva la prohibición de crear candidatos duplicados y exige revisar impactos.

## Evidencia E1 — ejecución real

- **Play:** [CI run 51478703304, intento 1](https://github.com/c2melendez/desafio-gramatical/actions/runs/51478703304), job [verify 159085897850](https://github.com/c2melendez/desafio-gramatical/actions/runs/51478703304/job/159085897850), resultado SUCCESS. Suite: **172 pruebas, 172 aprobadas, 0 fallidas, 0 omitidas**. Artefacto [phuma-pair-operations-index 17725040947](https://github.com/c2melendez/desafio-gramatical/actions/runs/51478703304/artifacts/17725040947), SHA-256 `72bfbff8a3d682b6007dff54a5456fd32664ebff04aa64fc0ee9e345d582d09b`. Checkout: `1a6416b63b77b7d98051a39a529c6f2fa296784d`.
- **PAA, verificación bilateral:** [CI run 51478720288, intento 1](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51478720288), job [validate 159085734975](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51478720288/job/159085734975), resultado SUCCESS. Suite: **522 pruebas, 517 aprobadas, 0 fallidas, 5 omitidas**. Artefacto [m0-verification 17724515941](https://github.com/c2melendez/academia-paa-phuma/actions/runs/51478720288/artifacts/17724515941), SHA-256 `1950acc1a8b81da4aae9dc3a85bb60a8af5f9075a3a5df619de3f3c1455075ef`. Checkout: `61dd71f61a8fa4d7edc7fa9d491531bbac35c604`.

Los logs de Play verifican: continuidad tras espera/cambio de SHA sin reiniciar M1/M2; rechazo de escritores solapados; validación de momentos recuperados; recuperación de propietario/versión desde el mismo historial; lectura de intento compartido sin confundir diagnóstico con propiedad; CAS entre procesos independientes; y reclamación del escritor RDG contra una selección P2 congelada.

## Huellas E2 — fuentes y dependencias

| Fuente | Blob SHA |
|---|---|
| `qa/certification/rdg/continuity-cas.mjs` | `3c5c659b43eefed4ef6085336c68e422c1900583` |
| `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| `qa/certification/rdg/incremental-index.mjs` | `300c98c0a8618f053961103bcbc82422c2e02b67` |
| `qa/certification/rdg/test-incremental-index.mjs` | `29626f17380044f305f4da80f2c66fb44b76daff` |
| `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| `qa/certification/batch-state.json` | `45b55cc310e1f21f3121f22c5fb89a2dbfb3d5dd` |

El checkpoint de `batch-state.json` apunta a `continuity-v242.json`. La prueba valida la ruta de reclamación, pero **esta auditoría no abrió un lease ni reclamó un escritor en el remoto de producción**. La apertura inicial continúa siendo explícita.

## E3 — autoridad y límites

La ficha documenta el mecanismo y sus pruebas; no certifica el banco, no adjudica ejercicios, no publica contenido y no convierte una prueba de CAS en PASS del producto. La matriz conserva el alcance de Play como parcial mientras se reconcilian los gates P0/P1/P2 y la cobertura macro por subtema.

**Siguiente acción:** mantener la reconciliación de gates por subtema y volver a validar únicamente si cambian el plan 7.11, el checkpoint, las dependencias, el contrato de selección P2 o el mecanismo CAS.
