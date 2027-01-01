import {ClassifyGame} from './ClassifyGame';
import {QuizGame} from './QuizGame';
import {BuildGame} from './BuildGame';
import type {GameProps} from './types';
import type {BuildQ,QuizQ,Sentence} from '@/lib/grammar';
export function CategoryCard({item,...rest}:GameProps<BuildQ|QuizQ|Sentence>){
 if('tokens' in item)return <ClassifyGame item={item} {...rest}/>;
 if('q' in item)return <QuizGame item={{...item,order:item.options.map((_,i)=>i)}} {...rest}/>;
 return <BuildGame item={{...item,bank:item.tiles.map((t,k)=>({...t,k})).reverse()}} {...rest}/>;
}
