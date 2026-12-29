import type {ReadingItem,ReadingChallenge} from './reading';
import type {Mode,Level} from './grammar';
import {inferenceContrast} from './inference-contrast';

// Límites de la evidencia para las 45 lecturas originales de Clasificar.
const limits=`
Con más tardes disponibles es más fácil acudir. Pedir mesas no equivale a comprarlas.
La exposición al sol varió. No se informa una proporción entre agua y crecimiento.
La diferencia es 60 menos 45. Falta el registro de física para conocer el total.
El aviso ayuda a localizar la caja. El plazo de custodia no acredita devoluciones.
La petición de los vecinos explica que se valore otra función. Falta confirmar el presupuesto.
Las ventas pueden orientar la producción. Los compradores no representan a todo el barrio.
El mapa permite ubicar daños. Fotografiar las señales no las repara.
Entregar semillas no garantiza cosechas. Una visita permitiría observar los brotes.
Las nubes impidieron la observación. Otra fecha daría una oportunidad si mejora el tiempo.
Una advertencia permite evitar el daño. El aviso vecinal no acredita una inspección oficial.
Las ganancias son doce y seis puntos. Los instrumentos distintos impiden atribuir la diferencia al club.
La caída del consumo coincide con la instalación. La coincidencia no aísla el efecto.
Las fechas discrepan. Un documento fechado puede aclararlas sin suponer engaño.
El criterio de registro cambió. Atribuir todo el aumento al horario ignora ese cambio.
Una persona puede visitar dos puestos. Sumar visitas no cuenta personas distintas.
Una parcela mayor puede producir más aunque el rendimiento por área sea igual.
Una encuesta de participación voluntaria puede omitir a usuarios que sí pasan por las paradas.
Cambiar el ángulo altera la apariencia. La fotografía por sí sola no mide el ancho de la vía.
La estación y el carril pudieron influir a la vez. Los viajes no aíslan una sola medida.
Con menos días de servicio puede bajar el gasto total sin que baje el coste por comida.
Dos fechas incompatibles requieren otra referencia. Las actas permiten cotejar ambas versiones.
Las reseñas valoran dimensiones distintas. Que una destaque algo no invalida la otra.
La mayor sensibilidad permite detectar sucesos antes inadvertidos. Alerta y suceso nuevo no son equivalentes.
Los colegios miden cosas diferentes. Una unidad compartida permitiría comparar los registros.
La espera se suma al viaje. Un trayecto breve puede tener una espera larga.
Hay que restar los cambios de ambos grupos. La elección voluntaria impide aislar la tutoría.
Se amplió la detección y pudo cambiar la frecuencia real. Un aviso adicional no distingue esas causas.
Identificar el origen y contrastar fuentes permite valorar un relato sin privilegiar un resumen anónimo.
Los niveles iniciales ya eran diferentes. Comparar solo el resultado final confunde partida y avance.
Las definiciones distintas cambian quién entra en cada tasa. Hay que unificar los criterios.
Un enlace voluntario selecciona a quienes deciden responder. Un número alto no corrige ese sesgo.
La composición de las regiones modifica las tasas brutas. Ajustar puede cambiar la comparación.
Los métodos distintos afectan los resultados. La heterogeneidad no demuestra una tendencia uniforme.
Al cambiar de instrumento puede variar la escala. Conviene calibrar antes de interpretar el salto.
Si las personas que salen difieren de las demás, el grupo final puede dejar de ser representativo.
Una carta sin autor requiere contexto. Las actas ofrecen contraste y el anonimato no prueba falsedad.
La dificultad de traslado puede modificar el acceso. La media no describe cada zona.
Con tarifas menores y cierres puede bajar el gasto sin mejorar la eficiencia.
La pregunta condiciona las respuestas. Comparar redacciones distintas no aísla un cambio de opinión.
Cada escenario depende de sus supuestos. Una proyección no garantiza la cosecha futura.
Una media combina trayectorias distintas. Las mejoras de unos pueden compensar pérdidas de otros.
Las muestras no cubren la noche. Otra franja horaria puede revelar patrones diferentes.
Faltan mediciones para valorar todos los efectos. Una ampliación por etapas permitiría recogerlas.
Las versiones pueden cotejarse con evidencia externa. La antigüedad no garantiza exactitud.
Las obras son una explicación posible de los retrasos. La coincidencia no descarta otras condiciones.
`.trim().split('\n');

// Conclusión defendible y extrapolación competidora por lectura de Construir.
const endings=`
El horario facilita visitas sin asegurar asistencia|La ampliación confirma que ya llegaron las mesas
La luz puede explicar diferencias de crecimiento|El agua explica por sí sola la diferencia observada
El registro faltante impide cerrar el total|La suma de dos puestos representa toda la feria
El cambio de luz pudo favorecer el uso de la mesa|La lámpara era la única razón para evitar la mesa
La reparación pudo favorecer el uso durante el festival|El banco tendrá la misma ocupación después del festival
Los dibujos pudieron despertar interés|La pausa demuestra que aprobaron cada dibujo
Las ramas y las visitas sugieren un posible nido|Los cantos confirman que ya nacieron polluelos
Ajustar el reloj pudo reducir la confusión|Se comprobó que todos llegaron a tiempo
Las cantidades finales sugieren una posible preferencia|Quedaron menos mandarinas porque todos las prefieren
Los toldos pudieron atraer a quienes buscaban refugio|Los compradores eligieron esos puestos por su mercancía
La diferencia en los avances no aísla el efecto de los clubes|El mayor avance demuestra que el club de A es mejor
El cambio de consumo es compatible con un efecto de los dispositivos|Las reducciones miden exactamente el efecto de los dispositivos
La fecha requiere cotejar testimonios con documentos|La fotografía confirma que uno de los testigos mintió
El acceso a internet y los materiales pudieron influir|El aumento se debe únicamente a la conexión
El desvío pudo llevar más clientes a esa calle|Los comercios conservarán esas visitas tras las obras
La perspectiva puede explicar la diferencia aparente|La imagen con más árboles prueba una nueva siembra
Las opiniones de las familias ausentes podrían diferir|La reunión representa por igual a todas las familias
Los promedios por alumno pueden diferir aunque los totales se parezcan|El total similar asegura el mismo promedio individual
La limpieza y la lluvia deben evaluarse por separado|El descenso mide únicamente el efecto de la jornada
Las ventas pudieron responder a varias medidas simultáneas|Las ventas adicionales proceden solo del festival
El horario y la conexión virtual pudieron facilitar la asistencia|La mejora se debe exclusivamente al nuevo horario
Las actas podrían resolver la discrepancia entre fechas|La primera fecha publicada es necesariamente correcta
La luz y el espacio pueden influir en el crecimiento|La ubicación junto a la ventana explica toda la ventaja
La cancha y el monitor pudieron incentivar los préstamos|La contratación del monitor explica por sí sola la demanda
La luz y los nutrientes pueden afectar a las algas|La diferencia se debe únicamente a la luz
La selección voluntaria limita la interpretación causal|La diferencia final mide el efecto neto de la tutoría
La vigilancia y la exposición pudieron variar a la vez|El aumento de avisos mide exactamente las inundaciones
La proximidad temporal debe ponderarse junto con la procedencia|El resumen sin fecha ofrece la versión más fiable
La detección pudo crecer sin un aumento proporcional de residuos|Cada reporte adicional corresponde a más residuos
El abandono limita la generalización de la mejora|Los ochenta ausentes habrían mejorado en igual medida
Ajustar por edad podría modificar la brecha|La tasa bruta identifica el departamento con peor atención
Los cambios conjuntos impiden aislar una intervención|Las notas miden únicamente la ampliación de jornada
Las escalas requieren equivalencia antes de integrar puntuaciones|El nombre común basta para sumar los puntajes
Las unidades distintas impiden comparar directamente|Cada tarjeta corresponde exactamente a un viaje
La lluvia y la sensibilidad pueden afectar al registro|Toda alerta adicional refleja una crecida nueva
La distancia temporal puede explicar parte del desacuerdo|El registro judicial invalida todos los recuerdos
El transporte puede limitar beneficios en áreas rurales|La media garantiza ventajas iguales en ambas zonas
Las tarifas y los cierres pueden reducir el gasto sin mayor eficiencia|La factura más baja demuestra una mejora de eficiencia
La selección de una sola revista puede sesgar el balance|La revista recoge todos los resultados disponibles
El formato puede explicar parte de la variación|Las notas reflejan únicamente una diferencia de aprendizaje
Los usuarios entrevistados no representan necesariamente a los demás|Las cuarenta familias representan a toda la comunidad
Las proyecciones dependen de las condiciones de cada escenario|El escenario más favorable anticipa el resultado seguro
La mejora media puede ocultar retrocesos locales|La mejora general confirma avances en cada escuela
Consultar el original permitiría comprobar la atribución|El comentario posterior basta para confirmar la autoría
El nuevo criterio puede alterar el recuento sin un cambio equivalente de uso|El aumento registrado mide exactamente la participación real
`.trim().split('\n').map(s=>s.split('|'));

type Row=ReadingChallenge & {sourceIds?:string[]};
export function deliverInference(level:Level,mode:Mode,rows:ReadingItem[]):ReadingItem[]{
 const seed=rows as Row[];
 const first={principiante:0,intermedio:10,avanzado:25}[level];
 const base=seed.filter(q=>!q.sourceIds);
 return seed.map(q=>{
  const refs=(q.sourceIds??[q.id]).map(id=>base.find(b=>b.id===id)!);
  const at=(r:Row)=>first+base.indexOf(r);
  if(mode==='quiz'){
   const x=inferenceContrast(q) as Row;
   return refs.length===1?x:{...q,sourceContrast:{options:x.options,explanation:x.explanation}};
  }
  if(mode==='clasificar'){
   const claims=q.claims.map(c=>{
    const ref=refs.find(b=>b.claims.some(a=>c.text.endsWith(a.text)));
    if(!ref)throw Error(q.id+' · fuente sin identificar');
    return {...c,explanation:limits[at(ref)]+' '+c.explanation};
   });
   return {...q,claims};
  }
  const last=refs.at(-1)!;
  const [end,distractor]=endings[at(last)];
  const parts:[string,string,string]=[refs[0].order.parts[0],(refs[1]??last).order.parts[1],end];
  const sequence=refs.length===1?'el dato inicial y el indicio relacionado':refs.length===2?'el dato de A y el indicio de B':'el dato de A y el indicio de B';
  const hint='Ordena '+sequence+'. Cierra con una conclusión sobre '+(refs.length===3?'C':refs.length===2?'B':'el caso')+' que respete la evidencia.';
  const explanation='La secuencia solicitada es «'+parts.join('» → «')+'». La última lectura permite esa conclusión, pero no basta para sostener «'+distractor+'».';
  return {...q,order:{parts,distractor,hint,explanation}};
 });
}
