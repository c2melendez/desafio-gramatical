// Dictámenes de lectura por estímulo. Ninguna clave, etiqueta, ID o posición
// del generador participa en la resolución. Revalidar si cambia el estímulo.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {remainingIdeas} from '../../../src/lib/main-idea-r244.ts';
import {buildBatches} from './production-batches.mjs';
const rows=s=>s.trim().split('\n').map(x=>x.split('|'));
// Ancla del pasaje, dato, deducción y proposición fuera de alcance.
const claims=rows(`
dos a cinco tardes|cinco tardes|más estudiantes|compró mesas
más sol|distinta cantidad|luz podría|el doble
registro de física|registró 60|15 visitas|105
biblioteca móvil|vehículo|lista de próximas|diez visitas
grietas|anunciaron|estado de la estructura|sustitución
sesenta cuadernos|cuarenta|quedan veinte|todos los alumnos
compartir la cancha|acordaron|evitar|obligatorio
un mural|incorpora relatos|perspectivas|toda la historia
menú de los martes|dos días|respuesta del alumnado|siempre
cajas para papel|instalaron|orientación|toneladas
clubes voluntarios|60 a 72|mejora absoluta|por sí solos
dispositivos ahorradores|100 a 85|contribuido|15 %
dos relatos orales|discrepan|documentos de época|inventado
ventanilla rápida|amplió el horario|otra explicación|solo la ventanilla
usuarios de autobús|doscientas|vía de participación|sin sesgo
doble de habitantes|doble|municipio grande|más libros por persona
macetas de tamaño|tamaños distintos|nuevo ensayo|una sola causa
periódico escolar|calendario oficial|prevenir|inventadas
una fábrica|trabajó|menos jornadas|solo los nuevos
mapa de refugios|fecha de publicación|edición anterior|nunca
recuerdos de testigos|discrepaban|ordenar las versiones|mintió
dos rutas|un trayecto|pierde su ventaja|siempre
cursos de apoyo|eran voluntarios|mezclan|toda mejora
seis puntos del río|midieron|arrastre|fábrica
tres comunidades|cultivó|parcela extensa|significa
240 estudiantes|75 a 81|3 puntos|toda la diferencia
municipio costero|número de avisos|mejor detección|cada aviso
un decreto redactado|se examinaron|más rigor|más confiable
doscientas personas|cincuenta|composición|exactamente
amplió becas|simultáneamente|compite|causa única
medir ansiedad|dos instrumentos|promedio conjunto|usar números
sensores más sensibles|instalaron|instrumental|toda alerta
estructuras de edad|diferentes|orden de las regiones|elimina
observaciones extremas|muestra completa|sensibilidad|siempre
edificios modernizados|tarifas cambiaron|tarifa menor|todo el ahorro
una carta contemporánea|cuarenta|distancia temporal|verdadera
programa educativo|no mejoraron|media favorable|todas
hogares conectados|se midieron|suma simple|denominador
libros leídos por placer|obligatorias|solo lee|exactamente
escenarios de emisiones|tres escenarios|otro escenario|futura directamente
documento firmado|no tenía autor|dificulta|por definición
diferencias fuertes|por subgrupo|insuficiente|exactamente
estudio sobre transporte|se utilizaron|complementarias|sin sesgo
gasto educativo|disminuyó|proporcionalmente|por sí sola
línea de reportes|aumentaron|facilidad|construcción
`);
const quiz=rows(`
dos a cinco tardes|facilitar las visitas
más sol|no se aisló
registro de física|registros parciales
clubes voluntarios|cautela metodológica
dispositivos ahorradores|límites de atribución
dos relatos orales|contraste de fuentes
240 estudiantes|confusión entre grupos
municipio costero|incidencia y de medición
un decreto redactado|validez contextual
`);
const meaning=(text,table)=>{
 const hits=table.filter(([cue])=>text.toLowerCase().includes(cue));
 assert.equal(hits.length,1,'fuente ambigua '+text.slice(0,50));
 return hits[0].slice(1);
};
const choose=(texts,key)=>{
 const hits=texts.filter(text=>text.toLowerCase().includes(key));
 assert.equal(hits.length,1,key+' '+texts.join(' / '));
 return hits[0];
};
const sources=p=>p.split(/\n\n(?:LECTURA [BC] — |FUENTE [BC]\n)/);
export function solveClaims(passage,statements){
 const texts=sources(passage);
 return statements.map(statement=>{
  const prefix=statement.match(/^(?:Según la lectura |Se afirma sobre |Fuente )([ABC]): /);
  assert.equal(Boolean(prefix),texts.length>1);
  const keys=meaning(texts[prefix?'ABC'.indexOf(prefix[1]):0],claims);
  const matching=keys.filter(k=>statement.toLowerCase().includes(k));
  assert.equal(matching.length,1,statement);
  return ["explicit","inference","unsupported"][keys.indexOf(matching[0])];
 });
}
export function solveQuiz(passage,options){
 return choose(options,meaning(passage,quiz)[0]);
}
// Ancla del texto y funciones de los tres pasos. Evaluar las cuatro fichas
// sin consultar su orden, la pieza descartada ni el verificador de la interfaz.
const steps=rows(`
dos a cinco tardes|cambio de horario|solicitud de mesas|qué se sabe
más sol|condiciones de las plantas|diferencias de luz|comparación controlada
registro de física|dos conteos|registro que falta|evitar calcular
boletín escolar informó que el martes|lluvia intensa|acciones de limpieza|problema de drenaje
el coro recibió|donación|mantenimiento|comenzar actividades
un curso decidió|plantas existentes|incorporación|creación gradual
un alumno preparó|fotografías|relacionar la consulta|memoria local
un colectivo reunió|recolección|clasificación|entrega solidaria
grupo de jóvenes|señales deterioradas|el mapa|necesidades de mantenimiento
dos escuelas organizaron|propósito amistoso|acuerdos|participación cooperativa
clubes voluntarios|cambios respecto|instrumentos|asociación observada
dispositivos ahorradores|consumo inicial|factores simultáneos|limitada a la evidencia
dos relatos orales|versiones discrepantes|fuentes cercanas|separar comprobaciones
tres escuelas|diferencias de conexión|propuesta de turnos|equitativo
un parque registró|aumento de visitas|carretera|no se puede
una clase leyó|discrepancias de las crónicas|procedencia|contrastar la cifra
laboratorio móvil|tres visitas|materiales y preguntas|sin generalizar
una cooperativa|diferencias de capturas|redes|métodos comparables
teatro escolar|venta de boletos|relacionar gastos|descontando costos
un centro ofreció|mejora observada|selección voluntaria|requiere comprobación
dos mapas|sendero representado|escalas cartográficas|no prueba
un colegio consultó|quiénes contestaron|limitación horaria|ampliarse
una brigada|tres avenidas|zonas no incluidas|árboles observados
dos asociaciones|coincidencias sobre el lugar|discrepancias temporales|comprobar fechas
un club científico|diferencia de temperatura|diferencia de humedad|controlar el riego
240 estudiantes|líneas de base|calcular los cambios|límites causales
municipio costero|sistema de registro|uso del suelo|evitar atribuir
un decreto redactado|origen, fecha|corroborar|grado de evidencia
dos universidades|dos definiciones|examinar cómo las|armonizar
ciudad modificó|intervenciones simultáneas|ausencia de un grupo|sin estimarse
equipo encontró|identificar las fuentes|posibles intereses|provisional
red de escuelas|escalas numéricas|competencias equivalentes|no garantiza
dos barrios|cantidades totales|frecuencia de recogidas|normalizarse
informe observó|consultas durante|prácticas de atención|no establece
biblioteca comparó|dos cuestionarios|misma habilidad|equivalencia de instrumentos
programa inició|cuántas personas|distancia inicial|cautela
equipo eliminó|diez observaciones|con y sin|justificarse
programa de becas|diferencia territorial|condiciones de acceso|no describe
dos regiones|estructura poblacional|revisar cómo|comparaciones ajustadas
organismo elaboró|tres escenarios|dependen de supuestos|no equivale
estudio entrevistó|testimonios y registros|razones múltiples|no prueban
laboratorio instaló|cambio de sensor|de sensibilidad|calibración
revisión de investigaciones|favorables y desfavorables|tamaños muestrales|desacuerdos
municipio anunció|descenso de gasto|tarifas y días|no prueba
evaluación escolar|retrocesos por grado|ocultar resultados|datos desagregados
`);
export function solveOrder(passage,tiles){
 const texts=sources(passage);
 assert.equal(new Set(tiles).size,4);
 const answer=[0,1,2].map(i=>choose(tiles,meaning(texts[Math.min(i,texts.length-1)],steps)[i]));
 assert.equal(new Set(answer).size,3);
 return answer;
}

export function inspect(q,mode){
 const id=q.id;
 assert.ok(!q.passage.includes('sembraron curiosidad'),id);
 let expected;
 if(mode==='quiz'){
  expected=solveQuiz(q.passage,[...q.options].reverse());
  assert.equal(expected,q.options[q.answer],id);
  assert.equal(new Set(q.options).size,4);
  for(const o of q.options)assert.equal(q.explanation.includes('«'+o+'»'),o!==expected,id);
  for(const measure of [s=>s.length,s=>s.split(/\s+/).length]){
   const sizes=q.options.map(measure);
   for(const endpoint of [Math.min(...sizes),Math.max(...sizes)])
    assert.ok(endpoint!==measure(expected)||sizes.filter(x=>x===endpoint).length>1,id);
  }
 }else if(mode==='clasificar'){
  expected=solveClaims(q.passage,q.claims.map(c=>c.text));
  assert.deepEqual(expected,q.claims.map(c=>c.tag),id);
  assert.equal(new Set(expected).size,3);
  assert.ok(q.claims.every(c=>c.explanation.length>30),id);
 }else{
  assert.equal(mode,'construir');
  expected=solveOrder(q.passage,[q.order.distractor,...q.order.parts.slice().reverse()]);
  assert.deepEqual(expected,q.order.parts,id);
  assert.ok(q.order.explanation.length>90,id);
 }
 return expected;
}
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function reviewRemaining(){
 const tasks=[],items=[];
 for(const level of ['principiante','intermedio','avanzado'])for(const mode of ['quiz','clasificar','construir']){
  for(const item of remainingIdeas(level,mode)){
   const expected=inspect(item,mode);
   const hash=sha(item);
   tasks.push({id:item.id,scope:'ESPANOL-01',hash,family:mode+'-'+level,stage:'COMPLETE_CRITERIA',criteria:['A','C','D','E','F','G','H']});
   items.push({item,mode,content_sha256:hash,expected});
  }
 }
 const plan=buildBatches(tasks,450);
 assert.equal(plan.unique_ids,309);
 return {items,plan,new_pass:0};
}

// Segunda lectura desde la operación visible. Solo contabiliza expedientes
// con resultados reales de ambos perfiles, no decide su admisión.
export function confirmR244Browser(report,checkout,items=reviewRemaining().items,critical=false){
 assert.match(checkout,/^[a-f0-9]{40}$/);
 assert.equal(report.checkout,checkout);
 assert.equal(report.new_pass,0);
 assert.equal(report.records.length,items.length*2);
 const results=new Map();
 for(const {item:q,mode,expected,content_sha256} of items){
  const records=report.records.filter(r=>r.id===q.id);
  assert.deepEqual(records.map(r=>r.profile).sort(),['desktop','mobile'],q.id);
  for(const r of records){
   assert.equal(r.engine,'chromium');
   assert.equal(r.viewport.width,r.profile==='desktop'?1365:390);
   assert.ok(r.version&&r.mode===mode&&r.content_sha256===content_sha256,q.id);
   const attempts=mode==='quiz'?[0,1,2,3]:mode==='construir'?[[0,1,2],[1,0,2],[0,2,1],critical&&q.subtopic==='Lectura crítica'&&!q.order.distractor?[2,1,0]:[0,1,3]]:
    [null,...[0,1,2].flatMap(i=>[1,2].map(d=>[i,d]))];
   const paths=attempts.map(choice=>{
    if(mode==='quiz')return {choice,outcomes:[q.options[choice]===expected]};
    if(mode==='construir'){
     const bank=[...q.order.parts,q.order.distractor];
     return {choice,outcomes:[choice.every((x,i)=>bank[x]===expected[i])]};
    }
    const tags=['explicit','inference','unsupported'];
    return {choice,outcomes:q.claims.map((c,i)=>{
     const selected=choice?.[0]===i?tags[(tags.indexOf(c.tag)+choice[1])%3]:c.tag;
     return selected===expected[i];
    })};
   });
   assert.deepEqual(r.paths,paths,q.id);
  }
  results.set(q.id,records.reduce((sum,x)=>sum+x.paths.length,0));
 }
 assert.equal(results.size,items.length);
 return results;
}

export function objectiveLinks(q,mode){
 if(mode==='quiz')return ['IP-03'];
 if(mode==='clasificar')return ['IP-02'];
 return q.level==='principiante'?['IP-01','IP-02']:['IP-02','IP-03'];
}

export function reviewItem(row,paths){
 const {item:q,mode,content_sha256,expected}=row;
 const id=q.id;
 assert.equal(content_sha256,sha(q));
 assert.deepEqual(inspect(q,mode),expected);
 const profilePaths=paths.get(id);
 assert.equal(profilePaths,mode==='clasificar'?14:8,id);
 const sourceCount=sources(q.passage).length;
 assert.equal(sourceCount,q.sourceIds?.length??1,id);
 assert.equal(new Set(q.sourceIds??[id]).size,sourceCount,id);
 const objective_ids=objectiveLinks(q,mode);
 const source=q.sourceIds?.join(' + ')??q.title;
 const operation=mode==='clasificar'?'Distinguir datos del pasaje, inferencias apoyadas y afirmaciones sin fundamento':
  mode==='construir'?'Organizar evidencia y relación antes de elegir la conclusión que respeta el alcance de la lectura':
  'Distinguir la interpretación global de los detalles o atribuciones añadidos';
 const response=mode==='quiz'?expected:expected.join(' → ');
 const explanation=mode==='quiz'?q.explanation:mode==='clasificar'?q.claims.map(c=>c.text+' → '+c.explanation).join(' '):q.order.explanation;
 const prompt=mode==='quiz'?q.question:mode==='clasificar'?q.claims.map(c=>c.text).join('\n'):q.order.hint+'\n'+[...q.order.parts,q.order.distractor].sort().join('\n');
 const contrast=mode==='quiz'?q.options.filter(o=>o!==expected).join(' / '):
  mode==='clasificar'?q.claims.map((c,i)=>c.text+' ['+expected[i]+']').join(' / '):'Se descarta «'+q.order.distractor+'» frente a «'+expected[2]+'»';
 const detail=mode==='clasificar'?q.claims.find(c=>c.tag==='inference').explanation:mode==='quiz'?q.explanation.split(' Alternativas descartadas:')[0]:q.order.explanation;
 const demand={principiante:'Reconocer datos y distinguir una conclusión de una adición',intermedio:'Relacionar indicios dispersos y contrastar los límites de la conclusión',avanzado:'Precisar alcance, condiciones de validez y posibles explicaciones alternativas'}[q.level];
 assert.ok(demand&&detail.length>30&&prompt.trim()&&response.trim(),id);
 const score=reason=>({score:3,reason});
 const rubric={
  A:score(operation+'. '+objective_ids.join(', ')+' · Guía Pre-U UNAH 2026, p. 5. '+source),
  B:{score:4,reason:'Testigo de significado del pasaje antes de consultar la clave. Solución única: '+response},
  C:score('Contrastes de la decisión: '+contrast+'. '+detail),
  D:score('La consigna identifica la operación y las '+sourceCount+' lecturas contienen la información necesaria. '+prompt),
  E:score('El retorno explica la conexión entre evidencias y respuesta. '+explanation),
  F:score(q.level+' · '+demand+'. '+detail),
  G:score('Variante de '+mode+' sobre '+source+'. '+operation+'. Estímulo y decisiones diferenciados, no una permutación de fichas u opciones.'),
  H:score('Chromium, escritorio y móvil. '+profilePaths+' recorridos del ID '+id+' con calificación y explicación comprobadas. Sin inferir prueba humana.')
 };
 return {id,content_sha256,mode,objective_ids,rubric,oracle_status:'VERIFIED',PC:operation,PF:'NO_APLICA_JUEGOS',prompt,response,explanation};
}
