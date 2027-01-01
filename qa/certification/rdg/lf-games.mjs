import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readingPool} from '../../../src/lib/reading.ts';
import {FIGURATIVE_REVIEW as route} from '../../../src/lib/rdg/figurative-candidate.ts';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync('qa/certification/rdg/plans/ESPANOL-01-Figurative.json')).route_specs[0];
const clues=[["salón","Hacía mucho calor"],["gato","El sigilo del gato"],["cayó","La noticia la decepcionó"],["pregunta","No supe qué responder"],["palabras","El dolor que causó el comentario"],["reunión","Superaron la reserva inicial"]];
export function reviewLF(){
 const tasks=[...route.lessons,...route.transfer];
 assert.equal(tasks.length,6);
 for(const [i,q] of tasks.entries()){
  const [signal,rule]=clues[i];
  assert(q.prompt.includes(signal));assert.deepEqual(q.objectiveIds,[spec.objectives[i%3].id]);
  assert.equal(q.id,'LF-'+(i<3?'A':'T')+(i%3+1));
  assert.equal(new Set(q.options).size,4);
  const check=answer=>assert.deepEqual(q.options.filter(o=>rule===o),[answer]);
  check(q.answer);
  for(const o of q.options.filter(o=>o!==q.answer)){assert(q.errors[o]?.length>15);assert.throws(()=>check(o))}
  if(i>=3)assert(!q.hint&&!q.bridge);else assert(q.bridge.length);
 }
}

const rules=`Aplaudió|tarareando|otra canción|Coreó|pañuelos|vitorear;Mostró un entusiasmo intenso;intensidad del entusiasmo;gustó cada parte
Adelantó|antes que todos|pelotón|marca de velocidad|en segundos|dos zancadas;Se desplazó con gran rapidez;sugiere velocidad;ganó todas
sentarse|uñas|diez veces|calmarse|temblaban|de caminar;Sentía mucha inquietud;transmite nerviosismo;le fue después
negocios|pasar a nadie|recogido|los perros|últimos vecinos|los músicos;Había muy poca actividad;comunica quietud;al día siguiente
con un dibujo|el error|juego conocido|tareas sencillas|cada símbolo|todos entendieron;Facilitó la comprensión;como una ayuda;aprobaron el curso
penales|remate|Impidió|disparo|sin recibir|dos tiros;Defendió la meta con eficacia;eficacia de la defensa;ganó el torneo
al amanecer|una familia|barrios vecinos|del almuerzo|las escuelas|cada esquina;Se difundió rápidamente;rapidez de la difusión;contenido era cierto
del ruido|serenidad|las prisas|relajarme|con calma|la tensión;Ofrecía tranquilidad;sensación de paz;todo visitante
de hablarse|desconfiar|mutuamente|a discutir|el diálogo|enfrentados;Provocó divisiones;ruptura de la confianza;fue permanente
seguir trabajando|intentarlo|de ensayar|a entrenar|a continuar|de perseverar;Renovó la motivación;impulso para actuar;proyecto se completó
preguntaba la hora|sin parar|Me impacienté|con ansiedad|interminable|la paciencia;Se percibió como muy larga;duración percibida;duró la espera
sus maestros|primera casa|los versos|discurso antiguo|de décadas|el plano;Conservaba recuerdos precisos;precisión del recuerdo;recordaba cada día`.split('\n').map(row=>row.split(';'));
export function solveLF(text,options){
 if(options.every(x=>x.startsWith('Fuente A: '))){
  const passages=text.split(/FUENTE [ABC]\n/).slice(1);assert.equal(passages.length,3);
  return passages.map((passage,i)=>{
   const column=options.map(x=>x.split(/(?:^|; )Fuente [ABC]: /)[i+1]);
   const choices=[...new Set(column)];assert.equal(choices.length,2);
   const solution=solveLF(passage,choices);
   assert.equal(column.filter(x=>x===solution).length,2);
   return 'Fuente '+'ABC'[i]+': '+solution;
  }).join('; ');
 }
 const matches=rules.filter(([cue])=>new RegExp(cue).test(text.split('Un lector añadió')[0]));
 assert.equal(matches.length,1,text);
 const [,meaning,effect,limit]=matches[0];
 const valid=options.filter(o=>text.includes('crónica:')?o.includes(effect):
    text.includes('en el diario')?o.startsWith(meaning+'. No sabemos')&&o.includes(limit):o===meaning);
 assert.equal(valid.length,1,text);
 return valid[0];
}
export function inspectLF(){
 reviewLF();
 const items=[],seen=new Set();
 for(const [level,total] of Object.entries({principiante:30,intermedio:50,avanzado:70}))for(const mode of ['clasificar','quiz','construir']){
  const rows=readingPool(level,'Lenguaje figurado',mode);assert.equal(rows.length,total);
  for(const item of rows){
   const {passage,options,claims,order}=item;
   assert(!seen.has(passage));seen.add(passage);
   const expected=solveLF(passage,options);
   assert.equal(options[item.answer],expected);assert.equal(new Set(options).size,4);
   if(mode==='quiz'&&item.id.startsWith('m3-')){
    for(const v of expected.split(/(?:^|; )Fuente [ABC]: /).slice(1))assert(item.explanation.includes(v));
   }else{
   assert(item.explanation.includes(expected));
   const fact=passage.includes('FUENTE B')?passage.split('FUENTE B\n')[1].split('.')[0]:passage.includes('en el diario')?passage.split('diario. ')[1].split('. Un lector')[0]:passage.includes('crónica:')?passage.split('. Así')[0]:passage.split('. ')[1].slice(0,-1);
   assert.equal(claims.length,3);
   const tags=claims.map(c=>c.text===fact+'.'?'explicit':c.text===expected+'.'?'inference':'unsupported');
   assert.deepEqual(tags,claims.map(c=>c.tag));assert.equal(new Set(tags).size,3);
   for(const c of claims)assert(c.explanation.length>20);
   const pieces=order.parts.slice().reverse();
   const derive=[/^Identifico/,/^La relaciono/,/^De esa relación/].map(r=>pieces.find(x=>r.test(x)));
   assert.deepEqual(derive,order.parts);
   assert(passage.includes(derive[0].split('«')[1].split('»')[0]));
   assert(derive[1].includes(fact)&&derive[2].endsWith(expected+'.'));
   }
   const objectives=[{principiante:'LF-01',intermedio:'LF-02',avanzado:'LF-03'}[level]];
   const cell=spec.games.find(g=>g.level===level&&g.mode===mode);
   assert.deepEqual(objectives,cell.objective_ids);
   items.push({item,mode,objectives,content_sha256:createHash('sha256').update(JSON.stringify(item)).digest('hex')});
  }
 }
 assert.equal(new Set(items.map(x=>x.item.id)).size,450);return items;
}
