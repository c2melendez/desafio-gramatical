// Contextual distractors and feedback. Never send the QA witnesses to the browser.
import type { ReadingItem } from "./reading";
const contrasts: [string,string,string][] = [
  [
    "Los voluntarios podrían encargarse del préstamo en las tres tardes adicionales.",
    "El préstamo permanece a cargo de la bibliotecaria.",
    "Al abrir tres tardes adicionales, la biblioteca ofrece más ocasiones para asistir. La asistencia real todavía depende de que se aprovechen."
  ],
  [
    "Las diferencias en el crecimiento se deberían al tamaño de las macetas.",
    "Las macetas eran similares y la exposición a la luz varió.",
    "Aunque las macetas se parezcan, una exposición distinta a la luz puede modificar el crecimiento."
  ],
  [
    "El puesto de reciclaje habría superado también al de física por quince visitas.",
    "No se publicó la cifra de física.",
    "Al restar 45 de 60 quedan 15 visitas de diferencia. La comparación se limita a los dos puestos con registro."
  ],
  [
    "El grupo podría salir al museo al día siguiente de escribir las cartas.",
    "Aún no se conoce la fecha de la visita.",
    "Completar el nombre antes del envío añade un paso y puede demorar la entrega."
  ],
  [
    "La revisión de los cables habría bastado para que el farol volviera a funcionar.",
    "Quedó pendiente conseguir una pieza.",
    "La pieza desgastada y la necesidad de sustituirla hacen razonable esperar una mejora tras la reparación."
  ],
  [
    "El riego abundante habría provocado el deterioro de las plantas.",
    "Varios recipientes recibieron poca agua.",
    "Las hojas secas y el poco riego justifican probar una pauta más regular antes de concluir que hay otra causa."
  ],
  [
    "El retraso se debería a que los estudiantes salieron de casa más tarde.",
    "El cambio observado afecta al trayecto, sin datos de la hora de salida.",
    "El cierre de la calle obligó a cambiar el recorrido, lo que puede alterar la hora de llegada."
  ],
  [
    "La nueva oferta habría llevado a los tres comerciantes a dejar de entregar bolsas de plástico.",
    "El interés de los clientes no acredita que se retiraran las bolsas.",
    "Llevar bolsas propias y preguntar por descuentos son señales de interés por reducir el uso de desechables."
  ],
  [
    "La descoordinación indicaría que el coro necesita cantar en un tono más bajo.",
    "La pista se refiere al ritmo y no a la altura del sonido.",
    "Si las voces se adelantan, trabajar el pulso puede ayudar a que entren a tiempo."
  ],
  [
    "La diferencia de ventas indicaría que la clientela prefiere el sabor de las naranjas.",
    "El precio y el tamaño también variaron.",
    "Se vendieron más naranjas, pero tamaño y precio cambiaban. Cualquiera de esas diferencias podría orientar la elección."
  ],
  [
    "La ventaja de seis puntos en la mejora permitiría estimar cuánto más eficaz fue el club del centro A que el del B.",
    "Las escalas y la selección de participantes dificultan esa comparación.",
    "A ganó doce puntos y B seis. Sin una escala común, la mayor diferencia numérica no establece la superioridad del programa."
  ],
  [
    "La diferencia entre los dos consumos permitiría calcular el ahorro atribuible a los dispositivos.",
    "También cambiaron otras condiciones.",
    "Los tres consumos bajaron, pero el clima y las campañas cambiaron a la vez. No se puede separar el aporte de cada factor."
  ],
  [
    "El testimonio recogido más recientemente ofrecería una fecha más fiable para la celebración.",
    "La fecha de recogida no establece la exactitud del recuerdo.",
    "Dos fechas incompatibles requieren otra referencia cercana al acontecimiento para evaluar cada recuerdo."
  ],
  [
    "La cifra del centro indicaría que cada uno de sus puntos recibe más solicitudes.",
    "Falta dividir por el número de estaciones.",
    "Un mayor número de estaciones permite acumular más recargas aun si cada punto atiende al mismo número de personas."
  ],
  [
    "La distribución de los cuentos recibidos reflejaría las preferencias literarias de cada región del país.",
    "La convocatoria tuvo distinto alcance según la región.",
    "Una convocatoria que llega a más escuelas de una zona crea más oportunidades de envío allí."
  ],
  [
    "El desempeño de quienes terminaron permitiría estimar el nivel de los inscritos iniciales.",
    "Faltan los resultados de quienes se retiraron.",
    "Los veintidós resultados finales omiten a ocho personas cuya experiencia podría ser distinta."
  ],
  [
    "El cambio de aspecto del puerto permitiría calcular cuánto se amplió entre las dos fotografías.",
    "El punto de vista puede modificar la apariencia.",
    "El ángulo de observación altera la altura aparente. Conviene comparar tomas equivalentes."
  ],
  [
    "La diferencia de notas permitiría ordenar ambos cursos por su dominio de las ciencias.",
    "Los exámenes exigían habilidades distintas.",
    "Si las tareas de los exámenes difieren, dos notas iguales pueden reflejar destrezas distintas."
  ],
  [
    "La reducción de entregas tardías demostraría que cada empleado procesó más paquetes por hora.",
    "La puntualidad no determina la productividad horaria.",
    "Con menos paquetes que repartir, es posible terminar antes incluso sin modificar la ruta."
  ],
  [
    "Los recuentos permitirían estimar la abundancia de peces durante un día completo.",
    "El horario observado deja fuera la noche.",
    "Se observó el lugar por la mañana. Otra franja horaria podría captar actividad que quedó fuera del registro."
  ],
  [
    "La variación térmica mediría el efecto de los árboles sobre la temperatura de la plaza.",
    "Hubo otros cambios que podrían afectar a la temperatura.",
    "La plantación coincidió con otros cambios en la plaza. La comparación temporal no separa los efectos."
  ],
  [
    "La primera crónica tendría mayor rigor porque se publicó más cerca de la protesta.",
    "La proximidad no controla el sesgo de la fuente.",
    "Una crónica cercana puede reflejar intereses de su autor. El momento de publicación no resuelve la discrepancia."
  ],
  [
    "Las notas finales permitirían medir la ventaja que produjo la asistencia al club.",
    "Los grupos diferían antes de comenzar.",
    "Los grupos ya diferían al comienzo. Parte de la distancia final podría proceder de esa diferencia previa."
  ],
  [
    "El aumento de ventas serviría para estimar la demanda adicional generada por los conciertos.",
    "El horario comercial también se amplió.",
    "El concierto pudo atraer público y el horario ampliado dio más tiempo para comprar. Ambas vías son compatibles."
  ],
  [
    "La ruta alternativa permitiría llegar antes al punto de reunión que la ruta anterior.",
    "No se compararon los tiempos de recorrido.",
    "La obra motivó una ruta alternativa, indicio de que el paso anterior podría verse afectado."
  ],
  [
    "Los siete puntos de diferencia al final del estudio representarían la mejora adicional asociada a las tutorías tras descontar la brecha inicial.",
    "La brecha inicial era de cuatro puntos. El cambio diferencial es de tres.",
    "Un grupo ganó seis puntos y el otro tres. La diferencia entre mejoras es tres, pero se eligió participar y eso limita la atribución causal."
  ],
  [
    "La variación de avisos permitiría estimar en qué proporción aumentaron las inundaciones desde la ampliación.",
    "El cambio en la detección altera la relación entre episodios y avisos.",
    "Una alerta más amplia capta más episodios y también pueden cambiar las inundaciones reales. Los avisos mezclan ambas posibilidades."
  ],
  [
    "La cercanía del decreto a los hechos permitiría utilizarlo como referencia neutral para corregir las versiones de los demás testimonios.",
    "El documento también puede expresar intereses de quien lo redactó.",
    "La fecha ayuda a situar el documento. Su autoría y la comparación con testimonios independientes ayudan a valorar su fiabilidad."
  ],
  [
    "La coincidencia entre estimaciones permitiría asignar la misma fuerza causal a los estudios de ambos diseños.",
    "El diseño condiciona las explicaciones alternativas.",
    "La asignación aleatoria y la observación ofrecen distinto control de factores externos aunque produzcan cifras parecidas."
  ],
  [
    "La cantidad de respuestas permitiría tratar como representadas a las personas que no pudieron participar en la consulta.",
    "Un grupo numeroso también puede excluir sistemáticamente a parte de la población.",
    "El enlace en redes favorece a quienes lo ven y eligen responder. Aumentar la muestra no elimina ese filtro."
  ],
  [
    "Las diferencias observadas en recuperación permitirían recomendar la dosis del grupo con mejores resultados.",
    "La edad varía entre los grupos y puede influir en la recuperación.",
    "Edad y dosis varían juntas. Antes de atribuir la recuperación a una de ellas habría que comparar grupos de edad semejante."
  ],
  [
    "La serie completa permitiría calcular la tendencia real sin volver a clasificar las observaciones anteriores.",
    "La definición cambió entre mediciones.",
    "Al cambiar qué se considera empleo formal, la cifra puede variar aunque una persona conserve el mismo trabajo."
  ],
  [
    "La diferencia de tasas revelaría una preferencia distinta por el servicio entre las poblaciones estudiadas.",
    "La distancia puede limitar el acceso aunque el interés sea parecido.",
    "Llegar al servicio puede requerir esfuerzos distintos en las dos regiones. La tasa observada recoge también esas barreras."
  ],
  [
    "La mejora de asistencia indicaría cuánto aumentó la participación por cada beca concedida durante ese período.",
    "El transporte también cambió en el mismo período.",
    "Una nueva forma de llegar al centro puede facilitar la asistencia en el mismo período que las becas."
  ],
  [
    "La cosecha estimada ofrecería el mismo margen de precisión ante escenarios climáticos distintos.",
    "El resultado depende de los supuestos del modelo.",
    "Lluvia y temperatura son supuestos del cálculo. Al cambiarlos puede cambiar la cosecha prevista."
  ],
  [
    "La versión oral tendría que descartarse cuando difiera de un documento escrito en la época de los hechos.",
    "También se debe contrastar la procedencia y finalidad del documento.",
    "Los recuerdos posteriores y las actas permiten cotejar versiones en los puntos donde difieren."
  ],
  [
    "El cambio en el promedio indicaría que la mayoría de los grupos obtuvo mejores resultados.",
    "La media no informa cuántos grupos mejoraron.",
    "Las mejoras de unos grupos pueden compensar los retrocesos de otros en el promedio."
  ],
  [
    "El menor desembolso indicaría que se redujo el coste por estudiante atendido.",
    "Se necesita conocer también la cantidad de estudiantes.",
    "Con menos alumnos o días de clase se puede gastar menos incluso al mismo coste unitario."
  ],
  [
    "El número de artículos encontrados mediría el grado de acuerdo en todo el campo.",
    "La búsqueda puede haber excluido estudios discrepantes.",
    "Buscar en una sola base restringe los trabajos localizables. Los ausentes podrían llegar a otras conclusiones."
  ],
  [
    "La retirada de los valores altos acercaría la estimación al valor real.",
    "Un valor extremo también puede ser una observación válida.",
    "Los valores altos pesan en el promedio. Comparar el cálculo con ellos y sin ellos revela cuánto cambia el resultado."
  ],
  [
    "El cambio en los avisos permitiría medir directamente el aumento de incidentes en la ciudad.",
    "La nueva línea también modifica la probabilidad de informar.",
    "La lluvia puede aumentar los episodios y la línea facilita comunicarlos. El recuento refleja los dos procesos."
  ],
  [
    "La suma de los dos resultados ofrecería una medida comparable del progreso en las dos pruebas.",
    "Los puntajes requieren una escala común y una interpretación compatible.",
    "Argumentar y memorizar vocabulario son tareas distintas. Antes de sumar hay que justificar qué representa el resultado."
  ],
  [
    "La coincidencia entre dos relatos bastaría para decidir qué versión reproduce mejor la negociación.",
    "Dos versiones pueden depender de una misma fuente.",
    "Una lista original de asistentes permitiría contrastar los nombres que difieren entre los relatos."
  ],
  [
    "El aumento de usuarios indicaría en qué medida creció la demanda efectiva del servicio anterior.",
    "La forma de contar usuarios cambió.",
    "Con un nuevo criterio de inicio de sesión, una conducta idéntica puede clasificarse de otro modo."
  ],
  [
    "La diferencia en el número de asistentes sería suficiente para identificar al barrio con mayor participación relativa.",
    "Las poblaciones de referencia pueden tener tamaños distintos.",
    "La participación relativa divide asistentes entre población. Un barrio más poblado puede aportar más asistentes y tener una proporción menor."
  ]
];
const changes: Record<string,[number[],[string,number][]]> = {
  "reading-principiante-0-1--quiz": [[0], [["La biblioteca ya compró mesas nuevas.", 0]]],
  "reading-principiante-1-1--quiz": [[1], [["Ninguna conclusión puede derivarse de la lectura.", 1]]],
  "reading-principiante-2-1--quiz": [[2], [["La feria recibió exactamente 105 visitantes únicos.", 2]]],
  "reading-inference-choice-v1-principiante-0": [[3], [["Todas las cartas ya llegaron al museo.", 3]]],
  "reading-inference-choice-v1-principiante-1": [[4], [["El farol fue reparado completamente esa noche.", 4]]],
  "reading-inference-choice-v1-principiante-2": [[5], [["La luz no interviene jamás en su crecimiento.", 5]]],
  "reading-inference-choice-v1-principiante-3": [[6], [["Los estudiantes usaron otra ruta.", 6]]],
  "reading-inference-choice-v1-principiante-4": [[7], [["Ya se aprobó un descuento obligatorio.", 7]]],
  "reading-inference-choice-v1-principiante-5": [[8], [["Todos los estudiantes dejaron de participar.", 8]]],
  "reading-inference-choice-v1-principiante-6": [[9], [["Se vendieron más naranjas esa mañana.", 9]]],
  "m2-reading-inferencias-quiz-principiante-1": [[0, 1], [["La biblioteca amplía de dos a cinco tardes su horario.", 0]]],
  "m2-reading-inferencias-quiz-principiante-2": [[1, 2], [["Reciclaje registró 60 visitas y biología 45.", 2]]],
  "m2-reading-inferencias-quiz-principiante-3": [[2, 3], [["Reciclaje registró 60 visitas y biología 45.", 2]]],
  "m2-reading-inferencias-quiz-principiante-4": [[3, 4], [["Se encontró una pieza desgastada.", 4]]],
  "m2-reading-inferencias-quiz-principiante-5": [[4, 5], [["Se encontró una pieza desgastada.", 4]]],
  "m2-reading-inferencias-quiz-principiante-6": [[5, 6], [["Los estudiantes usaron otra ruta.", 6]]],
  "m2-reading-inferencias-quiz-principiante-7": [[6, 7], [["Los estudiantes usaron otra ruta.", 6]]],
  "m2-reading-inferencias-quiz-principiante-8": [[7, 8], [["La directora propuso escuchar la melodía.", 8]]],
  "m2-reading-inferencias-quiz-principiante-9": [[8, 9], [["La directora propuso escuchar la melodía.", 8]]],
  "m2-reading-inferencias-quiz-principiante-10": [[9, 0], [["La biblioteca amplía de dos a cinco tardes su horario.", 0]]],
  "m3-reading-inferencias-quiz-principiante-1": [[0, 1, 2], [["Las macetas recibieron distinta cantidad de sol.", 1], ["La biblioteca amplía de dos a cinco tardes su horario.", 0]]],
  "m3-reading-inferencias-quiz-principiante-2": [[1, 2, 3], [["Las macetas recibieron distinta cantidad de sol.", 1]]],
  "m3-reading-inferencias-quiz-principiante-3": [[2, 3, 4], [["Se encontró una pieza desgastada.", 4]]],
  "m3-reading-inferencias-quiz-principiante-4": [[3, 4, 5], [["Algunas cartas carecían de destinatario.", 3], ["Algunos recipientes recibieron poca agua.", 5]]],
  "m3-reading-inferencias-quiz-principiante-5": [[4, 5, 6], [["Se encontró una pieza desgastada.", 4]]],
  "m3-reading-inferencias-quiz-principiante-6": [[5, 6, 7], [["Algunos recipientes recibieron poca agua.", 5], ["Los estudiantes usaron otra ruta.", 6]]],
  "m3-reading-inferencias-quiz-principiante-7": [[6, 7, 8], [["Tres comerciantes ofrecieron bolsas de tela.", 7], ["La directora propuso escuchar la melodía.", 8]]],
  "m3-reading-inferencias-quiz-principiante-8": [[7, 8, 9], [["Tres comerciantes ofrecieron bolsas de tela.", 7], ["La directora propuso escuchar la melodía.", 8]]],
  "m3-reading-inferencias-quiz-principiante-9": [[8, 9, 0], [["La biblioteca amplía de dos a cinco tardes su horario.", 0], ["La directora propuso escuchar la melodía.", 8]]],
  "m3-reading-inferencias-quiz-principiante-10": [[9, 0, 1], [["La biblioteca amplía de dos a cinco tardes su horario.", 0], ["Las macetas recibieron distinta cantidad de sol.", 1]]],
  "reading-intermedio-3-1--quiz": [[10], [["Ninguna conclusión puede derivarse de la lectura.", 10]]],
  "reading-intermedio-4-1--quiz": [[11], [["En los tres sectores el consumo se redujo exactamente un 15 %.", 11]]],
  "reading-intermedio-5-1--quiz": [[12], [["Dos testimonios discrepan en la fecha del mismo acontecimiento.", 12]]],
  "reading-inference-choice-v1-intermedio-7": [[13], [["Se observaron más recargas en el centro.", 13]]],
  "reading-inference-choice-v1-intermedio-8": [[14], [["La invitación llegó más tarde a zonas rurales.", 14]]],
  "reading-inference-choice-v1-intermedio-9": [[15], [["Todos los ausentes habrían tenido mejores notas.", 15]]],
  "reading-inference-choice-v1-intermedio-10": [[16], [["Las fotos se tomaron desde lugares diferentes.", 16]]],
  "reading-inference-choice-v1-intermedio-11": [[17], [["Los dos instrumentos eran idénticos.", 17]]],
  "reading-inference-choice-v1-intermedio-12": [[18], [["La nueva ruta explica exclusivamente toda la mejora.", 18]]],
  "reading-inference-choice-v1-intermedio-13": [[19], [["Se realizaron seis observaciones matutinas.", 19]]],
  "reading-inference-choice-v1-intermedio-14": [[20], [["Solo los árboles produjeron cada cambio medido.", 20]]],
  "reading-inference-choice-v1-intermedio-15": [[21], [["Los periódicos se publicaron en épocas distintas.", 21]]],
  "reading-inference-choice-v1-intermedio-16": [[22], [["Nadie mejoró fuera del programa.", 22]]],
  "reading-inference-choice-v1-intermedio-17": [[23], [["Los puestos estuvieron abiertos más horas.", 23]]],
  "reading-inference-choice-v1-intermedio-18": [[24], [["El mapa garantiza seguridad absoluta en cualquier desastre.", 24]]],
  "m2-reading-inferencias-quiz-intermedio-1": [[12, 14], [["La invitación llegó más tarde a zonas rurales.", 14]]],
  "m2-reading-inferencias-quiz-intermedio-2": [[13, 15], [["Se observaron más recargas en el centro.", 13]]],
  "m2-reading-inferencias-quiz-intermedio-3": [[14, 16], [["Las fotos se tomaron desde lugares diferentes.", 16]]],
  "m2-reading-inferencias-quiz-intermedio-4": [[15, 17], [["Ocho personas no terminaron el taller.", 15]]],
  "m2-reading-inferencias-quiz-intermedio-5": [[16, 18], [["Hubo menos paquetes durante vacaciones.", 18]]],
  "m2-reading-inferencias-quiz-intermedio-6": [[17, 19], [["Una prueba tenía tareas prácticas.", 17]]],
  "m2-reading-inferencias-quiz-intermedio-7": [[18, 20], [["Se cambió el pavimento.", 20]]],
  "m2-reading-inferencias-quiz-intermedio-8": [[19, 21], [["Se realizaron seis observaciones matutinas.", 19]]],
  "m2-reading-inferencias-quiz-intermedio-9": [[20, 22], [["Los participantes tenían niveles iniciales diferentes.", 22]]],
  "m2-reading-inferencias-quiz-intermedio-10": [[21, 23], [["Los periódicos se publicaron en épocas distintas.", 21]]],
  "m2-reading-inferencias-quiz-intermedio-11": [[22, 24], [["Se marcó una ruta alternativa.", 24]]],
  "m2-reading-inferencias-quiz-intermedio-12": [[23, 10], [["El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.", 10]]],
  "m2-reading-inferencias-quiz-intermedio-13": [[24, 11], [["Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.", 11]]],
  "m2-reading-inferencias-quiz-intermedio-14": [[10, 13], [["El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.", 10]]],
  "m2-reading-inferencias-quiz-intermedio-15": [[11, 14], [["Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.", 11]]],
  "m2-reading-inferencias-quiz-intermedio-16": [[12, 15], [["Dos testimonios discrepan en la fecha del mismo acontecimiento.", 12]]],
  "m2-reading-inferencias-quiz-intermedio-17": [[13, 16], [["Las fotos se tomaron desde lugares diferentes.", 16]]],
  "m2-reading-inferencias-quiz-intermedio-18": [[14, 17], [["La invitación llegó más tarde a zonas rurales.", 14]]],
  "m2-reading-inferencias-quiz-intermedio-19": [[15, 18], [["Hubo menos paquetes durante vacaciones.", 18]]],
  "m2-reading-inferencias-quiz-intermedio-20": [[16, 19], [["Las fotos se tomaron desde lugares diferentes.", 16]]],
  "m3-reading-inferencias-quiz-intermedio-1": [[14, 16, 17], [["Una prueba tenía tareas prácticas.", 17]]],
  "m3-reading-inferencias-quiz-intermedio-2": [[15, 17, 18], [["Ocho personas no terminaron el taller.", 15], ["Una prueba tenía tareas prácticas.", 17]]],
  "m3-reading-inferencias-quiz-intermedio-3": [[16, 18, 19], [["Hubo menos paquetes durante vacaciones.", 18], ["Se realizaron seis observaciones matutinas.", 19]]],
  "m3-reading-inferencias-quiz-intermedio-4": [[17, 19, 20], [["Una prueba tenía tareas prácticas.", 17], ["Se realizaron seis observaciones matutinas.", 19]]],
  "m3-reading-inferencias-quiz-intermedio-5": [[18, 20, 21], [["Se cambió el pavimento.", 20]]],
  "m3-reading-inferencias-quiz-intermedio-6": [[19, 21, 22], [["Los periódicos se publicaron en épocas distintas.", 21]]],
  "m3-reading-inferencias-quiz-intermedio-7": [[20, 22, 23], [["Los participantes tenían niveles iniciales diferentes.", 22], ["Los puestos estuvieron abiertos más horas.", 23]]],
  "m3-reading-inferencias-quiz-intermedio-8": [[21, 23, 24], [["Los puestos estuvieron abiertos más horas.", 23]]],
  "m3-reading-inferencias-quiz-intermedio-9": [[22, 24, 10], [["El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.", 10]]],
  "m3-reading-inferencias-quiz-intermedio-10": [[23, 10, 11], [["Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.", 11]]],
  "m3-reading-inferencias-quiz-intermedio-11": [[24, 11, 12], [["Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.", 11]]],
  "m3-reading-inferencias-quiz-intermedio-12": [[10, 13, 14], [["El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.", 10], ["Se observaron más recargas en el centro.", 13]]],
  "m3-reading-inferencias-quiz-intermedio-13": [[11, 14, 15], [["Ocho personas no terminaron el taller.", 15]]],
  "m3-reading-inferencias-quiz-intermedio-14": [[12, 15, 16], [["Ocho personas no terminaron el taller.", 15], ["Dos testimonios discrepan en la fecha del mismo acontecimiento.", 12]]],
  "m3-reading-inferencias-quiz-intermedio-15": [[13, 16, 17], [["Se observaron más recargas en el centro.", 13], ["Una prueba tenía tareas prácticas.", 17]]],
  "reading-avanzado-6-1--quiz": [[25], [["Las tutorías explican necesariamente los ocho puntos de diferencia final.", 25]]],
  "reading-avanzado-7-1--quiz": [[26], [["Ninguna conclusión puede derivarse de la lectura.", 26]]],
  "reading-avanzado-8-1--quiz": [[27], [["El resumen anónimo es la fuente más confiable porque no revela su autor.", 27]]],
  "reading-inference-choice-v1-avanzado-19": [[28], [["La comparación eliminó cualquier incertidumbre.", 28]]],
  "reading-inference-choice-v1-avanzado-20": [[29], [["La participación fue voluntaria.", 29]]],
  "reading-inference-choice-v1-avanzado-21": [[30], [["La dosis fue demostrada como única causa.", 30]]],
  "reading-inference-choice-v1-avanzado-22": [[31], [["La economía empeoró exactamente en la proporción publicada.", 31]]],
  "reading-inference-choice-v1-avanzado-23": [[32], [["Las tasas brutas prueban una causa genética.", 32]]],
  "reading-inference-choice-v1-avanzado-24": [[33], [["El nuevo transporte no fue utilizado por nadie.", 33]]],
  "reading-inference-choice-v1-avanzado-25": [[34], [["Se usaron escenarios de lluvia y temperatura.", 34]]],
  "reading-inference-choice-v1-avanzado-26": [[35], [["Había una entrevista y unas actas.", 35]]],
  "reading-inference-choice-v1-avanzado-27": [[36], [["Algunos grupos retrocedieron.", 36]]],
  "reading-inference-choice-v1-avanzado-28": [[37], [["Cada material se volvió más barato con certeza.", 37]]],
  "reading-inference-choice-v1-avanzado-29": [[38], [["Se utilizó una sola base de datos.", 38]]],
  "reading-inference-choice-v1-avanzado-30": [[39], [["Eliminar datos garantiza la exactitud.", 39]]],
  "reading-inference-choice-v1-avanzado-31": [[40], [["Cada aviso prueba una nueva inundación real.", 40]]],
  "reading-inference-choice-v1-avanzado-32": [[41], [["Las pruebas medían habilidades diferentes.", 41]]],
  "reading-inference-choice-v1-avanzado-33": [[42], [["Todos los relatos fueron falsificados.", 42]]],
  "reading-inference-choice-v1-avanzado-34": [[43], [["Todas las personas se conectaron más por voluntad propia.", 43]]],
  "reading-inference-choice-v1-avanzado-35": [[44], [["Las poblaciones de los barrios eran distintas.", 44]]],
  "m2-reading-inferencias-quiz-avanzado-1": [[39, 41], [["Se eliminaron valores altos.", 39]]],
  "m2-reading-inferencias-quiz-avanzado-2": [[40, 42], [["Los relatos diferían en asistentes.", 42]]],
  "m2-reading-inferencias-quiz-avanzado-3": [[41, 43], [["Las pruebas medían habilidades diferentes.", 41]]],
  "m2-reading-inferencias-quiz-avanzado-4": [[42, 44], [["Las poblaciones de los barrios eran distintas.", 44]]],
  "m2-reading-inferencias-quiz-avanzado-5": [[43, 25], [["La definición de inicio de sesión cambió.", 43]]],
  "m2-reading-inferencias-quiz-avanzado-6": [[44, 26], [["El número de avisos aumentó después de ampliar el sistema de alertas.", 26]]],
  "m2-reading-inferencias-quiz-avanzado-7": [[25, 28], [["El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.", 25]]],
  "m2-reading-inferencias-quiz-avanzado-8": [[26, 29], [["La participación fue voluntaria.", 29]]],
  "m2-reading-inferencias-quiz-avanzado-9": [[27, 30], [["Se examinaron un decreto, una entrevista tardía y un resumen sin autor ni fecha.", 27]]],
  "m2-reading-inferencias-quiz-avanzado-10": [[28, 31], [["Se modificó la definición de empleo formal.", 31]]],
  "m2-reading-inferencias-quiz-avanzado-11": [[29, 32], [["La participación fue voluntaria.", 29]]],
  "m2-reading-inferencias-quiz-avanzado-12": [[30, 33], [["Se introdujo un sistema de transporte.", 33]]],
  "m2-reading-inferencias-quiz-avanzado-13": [[31, 34], [["Se modificó la definición de empleo formal.", 31]]],
  "m2-reading-inferencias-quiz-avanzado-14": [[32, 35], [["Había una entrevista y unas actas.", 35]]],
  "m2-reading-inferencias-quiz-avanzado-15": [[33, 36], [["Se introdujo un sistema de transporte.", 33]]],
  "m2-reading-inferencias-quiz-avanzado-16": [[34, 37], [["La matrícula disminuyó.", 37]]],
  "m2-reading-inferencias-quiz-avanzado-17": [[35, 38], [["Había una entrevista y unas actas.", 35]]],
  "m2-reading-inferencias-quiz-avanzado-18": [[36, 39], [["Se eliminaron valores altos.", 39]]],
  "m2-reading-inferencias-quiz-avanzado-19": [[37, 40], [["La matrícula disminuyó.", 37]]],
  "m2-reading-inferencias-quiz-avanzado-20": [[38, 41], [["Las pruebas medían habilidades diferentes.", 41]]],
  "m2-reading-inferencias-quiz-avanzado-21": [[39, 42], [["Se eliminaron valores altos.", 39]]],
  "m2-reading-inferencias-quiz-avanzado-22": [[40, 43], [["La definición de inicio de sesión cambió.", 43]]],
  "m2-reading-inferencias-quiz-avanzado-23": [[41, 44], [["Las pruebas medían habilidades diferentes.", 41]]],
  "m2-reading-inferencias-quiz-avanzado-24": [[42, 25], [["El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.", 25]]],
  "m2-reading-inferencias-quiz-avanzado-25": [[43, 26], [["La definición de inicio de sesión cambió.", 43]]],
  "m3-reading-inferencias-quiz-avanzado-1": [[43, 25, 26], [["El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.", 25]]],
  "m3-reading-inferencias-quiz-avanzado-2": [[44, 26, 27], [["Las poblaciones de los barrios eran distintas.", 44]]],
  "m3-reading-inferencias-quiz-avanzado-3": [[25, 28, 29], [["La participación fue voluntaria.", 29], ["El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.", 25]]],
  "m3-reading-inferencias-quiz-avanzado-4": [[26, 29, 30], [["La participación fue voluntaria.", 29]]],
  "m3-reading-inferencias-quiz-avanzado-5": [[27, 30, 31], [["Los grupos diferían en edad.", 30]]],
  "m3-reading-inferencias-quiz-avanzado-6": [[28, 31, 32], [["Las regiones tenían condiciones de acceso distintas.", 32]]],
  "m3-reading-inferencias-quiz-avanzado-7": [[29, 32, 33], [["Las regiones tenían condiciones de acceso distintas.", 32], ["Se introdujo un sistema de transporte.", 33]]],
  "m3-reading-inferencias-quiz-avanzado-8": [[30, 33, 34], [["Los grupos diferían en edad.", 30]]],
  "m3-reading-inferencias-quiz-avanzado-9": [[31, 34, 35], [["Se usaron escenarios de lluvia y temperatura.", 34]]],
  "m3-reading-inferencias-quiz-avanzado-10": [[32, 35, 36], [["Algunos grupos retrocedieron.", 36]]],
  "m3-reading-inferencias-quiz-avanzado-11": [[33, 36, 37], [["Se introdujo un sistema de transporte.", 33], ["Algunos grupos retrocedieron.", 36]]],
  "m3-reading-inferencias-quiz-avanzado-12": [[34, 37, 38], [["Se usaron escenarios de lluvia y temperatura.", 34]]],
  "m3-reading-inferencias-quiz-avanzado-13": [[35, 38, 39], [["Se eliminaron valores altos.", 39]]],
  "m3-reading-inferencias-quiz-avanzado-14": [[36, 39, 40], [["Se instaló una línea de reportes.", 40], ["Algunos grupos retrocedieron.", 36]]],
  "m3-reading-inferencias-quiz-avanzado-15": [[37, 40, 41], [["La matrícula disminuyó.", 37], ["Las pruebas medían habilidades diferentes.", 41]]],
  "m3-reading-inferencias-quiz-avanzado-16": [[38, 41, 42], [["Las pruebas medían habilidades diferentes.", 41]]],
  "m3-reading-inferencias-quiz-avanzado-17": [[39, 42, 43], [["La definición de inicio de sesión cambió.", 43]]],
  "m3-reading-inferencias-quiz-avanzado-18": [[40, 43, 44], [["Las poblaciones de los barrios eran distintas.", 44], ["Se instaló una línea de reportes.", 40]]],
  "m3-reading-inferencias-quiz-avanzado-19": [[41, 44, 25], [["Las poblaciones de los barrios eran distintas.", 44]]],
  "m3-reading-inferencias-quiz-avanzado-20": [[42, 25, 26], [["Los relatos diferían en asistentes.", 42]]],
  "m3-reading-inferencias-quiz-avanzado-21": [[43, 26, 27], [["Se examinaron un decreto, una entrevista tardía y un resumen sin autor ni fecha.", 27]]],
  "m3-reading-inferencias-quiz-avanzado-22": [[44, 27, 28], [["Había estudios con diseños distintos.", 28]]],
  "m3-reading-inferencias-quiz-avanzado-23": [[25, 29, 30], [["La participación fue voluntaria.", 29]]],
  "m3-reading-inferencias-quiz-avanzado-24": [[26, 30, 31], [["Se modificó la definición de empleo formal.", 31]]],
  "m3-reading-inferencias-quiz-avanzado-25": [[27, 31, 32], [["Las regiones tenían condiciones de acceso distintas.", 32]]],
};

export function inferenceContrast(item: ReadingItem): ReadingItem {
  const change = changes[item.id];
  if (!change || !("options" in item) || item.subtopic !== "Inferencias") return item;
  const [sources, swaps] = change;
  const options = item.options.map(option => {
    for (const [prior, index] of swaps) option = option.replace(prior, contrasts[index][0]);
    return option.replace(/\.; (?=(?:lectura|Fuente))/g, "; ");
  }) as typeof item.options;
  const explanation = [
    ...sources.map((n, i) => (sources.length > 1 ? String.fromCharCode(65+i) + ". " : "") + contrasts[n][2]),
    ...swaps.map(([,n]) => contrasts[n][1]),
  ].join(" ");
  return {...item, options, explanation} as ReadingItem;
}
