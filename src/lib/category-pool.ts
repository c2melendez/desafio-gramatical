import {M2_CATEGORY_SENTENCES,M2_CATEGORY_QUIZ,M2_CATEGORY_BUILD} from "./m2-grammar";
import {M3_CATEGORY_SENTENCES,M3_CATEGORY_QUIZ,M3_CATEGORY_BUILD} from "./m3-grammar";
import { SENTENCES,QUIZ,BUILD } from './grammar';
import { EXTRA_SENTENCES } from './extra-sentences';
import { EXTRA_QUIZ } from './extra-quiz';
import { EXTRA_BUILD } from './extra-build';
import { GRAMMAR_ADVANCED_SENTENCES, GRAMMAR_NUCLEUS_BUILD } from './grammar-nucleus';
import {categories} from './categories';
import type {Mode,Level} from './grammar';
export function categoryPool(level:Level,mode:Mode){
    const wrap=(rows:{id:string}[])=>categories(rows,level,mode);
    if(mode==='clasificar')return wrap([...SENTENCES[level],...EXTRA_SENTENCES[level],...(level==='avanzado'?GRAMMAR_ADVANCED_SENTENCES:[]),...M2_CATEGORY_SENTENCES[level],...M3_CATEGORY_SENTENCES[level]]);
    if(mode==='quiz')return wrap([...QUIZ[level],...EXTRA_QUIZ[level],...M2_CATEGORY_QUIZ[level],...M3_CATEGORY_QUIZ[level]]);
    return wrap([...BUILD[level],...EXTRA_BUILD[level],...GRAMMAR_NUCLEUS_BUILD[level],...M2_CATEGORY_BUILD[level],...M3_CATEGORY_BUILD[level]]);
}
