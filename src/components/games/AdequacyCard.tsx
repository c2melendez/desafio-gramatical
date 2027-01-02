import {grammarM1Pool} from './GrammarM1Play';
import {grammarPilotPool} from '@/lib/grammar-next-draft';
import type {Level,Mode} from '@/lib/grammar';
export {SynonymCard as AdequacyCard} from './SynonymCard';
export function adequacyPool(level:Level,mode:Mode){
 return mode==='quiz'?grammarPilotPool('Adecuación y referente',level):grammarM1Pool('Adecuación y referente',mode,level);
}
