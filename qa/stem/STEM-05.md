# STEM-05 · Evidencia incremental · Play

**Parcial · 23 de diciembre de 2026**
Corte de main `c174f978e12b5db6a96597c8c9fb95c5cf0951f7`.

Ejecuté `node --import ./scripts/ts-resolve.mjs qa/certification/rdg/incremental-index.mjs`. Los siete frentes coincidieron íntegramente con CI, incluidos índice, adjudicación y lotes. Pasaron 133 pruebas de `test-criterion-source-binding.mjs` y `test-incremental-index.mjs` con historial completo.

| Frente | IDs | Conservar en registro nativo | Completar criterios |
|---|---:|---:|---:|
| Operaciones | 450 | 450 | 0 |
| Idea principal | 36 | 17 | 19 |
| Célula | 450 | 450 | 0 |
| Proporciones | 450 | 450 | 0 |
| Fracciones | 450 | 450 | 0 |
| Porcentajes | 450 | 450 | 0 |
| Vocabulario en contexto | 43 | 36 | 7 |
| Total | 2.329 | 2.303 | 26 |

**Huellas.** De 18.632 criterios, 10.800 están ligados a fuente 7.11, 6.858 carecen de ella, 902 solo tienen historia y 72 presentan política incompleta. Se recalcularon los seis archivos de fuente y los siete hashes de índice. En las dependencias se comprobaron 31 rutas con coincidencia directa y cinco mediante `scopedReviewDependency`. Las categorías de rutas se solapan entre frentes. El control B de Operaciones observó 450 verificaciones. CE01 conserva diez vínculos históricos faltantes.

**Planificador.** Las 18.632 posiciones quedan como candidatas a revalidación y ninguna como compatible. Conservar el registro previo no concede reutilización. Completar vínculos ausentes y cerrar el grafo de CE01 antes de acotar la revalidación.

La huella correcta del ZIP anterior 17704628580, verificada sobre sus bytes, es `87fb5a21dd6a7b8100fbbc5a9f079bc7285bcfcec0c70807c019cedb3918d354`.

## Recibos verificados

- [m0-auditoria · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17708538893](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17708538893) · SHA-256 `e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`
- [phuma-rdg-incremental-work-queue · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17710830397](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17710830397) · SHA-256 `b2738883db1f0a0af306e92897ced563acf380461857f7bf502eb51f62fde802`

Observación técnica sin nuevos PASS, autorización de REUSE ni publicación.

## Historial anterior

### STEM-05 — cola de trabajo incremental
Se amplía el índice RDG existente, sin otro cursor. El informe por ID y hash separa PRESERVAR_EVIDENCIA, REVALIDAR, RECONCILIAR_CANDIDATO (R21), RESOLVER_BLOQUEO (R27/R28) y REVISION_ORDINARIA. Los 59 sucesores R21 permanecen candidatos desconectados; los tres REVIEW de R27 conservan motivos. Un predecesor obsoleto obliga a revalidar y no habilita el sucesor. Los demás frentes requieren su propio inventario de reparaciones; P0/P1 no se seleccionan. El artefacto CI `phuma-rdg-incremental-work-queue` conserva la cola generada desde el banco vivo. No certifica ni publica ejercicios, no avanza cursor, no sustituye C09. El siguiente trabajo debe reconciliar PR activos R21/R28 con main antes de activar sucesores y verificar por ID y hash.
