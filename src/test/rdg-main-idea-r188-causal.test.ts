import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {LEVELS} from '@/lib/grammar';
import {readingSeedPool as readingPool} from '@/lib/reading';
import {mainIdeaClassificationR188,repairMainIdeaClassificationR188} from '@/lib/main-idea-r188-causal';
const hash=(q:unknown)=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
it('R188 repairs exact source claims and propagates causal feedback through all 150 classification IDs',()=>{
 let base=0,changed=0,claims=0;const ids=new Set<string>();
 for(const level of LEVELS){
  const old=readingPool(level,'Idea principal','clasificar'),out=mainIdeaClassificationR188(level);
  expect(out.map(q=>q.id)).toEqual(old.map(q=>q.id));
  expect(out.length).toBe(({principiante:30,intermedio:50,avanzado:70})[level]);
  for(const [i,q] of out.entries()){
   const p=old[i];expect(ids.has(q.id)).toBe(false);ids.add(q.id);
   expect(q.passage).toBe(p.passage);if(!('claims' in q)||!('claims' in p))throw Error(q.id);
   expect(q.claims.map(c=>c.tag)).toEqual(p.claims.map(c=>c.tag));
   expect(q.claims).toHaveLength(3);
   const isBase=!q.id.startsWith('m2-reading-')&&!q.id.startsWith('m3-reading-');
   if(isBase){base++;expect(()=>repairMainIdeaClassificationR188({...q,passage:q.passage+' alteración'})).toThrow();}
   for(const c of q.claims){expect(c.explanation.length).toBeGreaterThan(30);expect(c.explanation).not.toMatch(/El texto declara este hecho|El pasaje declara expresamente este dato sobre|La conclusión es plausible a partir de los indicios|La lectura no aporta evidencia que justifique/);claims++;}
   expect(hash(q)).not.toBe(hash(p));changed++;
   console.log('ADM_R188_ID '+JSON.stringify({id:q.id,previous_sha256:hash(p),candidate_sha256:hash(q),causal_claims:q.claims.length,source_repaired:isBase,semantic_status:'REVIEW'}));
  }
 }
 expect(base).toBe(45);expect(changed).toBe(150);expect(claims).toBe(450);
 console.log('ADM_R188 '+JSON.stringify({base,changed,claims,new_pass:0}));
});
