import assert from 'node:assert/strict';
// Parse only the visible task. Each solver returns the objective, intermediate and final values.
const rules=[
 [/^Un archivo reúne (\d+) documentos y digitalizó el (\d+) %\. ¿Cuántos digitalizó\?$/,(x,y)=>[1,x/100,x*y/100]],
 [/^Después de una rebaja del (\d+) %, una mesa cuesta L (\d+)\. ¿Cuál era su precio original en lempiras\?$/,(x,y)=>[2,100-x,100*y/(100-x)]],
 [/^La matrícula pasó de (\d+) a (\d+) estudiantes y terminó en (\d+)\. ¿Qué porcentaje aumentó respecto del inicio\?$/,(x,y,z)=>[3,z-x,100*(z-x)/x]],
 [/^La asistencia pasó del (\d+) % al (\d+) % y luego al (\d+) %\. ¿Cuántos puntos porcentuales ganó en total\?$/,(x,y,z)=>[4,y-x,z-x]],
 [/^Un equipo de L (\d+) baja un (\d+) % y después un (\d+) % del saldo\. ¿Qué precio queda en lempiras\?$/,(x,y,z)=>[5,x*(100-y)/100,x*(100-y)*(100-z)/10000]],
 [/^De (\d+) parcelas, el (\d+) % tiene café y el (\d+) % cacao\. Ninguna tiene ambos\. ¿Cuántas carecen de los dos cultivos\?$/,(x,y,z)=>[6,y+z,x*(100-y-z)/100]],
 [/^En una feria, de (\d+) jóvenes asistió el (\d+) % y de (\d+) adultos el (\d+) %\. ¿Qué porcentaje asistió en conjunto\?$/,(x,y,z,w)=>[7,(x*y+z*w)/100,(x*y+z*w)/(x+z)]],
 [/^Un fondo de L (\d+) pierde el (\d+) %\. ¿En qué porcentaje debe crecer el saldo para recuperar el monto inicial\?$/,(x,y)=>[8,x*(100-y)/100,100*y/(100-y)]]
];
export function solve(text){
 for(const [pattern,fn] of rules){
  const m=pattern.exec(text);
  if(m){const a=fn(...m.slice(1).map(Number));assert.ok(a.every(v=>Number.isSafeInteger(v)&&v>0));return a;}
 }
 throw Error('Estímulo no reconocido');
}
export function inspect(q){
 const classify=q.mode==='clasificar';
 const cases=classify?q.assertions.map(a=>a.text.split(' Respuesta propuesta: ')[0]):[q.prompt];
 assert.equal(cases.length,classify?3:1);
 const results=cases.map((text,i)=>{
  const [f,first,last]=solve(text);
  assert.equal(q.family,'PC-0'+f);
  if(classify){
   const a=q.assertions[i],v=Number(/propuesta: (\d+)\.$/.exec(a.text)[1]);
   assert.equal(a.truth,v===last);
   assert.ok(q.assertionExplanations[a.text].includes('= '+last));
  }else{
   assert.equal(q.expected,String(last));
   assert.deepEqual(q.options,q.steps[1].choices);assert.equal(q.answerIndex,q.steps[1].answerIndex);
   for(const [j,s] of q.steps.entries()){
    assert.equal(s.choices[s.answerIndex],String(j?last:first));
    assert.equal(new Set(s.choices.map(Number)).size,4);
    const reasons=j?q.optionExplanations:q.stepOptionExplanations;
    assert.equal(new Set(s.choices.filter((_,k)=>k!==s.answerIndex).map(v=>reasons[v]?.trim()).filter(Boolean)).size,3);
    if(j||q.mode==='construir')assert.ok(s.choices.filter(v=>v.length===s.choices[s.answerIndex].length).length>=2);
   }
   assert.ok(q.formula.includes('= '+last));
  }
  return [first,last];
 });
 return {A:q.family+' · '+q.operation+' · Guía UNAH 2026 p. 6',
 B:'Reconstrucción visible por caso (parcial, final) '+JSON.stringify(results),
 C:classify?'Tres enunciados autónomos, propuestas cotejadas '+q.assertions.map(a=>Number(a.truth)).join(''):'Valores distintos, causas diferenciadas y posición aleatoria. '+q.options.join('/'),
 D:'Pregunta cerrada con base y unidades explícitas. '+cases[0],
 E:q.feedbackConcept+' '+q.formula,
 F:q.level+' · '+['Base o diferencia explícita','Inversión o comparación de bases','Integración de tasas y bases actualizadas'][['principiante','intermedio','avanzado'].indexOf(q.level)]+' · '+q.operation,
 G:'Consolidación con datos propios en '+q.mode+' · '+q.family+' · '+q.id,
 H:'Texto íntegro y decisiones por botones con foco en explicación. '+q.mode+' · '+q.operation};
}
