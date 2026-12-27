# STEM-01 · Autoridad e interoperabilidad · Play

**Vigente · 26 de diciembre de 2026**
Corte de main `e08e48581f34167d642c6e7cd1ad142bc24bf5df` (checkout confirmado; sin push nuevo de esta auditoría) (punta empujada con recibos E1; CI en éxito).

Blob del ejecutor `f4c1299eeb98b81412be45413b5394442db64cbb`. [Perfiles canónicos](https://github.com/c2melendez/Academia_Play/tree/8c4c3ef0f56b98d03575b644506885c9c3356fc6/sistema-maestro/stem/v2.2) de ADM y STEM.

El ejecutor local coincide con el lector revisado. El índice llama a `currentAdjudicationContexts` y entrega contexto 7.11 a los siete frentes. Los adaptadores históricos conservan 7.10. Las pruebas de elegibilidad y revisión pasaron junto con los controles que rechazan fuentes alteradas. Mantener separadas la vigencia del contrato y la cobertura de los recibos individuales.

## Recibos verificados

- [m0-auditoria · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17708538893](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17708538893) · SHA-256 `e0d9c26f98df76769c98972eb8d7629d93e19ba0ec6daddbaa8f421f9d4f2c7e`
- [phuma-rdg-incremental-work-queue · ejecución 51444371861, trabajo 158969963364](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/job/158969963364) · [ZIP 17710830397](https://github.com/c2melendez/desafio-gramatical/actions/runs/51444371861/artifacts/17710830397) · SHA-256 `b2738883db1f0a0af306e92897ced563acf380461857f7bf502eb51f62fde802`

Observación técnica sin nuevos PASS, autorización de REUSE ni publicación.


## Auditoría independiente STEM-01 · corte 2026-12-23

**Alcance:** autoridad/interoperabilidad entre el productor Play, sus instrumentos RDG y el consumidor PAA. Esta revisión contrasta código, continuidad, planificador y huellas; no concede PASS de producto, REUSE ni publicación.

### Fuentes y huellas examinadas

| Elemento | Ruta | Git blob SHA observado |
|---|---|---|
| Continuidad RDG / revisión 7.11 | `qa/certification/rdg/continuity-v242.json` | `3e571d86470957b40647e37a168f014a60ee10db` |
| Validador estructural y lectura de perfiles | `qa/certification/rdg/validate.mjs` | `edb17ed102ca22d2b93520e669c9918f0f14fd6d` |
| Ensamblador de expedientes | `qa/certification/rdg/adjudication.mjs` | `b3f71ec18b2299094229e87221bb2a2013380262` |
| Planificador de impacto 7.11 | `qa/certification/rdg/criterion-impact.mjs` | `99307e24202d208b83fa7f49723aa47ec99589bf` |
| Auditor de actividad/recibos | `.github/scripts/implementation_audit.py` | `6c6b6932a31abe36c4364da173f5c98103d34814` (commit `78688d344672a857c5a4b6b05aec8e078daa46ac`) |

### Resultado

1. La continuidad declara `criteria_revision=7.11`; el ensamblador conserva las revisiones 7.9/7.10 como historia y valida las nuevas rutas 7.11 sin reinterpretar recibos históricos.
2. El planificador 7.11 opera en modo consultivo: no escribe ledger, no concede PASS, no autoriza REUSE automático ni omite CI.
3. La política de dependencias de Operaciones fija hashes para el ejecutor B, dos hojas de oráculo y entradas de ejecución (resolver TypeScript, workflow CI y package.json). `bindOperationsIndex` contrasta esas entradas con el snapshot; el cambio incompatible falla cerrado.
4. La política A–H requiere mapa de dependencias confiable. Si falta, aplica el conjunto conservador; para Operaciones B mantiene revalidación amplia cuando no existe procedencia autenticada suficiente.
5. La ficha previa solo afirmaba que el índice distribuía contexto 7.11 a siete frentes. En esta revisión no quedó acreditada una extracción independiente completa del índice y de su grafo transitivo desde el checkout E1. Se conserva como REVIEW localizado, no como regresión.

### Deficiencia del instrumento auditor

`implementation_audit.py` verifica recibos E1 y blobs E2 declarados en fichas, pero no reconstruye por sí mismo el grafo transitivo del productor, la autoridad del consumidor, el contexto 7.11 ni los casos de cambio ajeno/pertinente. Su veredicto de actividad CI no es un dictamen STEM-01. La extensión debe consumir los registros nativos y producir observaciones, sin crear un ledger paralelo ni alterar la adjudicación RDG.

### Pruebas STEM-01 pendientes de recibo E1 específico

- Cambio ajeno al contrato conserva contexto y evidencia.
- Cambio pertinente de fuente/oráculo/runner invalida únicamente el alcance afectado.
- Dependencia transitiva no declarada o grafo incompleto bloquea REUSE.
- Autoridad de otro producto, revisión incompatible o recibo de otro checkout se rechaza.
- Recuperación de recibo compatible no reinicia intento ni produce PASS nuevo.

### Actualización del auditor a partir de este recibo

`implementation_audit.py` ahora emite en su salida una sección explícita de alcance y límites para STEM-01: verifica identidad de run/job/artefacto y huellas E2 contra el checkout E1 asociado, pero declara que no reconstruye el grafo transitivo, la autoridad del consumidor ni la causalidad de cambios pertinentes/ajenos, y que no concede PASS/REUSE.

- Auditor: [commit `de5d3a130bb2006244200c0f8bc10ad42d0802e4`](https://github.com/c2melendez/desafio-gramatical/commit/de5d3a130bb2006244200c0f8bc10ad42d0802e4) · blob histórico `576260f15ad1d8fb2375a93c288a8f29f298b861`; blob actual `6c6b6932a31abe36c4364da173f5c98103d34814` en commit `78688d344672a857c5a4b6b05aec8e078daa46ac` (introducido en `40a8bcd50d0a35a12c05ff8fab94e1b192899303`).
- Pruebas: [commit `74de065f27cabb87b7a14192b209d01f02b54c1a`](https://github.com/c2melendez/desafio-gramatical/commit/74de065f27cabb87b7a14192b209d01f02b54c1a) · blob `cc63a34bbae140f90838333d5dac007e83c43263`.
- Estado de validación de esta ampliación: **E1 verificado**. El push de `40a8bcd50d0a35a12c05ff8fab94e1b192899303` (punta `78688d344672a857c5a4b6b05aec8e078daa46ac`) ejecutó en éxito:
  - `Verificar Academia PHUMA Play` · [run 51624398248](https://github.com/c2melendez/desafio-gramatical/actions/runs/51624398248): jobs `preflight` 159567941207, `verificar` 159568228113 y `M4 - navegadores reales y privacidad de solicitudes` 159568228087.
  - `Auditoría STEM horaria` · [run 51624398180](https://github.com/c2melendez/desafio-gramatical/actions/runs/51624398180): jobs `test` 159567941605 y `audit` 159568070780.
  - `Revisión docente - GitHub Pages` · [run 51625425013](https://github.com/c2melendez/desafio-gramatical/actions/runs/51625425013) (`workflow_run`): jobs `build` 159571378939 y `deploy` 159572640862.
  El recibo acredita la ejecución CI del auditor corregido y sus pruebas; no concede PASS, REUSE ni publicación.
- Recibos de CI en la punta `906a465b8361b9c878ee5c0fd11b046950d9d47e` (solo documentación E1; el auditor y sus pruebas no cambian):
  - `Verificar Academia PHUMA Play` · [run 51629834949](https://github.com/c2melendez/desafio-gramatical/actions/runs/51629834949): jobs `preflight` 159586151202, `verificar` 159586357162 y `M4 - navegadores reales y privacidad de solicitudes` 159586357170.
  - `Auditoría STEM horaria` · [run 51629835027](https://github.com/c2melendez/desafio-gramatical/actions/runs/51629835027): jobs `test` 159586151529 y `audit` 159586250889.
  - `Revisión docente - GitHub Pages` · [run 51631291925](https://github.com/c2melendez/desafio-gramatical/actions/runs/51631291925) (`workflow_run`): jobs `build` 159590958045 y `deploy` 159592128197.
  Todos en éxito. No concede PASS, REUSE ni publicación.

### Hallazgos, recomendaciones y estado (corte local)

- **H-01 · Prueba de regresión STEM-01 con expectativa literal desalineada.** `Stem01AuditScopeTests` exigía la cadena `no concede PASS, REUSE`, pero la nota emitida decía `tampoco concede PASS, REUSE`. La ejecución local falló: 35 pruebas, 1 error. Corregida la redacción del consumidor en `.github/scripts/implementation_audit.py` conservando el mismo límite explícito y la frase esperada. Resultado local posterior: **35/35 pruebas OK**. Estado: **CORREGIDA**; recibo E1 en [run 51624398248](https://github.com/c2melendez/desafio-gramatical/actions/runs/51624398248) y [run 51624398180](https://github.com/c2melendez/desafio-gramatical/actions/runs/51624398180) sobre checkout `78688d344672a857c5a4b6b05aec8e078daa46ac` (jobs `test` y `audit` en éxito). No cambia el dictamen ni concede PASS/REUSE.
- **H-02 · Límites del instrumento auditor.** Verifica metadatos de run/job/artefacto y huellas E2 declaradas, pero no reconstruye el grafo transitivo, la autoridad del consumidor ni la causalidad de cambios pertinentes/ajenos. Estado: **ABIERTA**.
- **R-01 — Ejecutar CI del auditor corregido y anexar recibo E1.** Estado: **CUMPLIDA** — runs 51624398248, 51624398180 y 51625425013 en éxito sobre `78688d34`; runs 51629834949, 51629835027 y 51631291925 en éxito sobre `906a465b`.
- **R-02 — Mantener la revalidación amplia mientras falte el grafo transitivo.** Estado: **PENDIENTE**.
- **R-03 — No usar esta observación como PASS, REUSE ni publicación.** Estado: **VIGENTE como límite de alcance**.

**Dictamen:** implementación estructural existente y coherente con la autoridad local; interoperabilidad integral y pruebas de cambio pertinente/ajeno no quedan cerradas por los recibos examinados. Estado de auditoría: **REVIEW localizado / revalidación pendiente de evidencia E1 específica**. No se revoca ningún cierre histórico de producto.

## Auditoría independiente STEM-01 · corte 2026-12-26

**Alcance:** autoridad, contrato e interoperabilidad del consumidor Play. Contraste de la copia adjunta del Prompt Maestro con el canónico de Academia_Play/main, verificación de rutas obligatorias, STEM_RECEIPT_IDS, pruebas del auditor y estado de checkout. No concede PASS de producto, REUSE ni publicación.

### Contraste de versión del Prompt Maestro (mandato)

| Fuente | Edición declarada | Tamaño |
|---|---|---|
| Copia adjunta (mandato) | Edición operativa del 23 de diciembre de 2026 | 63 852 bytes |
| c2melendez/Academia_Play, main, `sistema-maestro/stem/v2.2/PROMPT_MAESTRO.md` | Edición integrada del 17 de diciembre de 2026 | 58 199 bytes |

Discrepancia de versión registrada: la copia adjunta es posterior a la canónica del repositorio. Impacto: los perfiles normativos y obligaciones se recuperan del commit fijado de Academia_Play/main; la copia adjunta se contrasta como entrada externa y no sustituye el canónico. Estado: REVIEW localizado; no se altera autoridad ni se revoca evidencia previa.

### Verificación de rutas obligatorias (mandato)

| Ruta | Estado en main (desafio-gramatical) | Blob SHA observado |
|---|---|---|
| `.github/scripts/implementation_audit.py` | Existe | `fff5803fdbee809a2f8acbe7f743d0a85ed503b5` |
| `qa/certification/batch-state.json` | Existe | `45b55cc310e1f22c5fb89a2dbfb3d5dd` |
| `qa/certification/rdg/incremental-index.mjs` | Existe | `300c98c0a8618f053961103bcbc82422c2e02b67` |

No fue necesario localizar sucesor: todas las rutas obligatorias existen en main.

### STEM_RECEIPT_IDS y lector de recibos

`implementation_audit.py` declara `STEM_RECEIPT_IDS = ("01".."15")`. La función `audit_stem_receipts()` lee cada ficha nativa, analiza líneas de recibo y de huella fuente, valida identidad de run/job/artefacto contra GitHub y rechaza recibos incompletos o incompatibles. Distinción observación estática vs recibo autenticado conservada.

### Pruebas

- `.github/scripts/test_implementation_audit.py`: 73 pruebas aprobadas, 15 subtests.
- `.github/scripts/test_stem_audit.py` (PAA): 72 pruebas aprobadas, 15 subtests.

### Checkout y versiones

- desafio-gramatical: rama `main`, HEAD `e08e48581f34167d642c6e7cd1ad142bc24bf5df` (igual a origin/main).
- academia-paa-phuma: rama `main`, HEAD `e9442a6eae1447f3a8277ad002da7669b2b0359e` (igual a origin/main).
- Academia_Play: canónico en `origin/main` (`sistema-maestro/stem/v2.2/PROMPT_MAESTRO.md`).

### Hallazgos, recomendaciones y estado (corte 2026-12-26)

- **H-03 · Discrepancia de versión del Prompt Maestro.** La copia adjunta (23-dic-2026, 63 852 bytes) difiere del canónico (17-dic-2026, 58 199 bytes). Estado: REVIEW localizado; impacto documentado; no se altera autoridad.
- **H-02 · Límites del instrumento auditor (vigente).** No reconstruye grafo transitivo ni autoridad del consumidor. Estado: ABIERTA.
- **R-04 — Conservar revalidación amplia mientras falte el grafo transitivo.** Estado: PENDIENTE.
- **R-03 — No usar esta observación como PASS, REUSE ni publicación.** Estado: VIGENTE como límite de alcance.

**Dictamen:** implementación estructural existente y coherente con la autoridad local; interoperabilidad integral y pruebas de cambio pertinente/ajeno no quedan cerradas por los recibos examinados. Estado de auditoría: REVIEW localizado / revalidación pendiente de evidencia E1 específica. No se revoca ningún cierre histórico de producto. No se concede PASS ni REUSE por esta auditoría.

Sincronización del consolidado HTML (`qa/stem/Auditoria-STEM-UNI-ADM-SCI.html`) pendiente de ejecución de `stem_sync.py` con las cinco fuentes; se conserva el enlace al recibo hasta verificar la proyección.

### Prueba de dependencia STEM-01 · corte 2026-12-26

Ejecución de pruebas nativas que mutan una dependencia pertinente y una entrada ajena, verifican invalidación selectiva y rechazan autoridad incompatible. Observación de ejecución local; no concede PASS ni REUSE.

| Escenario | Mecanismo | Resultado |
|---|---|---|
| Cambio pertinente de dependencia (oráculo/fuente/runner) invalida solo el alcance afectado; cambio ajeno conserva el estado | Play incremental/índice (STEM-05/06/07) | 129/130 OK; 1 fallo ambiental CE01 por estado de checkout (LOCAL_CHECKOUT_MATCH vs UNBOUND), sin regresión de código |
| Huella de fuente por bytes y rechazo de recibos incompatibles | Play source-binding (STEM-05) | 3/3 OK |
| Auditor de recibos E1/E2 y alcance STEM-01 | implementation_audit.py | 73/73 OK |

Recibos de ejecución:
- `.github/scripts/test_implementation_audit.py`: 73 pruebas, 15 subtests, OK, 0,024 s.
- `qa/certification/rdg/test-incremental-index.mjs`: 129/130 OK; único fallo `STEM-05 CE01 graph stays unbound...` por estado de checkout local, no por código.
- `qa/certification/rdg/test-criterion-source-binding.mjs`: 3/3 OK.

Conclusión: las pruebas nativas ejecutan mutaciones de dependencia pertinente y ajena y rechazan autoridad incompatible; el grafo transitivo sigue sin cerrarse (R-04 pendiente). No se concede PASS ni REUSE. No se altera el HTML consolidado ni se cierra ninguna prueba pendiente por este solo corte.

<!-- stem-sync:v1 -->
## Sincronización documental · AP-01

- [Informe transversal](https://github.com/c2melendez/Academia_Play/actions/runs/51479359723) · 2026-12-24T01:10:18.672433+00:00 · artefacto 17724688023
- Implementación en ese corte · PARCIAL · vigencia · REVALIDACIÓN PENDIENTE
- SHA observado · `1a6416b63b77b7d98051a39a529c6f2fa296784d`
- [Fuente nativa](https://github.com/c2melendez/desafio-gramatical/blob/main/qa/certification/stem-adm-matrix-2026-12-16.json) · Índice ADM · IMPLEMENTADO / VIGENTE
- Huella de la entrada local · `8e384ba74a0bc4f69852b58d73b1012431b30943ee4516dabf7a2582336d2f25`
- Acción del informe · Verificar compatibilidad de revisión integrada y excepciones

Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.
<!-- /stem-sync:v1 -->
