# STEM-02 · Oráculos independientes · ADM Play

**Estado:** IMPLEMENTACIÓN HISTÓRICA ACREDITADA; vigencia del planificador actual en REVALIDACIÓN PENDIENTE.  
**Corte de lectura:** rama `main`, árbol `ecdee2f6e08af9b0696e2539edc19627ba46b08d`.  
**Alcance:** operaciones visibles de MAT-ARIT-01 y consumidores de revisión científica inspeccionados. No es PASS pedagógico, ni acredita todas las familias de Play.

## Índice y huellas primero

El índice operativo de trabajo es `qa/certification/rdg/incremental-index.mjs`; la continuidad consumida es `qa/certification/rdg/continuity-v242.json`. Esta declara `criteria_revision: 7.11`. No se creó un índice paralelo.

Huellas E2 observadas en el árbol actual:

| Instrumento/dependencia | Ruta | Git blob |
|---|---|---|
| Oráculo visible de operaciones | `qa/certification/rdg/visible-operation-oracle.mjs` | `32e3a56a4f4fce2d96fbd9e0884e3547925c8a64` |
| Ejecutor B nativo | `qa/certification/rdg/operations-b-executor.mjs` | `cce73426d05ceba2439c50f954668900eeb2b5ac` |
| Impacto de criterio/dependencias | `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| Planificador/lotes nativo | `qa/certification/rdg/production-batches.mjs` | `6fbf42256050a192ad4c60e847b9143521feaf02` |
| Contrato JSON del plan | `qa/certification/rdg/plan.schema.json` | `136dd7005e0644ec4c66ac36af7115af022fd2ab` |
| Prueba de huella de fuentes 7.11 | `qa/certification/rdg/test-criterion-source-binding.mjs` | `76579f665eca6a2cd2f518b78a2b1c62ebd58d0c` |

**Hallazgo de compatibilidad:** el contrato `plan.schema.json` todavía declara `schema_version: 7.8`, mientras que la continuidad activa declara criterios 7.11. Esto no prueba por sí solo un defecto del oráculo, pero impide afirmar que el contrato de planificación quedó migrado integralmente a 7.11. La política de huellas por criterio debe seguir verificándose contra bytes reales y checkout E1.

## Oráculo y consumidor

`visible-operation-oracle.mjs` reconstruye el resultado desde el estímulo visible mediante aritmética racional exacta y gramática explícita; no importa el generador ni usa la clave almacenada. Rechaza estímulos fuera de gramática. `operations-b-executor.mjs` enlaza el resultado al ID y hash vivo, y emite recibos B individuales solo cuando el estado observado es VERIFIED. La ejecución declara `B_EXECUTION_ONLY_NO_SEMANTIC_PROMOTION`; por diseño no crea PASS semántico.

La prueba focalizada histórica cubrió positivos y negativos: reconstrucción desde estímulo, rechazo de ambigüedad/opciones no válidas y procedencia de recibos B independientes.

## Recibo E1 histórico

- [CI verificar · run 49805723249 · job 153449374999](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/job/153449374999)
- [Artefacto phuma-rdg-incremental-work-queue · 17003749929](https://github.com/c2melendez/desafio-gramatical/actions/runs/49805723249/artifacts/17003749929) · SHA-256 `5dbacdb3038ad2ece95b1a9f8d8a593f57326e531cd8cbf97fb68530d7831ba2`
- Checkout de la observación STEM-02 en la matriz bilateral: `eb6f030b092f3213c3377d6c9769204908591964`.
- Suite focalizada: `16/16 PASS` (registro histórico; no repetida en el corte actual).

## Dictamen

- **Implementación:** demostrada en el alcance de operaciones visibles B/Operations y oráculos científicos seleccionados.
- **Independencia:** demostrada por reconstrucción desde estímulo, sin clave del generador.
- **Planificador 7.11:** no se acredita migración completa del contrato; el esquema publicado sigue en 7.8.
- **Vigencia:** REVALIDACIÓN PENDIENTE para el checkout actual hasta comprobar el contrato, huellas transitivas y consumo de oráculo por ID en una ejecución E1 actual.
- **No acreditado:** cobertura integral de todas las familias, nuevos PASS de ítems, C09, revisión docente/empírica o publicación nueva.

## Próxima acción concreta

Alinear o justificar con prueba de compatibilidad el contrato de plan 7.8 frente a criterios 7.11; ejecutar los positivos y negativos nativos de oráculo y el consumidor en el mismo checkout, y enlazar el artefacto real. No duplicar el oráculo ni el planificador.
