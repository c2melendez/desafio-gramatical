// R188: reviewed causal repairs, bound to the visible passage and claim.
// Candidate projection only; no change to prior runtime or certification ledger.
import type {Level} from './grammar';
import {readingSeedPool as readingPool,type ReadingItem,type EvidenceTag} from './reading';
import {m2ReadingPool} from './m2-reading';
import {m3ReadingPool} from './m3-reading';
type Review={id:string;passage:string;claims:{text:string;tag:EvidenceTag;reason:string;replacement?:string}[]};
const reviews:Review[]=[
  {
    "id": "reading-main-detective-v1-principiante-0",
    "passage": "Una biblioteca móvil llevó libros a cuatro comunidades rurales y anotó los préstamos de cada visita. La responsable dijo que evaluará nuevas rutas, pero todavía no anunció ninguna fecha para el siguiente recorrido.",
    "claims": [
      {
        "text": "El vehículo visitó cuatro comunidades.",
        "tag": "explicit",
        "reason": "La primera oración fija cuatro comunidades rurales visitadas; no informa diez nuevas."
      },
      {
        "text": "La evaluación podría conducir a nuevas rutas.",
        "tag": "inference",
        "reason": "Evaluar rutas futuras permite considerar recorridos distintos, pero no asegura su aprobación."
      },
      {
        "text": "Ya hay diez visitas adicionales confirmadas.",
        "tag": "unsupported",
        "reason": "Todavía no hay fecha para otro recorrido; tampoco se confirma la cantidad diez."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-1",
    "passage": "Vecinos registraron grietas en un puente y entregaron fotografías a la alcaldía. Los técnicos anunciaron que inspeccionarán la estructura. Aún no se ha decidido si conviene repararla o sustituirla.",
    "claims": [
      {
        "text": "La inspección podría aclarar qué reparación necesita el puente.",
        "tag": "inference",
        "reason": "La inspección de grietas puede aportar información para elegir entre reparar y sustituir, decisión todavía abierta.",
        "replacement": "La inspección podría ayudar a decidir si conviene reparar o sustituir el puente."
      },
      {
        "text": "La sustitución del puente está aprobada.",
        "tag": "unsupported",
        "reason": "El pasaje afirma que no se decidió reparar o sustituir; no hay aprobación."
      },
      {
        "text": "Los técnicos anunciaron una inspección.",
        "tag": "explicit",
        "reason": "Los técnicos anuncian que inspeccionarán la estructura; el anuncio consta en el segundo enunciado."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-2",
    "passage": "Una asociación recibió sesenta cuadernos y repartió cuarenta entre alumnos de un colegio. Guardó los restantes para estudiantes que se incorporarían después. No anunció compras adicionales.",
    "claims": [
      {
        "text": "Todos los alumnos recibieron cuadernos nuevos.",
        "tag": "unsupported",
        "reason": "Cuarenta cuadernos repartidos no demuestran cobertura de todos los alumnos; falta el total de destinatarios."
      },
      {
        "text": "Se repartieron cuarenta cuadernos.",
        "tag": "explicit",
        "reason": "El texto especifica cuarenta de sesenta cuadernos repartidos."
      },
      {
        "text": "Podría realizarse otra entrega con los cuadernos reservados.",
        "tag": "inference",
        "reason": "Los veinte restantes se reservaron para futuros alumnos; otra entrega es posible, no un hecho consumado."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-3",
    "passage": "Dos cursos acordaron entrenar en turnos separados para compartir la cancha escolar. La directora pidió observar el funcionamiento del plan durante un mes antes de aprobar un horario permanente.",
    "claims": [
      {
        "text": "Los cursos acordaron compartir la cancha por turnos.",
        "tag": "explicit",
        "reason": "El acuerdo de entrenar en turnos separados aparece en la primera oración."
      },
      {
        "text": "El acuerdo podría reducir problemas de uso de la cancha.",
        "tag": "inference",
        "reason": "Separar los turnos puede evitar superposición de los cursos; su efecto aún se observará."
      },
      {
        "text": "El horario ya es obligatorio para todo el año.",
        "tag": "unsupported",
        "reason": "Se exige un mes de observación antes de aprobar el horario permanente."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-4",
    "passage": "Un grupo pintó un mural con relatos recogidos de vecinos mayores y jóvenes. Algunas personas hablaron de mercados antiguos y otras de fiestas. Los artistas aclararon que el mural reúne testimonios, no toda la historia local.",
    "claims": [
      {
        "text": "El mural podría animar a más vecinos a compartir recuerdos.",
        "tag": "inference",
        "reason": "Exponer recuerdos de generaciones distintas puede estimular otros testimonios; el texto no confirma que ocurriera."
      },
      {
        "text": "El mural documenta toda la historia de la ciudad.",
        "tag": "unsupported",
        "reason": "Los artistas limitan la obra a testimonios reunidos, no a toda la historia local."
      },
      {
        "text": "El mural incorpora relatos de vecinos.",
        "tag": "explicit",
        "reason": "El mural se elaboró con relatos de vecinos mayores y jóvenes."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-5",
    "passage": "El comedor añadió fruta al menú de los martes y jueves. Las encargadas observaron que algunos estudiantes la elegían y decidieron contar las preferencias antes de extender el cambio a otras jornadas.",
    "claims": [
      {
        "text": "Todos los estudiantes prefieren siempre la fruta.",
        "tag": "unsupported",
        "reason": "Solo se menciona que algunos estudiantes elegían fruta; no todos ni siempre."
      },
      {
        "text": "La fruta se ofreció dos días de la semana.",
        "tag": "explicit",
        "reason": "El menú incorporó fruta los martes y jueves, dos días concretos."
      },
      {
        "text": "El registro podría orientar cambios futuros del menú.",
        "tag": "inference",
        "reason": "Contar preferencias antes de extender el menú puede fundamentar una decisión posterior."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-principiante-6",
    "passage": "Una feria colocó cajas para papel y plástico, y voluntarios explicaron cómo utilizarlas. Al finalizar se recogieron los materiales, aunque no se pesaron los residuos recuperados.",
    "claims": [
      {
        "text": "Se instalaron cajas para papel y plástico.",
        "tag": "explicit",
        "reason": "La primera oración menciona cajas destinadas al papel y al plástico."
      },
      {
        "text": "Las instrucciones podrían haber facilitado separar materiales.",
        "tag": "inference",
        "reason": "Explicar qué material corresponde a cada caja puede orientar la separación; no se midió ese efecto."
      },
      {
        "text": "Se recuperaron exactamente dos toneladas.",
        "tag": "unsupported",
        "reason": "No se pesaron los residuos, por lo que dos toneladas carece de respaldo."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-7",
    "passage": "Un centro de salud recibió más pacientes tras abrir una ventanilla rápida y ampliar el horario. La dirección explicó que los dos cambios ocurrieron simultáneamente y que no era posible atribuir el aumento exclusivamente a la ventanilla.",
    "claims": [
      {
        "text": "Ambos cambios podrían haber influido en las consultas.",
        "tag": "inference",
        "reason": "Ambas modificaciones coinciden con el aumento de pacientes, por lo que son explicaciones posibles, sin aislar sus efectos."
      },
      {
        "text": "Solo la ventanilla causó el aumento.",
        "tag": "unsupported",
        "reason": "El informe niega que pueda atribuirse el aumento exclusivamente a la ventanilla."
      },
      {
        "text": "Se amplió el horario de atención.",
        "tag": "explicit",
        "reason": "Se mencionan explícitamente la ventanilla rápida y la ampliación del horario."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-8",
    "passage": "Una organización encuestó a usuarios de autobús por internet y recibió doscientas respuestas. El informe reconoció que personas sin acceso digital quedaron fuera y propuso entrevistas presenciales.",
    "claims": [
      {
        "text": "La muestra representa sin sesgo a toda la población.",
        "tag": "unsupported",
        "reason": "El informe identifica exclusión por acceso digital; no prueba representatividad sin sesgo."
      },
      {
        "text": "Se recibieron doscientas respuestas.",
        "tag": "explicit",
        "reason": "La encuesta por internet obtuvo doscientas respuestas, cantidad explícita."
      },
      {
        "text": "Las entrevistas podrían incluir perspectivas ausentes.",
        "tag": "inference",
        "reason": "Entrevistas presenciales podrían captar usuarios excluidos por falta de acceso digital."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-9",
    "passage": "Dos municipios compararon libros prestados, pero uno tenía el doble de habitantes del otro. La comisión decidió calcular préstamos por persona antes de concluir qué biblioteca se utilizaba con mayor intensidad.",
    "claims": [
      {
        "text": "Un municipio tenía el doble de habitantes.",
        "tag": "explicit",
        "reason": "La población de un municipio era el doble de la del otro."
      },
      {
        "text": "Los totales podrían resultar engañosos sin ajustar población.",
        "tag": "inference",
        "reason": "Dividir préstamos por habitantes permitiría distinguir intensidad de uso y tamaño poblacional."
      },
      {
        "text": "El más poblado presta más libros por persona.",
        "tag": "unsupported",
        "reason": "No se proporcionan tasas por persona que permitan asegurar cuál es mayor."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-10",
    "passage": "Un taller observó plantas cultivadas en macetas de tamaño diferente. Los participantes reconocieron que los recipientes podían afectar el crecimiento y decidieron repetir el ensayo con tamaños equivalentes.",
    "claims": [
      {
        "text": "La repetición podría controlar una fuente de variación.",
        "tag": "inference",
        "reason": "Igualar los tamaños permite controlar esa diferencia en el nuevo ensayo, sin garantizar controlar otras variables."
      },
      {
        "text": "El ensayo inicial demostró una sola causa.",
        "tag": "unsupported",
        "reason": "Los recipientes eran distintos y podían influir: el primer ensayo no aisló una causa."
      },
      {
        "text": "Las macetas tenían tamaños distintos.",
        "tag": "explicit",
        "reason": "Se cultivó en recipientes de tamaño diferente, condición expresamente indicada."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-11",
    "passage": "Un periódico escolar recibió dos fechas distintas para la misma actividad. Antes de imprimirlas, consultó el calendario oficial y a sus organizadores. Publicó una nota explicando la corrección realizada.",
    "claims": [
      {
        "text": "Ambas fuentes iniciales eran inventadas.",
        "tag": "unsupported",
        "reason": "Una discrepancia de fechas no demuestra invención de ninguna fuente."
      },
      {
        "text": "La redacción consultó el calendario oficial.",
        "tag": "explicit",
        "reason": "La redacción consultó el calendario oficial y a organizadores antes de publicar."
      },
      {
        "text": "La revisión buscaba evitar un error de fecha.",
        "tag": "inference",
        "reason": "Contrastar dos fechas discrepantes con referencias autorizadas es compatible con el propósito de evitar un error."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-12",
    "passage": "Una fábrica informó que su gasto de agua había disminuido, aunque trabajó menos días que el mes anterior. El equipo propuso comparar consumo por jornada operativa antes de atribuir el ahorro a nuevas instalaciones.",
    "claims": [
      {
        "text": "La fábrica trabajó menos días.",
        "tag": "explicit",
        "reason": "El pasaje indica que la fábrica trabajó menos días que el mes anterior."
      },
      {
        "text": "Los días de cierre pudieron contribuir al menor gasto.",
        "tag": "inference",
        "reason": "Menos jornadas pueden reducir el consumo total aunque no cambie el consumo por día."
      },
      {
        "text": "Solo los nuevos equipos causaron el ahorro.",
        "tag": "unsupported",
        "reason": "El equipo propone ajustar por jornadas antes de atribuir el ahorro a instalaciones; no prueba causa única."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-13",
    "passage": "Una organización actualizó un mapa de refugios después de encontrar direcciones desactualizadas. La versión revisada indicaba su fecha de publicación y advertía que algunas ubicaciones podrían volver a cambiar.",
    "claims": [
      {
        "text": "La revisión podría evitar visitas a lugares equivocados.",
        "tag": "inference",
        "reason": "Corregir direcciones desactualizadas puede reducir visitas a ubicaciones incorrectas, sin garantizar que no vuelvan a cambiar."
      },
      {
        "text": "Las direcciones nunca cambiarán de nuevo.",
        "tag": "unsupported",
        "reason": "El mapa advierte expresamente que las ubicaciones podrían cambiar."
      },
      {
        "text": "El mapa muestra una fecha de actualización.",
        "tag": "explicit",
        "reason": "La versión revisada señala su fecha de publicación.",
        "replacement": "El mapa revisado indica su fecha de publicación."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-14",
    "passage": "Un archivo reunió recuerdos de testigos sobre un mismo acontecimiento. Algunas narraciones discrepaban en el orden de los hechos. Los investigadores conservaron las versiones mientras buscaban documentos para contrastarlas.",
    "claims": [
      {
        "text": "Se comprobó que un testigo mintió.",
        "tag": "unsupported",
        "reason": "Conservar versiones discrepantes no equivale a demostrar que alguien mintió."
      },
      {
        "text": "Los testimonios discrepaban en el orden.",
        "tag": "explicit",
        "reason": "Las narraciones discrepan en el orden de los hechos."
      },
      {
        "text": "Documentos externos podrían ayudar a aclarar diferencias.",
        "tag": "inference",
        "reason": "Comparar documentos independientes con ambas versiones podría esclarecer la secuencia."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-15",
    "passage": "Dos rutas tenían viajes de veinte y treinta minutos, pero la primera exigía esperas más largas. Los vecinos propusieron registrar también el tiempo para abordar antes de elegir la opción más rápida.",
    "claims": [
      {
        "text": "Una ruta tenía un trayecto de veinte minutos.",
        "tag": "explicit",
        "reason": "Una ruta dura veinte minutos de trayecto y otra treinta."
      },
      {
        "text": "El trayecto más corto podría no implicar menor tiempo total.",
        "tag": "inference",
        "reason": "El tiempo total incluye espera y viaje; la ruta de veinte minutos podría tardar más al sumar espera."
      },
      {
        "text": "La primera ruta siempre es la más rápida.",
        "tag": "unsupported",
        "reason": "La primera ruta exige esperas más largas; no se conocen totales que garanticen su ventaja."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-16",
    "passage": "Dos colegios ofrecieron cursos de apoyo voluntarios. Los participantes obtuvieron notas finales superiores, pero ya tenían diferencias iniciales. La evaluación recomendó examinar los cambios antes de inferir efectos de los cursos.",
    "claims": [
      {
        "text": "Las diferencias iniciales podrían afectar la comparación.",
        "tag": "inference",
        "reason": "Las diferencias iniciales hacen que comparar únicamente notas finales pueda confundir selección y efecto del curso."
      },
      {
        "text": "Los cursos causaron toda mejora observada.",
        "tag": "unsupported",
        "reason": "La evaluación exige examinar cambios y diferencias iniciales antes de inferir causalidad."
      },
      {
        "text": "Los cursos eran voluntarios.",
        "tag": "explicit",
        "reason": "Los cursos de apoyo se ofrecieron de forma voluntaria."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-17",
    "passage": "Una asociación midió agua en seis puntos del río y observó cambios después de lluvias. Compartió los registros con un laboratorio y evitó señalar una sola fuente de sedimentos sin análisis adicionales.",
    "claims": [
      {
        "text": "Se identificó una fábrica culpable.",
        "tag": "unsupported",
        "reason": "Los registros se enviaron a un laboratorio y se evitó atribuir sedimentos a una sola fuente."
      },
      {
        "text": "Se midieron seis puntos.",
        "tag": "explicit",
        "reason": "La asociación midió el agua en seis puntos del río."
      },
      {
        "text": "Las lluvias podrían relacionarse con algunas variaciones.",
        "tag": "inference",
        "reason": "Cambios posteriores a lluvias son compatibles con influencia de las lluvias, sin identificar una causa exclusiva."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-intermedio-18",
    "passage": "Tres comunidades compararon sus cosechas. Una obtuvo más kilos, pero cultivó una superficie mayor. Los organizadores recomendaron evaluar rendimiento por metro cuadrado antes de elegir la técnica más productiva.",
    "claims": [
      {
        "text": "Una comunidad cultivó más superficie.",
        "tag": "explicit",
        "reason": "Una comunidad cultivó una superficie mayor, dato declarado."
      },
      {
        "text": "El tamaño del terreno pudo influir en los kilos totales.",
        "tag": "inference",
        "reason": "Una superficie más extensa puede producir más kilos sin que aumente el rendimiento unitario."
      },
      {
        "text": "La cosecha mayor significa mejor rendimiento por área.",
        "tag": "unsupported",
        "reason": "Kilos totales no son kilos por metro cuadrado; el informe pide calcular este último."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-19",
    "passage": "Una investigación siguió a doscientas personas durante un año, pero cincuenta abandonaron las evaluaciones. Los autores compararon características iniciales de quienes siguieron y quienes no para evaluar un posible sesgo.",
    "claims": [
      {
        "text": "Los ausentes habrían mejorado exactamente igual.",
        "tag": "unsupported",
        "reason": "El texto no mide la evolución de quienes dejaron el seguimiento; no permite afirmar igualdad."
      },
      {
        "text": "Cincuenta personas abandonaron el seguimiento.",
        "tag": "explicit",
        "reason": "El seguimiento perdió cincuenta de las doscientas personas iniciales."
      },
      {
        "text": "El abandono podría alterar la composición final.",
        "tag": "inference",
        "reason": "Si quienes abandonaron difieren de quienes continuaron, la composición final y el resultado pueden cambiar."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-20",
    "passage": "Una ciudad amplió becas y modificó el calendario escolar durante el mismo período. La asistencia creció, pero el equipo investigador afirmó que no podía separar ambos efectos sin comparar grupos equivalentes.",
    "claims": [
      {
        "text": "Becas y calendario cambiaron simultáneamente.",
        "tag": "explicit",
        "reason": "Las dos medidas, becas y calendario, cambiaron en el mismo período."
      },
      {
        "text": "Ambas medidas podrían influir en la asistencia.",
        "tag": "inference",
        "reason": "Ambos cambios son explicaciones posibles de la asistencia; falta comparación equivalente para separarlos."
      },
      {
        "text": "Las becas fueron la causa única.",
        "tag": "unsupported",
        "reason": "El equipo afirma que no puede separar efectos, por lo que la exclusividad de becas no está demostrada."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-21",
    "passage": "Una revisión reunió investigaciones con dos instrumentos distintos para medir ansiedad. Antes de integrar cifras, analizó qué dimensiones capturaba cada escala y presentó por separado las que no eran comparables.",
    "claims": [
      {
        "text": "Las diferencias conceptuales podrían impedir una puntuación común.",
        "tag": "inference",
        "reason": "Si las escalas capturan dimensiones distintas, sumar sus puntuaciones puede carecer de significado común."
      },
      {
        "text": "Ambas escalas miden lo mismo por usar números.",
        "tag": "unsupported",
        "reason": "Usar números no garantiza medir el mismo concepto; el análisis separa las dimensiones no comparables."
      },
      {
        "text": "Se compararon dos instrumentos.",
        "tag": "explicit",
        "reason": "La revisión distingue dos instrumentos de medición de ansiedad."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-22",
    "passage": "Una municipalidad instaló sensores más sensibles y después registró más alertas ambientales. Los técnicos propusieron mediciones paralelas con equipos viejos para separar cambios reales de mayor capacidad de detección.",
    "claims": [
      {
        "text": "Toda alerta implica igual aumento real.",
        "tag": "unsupported",
        "reason": "El texto pide mediciones paralelas para distinguir frecuencia real y capacidad de detección."
      },
      {
        "text": "Se instalaron sensores más sensibles.",
        "tag": "explicit",
        "reason": "Se instalaron sensores más sensibles antes de registrar más alertas."
      },
      {
        "text": "Parte del aumento podría deberse al equipo nuevo.",
        "tag": "inference",
        "reason": "Una mayor sensibilidad puede detectar eventos antes ignorados, incluso sin igual aumento de sucesos reales."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-23",
    "passage": "Dos regiones tenían estructuras de edad diferentes y mostraron distintas tasas de enfermedad. Los analistas calcularon tasas ajustadas antes de comparar y señalaron que todavía faltaban factores por estudiar.",
    "claims": [
      {
        "text": "Las estructuras de edad eran diferentes.",
        "tag": "explicit",
        "reason": "Las regiones tienen estructuras de edad diferentes."
      },
      {
        "text": "El ajuste podría cambiar la comparación aparente.",
        "tag": "inference",
        "reason": "El ajuste cambia el peso de grupos etarios y puede modificar una comparación bruta."
      },
      {
        "text": "El ajuste elimina todo posible factor externo.",
        "tag": "unsupported",
        "reason": "Se mencionan factores aún sin estudiar; el ajuste no elimina todos los posibles confusores."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-24",
    "passage": "Un grupo excluyó observaciones extremas antes de calcular un promedio. Los revisores pidieron declarar cuántos registros se habían omitido y comparar el valor con el cálculo sobre todos los datos.",
    "claims": [
      {
        "text": "La exclusión pudo modificar la estimación.",
        "tag": "inference",
        "reason": "Quitar valores extremos puede desplazar el promedio según magnitud y dirección de esos valores."
      },
      {
        "text": "Eliminar extremos siempre mejora la representación.",
        "tag": "unsupported",
        "reason": "No se conoce si los registros son errores o valores válidos; excluirlos no garantiza mejor representación."
      },
      {
        "text": "Se solicitó calcular con la muestra completa.",
        "tag": "explicit",
        "reason": "Los revisores solicitaron contrastar con el cálculo de todos los registros."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-25",
    "passage": "Un reporte atribuyó ahorros monetarios a edificios modernizados, aunque también cambiaron tarifas y días de uso. La versión revisada separó precios, consumo físico y tiempo de funcionamiento.",
    "claims": [
      {
        "text": "La modernización explica todo el ahorro.",
        "tag": "unsupported",
        "reason": "La versión revisada separa tres factores; no atribuye todo el ahorro a edificios modernizados."
      },
      {
        "text": "Las tarifas cambiaron.",
        "tag": "explicit",
        "reason": "El reporte reconoce cambios en tarifas además de la modernización."
      },
      {
        "text": "El gasto puede bajar sin una reducción proporcional de consumo.",
        "tag": "inference",
        "reason": "El precio por unidad o los días de uso pueden reducir el gasto sin igual cambio en consumo físico."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-26",
    "passage": "Un historiador comparó una carta contemporánea a un conflicto y una entrevista realizada cuarenta años después. Describió el contexto de ambas y contrastó sus afirmaciones en archivos independientes.",
    "claims": [
      {
        "text": "La entrevista fue cuarenta años posterior.",
        "tag": "explicit",
        "reason": "La entrevista se realizó cuarenta años después del conflicto."
      },
      {
        "text": "Las dos fuentes podrían aportar datos diferentes.",
        "tag": "inference",
        "reason": "La carta próxima al hecho y el recuerdo posterior tienen contextos distintos y pueden aportar información complementaria."
      },
      {
        "text": "La carta es verdadera solo por su antigüedad.",
        "tag": "unsupported",
        "reason": "La antigüedad no establece veracidad; se requieren contexto y contraste independiente."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-27",
    "passage": "Un programa educativo produjo una mejora media, pero algunas escuelas no avanzaron. Los responsables informaron resultados por establecimiento y evitaron describir un beneficio universal.",
    "claims": [
      {
        "text": "El contexto escolar podría explicar parte de las diferencias.",
        "tag": "inference",
        "reason": "Las diferencias entre establecimientos permiten considerar contextos distintos, aunque el texto no identifica su causa."
      },
      {
        "text": "Todas las escuelas progresaron igual.",
        "tag": "unsupported",
        "reason": "Una mejora media junto a escuelas sin avance contradice un progreso idéntico y universal."
      },
      {
        "text": "Algunas escuelas no mejoraron.",
        "tag": "explicit",
        "reason": "Algunas escuelas no avanzaron pese a la mejora promedio."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-28",
    "passage": "Una investigación comparó hogares conectados con personas que usan internet diariamente. Sus autores explicaron que los indicadores tienen unidades y denominadores distintos, por lo que no podían sumarse directamente.",
    "claims": [
      {
        "text": "Ambos indicadores comparten denominador.",
        "tag": "unsupported",
        "reason": "Los autores dicen que los denominadores son distintos, no compartidos."
      },
      {
        "text": "Se midieron hogares y personas.",
        "tag": "explicit",
        "reason": "Se compararon hogares conectados y personas usuarias diarias."
      },
      {
        "text": "Una suma simple podría distorsionar el resultado.",
        "tag": "inference",
        "reason": "Sumar hogares y personas mezcla unidades y poblaciones de referencia, por lo que puede distorsionar el indicador."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-29",
    "passage": "Una encuesta preguntó por libros leídos por placer y otra incluyó tareas escolares obligatorias. Los investigadores señalaron que la diferencia de preguntas limitaba cualquier comparación de porcentajes.",
    "claims": [
      {
        "text": "Una encuesta incluyó lecturas obligatorias.",
        "tag": "explicit",
        "reason": "Una encuesta incluye lecturas obligatorias, a diferencia de la de placer."
      },
      {
        "text": "La redacción podría explicar parte de la divergencia.",
        "tag": "inference",
        "reason": "Cambiar qué lecturas se cuentan puede cambiar los porcentajes aun sin variación de conducta."
      },
      {
        "text": "Ambas preguntas miden exactamente lo mismo.",
        "tag": "unsupported",
        "reason": "Las preguntas tienen alcances distintos y los investigadores limitan la comparación."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-30",
    "passage": "Un estudio proyectó lluvia bajo tres escenarios de emisiones. Los autores distinguieron datos históricos de cifras futuras condicionadas y explicaron que los supuestos pueden cambiar las estimaciones.",
    "claims": [
      {
        "text": "Modificar supuestos podría alterar las proyecciones.",
        "tag": "inference",
        "reason": "Cambiar supuestos de un escenario puede cambiar las estimaciones condicionadas."
      },
      {
        "text": "Se registró la lluvia futura directamente.",
        "tag": "unsupported",
        "reason": "La lluvia futura se proyecta; no se registró directamente como un dato histórico."
      },
      {
        "text": "Se plantearon tres escenarios.",
        "tag": "explicit",
        "reason": "Se proyectó lluvia en tres escenarios de emisiones."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-31",
    "passage": "Un archivo recibió un documento firmado y un resumen sin autor. Los investigadores contrastaron ambos con registros independientes y explicaron que la autoría es relevante para interpretar el contexto.",
    "claims": [
      {
        "text": "El documento anónimo es falso por definición.",
        "tag": "unsupported",
        "reason": "El anonimato limita la evaluación; no prueba falsedad automática."
      },
      {
        "text": "Uno de los documentos no tenía autor.",
        "tag": "explicit",
        "reason": "El resumen carecía de autor, según la primera oración."
      },
      {
        "text": "La falta de autoría podría dificultar evaluar su contexto.",
        "tag": "inference",
        "reason": "Sin autoría resulta más difícil situar procedencia, propósito y contexto de una fuente."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-32",
    "passage": "Una evaluación observó una mejora media y diferencias fuertes entre participantes. Los autores añadieron resultados individuales y por subgrupo para no presentar el promedio como un cambio uniforme.",
    "claims": [
      {
        "text": "Se mostraron resultados por subgrupo.",
        "tag": "explicit",
        "reason": "Los autores añadieron resultados individuales y por subgrupo."
      },
      {
        "text": "Los resultados individuales podrían diferir de la media.",
        "tag": "inference",
        "reason": "Una media resume valores diversos y puede diferir de la evolución de un individuo."
      },
      {
        "text": "Todos mejoraron exactamente lo mismo.",
        "tag": "unsupported",
        "reason": "El texto indica diferencias fuertes; no sostiene una mejora idéntica."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-33",
    "passage": "Un estudio sobre transporte reunió entrevistas y conteos de pasajeros. Sus autores explicaron que los relatos aportan experiencias, pero no constituyen automáticamente una muestra probabilística.",
    "claims": [
      {
        "text": "Ambos tipos de datos podrían complementarse.",
        "tag": "inference",
        "reason": "Los relatos aportan experiencia y los conteos aportan cantidades; pueden complementar sus alcances."
      },
      {
        "text": "Las entrevistas miden sin sesgo a toda la ciudad.",
        "tag": "unsupported",
        "reason": "Los autores niegan que las entrevistas sean automáticamente una muestra probabilística."
      },
      {
        "text": "Se utilizaron entrevistas y conteos.",
        "tag": "explicit",
        "reason": "Se reunieron entrevistas y conteos de pasajeros."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-34",
    "passage": "Un centro redujo el gasto educativo mientras disminuía la matrícula y cambiaba de proveedor. El análisis decidió calcular gasto por estudiante antes de concluir que existía una mejora de eficiencia.",
    "claims": [
      {
        "text": "La reducción demuestra eficiencia por sí sola.",
        "tag": "unsupported",
        "reason": "El informe pide calcular gasto unitario antes de concluir eficiencia; el total no basta."
      },
      {
        "text": "La matrícula disminuyó.",
        "tag": "explicit",
        "reason": "La matrícula disminuyó durante el período de menor gasto."
      },
      {
        "text": "El gasto total podría bajar sin mejorar el gasto unitario.",
        "tag": "inference",
        "reason": "Con menos estudiantes, el gasto total puede caer sin que el gasto por estudiante mejore."
      }
    ]
  },
  {
    "id": "reading-main-detective-v1-avanzado-35",
    "passage": "Una ciudad recibió más avisos tras abrir una línea de reportes y atravesar semanas lluviosas. Los técnicos buscaron comprobar incidentes reales antes de identificar tendencias y causas.",
    "claims": [
      {
        "text": "Los avisos aumentaron tras abrir la línea.",
        "tag": "explicit",
        "reason": "Se recibieron más avisos después de habilitar la línea de reportes."
      },
      {
        "text": "Las alertas podrían reflejar más sucesos o mejor detección.",
        "tag": "inference",
        "reason": "La nueva línea puede mejorar detección y las lluvias pueden aumentar eventos; no se separan ambos efectos."
      },
      {
        "text": "Cada alerta fue causada por una sola construcción.",
        "tag": "unsupported",
        "reason": "Los técnicos todavía buscan confirmar incidentes y causas; no se identificó una construcción única."
      }
    ]
  },
  {
    "id": "reading-principiante-0-0--clasificar",
    "passage": "La biblioteca del barrio ampliará su horario de dos a cinco tardes a partir del lunes. Un grupo de voluntarios ayudará a ordenar libros, pero el préstamo seguirá a cargo de la bibliotecaria. El aviso informa que el nuevo horario facilitará las visitas de estudiantes. En otra nota, varios vecinos solicitaron más mesas de lectura; aún no hay una decisión sobre esa petición. Un cartel resumió el propósito así: «abrió una puerta al conocimiento».",
    "claims": [
      {
        "text": "La biblioteca amplía de dos a cinco tardes su horario.",
        "tag": "explicit",
        "reason": "El aviso anuncia el paso de dos a cinco tardes desde el lunes."
      },
      {
        "text": "Más estudiantes podrán visitar la biblioteca si aprovechan el horario.",
        "tag": "inference",
        "reason": "Más horarios pueden facilitar visitas estudiantiles si se usan, pero no hay un conteo de visitas futuras."
      },
      {
        "text": "La biblioteca ya compró mesas nuevas.",
        "tag": "unsupported",
        "reason": "Los vecinos solicitaron mesas y todavía no hay decisión; no se registra una compra."
      }
    ]
  },
  {
    "id": "reading-principiante-1-0--clasificar",
    "passage": "Tres grupos de estudiantes sembraron frijoles en macetas similares. Durante cuatro semanas registraron altura y cantidad de agua. Los docentes pidieron usar la misma tierra. El informe final menciona que algunas macetas recibieron más sol, por lo que las diferencias no permiten atribuir el crecimiento únicamente al riego. Otro equipo propuso repetir el experimento con la misma exposición a luz. La docente escribió que esta actividad «sembraron curiosidad» entre los estudiantes.",
    "claims": [
      {
        "text": "Las macetas recibieron distinta cantidad de sol.",
        "tag": "explicit",
        "reason": "El informe dice que algunas macetas recibieron más sol."
      },
      {
        "text": "La luz podría influir en los resultados de crecimiento.",
        "tag": "inference",
        "reason": "La exposición desigual permite considerar la luz como variable alternativa al riego; no prueba su efecto aislado."
      },
      {
        "text": "El grupo con más agua creció necesariamente el doble.",
        "tag": "unsupported",
        "reason": "No se informa el doble de crecimiento; además el ensayo no aisló el riego."
      }
    ]
  },
  {
    "id": "reading-principiante-2-0--clasificar",
    "passage": "La feria de ciencias abrió el viernes con puestos de física, biología y reciclaje. La organización informó que el puesto de reciclaje recibió 60 visitas y el de biología 45. No publicó el registro de física. Un estudiante escribió que todas las actividades fueron interesantes, una apreciación personal. El boletín escolar señaló que falta reunir los registros para calcular la asistencia total. Una reseña destacó que «los experimentos encendieron preguntas» entre los visitantes.",
    "claims": [
      {
        "text": "Reciclaje registró 60 visitas y biología 45.",
        "tag": "explicit",
        "reason": "El boletín reporta 60 visitas al puesto de reciclaje y 45 al de biología."
      },
      {
        "text": "Reciclaje recibió al menos 15 visitas más que biología.",
        "tag": "inference",
        "reason": "La diferencia se obtiene de los dos conteos, 60 menos 45 igual a 15; no está formulada literalmente."
      },
      {
        "text": "La feria recibió exactamente 105 visitantes únicos.",
        "tag": "unsupported",
        "reason": "105 suma dos puestos, pero falta física y visitas no equivale a visitantes únicos."
      }
    ]
  },
  {
    "id": "reading-intermedio-3-0--clasificar",
    "passage": "Dos centros incorporaron clubes voluntarios de lectura. En el centro A, el promedio pasó de 60 a 72 puntos; en B, de 64 a 70. Los profesores aplicaron instrumentos distintos y no se asignaron participantes al azar. Un comunicado celebró las mejoras, mientras un informe técnico advirtió que los datos no establecen la causa exclusiva de los cambios. Tampoco se reportaron tasas de abandono. Los investigadores explicaron que «las cifras abrieron una ventana» para observar cambios.",
    "claims": [
      {
        "text": "El promedio del centro A pasó de 60 a 72 y el de B de 64 a 70.",
        "tag": "explicit",
        "reason": "Se declaran las medias 60 a 72 y 64 a 70 en cada centro."
      },
      {
        "text": "El centro A registró una mejora absoluta mayor, pero no necesariamente comparable en una misma escala.",
        "tag": "inference",
        "reason": "El cambio aritmético es 12 frente a 6, pero instrumentos distintos impiden inferir equivalencia de escalas."
      },
      {
        "text": "Los clubes causaron por sí solos todas las mejoras.",
        "tag": "unsupported",
        "reason": "No hubo asignación aleatoria, se usaron instrumentos distintos y faltan abandonos; no se aísla causalidad."
      }
    ]
  },
  {
    "id": "reading-intermedio-4-0--clasificar",
    "passage": "Una municipalidad registró consumos de agua antes y después de instalar dispositivos ahorradores. Norte pasó de 100 a 85 unidades, Centro de 80 a 72 y Sur de 120 a 114. Durante el período también hubo campañas de sensibilización y cambios en el clima. El titular de prensa afirmó que los dispositivos solucionaron el desperdicio; el informe técnico pidió observar varios meses para separar factores. La campaña celebró que «el ahorro echó raíces» en los hábitos de consumo.",
    "claims": [
      {
        "text": "Norte pasó de 100 a 85, Centro de 80 a 72 y Sur de 120 a 114.",
        "tag": "explicit",
        "reason": "El registro proporciona las tres parejas de consumos antes y después."
      },
      {
        "text": "Los dispositivos pueden haber contribuido, pero no se aisló su efecto.",
        "tag": "inference",
        "reason": "Dispositivos, campañas y clima coincidieron; los autores piden separar sus efectos."
      },
      {
        "text": "En los tres sectores el consumo se redujo exactamente un 15 %.",
        "tag": "unsupported",
        "reason": "Las reducciones son 15%, 10% y 5%, no 15% en los tres sectores."
      }
    ]
  },
  {
    "id": "reading-intermedio-5-0--clasificar",
    "passage": "Un museo recopiló fotografías, testimonios y documentos sobre una celebración histórica. Dos relatos orales situaban el acontecimiento en fechas diferentes. La curadora explicó que una discrepancia no significa que ambos testimonios carezcan de valor: hace falta comparar registros cercanos a los hechos. Una reseña del museo destacó la diversidad de memorias; una columna de opinión sostuvo que solo un relato podía aceptarse sin discusión. La curadora señaló que «las fotografías dieron voz al pasado» de la comunidad.",
    "claims": [
      {
        "text": "Dos testimonios discrepan en la fecha del mismo acontecimiento.",
        "tag": "explicit",
        "reason": "Dos relatos sitúan el acontecimiento en fechas distintas."
      },
      {
        "text": "Contrastar documentos de época puede ayudar a aclarar la diferencia.",
        "tag": "inference",
        "reason": "Contrastar registros próximos al hecho puede ayudar a aclarar la discrepancia, no garantiza resolverla."
      },
      {
        "text": "El museo ya demostró que uno de los testimonios era inventado.",
        "tag": "unsupported",
        "reason": "La curadora reconoce que la discrepancia no elimina valor testimonial; no se demuestra invención."
      }
    ]
  },
  {
    "id": "reading-avanzado-6-0--clasificar",
    "passage": "En una investigación con 240 estudiantes, quienes eligieron tutorías voluntarias promediaban 75 puntos al inicio y 81 al final. Quienes no asistieron pasaron de 71 a 74. El equipo publicó las medias y reconoció que los grupos diferían antes de la intervención. Tampoco se midieron todas las condiciones de estudio doméstico. Un boletín atribuyó los ocho puntos de diferencia final exclusivamente a las tutorías; los autores del estudio rechazaron esa conclusión causal. Un comentario crítico advirtió que «la cifra final proyectó una sombra» sobre las diferencias iniciales. El informe llamó confusores a las condiciones previas que podían distorsionar la estimación.",
    "claims": [
      {
        "text": "El grupo con tutorías pasó de 75 a 81 puntos y el otro de 71 a 74.",
        "tag": "explicit",
        "reason": "Se publican las medias iniciales y finales de ambos grupos."
      },
      {
        "text": "La diferencia de cambios es de 3 puntos, aunque no basta para estimar un efecto causal sin controlar confusores.",
        "tag": "inference",
        "reason": "Los cambios son 6 y 3, diferencia de 3; el sesgo de selección y confusores impiden atribución causal directa."
      },
      {
        "text": "Las tutorías explican necesariamente los ocho puntos de diferencia final.",
        "tag": "unsupported",
        "reason": "Las medias finales 81 y 74 difieren en siete, no ocho como dice el boletín. Tampoco se controlaron todas las condiciones previas, por lo que no se puede atribuir toda la diferencia a tutorías.",
        "replacement": "Las tutorías explican necesariamente toda la diferencia final de medias."
      }
    ]
  },
  {
    "id": "reading-avanzado-7-0--clasificar",
    "passage": "Un municipio costero registró más avisos de inundación tras ampliar el sistema de alertas. También aumentaron viviendas cerca de la desembocadura y hubo años con lluvias intensas. El equipo técnico advirtió que un incremento de avisos no demuestra por sí solo un aumento equivalente de inundaciones reales. Solicitó series históricas con definiciones comparables. Un editorial interpretó cada aviso adicional como prueba directa de que toda la expansión urbana causaba nuevas inundaciones. El equipo indicó que «el registro iluminó zonas ciegas» y recordó que la incidencia real todavía debía estudiarse.",
    "claims": [
      {
        "text": "El número de avisos aumentó después de ampliar el sistema de alertas.",
        "tag": "explicit",
        "reason": "El pasaje registra aumento de avisos tras ampliar alertas."
      },
      {
        "text": "Parte del aumento puede deberse a mejor detección, a más eventos reales o a ambos.",
        "tag": "inference",
        "reason": "Más detección y más sucesos son hipótesis compatibles; faltan series con definiciones comparables."
      },
      {
        "text": "Cada aviso adicional demuestra una inundación causada exclusivamente por nuevas viviendas.",
        "tag": "unsupported",
        "reason": "Aviso no equivale a inundación confirmada y hay lluvias y otros factores; no hay causa urbana exclusiva."
      }
    ]
  },
  {
    "id": "reading-avanzado-8-0--clasificar",
    "passage": "Un equipo analizó un decreto redactado el año de un suceso, una entrevista tomada cuarenta años después y un resumen anónimo sin fecha. El decreto aporta proximidad temporal, pero puede reflejar los intereses institucionales del autor. La entrevista conserva memorias personales, susceptibles de reelaboración. El resumen carece de datos para verificar procedencia. En su informe, los investigadores no eligieron automáticamente la fuente más antigua: contrastaron detalles con registros independientes. La curadora señaló que «el documento habló desde su época» y por ello debía situarse en contexto.",
    "claims": [
      {
        "text": "Se examinaron un decreto, una entrevista tardía y un resumen sin autor ni fecha.",
        "tag": "explicit",
        "reason": "Se contrastan decreto de la época, entrevista cuarenta años después y resumen anónimo sin fecha."
      },
      {
        "text": "La combinación de procedencia y contraste independiente ofrece más rigor que elegir solo por antigüedad.",
        "tag": "inference",
        "reason": "Evaluar contexto, procedencia y registros externos permite contrastar los límites de cada fuente."
      },
      {
        "text": "El resumen anónimo es la fuente más confiable porque no revela su autor.",
        "tag": "unsupported",
        "reason": "El anonimato impide verificar procedencia; no garantiza confiabilidad ni prioridad."
      }
    ]
  }
];
const byId=new Map(reviews.map(r=>[r.id,r]));
export function repairMainIdeaClassificationR188(q:ReadingItem):ReadingItem{
 const r=byId.get(q.id);if(!r)return q;
 if(q.subtopic!=='Idea principal'||q.passage!==r.passage||!('claims' in q)||q.claims.length!==3)throw Error('R188 predecessor scope '+q.id);
 const claims=q.claims.map(c=>{const v=r.claims.find(x=>x.text===c.text&&x.tag===c.tag);if(!v)throw Error('R188 predecessor claim '+q.id);return {...c,text:v.replacement??c.text,explanation:v.reason};});
 return {...q,claims};
}
export function mainIdeaClassificationR188(level:Level):ReadingItem[]{
 const old=readingPool(level,'Idea principal','clasificar'),base=old.filter(q=>!q.id.startsWith('m2-reading-')&&!q.id.startsWith('m3-reading-')).map(repairMainIdeaClassificationR188);
 const m2=m2ReadingPool(level,'Idea principal','clasificar',base),m3=m3ReadingPool(level,'Idea principal','clasificar',[...base,...m2]),out=[...base,...m2,...m3];
 if(out.length!==old.length||out.some((q,i)=>q.id!==old[i].id))throw Error('R188 identity drift');
 return out;
}
