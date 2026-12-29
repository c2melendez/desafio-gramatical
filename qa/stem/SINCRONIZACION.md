# Sincronización de fichas STEM

El escritor programado usa el conector GitHub de la cuenta autorizada. Este proyector solo trabaja en copias locales y no requiere credenciales propias. No modifica los workflows horarios ni los permisos. Los dictámenes, las observaciones y los recibos originales siguen siendo responsabilidad de cada auditor.

## Entrada y ejecución

1. Fija SHA y árbol completo en los cinco repositorios de c2melendez. Usa la rama de cada uno según REFS en stem_sync.py. Prepara una carpeta de trabajo con un directorio por repositorio y conserva las rutas relativas.
2. De Academia_Play en curriculum/mm110 recupera continuity.json y sistema-maestro/stem/STEM-*.md, incluidos los dos anexos del 07. De desafio-gramatical y academia-paa-phuma en main recupera qa/certification/stem-adm-matrix-2026-12-16.json y qa/stem/STEM-*.md. De precision-lab-lite y precision-lab-plus en qa/syntax-audit-in625-a1 recupera qa/certification/continuity.json y qa/stem/STEM-*.md. Incluye qa/stem/Auditoria-STEM-UNI-ADM-SCI.html de desafio-gramatical. Contrasta los blobs con el árbol fijado. No interpretes una descarga fallida como ausencia.
3. En Academia_Play consulta actions/artifacts?name=stem-implementation-audit y pagina hasta encontrar la ejecución más reciente completada con éxito por push en main de .github/workflows/academia-play-contracts.yml. Guarda el ZIP sin extraer y un JSON temporal con las respuestas originales de GitHub bajo las claves artifact y run. No uses artefactos de PR o de la rama curricular para reemplazar la vigencia. Rechaza recibos incompletos, obsoletos frente al último sincronizado, caducados o con identidad o huella incorrectas.
4. Ejecuta desde qa/stem con rutas absolutas. El directorio de entrada contiene los cinco repositorios, no sus credenciales.

```sh
python3 test_stem_sync.py
python3 stem_sync.py "$ROOT" "$ZIP" "$META"
python3 stem_sync.py "$ROOT" "$ZIP" "$META" --write
python3 stem_sync.py "$ROOT" "$ZIP" "$META"
```

La última llamada debe devolver cero rutas. El programa valida las 75 celdas antes de escribir. Cambian solo los bloques delimitados por stem-sync:v1 y /stem-sync:v1 y la proyección del HTML. Mantén fuera de esos bloques las observaciones de cada auditor, los hallazgos repetidos, correcciones, enlaces y recomendaciones. El HTML conserva los antecedentes y permite distinguir el último corte transversal de las notas locales. Las declaraciones del índice son históricas y pueden ser previas a las fichas. Ninguna línea concede PASS, REUSE o aceptación.

## Publicación

Recupera los PR de sincronización pendientes antes de iniciar otro. Si el diff está vacío no abras PR. Publica por rama y PR desde la base comprobada, sin force-push. Revisa controles y SHA exactos y conserva las protecciones. Integra primero los consumidores independientes y al final desafio-gramatical con sus fichas y el HTML. Si la base cambia, vuelve a calcular con la última revisión. Si hay un fallo, deja el consolidado anterior y reanuda desde las fuentes en el próximo corte. Nunca edites las decisiones de los auditores para resolver un conflicto. Verifica los blobs integrados y reporta cualquier bloqueo. En SCI las fichas forman parte de las entradas del planificador. No fuerces reutilización de evidencias afectadas.

## Proyección limitada a ADM

Para conciliar solo Play y PAA con el mismo artefacto ya sincronizado, añade `--adm-only` en las tres invocaciones de stem_sync.py. Conserva las cinco fuentes y verifica las 75 celdas. Si cambia el corte, la nota, el bloque o la fuente proyectada de otro consumidor, detén la escritura. La huella completa externa se conserva como antecedente. El modo limitado nunca escribe fichas de UNI ni SCI.

En UNI STEM-02 del árbol curricular 7f76bb2c, el bloque generado usa Latin-1 y CRLF. Se admite solo para lectura ADM con huella exacta del archivo y del bloque normalizado. El coordinador de UNI debe normalizar la codificación antes de una sincronización global. La lectura predeterminada sigue exigiendo UTF-8.

## Matriz transversal independiente de las fichas

En cada actualización del consolidado desde la raíz que contiene desafio-gramatical, ejecuta primero `python3 desafio-gramatical/qa/stem/stem_sync.py "$ROOT" --matrix-only --write`. Sin ZIP ni metadatos, usa la sesión de lectura de GitHub CLI para buscar el último recibo elegible de main, descargarlo y comprobar de nuevo su identidad antes de escribir. Con el conector usa el paso 3 y pasa ZIP y metadatos explícitos con `--matrix-only`. Confirma que el artefacto sigue siendo el último antes de publicar y repite si cambió. Una segunda ejecución debe producir cero rutas.

Esta operación solo requiere el HTML de Play y el recibo validado. Actualiza las 75 vigencias, acciones y SHA, incluso si una ficha local todavía no se puede publicar. Los modos de fichas también actualizan la matriz completa cuando terminan. No añadas listas ni excepciones manuales por mecanismo. El HTML descargado muestra el corte de su generación sin credenciales ni consultas de red. Las vistas de fichas y antecedentes conservan sus cortes.

## Historial y alcance de cada actualización

En toda auditoría, incluso de un solo mecanismo UNI, usa el proyector de la última base integrada. Compara antes y después por consumidor y mecanismo. Una nota de UNI no adjudica ADM ni SCI. Un recibo transversal nuevo sí puede informar cambios en otros consumidores. Conserva el recibo sustituido íntegro en el selector de archivo, con sus 75 celdas, fecha, enlace, acción y SHA. No sustituyas datos del recibo por fichas de otra fecha. Si la base avanza, vuelve a proyectar sobre ella y conserva sus entradas.

En ADM, muestra juntos los campos nativos de implementación y vigencia de cada matriz y el resultado transversal del mismo ZIP. Ante REVIEW explica el motivo y deja visible el antecedente. Si falta la observación nativa, indica «Sin verificar». No heredes vigencia ni concedas aceptación. Verifica el filtro ADM en las vistas combinada y transversal, el detalle por celda y la identidad de los cortes. Ejecuta las pruebas locales y comprueba que repetir el mismo recibo no cambia el HTML. No publiques si se altera o se pierde un corte anterior.

El 28 de diciembre de 2026 se recuperaron cuatro proyecciones a partir de los artefactos 18046167182, 18067755711, 18085242352 y 18092853675. La prueba de conservación fija su contenido y admite cortes posteriores. La vista combinada muestra la vigencia nativa de ADM como primer estado. «Último recibo transversal» filtra exclusivamente por el dictamen del coordinador.
## Identidad de la fila UNI (fail-closed)

La fila `UN` representa exclusivamente al consumidor `c2melendez/Academia_Play@curriculum/mm110`. Debe validar `heads.UNI` y `branches.UNI=curriculum/mm110`. `heads.AP`/`branches.AP=main` identifica únicamente al coordinador y nunca puede sustituir el checkout del consumidor. El SHA del run de coordinación se valida por separado contra `heads.AP`.

El `repo_head_sha` de `continuity.json` es el puntero del último checkout observado en continuidad; no sustituye el SHA del consumidor del informe. El checkout de la celda `UN` procede de `heads.UNI`. Si la matriz entrega `AP/main` para `UN`, el proyector debe rechazar el recibo y conservar intacta la proyección anterior. No se cambia el denominador 75 ni se inventan estados para las celdas ausentes.
