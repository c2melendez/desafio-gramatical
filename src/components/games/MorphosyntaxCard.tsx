import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
export {SynonymCard as MorphosyntaxCard} from './SynonymCard';
export function morphosyntaxPool(level:Level,mode:Mode){
 return mode==='quiz'?grammarPilotPool('Morfosintaxis',level):grammarM1Pool('Morfosintaxis',mode,level);
}
