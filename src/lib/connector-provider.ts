import type {Level,Mode} from './grammar';
import type {WritingItem} from './writing';

// Each row contrasts a foreseeable effect with an outcome that defies it.
const contexts=`
el taller de carpintería|se averió la sierra|se aplazó el corte de tablas|el equipo terminó los muebles a tiempo|tablas cortadas
la radio escolar|se dañó la antena|se suspendió la transmisión|el programa salió al aire a la hora prevista|emisiones
el mercado|se cerró el acceso sur|se desvió la entrada de camiones|los camiones mantuvieron su ruta habitual|entregas
la huerta|se obstruyó la tubería|se interrumpió el riego|el agua llegó a todas las parcelas|plantas cosechadas
el teatro|se agotaron las entradas|se cerró la taquilla|la taquilla siguió abierta para atender consultas|funciones
la biblioteca|se cortó la electricidad|se apagaron las computadoras|las computadoras siguieron encendidas con baterías|consultas
la panadería|se retrasó la harina|se pospuso la primera hornada|el primer lote salió a la hora de siempre|piezas vendidas
el vivero|bajó la temperatura|se protegieron los brotes del frío|los brotes resistieron sin protección|semillas germinadas
la imprenta|se agotó la tinta azul|se detuvo la impresión a color|la impresión a color continuó con otro equipo|copias
el barrio|creció el río|se cerró el paso por el puente|el puente permaneció abierto tras la inspección|visitas
el museo|llegaron dos colecciones nuevas|se habilitó otra sala para exhibirlas|no se abrió ninguna sala adicional|exposiciones
la clínica veterinaria|se canceló la jornada de campo|se reprogramaron las visitas|se mantuvo la agenda de visitas con otro equipo|consultas
el puerto|la niebla redujo la visibilidad|se retrasó la salida del barco|el barco salió puntualmente|salidas
la escuela|se inundó el patio|se trasladó el recreo al salón|el recreo se celebró en el patio tras el drenaje|actividades
el campamento|se anunció una tormenta|se canceló la caminata|la caminata se mantuvo tras despejarse el cielo|excursiones
el archivo|se digitalizaron las actas|se habilitó la consulta en línea|las actas solo pudieron consultarse en papel|actas revisadas
el comedor|aumentó la matrícula|se prepararon más raciones|se mantuvo la cantidad habitual de raciones|raciones servidas
la terminal|se cerró una carretera|se alteraron los itinerarios|se mantuvieron todos los itinerarios|llegadas
el auditorio|falló el micrófono|se interrumpió la charla|la charla prosiguió sin interrupción|charlas
la granja|se rompió la cerca|se escaparon varias ovejas|ninguna oveja salió del corral|inspecciones
el observatorio|las nubes cubrieron el cielo|se suspendió la observación de estrellas|la observación siguió por medio de un telescopio remoto|observaciones
el club de ajedrez|se inscribieron más parejas|se añadieron mesas al torneo|bastaron las mesas disponibles|partidas
la estación|se averió el tren|se canceló el recorrido|el servicio se mantuvo con un tren de reserva|salidas
el festival|la lluvia mojó el escenario|se retrasó el concierto|el concierto comenzó puntualmente bajo techo|presentaciones
la editorial|se detectó un error en la portada|se corrigió el diseño|la portada se publicó sin cambios|ediciones
la cafetería|se agotó el café molido|se suspendió la venta de café|la venta continuó gracias al molino de reserva|tazas vendidas
la laguna|descendió el nivel del agua|se restringió la navegación|la navegación siguió sin restricciones|travesías
el taller de costura|se rompió una aguja|se detuvo la máquina|la producción continuó con otra máquina|prendas
la sala de lectura|se instalaron nuevas lámparas|mejoró la iluminación|la iluminación siguió siendo insuficiente|lecturas
el acuario|se ensució el filtro|se redujo el caudal|el caudal se mantuvo estable|revisiones
el parque|se podaron los árboles del sendero|se despejó el camino|el camino siguió bloqueado por ramas|caminatas
el centro cultural|aumentó la demanda de cursos|se abrieron dos grupos más|no se abrió ningún grupo nuevo|inscripciones
la ludoteca|se perdieron varias piezas|se retiró el rompecabezas|el rompecabezas siguió disponible con piezas sustitutas|sesiones
el estacionamiento|se llenaron todas las plazas|se cerró el ingreso de vehículos|se habilitó el anexo y siguieron entrando vehículos|entradas
el gimnasio|se dañó el piso de madera|se suspendieron los entrenamientos|los entrenamientos continuaron en la cancha exterior|prácticas
el conservatorio|se enfermó la directora|se aplazó el ensayo|el ensayo tuvo lugar bajo otra dirección|audiciones
la feria científica|se duplicó la inscripción|se amplió el área de exhibición|todas las propuestas cupieron en el espacio original|demostraciones
el refugio|llegaron más animales|se adaptó una sala adicional|quedaron plazas libres en la sala original|adopciones
la cooperativa|se redujo el costo del transporte|disminuyó el precio de los envíos|el precio de los envíos se mantuvo igual|ventas
la piscina|se averió la bomba|se interrumpió la circulación del agua|la circulación continuó con una bomba auxiliar|clases
el centro de reciclaje|se instaló una prensa|disminuyó el volumen de las pacas|el volumen de las pacas no cambió|pacas
la orquesta|faltaron dos violinistas|se modificó el programa|el programa se interpretó completo con suplentes|obras
el polideportivo|se apagaron los reflectores|se detuvo el partido|el partido continuó con luz natural|competencias
la oficina de correos|se acumuló la correspondencia|se organizó un turno extraordinario|se resolvió el atraso sin turnos adicionales|cartas
el molino|se secó el canal|se detuvo la rueda hidráulica|la producción se mantuvo mediante un motor eléctrico|cargas
el taller de cerámica|se agrietó el horno|se suspendió la cocción|la cocción continuó en un horno prestado|vasijas
el laboratorio de idiomas|se actualizaron los equipos|mejoró la calidad del sonido|persistieron los problemas de sonido|grabaciones
la escuela de danza|se redujo el espacio disponible|se dividió el grupo en dos turnos|el grupo siguió practicando en un solo turno|coreografías
el semillero|faltó agua durante una semana|se marchitaron los brotes|los brotes se conservaron gracias a la humedad del suelo|plantas
el cine|se dañó el proyector|se interrumpió la película|la película continuó sin pausa con un equipo auxiliar|proyecciones
`.trim().split('\n').map(s=>s.split('|'));
const links=['por eso','sin embargo','además','por ejemplo'];
const explanations=[
 'La segunda proposición presenta una consecuencia de la primera.',
 'El resultado contradice la expectativa que genera la primera proposición.',
 'Se suma otro dato independiente, sin atribuir causalidad ni oposición.',
 'La segunda proposición concreta un caso de la categoría anterior.',
];
const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
function mix(options:string[],id:string){
 const result=options.slice();
 let h=17;
 for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
 for(let n=3;n>0;n--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=Math.floor(h/4294967296*(n+1));[result[n],result[j]]=[result[j]!,result[n]!]}
 return result as [string,string,string,string];
}
export function editConnectors(rows:WritingItem[],level:Level,mode:Mode):WritingItem[]{
 const offset=level==='principiante'?0:level==='intermedio'?30:80;
 return rows.map((old,i):WritingItem=>{
  const n=offset+i, k=Math.floor(n/50), j=n%50;
  const [place,cause,effect,surprise,unit]=contexts[j]! as [string,string,string,string,string];
  const {id,subtopic}=old;
  const common={id,level,subtopic:'Conectores' as const,reviewStatus:'editorial-draft' as const,
   ...('sourceIds' in old?{sourceIds:old.sourceIds}:{})};
  if(subtopic!=='Conectores')throw Error(id);
  const a=11+j+k*8, b=a+2+(j%7);
  if(mode==='construir'){
   const steps:[string,string,string]=k===0?
    ['En '+place+' se registró un incidente.','En concreto, '+cause+'.','A raíz de ese hecho, '+effect+'.']:
    k===1?['En '+place+' se esperaba que aumentara el número de '+unit+'.','Pese a esa previsión, la cifra bajó de '+b+' a '+a+'.','Por tanto, esa caída de '+(b-a)+' obliga a revisar el pronóstico.']:
    ['El informe sobre '+place+' solo cubre el primer trimestre.','En ese periodo se registraron '+b+' '+unit+'.','Sin embargo, esa cifra no permite determinar el total anual.'];
   const why=['El incidente necesita una presentación antes de concretarlo. El efecto depende del hecho ya identificado.',
    'La previsión precede al contraste. La caída se calcula con las dos cantidades antes de extraer una conclusión.',
    'El periodo da sentido al recuento. La reserva exige que ya se haya presentado la cifra.'][k]!;
   return {...common,steps,hint:'Reconstruye el párrafo atendiendo a los enlaces y a sus antecedentes.',explanation:why+' '+steps.join(' ')};
  }
  let left:string,right:string,key:number,reason:string;
  if(mode==='quiz'){
   key=(j+k)%4;
   [left,right,reason]=[
    ['En '+place+', '+cause,effect,'El hecho «'+cause+'» explica el resultado «'+effect+'».'],
    ['En '+place+', '+cause,surprise,'Resultaba previsible que el incidente alterara la actividad. El segundo hecho se aparta de esa previsión.'],
    ['El informe sobre '+place+' incluye el total de '+unit,'también recoge opiniones de los participantes','El recuento y las opiniones son aportes distintos que se acumulan.'],
    ['En '+place+' se documentaron varios cambios','uno de ellos fue que '+cause,'El suceso indicado pertenece al conjunto de cambios.']
   ][key]! as [string,string,string];
   if(k===1&&key===1){left='El parte sobre '+place+' anticipaba que '+effect;right=surprise}
   if(k===1&&key===2){left='La memoria sobre '+place+' compara las '+unit+' de marzo y abril';right='también contiene una relación de gastos'}
   if(k===2&&key===2){left='La auditoría sobre '+place+' cotejó las cifras de '+unit;right='también verificó las fechas de los registros'}
   if(k===2&&key===0){left='Solo se conocen las '+unit+' de abril en '+place;right='no se puede estimar el cambio desde marzo sin otro registro';reason='La falta del dato inicial impide comparar los dos meses.'}
   if(k===2&&key===3){left='El estudio sobre '+place+' reconoce varias limitaciones';right='una de ellas es que faltan datos de '+unit+' de enero';reason='La laguna de enero es un caso concreto de limitación.'}
   if(k===1&&key===0){left='El parte sobre '+place+' identifica como causa que '+cause;right=effect}
   if(k===1&&key===3){left='El acta sobre '+place+' enumera varias novedades';right='entre ellas figura un nuevo sistema para contar las '+unit;reason='El sistema es una de las novedades.'}
   if(k===2&&key===1){left='Se había pronosticado que '+effect+' cuando ocurrió lo siguiente en '+place+': '+cause;right=surprise}
  }else{
   const goal=(j+k)%2===0;
   const achieved=(j*3+k+Math.floor(j/2))%4<2;
   const up=goal===achieved;
   const first=up?a:b,last=up?b:a;
   if(k===0){
    left='En '+place+' se esperaba que la cifra de '+unit+(goal?' subiera':' bajara');
    right='la cifra '+(up?'subió':'bajó')+' de '+first+' a '+last;
    key=achieved?3:1;
    if(achieved){left='En '+place+' se registraron varios cambios favorables respecto de las metas';right='la cifra de '+unit+' alcanzó la meta de '+last}
    reason=achieved?'El recuento ilustra uno de los cambios mencionados.':'La cifra se movió en dirección opuesta al pronóstico.';
   }else if(k===1){
    left='El balance sobre '+place+' exigía al menos '+(achieved?a:b)+' '+unit+' y registró '+(achieved?b:a);
    right=achieved?'se cumplió el requisito':'no se alcanzó el mínimo';
    key=0;reason='Comparar el recuento con el mínimo da una conclusión, no un dato independiente.';
    if(!goal){left='El registro sobre '+place+' detalla las '+unit+' de marzo';right='también incluye un anexo sobre gastos';key=2;reason='El anexo aporta información adicional de otra clase.'}
   }else{
    left='El parte sobre '+place+' solo documenta '+last+' '+unit+' del turno de tarde';
    right=goal?'no es posible calcular con él el total de ambos turnos':'el resumen atribuye esa cifra a la jornada completa';
    key=goal?0:1;reason=goal?'La ausencia del turno de mañana impide calcular el total.':'El resumen rebasa el periodo documentado y se opone al alcance del parte.';
   }
  }
  const connector=links[key]!,options=mix(links,id);
  const explanation=explanations[key]+' '+reason+' El enlace adecuado es «'+connector+'».';
  const gap=left+'; ___, '+right+'.';
  if(mode==='quiz')return {...common,gap,connector,options,explanation,competency:'Relaciones textuales'};
  const wrong=['en cambio','en consecuencia','aun así','por el contrario'][key]!;
  const correctSentence=gap.replace('___',connector);
  return {...common,flawed:gap.replace('___','«'+wrong+'»'),correctConnector:connector,options,explanation:explanation+' «'+wrong+'» expresa otra relación.',errorType:'Conector inadecuado',correction:cap(reason),correctSentence};
 });
}
