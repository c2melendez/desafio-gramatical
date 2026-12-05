// Same-process sharing of one pure structural subcontrol, never semantic PASS.
import {isDeepStrictEqual} from 'node:util';

export function sharedSocialCells(verify){
 const cells=new Map(),consumed=new Set();
 const stats={primary_calls:0,secondary_calls:0,shared_calls:0,secondary_executions:0,shared_items:0};
 const copy=x=>structuredClone(x);
 const primary=(bank,level,mode,facts,cell)=>{
  if(cells.has(cell))throw Error('duplicate primary cell '+cell);
  stats.primary_calls++;
  // Preserve the exact arguments and outcome, not only the ID or a hash.
  const args=[bank,level,mode,facts],snapshot=copy(args),result=verify(...args);
  cells.set(cell,{args:snapshot,result:copy(result),unchanged:isDeepStrictEqual(snapshot,args)});
  return result;
 };
 const secondary=(bank,level,mode,facts,cell)=>{
  if(consumed.has(cell))throw Error('duplicate secondary cell '+cell);
  consumed.add(cell);stats.secondary_calls++;
  const prior=cells.get(cell),args=[bank,level,mode,facts];
  if(prior?.unchanged&&isDeepStrictEqual(prior.args,args)){
   stats.shared_calls++;stats.shared_items+=bank.length;return copy(prior.result);
  }
  stats.secondary_executions++;return verify(...args);
 };
 return {primary,secondary,receipt:()=>({authority:'SAME_PROCESS_STRUCTURAL_SUBCHECK_ONLY_NO_PASS_NO_REUSE',...stats})};
}
