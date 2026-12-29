import {socialIHPool} from '../../../src/lib/social-ih-provider.ts';
import {socialM3Pool} from '../../../src/lib/social-m3.ts';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const plan=JSON.parse(readFileSync('qa/certification/rdg/plans/SOCIALES-01-Independencia.json')).route_specs[0];
export function solve(q){
 const s=q.prompt;
 if(s.includes('archivo simulado')){
  const sorted=[...s.matchAll(/([ABC]) \((\d+)\)/g)].sort((a,b)=>Number(a[2])-Number(b[2]));
  assert(sorted.every(x=>+x[2]>15&&+x[2]<=30), "septiembre fuera de rango");
  assert.equal(new Set(sorted.map(x=>x[2])).size,3);
  return ['Primero '+sorted[0][1],sorted.map(x=>x[1]).join(' → ')];
 }
 if(s.includes('fichas resumen')){
  const [,a,b,target]=s.match(/ A: (.+?)\. B: (.+?)\. Determina la función de ([AB])/);
  const cases=[
   [/delegados|diputados|representantes|elecciones/,'Convocatoria de 1821','preparar la representación provincial'],
   [/México|mexicano/,'Declaración de 1823','formalizar la ruptura del vínculo con México'],
   [/constituci/,'Constitución de 1824','establecer el marco de gobierno federal'],
   [/entrega|llegada|recibió|llegó/,'Acuse municipal de 1821','documentar la recepción local del acuerdo']
  ].filter(([re])=>re.test(target==='A'?a:b));
  assert.equal(cases.length,1);return cases[0].slice(1);
 }
 const [,actual,need]=s.match(/recibió (\d+) de los (\d+) pesos/);
 const dispute=s.includes('en exclusiva');
 assert.notEqual(dispute,s.includes('convenio aceptado'));
 if(+actual<+need)return dispute?['Dos obstáculos','Persistían la falta de fondos y el conflicto de autoridad.']:['Solo uno fiscal','Faltaban fondos, con la competencia ya resuelta.'];
 return dispute?['Solo uno político','Quedaba la disputa de autoridad, con los fondos completos.']:['Ninguno de los dos','Tanto la financiación como la competencia estaban resueltas.'];
}
function check(q){
 const [a,b]=solve(q);
 assert.equal(q.options[q.answerIndex],b);
 assert.equal(q.expected,b);
 assert.equal(q.steps[0].choices[q.steps[0].answerIndex],a);
 assert.equal(q.steps[1].choices[q.steps[1].answerIndex],b);
 for(const list of [q.options,...q.steps.map(s=>s.choices)])assert.equal(new Set(list).size,4);
 assert.equal(q.assertions.length,3);
 assert.deepEqual(q.assertions.filter(x=>x.truth).map(x=>x.text),['Conclusión propuesta · '+b]);
 assert.equal(new Set(q.assertions.map(x=>x.text)).size,3);
 assert(q.explanation.includes(b)&&q.formula.includes(a));
}
export function inspectIH(){
 assert.throws(()=>solve({prompt:'archivo simulado A (16) B (19) C (31)'}),/fuera de rango/);
 const contrasts=new Set();
 const items=[],ids=new Set(),prompts=new Set();
 for(const {level,mode,objective_ids} of plan.games){
  const args=[plan.scope.topic,plan.scope.subtopic,level,mode],rows=socialIHPool(...args);
  assert.deepEqual(rows.map(q=>q.id),socialM3Pool(...args).map(q=>q.id));
  assert.equal(rows.length,({principiante:30,intermedio:50,avanzado:70})[level]);
  for(const q of rows){
   assert.deepEqual(objective_ids,['IH-0'+q.cognitiveStage]);
   if(q.cognitiveStage===2){
    const [,a,b,t]=q.prompt.match(/ A: (.+?)\. B: (.+?)\. Determina la función de ([AB])/);
    const stimulus=JSON.stringify(t==='A'?[a,b]:[b,a]);
    assert(!contrasts.has(stimulus),'Contraste repetido por inversión '+q.id);
    contrasts.add(stimulus);
   }
   check(q);assert.throws(()=>check({...q,answerIndex:(q.answerIndex+1)%4}));
   ids.add(q.id);prompts.add(q.prompt);
   const [a,b]=solve(q);
   const path=mode==='quiz'?[q.options.indexOf(b)]:mode==='clasificar'?q.assertions.map(x=>x.text.endsWith('· '+b)?0:1):[q.steps[0].choices.indexOf(a),q.steps[1].choices.indexOf(b)];
   items.push({item:q,path,name:a,objectives:objective_ids,mode,id:q.id,content_sha256:createHash('sha256').update(JSON.stringify(q)).digest('hex'),objective_ids,solution:solve(q)});
  }
 }
 assert.equal(contrasts.size,150);
 assert.equal(ids.size,450);assert.equal(prompts.size,450);
 return items;
}
