import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {INDEPENDENCE_REVIEW as route} from '../../../src/lib/rdg/independence-candidate.ts';
import {scopedReviewDependency} from './route-scope-compatibility.mjs';
const plan=JSON.parse(readFileSync('qa/certification/rdg/plans/SOCIALES-01-Independencia.json')).route_specs[0];
// Independent decisions from the dated records, legal effects and paired observations.
// Chronology: https://blogs.unah.edu.hn/presencia-universitaria/28-de-septiembre-de-1821-llegada-de-los-pliegos-de-independencia-a-comayagua-y-tegucigalpa-en-la-provincia-de-honduras/
const rules=[
 [/15 de septiembre.*28 del mismo/,/recepción en Comayagua ocurrió después del acuerdo/],
 [/1821 convoca.*1824 registra/,/1821 convoca a decidir y la de 1824 registra normas federales aprobadas/],
 [/reformas.*(aport|financ)/i,/desacuerdos sobre reformas y los problemas de financiación pudieron/],
 [/Tegucigalpa, 28.*Gracias, 22.*Guatemala, 15/,/^Acuerdo en Guatemala → recepción en Gracias → recepción en Tegucigalpa/],
 [/B, decisión de separarse.*C, texto de reglas/,/^C, porque documenta la promulgación/],
 [/completaron el 3.*5 de mayo.*disputaban/,/^Las cuotas estaban pagadas.*disputa sobre quién podía autorizar/]
];
const tasks=[...route.lessons,...route.transfer];
assert.equal(tasks.length,6);
function verify(q,i){
 const n=i%3;
 assert.equal(q.id,'IH-'+(i<3?'A':'T')+(n+1));
 assert.deepEqual(q.objectiveIds,[plan.objectives[n].id]);
 assert.match(q.prompt,rules[i][0]);
 assert.equal(new Set(q.options).size,4);
 assert.deepEqual(q.options.filter(s=>rules[i][1].test(s)),[q.answer]);
 assert.equal(Object.keys(q.errors).length,3);
 assert(q.options.every(s=>s===q.answer||q.errors[s]?.length>20));
 assert(q.explanation.length>30);
 if(i<3)assert(q.bridge.length);
 else assert(!q.bridge&&!q.hint);
}
tasks.forEach((q,i)=>{
 verify(q,i);
 assert.throws(()=>verify({...q,answer:q.options.find(s=>s!==q.answer)},i));
});
const file='src/components/review/ReviewEntry.tsx',pin='7c31aa85a19244cf71a8547c10c547f765a00849b37ba31231a8ba3aa2f6ba95';
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(scopedReviewDependency('NATURALES-01',file,pin)),pin);
assert.notEqual(hash(scopedReviewDependency('NATURALES-01',file,pin,()=>Buffer.from(readFileSync(file,'utf8').replace('INDEPENDENCE_REVIEW','OTHER')))),pin);
console.log('IH 6 tasks, 18 alternatives, 6 wrong-key controls, historical registry and drift checked');
