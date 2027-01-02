import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
export {SynonymCard as HomonymyCard} from './SynonymCard';
export function homonymyPool(level:Level,mode:Mode){
 return mode==='quiz'?grammarPilotPool('Homonimia y polisemia',level):grammarM1Pool('Homonimia y polisemia',mode,level);
}
