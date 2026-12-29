import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {fronts}=JSON.parse(readFileSync(new URL('./continuity-v242.json',import.meta.url)));
for(const [name,n] of [['Fracciones',6],['Proporciones',7]]){
 test(name+' conserva cierre bilateral sin archivos privados',()=>{
  const f=fronts.find(x=>x.scope.subtopic===name),r=f.c09_integral_receipt;
  assert.deepEqual([f.c09,r.decision,f.registered_pass,r.games,r.study,r.simulacro,r.full_exam_enabled],['PASS','PASS',450,450,150,24,false]);
  assert.equal(new Set(r.coverage.map(x=>x.objective)).size,n);
  assert.equal(r.paa.checkout,r.paa.pages.marker);
  assert.equal(r.paa.pages.conclusion,'success');
  assert.equal(r.paa.ci.conclusion,'success');
  assert.equal(new Set(r.exam.map(q=>q.id)).size,24);
  for(const [bank,total] of [['Juegos',450],['Estudio',150],['Simulacro',24]]){
   const counts=r.coverage.map(x=>x.profiles.find(p=>p.bank===bank).counts.reduce((a,b)=>a+b,0));
   assert.ok(counts.every(x=>x>0));
   assert.equal(counts.reduce((a,b)=>a+b),total);
  }
 });
}
