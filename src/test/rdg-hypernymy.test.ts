import {expect,it} from 'vitest';
import {hypernymyPool} from '@/components/games/HypernymyCard';
import {gradeClassification,gradeConstruction} from '@/lib/grammar-activities';
it('HY · 450 identidades, opciones y perturbaciones por palabra',()=>{
 const ids=new Set<string>();
 for(const level of ['principiante','intermedio','avanzado'] as const)for(const mode of ['quiz','clasificar','construir'] as const){
  const rows=hypernymyPool(level,mode);
  expect(rows).toHaveLength({principiante:30,intermedio:50,avanzado:70}[level]);
  for(const q of rows){
   ids.add(q.id);
   if('items' in q){
    const right=Object.fromEntries(q.items.map(x=>[x.id,x.label]));
    expect(gradeClassification(q,right)).toBe(true);
    for(const x of q.items)expect(gradeClassification(q,{...right,[x.id]:q.labels.find(l=>l!==x.label)!})).toBe(false);
   }else if('tiles' in q){
    const a=q.solutions[0];
    expect(gradeConstruction(q,a)).toBe(true);
    const bad=q.tiles.find(t=>!a.includes(t.id))!;
    for(const id of a)expect(gradeConstruction(q,a.map(t=>t===id?bad.id:t))).toBe(false);
   }else{
    expect(new Set(q.options).size).toBe(4);
    expect(q.options[q.answer]).toBeTruthy();
   }
  }
 }
 expect(ids.size).toBe(450);
});
