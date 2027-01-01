import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
export {SynonymCard as CohesionCard} from './SynonymCard';
export function cohesionPool(level:Level,mode:Mode){
 return mode==='quiz'?grammarPilotPool('Cohesión y coherencia',level):grammarM1Pool('Cohesión y coherencia',mode,level);
}
