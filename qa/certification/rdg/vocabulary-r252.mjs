// Mismo proveedor del juego. Verificar los siete modelos R251 contra el productor.
import {readingPoolR243,readingPool} from '../../../src/lib/reading.ts';
import {vocabularyLevel} from '../../../src/lib/vocabulary-r252.ts';
import {projectR251} from './vocabulary-r251.mjs';
import assert from 'node:assert/strict';
export function vocabularyBatch(){
 const revised=new Map(projectR251().map(x=>[x.id,x.candidate]));
 const subject='Vocabulario en contexto',rows=[];
 for(const level of ['principiante','intermedio','avanzado']){
  for(const mode of ['quiz','clasificar','construir']){
   const block=vocabularyLevel(level,mode,readingPoolR243(level,subject,mode));
   assert.deepEqual(block.map(r=>r.item),readingPool(level,subject,mode));
   for(const row of block){
    if(revised.has(row.item.id)){
     assert.deepEqual(row.item,revised.get(row.item.id));
     row.objectives=[row.item.id==='reading-intermedio-4-3--quiz'?'VC-01':row.item.id==='reading-intermedio-5-3--quiz'?'VC-02':'VC-03'];
    }
    rows.push(row);
   }
  }
 }
 return rows;
}
