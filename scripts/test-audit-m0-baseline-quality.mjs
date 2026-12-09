import assert from 'node:assert/strict';
import {auditItem,auditBaseline} from './audit-m0-baseline-quality.mjs';
const row={area:'espanol',topic:'Gramática y semántica',subtopic:'Sinónimos y antónimos',mode:'quiz',level:'principiante',available:1};
const good={id:'x',level:'principiante',subtopic:row.subtopic,passage:'Pasaje.',question:'Pregunta',options:['A','B','C','D'],answer:2};
assert.deepEqual(auditItem(good,row),[]);
assert.ok(auditItem({...good,id:''},row).length);
assert.ok(auditItem({...good,options:['A',' a ','C','D']},row).length);
assert.ok(auditItem({...good,answer:4},row).length);
assert.ok(auditItem({...good,level:'avanzado'},row).length);
const correction={...row,topic:'Redacción',subtopic:'Corrección'};
const writing={...good,subtopic:'Corrección',options:['Estos','estos','demás','otro'],answer:1};
assert.deepEqual(auditItem(writing,correction),[],'capitalización es contenido cognitivo válido en Corrección');
assert.deepEqual(auditItem({...writing,options:['Estos datos','estos datos','demás','otro']},correction),[],'preservar distinción real de mayúsculas');
for(const variant of ['Estos  datos','Estos\tdatos','Estos\u00a0datos','Estos\ndatos']){
 assert.ok(auditItem({...writing,options:['Estos datos',variant,'demás','otro']},correction).includes('opciones duplicadas o inválidas'),'espacio de presentación no crea opción distinta');
}
assert.deepEqual(auditItem({...writing,options:['Texto\\s','Texto','demás','otro']},correction),[],'no confundir caracteres literales con espacio');

assert.ok(auditItem({...good,subtopic:'Otro'},row).length);
const result=auditBaseline();
assert.equal(result.cells,810);
assert.equal(result.items_checked,40500);
assert.equal(result.accepted_independent,0);
assert.equal(result.editorial_pending,40500);
assert.equal(result.status,'PASS',JSON.stringify(result.errors.slice(0,8)));
console.log('PASS M0: 40500 registros inspeccionados, 0 aceptados sin oráculo; mutaciones negativas y distractores preservados.');

// Same-process export of the exact object already checked above. No cache or
// cross-revision reuse. If tracked or untracked inputs are dirty, defer to
// the original full diagnostic at its workflow checkpoint.
if(process.env.M0_EXPORT_CHECKED_REPORTS==='1'){
 const {execFileSync}=await import('node:child_process');
 const {writeFileSync}=await import('node:fs');
 const {createHash}=await import('node:crypto');
 const dirty=execFileSync('git',['status','--porcelain','--untracked-files=all','--','src','scripts','package.json','bun.lock','bun.lockb','tsconfig.json'],{encoding:'utf8'});
 if(!dirty){
  const bytes=JSON.stringify(result,null,2)+'\n';
  writeFileSync('m0-triaje-calidad.json.checked',bytes,{flag:'wx'});
  console.log('M0_CHECKED_REPORT m0-triaje-calidad.json '+createHash('sha256').update(bytes).digest('hex'));
 }
}
