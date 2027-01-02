import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
export {SynonymCard as HypernymyCard} from './SynonymCard';
export function hypernymyPool(level:Level,mode:Mode){
 return mode==='quiz'?grammarPilotPool('Hiperonimia',level):grammarM1Pool('Hiperonimia',mode,level);
}
