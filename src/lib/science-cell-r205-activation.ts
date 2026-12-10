// R205 partial reviewed activation; historical pools remain immutable.
import type {Level,Mode} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {scienceM3Pool} from "./science-m3";
import {cellR147Classification} from "./science-cell-r147-candidate";
import {cellR177Quiz,cellR177Construction} from "./science-cell-r177-feedback";
// Explicit JSON import attribute keeps the browser bundle and native Node ESM inventory compatible.
import selection from "../../qa/certification/rdg/selections/NATURALES-01-R205.json" with { type: "json" };
const eligible=new Set(selection.items.map(q=>q.id));
export function scienceR205LivePool(topic:string,subtopic:string,level:Level,mode:Mode):ScienceItem[]{
 const original=scienceM3Pool(topic,subtopic,level,mode);
 if(topic!=="Biología"||subtopic!=="Célula")return original;
 if(selection.rdg_contract.status!=="RDG_READY"||eligible.size!==375)throw Error("R205 gate/selection mismatch");
 const next=mode==="clasificar"?cellR147Classification(level):mode==="quiz"?cellR177Quiz(level):cellR177Construction(level);
 if(next.length!==original.length||next.some((q,i)=>q.id!==original[i].id))throw Error("R205 identity mismatch");
 return original.map((q,i)=>eligible.has(q.id)?next[i]:q);
}
