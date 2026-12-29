// Run with bun scripts/adm92-arithmetic.mjs. Presentation only, no semantic credit.
import assert from 'node:assert/strict';
import {notation} from './adm92-ams.mjs';
import {FRACTIONS_REVIEW, PERCENTAGES_REVIEW} from '../src/lib/rdg/arithmetic-pilots.ts';
import {mathM3R197CandidatePool} from '../src/lib/math-m3.ts';
import {projectVariedFractions} from '../qa/certification/rdg/fractions-game-candidates.mjs';

function scan(value,id) {
  if (value && typeof value==='object') return Object.values(value).forEach(v=>scan(v,id));
  if (typeof value!=='string') return;
  const parts=notation(value);
  assert.equal(parts.map(p=>p.raw).join(''),value,id);
  for (const p of parts) {
    if (!p.math) {
      assert.doesNotMatch(p.raw,/[\d?]\s*\/\d|[\dp)]\s*%|S=|[×÷√−]/u,id+' '+value);
      continue;
    }
    assert.doesNotMatch(p.math,/<merror|temml-error/,id);
    assert.equal((p.math.match(/<mfrac>/g)??[]).length,(p.raw.match(/\//g)??[]).length,id);
  }
}
export function checkArithmetic(routes,pool,variants) {
  const ids=new Set();
  for(const route of routes) {
    const count=route.title==='Fracciones'?6:8;
    assert.equal(route.lessons.length,count);
    assert.equal(route.transfer.length,count);
    scan(route,route.title);
    for(const [level,n] of [['principiante',30],['intermedio',50],['avanzado',70]]){
      for(const mode of ['quiz','clasificar','construir']){
        const group=pool('Aritmética',route.title,level,mode);
        assert.equal(group.length,n);
        for(const q of group){
          assert.deepEqual([q.subtopic,q.level,q.mode],[route.title,level,mode]);
          assert(!ids.has(q.id));
          ids.add(q.id);
          scan(q,q.id);
        }
      }
    }
  }
  assert.equal(ids.size,900);
  assert.equal(new Set(variants.map(x=>x.id)).size,450);
  for(const v of variants){
    assert(ids.has(v.id)&&v.status==='REVIEW'&&v.model.subtopic==='Fracciones');
    scan(v.model,v.id);
  }
  console.log('ADM AMS · 28 actividades, 900 juegos y 450 versiones de Fracciones en revisión');
}
checkArithmetic([FRACTIONS_REVIEW,PERCENTAGES_REVIEW],mathM3R197CandidatePool,projectVariedFractions());
