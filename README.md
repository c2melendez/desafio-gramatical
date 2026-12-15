# Academia PHUMA Play

Plataforma independiente para practicar mediante juegos las competencias que se estudian para PHUMA, manteniendo el diseño y el historial de **Desafío Gramatical**.

- **Aplicación publicada en GitHub Pages:** https://c2melendez.github.io/desafio-gramatical/
- **Publicación:** [workflow de Pages](.github/workflows/pages-docente.yml) tras verificar la CI de `main`. El [marcador de revisión](https://c2melendez.github.io/desafio-gramatical/revision-docente.txt) identifica el SHA servido.
- **Repositorio:** https://github.com/c2melendez/desafio-gramatical
- **Catálogo:** 5 áreas, 19 temas, 90 subtemas
- **Juegos disponibles:** cinco áreas (Español, Matemáticas, Ciencias Naturales, Ciencias Sociales y Habilidades Blandas), 90 subtemas, tres modalidades y tres niveles; 810 combinaciones de juego/nivel. El inventario técnico M3/CORTE registra 40.500 posiciones; no implica independencia cognitiva ni revisión docente aprobada.
- **M4 en ejecución:** auditoría transversal ejecutable `scripts/audit-m4-global.mjs`, obligatoria en CI; accesibilidad manual, rendimiento real y certificación editorial permanecen sujetos a evidencia diferenciada.
- **Historial:** se conservan registros locales de partidas antiguas; puntos de juego distintos de cualquier puntaje PHUMA oficial.

## Continuidad vigente y cierres conservados — 14 de diciembre de 2026

Al reanudar, leer el puntero `rdg_continuity.current_checkpoint` de [batch-state.json](qa/certification/batch-state.json). Actualmente resuelve a [continuity-v231.json](qa/certification/rdg/continuity-v231.json). Ese checkpoint y los expedientes por ID/hash gobiernan la cola; los contadores y prioridades de corridas anteriores se conservan como historia.

| Subtema | Juegos Play vigentes | Estudio PAA | Simulacro PAA | Cierre documentado |
|---|---:|---:|---:|---|
| Operaciones · MAT-ARIT-01 | 450 | 150 | 24 | `RDG_READY` y C09 bilateral `PASS`; conservar selección histórica R4 y recibo integral R5. |
| Célula · NATURALES-01 | 450 | 150 | 18 | `RDG_READY` y C09 bilateral `PASS`; cierre integrado en [PR #424](https://github.com/c2melendez/desafio-gramatical/pull/424), con los nueve sucesores CE01 revalidados en [PR #423](https://github.com/c2melendez/desafio-gramatical/pull/423). |

Célula incorpora los **146 reactivos de Estudio y seis de Simulacro adjudicados**, además de los cuatro y doce que ya estaban admitidos, respectivamente. Los dos subtemas quedan fuera de la cola ordinaria de producción y adjudicación. Se conservan sus IDs, hashes, selecciones, recibos y evidencia compatible; un cambio de sesión, PR, SHA documental o prioridad histórica no vuelve a abrirlos ni justifica crear candidatos duplicados. Una reapertura requiere un defecto reproducible o un cambio de dependencia que afecte efectivamente al alcance: registrar criterio, IDs/hash, causa y prueba, y revisar solo lo afectado. La validación docente y la evaluación empírica mantienen sus estados independientes; el cierre local no habilita el examen global.

La publicación Play observada corresponde a `3ab4429edb24d2245ec53becc9eea8e3fefb8498`: [CI 49333616966](https://github.com/c2melendez/desafio-gramatical/actions/runs/49333616966) y [Pages 49334839526](https://github.com/c2melendez/desafio-gramatical/actions/runs/49334839526) exitosos, con `revision-docente.txt` coincidente. El artefacto `phuma-rdg-incremental-work-queue` de esa CI verifica 450 admisiones reutilizables en cada subtema, sin revisión ni revalidación pendiente en esas selecciones. Los recibos bilaterales y sus observaciones de PAA se conservan en el checkpoint. Una publicación pendiente de un SHA posterior se atiende como publicación, sin repetir la adjudicación válida; cada nueva integración conserva sus propios checks y comprobación del marcador.

### Siguientes subtemas por cerrar

1. **Idea principal:** consumir su `RDG_READY` y el Repaso vigente, reconciliar los candidatos de ambos repositorios, congelar la selección P2 que falta, adjudicar por ID/hash y completar cobertura C09 y publicación. El checkpoint todavía no acredita cierre.
2. **Proporciones:** [Repaso técnico RDG_READY](qa/certification/rdg/contracts/MATEMATICAS-01-Proporciones-R2.json) con [evidencia de Pages](qa/certification/rdg/evidence/MATEMATICAS-01-Proporciones-R2-pages.json). Preservar los 150 de Estudio publicados. Adjudicar por ID/hash los [candidatos de Juegos PR-02 a PR-06](https://github.com/c2melendez/desafio-gramatical/pull/430) y completar la correspondencia de PR-07, la paridad PC/PF y los 24 exclusivos de Simulacro (ocho por nivel). C09 abierto.
3. **Fracciones y Porcentajes:** recuperar [PR #426](https://github.com/c2melendez/desafio-gramatical/pull/426), cuyo SHA candidato `c9a5161954280e23fb6c9ae8bcb394d3e1a0980f` tiene [CI exitosa](https://github.com/c2melendez/desafio-gramatical/actions/runs/49340013815) y [compilación Pages para PR exitosa](https://github.com/c2melendez/desafio-gramatical/actions/runs/49340013853). Revisar el alcance vigente y resolver, antes de su publicación, las brechas materiales de enseñanza de las rutas que se pretenden activar; reconciliar las notas de cobertura y los objetivos afectados. Integrar con los gates aplicables y verificar la publicación. Después, completar los criterios de forma y correspondencia individual de los candidatos de banco, que permanecen en REVIEW hasta su admisión. Los diez vínculos familiares y los 100 candidatos R207/R208 citados por el PR permanecen en revisión: la integración del Repaso no les concede PASS ni C09. Reconciliar las notas de cobertura con los objetivos añadidos y las familias aún sin puente específico.
4. **Lectura crítica y Genética:** recuperar las reparaciones y candidatos existentes, incluidos [PAA #253](https://github.com/c2melendez/academia-paa-phuma/pull/253), [#254](https://github.com/c2melendez/academia-paa-phuma/pull/254) y [#43](https://github.com/c2melendez/academia-paa-phuma/pull/43), junto con sus contrapartes Play. Resolver sus dependencias y evidencia antes de producir sustitutos.

Idea principal y Proporciones son la primera ola de cierres; la integración de Fracciones/Porcentajes puede avanzar en paralelo como preparación curricular. Este orden parte de la evidencia observada. Si un frente está bloqueado por una dependencia real o tiene escritor activo sobre el mismo alcance, avanzar otro elegible y conservar el checkpoint de cada uno. Los 900 Juegos observados son un mínimo confirmado sobre 40.500; los demás subtemas siguen pendientes de observación completa y esta actualización no suma nuevas admisiones.

## Política histórica de corridas ampliadas

Se adopta una meta aproximada de **tres subtemas pendientes por corrida: 405 ejercicios nuevos si parten de cero**, para completar 10/15/20 en cada juego. La prioridad es **terminar los subtemas del tema actual antes de cambiar de tema**. En esa etapa se exigían CI y despliegue en el mismo commit, con auditoría aprobada. Si quedan menos de tres subtemas en el tema, se informa un bloque menor, sin trasladar trabajo de otra área para simular la cuota. Véanse [política operativa](docs/politica-corridas-bloques.md), [hoja de ruta por subtema](docs/hoja-ruta-expansion-phuma.md) e [informe del primer bloque](docs/corrida-bloque-lectura-324.md).

> **Política histórica de ejecución (17-11-2026; sustituida por v7.8.1):** las antiguas metas de 324 y 405 registros por corrida describen entregas históricas. El nuevo sistema modular prioriza terminar el bloque abierto, después finalizar **una sola área** en Núcleo 10/15/20, Ampliación 20/35/45 y Completo 30/50/70 por combinación elegible. Los paquetes orientativos de 450 y 900 no sustituyen el cierre ni la auditoría. La evidencia enlazada conserva los requisitos y resultados de aquella ejecución. [Evidencia de esta ejecución](docs/m0-evidencia-sesion-20261117.md).

## Fase A — ampliación verificable

La meta por cada **juego y subtema** es **30 ejercicios básicos, 50 intermedios y 70 avanzados**. La primera etapa se mide en **10/15/20**.

**Los cinco subtemas de Redacción alcanzaron la primera meta cuantitativa de 10/15/20 por juego y nivel.** Son **675 registros por modalidad**, con **540 casos nuevos diferenciados por juego** y **135 registros de situaciones anteriores compartidas entre mecánicas**. La cantidad no significa revisión editorial aprobada ni haber alcanzado aún los 30/50/70 definitivos. Véanse [Generalización e integración](docs/fase-a-generalizacion-integracion-2026.md) y los informes de los demás subtemas.

**Comprensión lectora — Idea principal:** los **tres juegos** han alcanzado el primer núcleo de 10/15/20 por nivel, con **108 lecturas originales nuevas** (36 por juego, diferentes entre sí) y 27 registros anteriores compartidos entre modalidades; total: **135 registros por modalidad**. **Inferencias** también alcanzó 10/15/20 en sus tres juegos, con otros 108 pasajes originales diferentes y 135 registros por modalidad. **Lectura crítica** también alcanza 10/15/20 en los tres juegos con 108 pasajes originales adicionales y 135 registros por modalidad. **Vocabulario en contexto, Análisis de textos y Lectura comparada** alcanzan ahora también 10/15/20 por juego y nivel, gracias a la corrida de **324 registros nuevos** (108 por subtema). **Lenguaje figurado** alcanzó igualmente 10/15/20 con otros **108 ejercicios nuevos**, completando el núcleo cuantitativo de los **siete subtemas de Comprensión lectora** (945 registros por modalidad; 756 pasajes nuevos, 189 configuraciones heredadas que reutilizan situaciones). La rotación conserva las lecturas vistas y los errores por juego y nivel. [Informe de Idea principal](docs/fase-a-lectura-idea-principal.md) · [Informe de Inferencias](docs/fase-a-lectura-inferencias.md) · [Informe de Lectura crítica](docs/fase-a-lectura-critica.md) · [Cierre de Lenguaje figurado](docs/corrida-cierre-lenguaje-figurado.md).

La portada indica la cobertura cuantitativa para la combinación de subtema, juego y nivel elegida. No confunde escenarios compartidos con ejercicios cognitivos independientes ni presenta la cantidad como certificación pedagógica.

## Desarrollo y pruebas

```bash
bun install --frozen-lockfile
bun run build
bun run test
bun run audit:content
```

El CI realiza compilación, pruebas, auditoría de cobertura y ESLint antes de que se considere correcto un cambio. `bun run audit:content` examina las 810 combinaciones de contenido (90 subtemas × 3 juegos × 3 niveles), las metas 30/50/70 y el núcleo actual.

## Documentación

- [Plan de expansión del proyecto](docs/academia-phuma-play-plan.md)
- [Juegos de comprensión lectora](docs/comprension-lectora-juegos.md)
- [Fase A: primera ampliación independiente de Idea principal](docs/fase-a-lectura-idea-principal.md)
- [Juegos de Redacción](docs/redaccion-juegos.md)
- [Fase A: núcleo, rotación, validación y próximos lotes](docs/fase-a-nucleo-rotacion.md)
- [Fase A: Organización textual, juegos y auditoría](docs/fase-a-organizacion-textual-2026.md)
- [Fase A: Elisión y adición, juegos y auditoría](docs/fase-a-elision-adicion-2026.md)
- [Fase A: Generalización e integración y cierre cuantitativo de Redacción](docs/fase-a-generalizacion-integracion-2026.md)

**Aviso:** contenido original no oficial, sin afiliación ni aval de la UNAH. Las dificultades son pedagógicas, no calibradas estadísticamente.


## Sistema ejecutor vigente — v8.0
[Entrada única](PROMPT_EJECUTOR_REPOSITORIO.md) · [Prompt completo](docs/Sistema_modulos_Academia_PHUMA_Play_v7_6.md) · [Certificación y fuentes](qa/certification/README.md). Los PDF originales del propietario están en `qa/certification/PDF/`. La prioridad es aprendizaje y fidelidad PAA/PHUMA, sin Inglés; hasta 450 IDs por manifiesto de un subtema, con evidencia real y G-ACTION. La corrida puede cubrir varios subtemas elegibles. [Transición v8.0](docs/certificacion-masiva-v8_0.md). Los estados anteriores son históricos, no certificación actual.

**v7.8.1 — Conservación del producto:** certificar el banco existente aplicando §0.1; auditorías compartidas por alcance y hash, revisión individual por ID y corrección inmediata. No reiniciar módulos ni regenerar bancos válidos. El Modo Repaso se conserva o completa según brechas verificadas.

**v8.0 — Prioridad vinculante:** unidad pedagógica = subtema; unidad operativa = bloque coherente. P0 PLANIFICAR (G-DISEÑO) → P1 IMPLEMENTAR RDG (G-REPASO) → P2 CERTIFICAR juegos e IDs asociados (G-CERTIFICACIÓN). Encadenar fases por subtema y avanzar frentes independientes sin esperar al cierre de Operaciones; reutilizar primero estructura, código, organizadores y pruebas del Repaso existente, fuentes/planes y motor común. Aspirar a 450 PASS nuevos por corrida, sin cuota ni relajación de A–H; aumentar solo con rendimiento demostrado. Solo P0 con artefacto ejecutable nuevo y validación real cuenta como DISEÑO, nunca producto ni certificación. Consultar `qa/certification/rdg/README.md`.

**v7.8.1 — Investigación y calibración complementaria obligatoria en P0:** aplicar §4.1. Además de los PDF originales, buscar exhaustiva y proporcionalmente guías, apuntes, ejercicios resueltos, cuestionarios, simulacros y videos (Studocu, sitios institucionales y otros recursos legítimos). Contrastar con anclas oficiales; registrar consultas, acceso, linaje, hallazgos, decisiones y perfil cualitativo por nivel. Reutilizar evidencia vigente; no copiar preguntas ni convertir fuentes secundarias en autoridad PHUMA. P1/P2 consumen la calibración congelada.

## Corte de decisiones 2026-12-14
[Registro local del corte](docs/CORTE_STEM_2026-12-14.md) · [ADM v2.2](https://github.com/c2melendez/Academia_Play/blob/ba4666a5089d04dafd6d1309e2ecab790452e775/sistema-maestro/stem/v2.2/PROMPT_ADM.md) y [STEM v2.2](https://github.com/c2melendez/Academia_Play/blob/ba4666a5089d04dafd6d1309e2ecab790452e775/sistema-maestro/stem/v2.2/PROMPT_MAESTRO.md). Publicación exclusivamente en GitHub Pages. Las versiones consolidadas son candidatas hasta migración verificada; los cierres vigentes se conservan por impacto, no por SHA.
