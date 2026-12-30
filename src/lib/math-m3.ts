import {repairOperationR119Candidate} from "./math-operations-r119-candidate";
import {projectR114Activation} from "./math-operations-r114-activation";
import {projectR99Activation} from "./math-operations-r99-activation";
import {repairOperationR61Candidate} from "./math-operations-r61-candidate";
import {repairOperationR41Candidate} from "./math-operations-r41-candidate";
import {repairOperationR36Candidate} from "./math-operations-r36-candidate";
import {repairOperationR37Candidate} from "./math-operations-r37-candidate";
import {repairOperationR22Candidate} from "./math-operations-r22-candidate";
import {repairOperationR23Candidate} from "./math-operations-r23-candidate";
import {repairOperationRootR28Candidate} from "./math-operations-root-r28-candidate";
import {repairOperationZeroR28Candidate} from "./math-operations-zero-r28-candidate";
import type {Level,Mode} from "./grammar";
import {MATH_LEVELS,MATH_MODES,MATH_SUBTOPICS,MATH_LEVEL_COUNT,MATH_TOPICS,mathModel,type MathModel} from "./math-m1";
import {mathM2Pool,MATH_M2_LEVEL_COUNT} from "./math-m2";
import {repairRationalOperation} from "./math-operations-rational";
import {repairOperationDiversityR10} from "./math-operations-diversity-r10";
import {repairOperationDiversity,repairOperationDiversityR9} from "./math-operations-diversity";
import {repairOperationAdvancedR14} from "./math-operations-advanced-r14";
import {repairOperationTransferR15} from "./math-operations-decision-r15";
import {repairOperationClassificationR16} from "./math-operations-classification-r16";
import {repairOperationRationalClassificationR17} from "./math-operations-rational-r17";
import {repairOperationClassificationR18} from "./math-operations-classification-r18";
import {repairOperationClassificationR19} from "./math-operations-classification-r19";
import {repairOperationClassificationR20} from "./math-operations-classification-r20";
import {repairOperationClassificationR21Candidate} from "./math-operations-classification-r21-candidate";
import {repairOperationTransferR13} from "./math-operations-contrast-r13";
import {repairOperationTransferR12} from "./math-operations-transfer-r12";
import {repairOperationMixedR11} from "./math-operations-mixed-r11";
import {repairOperationDistractors} from "./math-operations-distractors";
import {repairOperationClassification,isOperationClassificationR5,isOperationClassificationR6} from "./math-operations-classification";

/** Capa M3: solo agrega IDs nuevos al banco M2; no migra ni modifica el progreso anterior. */
export const MATH_M3_LEVEL_COUNT:Record<Level,number>={principiante:30,intermedio:50,avanzado:70};
export const MATH_M3_NEW_PER_LEVEL:Record<Level,number>={principiante:10,intermedio:15,avanzado:25};
const slug=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const mathStimulusSignature=(x:MathModel)=>x.prompt.normalize("NFKC").toLocaleLowerCase("es")
 .replace(/\(ejercicio \d+\)\.?/gi,"").replace(/\s+/g," ").trim()+"|"+(x.visual?JSON.stringify(x.visual):"");

export function mathM3NewPool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 if(!MATH_TOPICS.some(t=>t.name===topic&&t.subtopics.includes(subtopic))||!MATH_LEVELS.includes(level)||!MATH_MODES.includes(mode))
  throw Error("Celda Matemáticas M3 fuera de catálogo");
 const prior=mathM2Pool(topic,subtopic,level,mode);
 if(prior.length!==MATH_M2_LEVEL_COUNT[level])throw Error("M2 incompleto; M3 no puede reutilizar IDs");
 const seen=new Set(prior.map(mathStimulusSignature));
 const fresh:MathModel[]=[];
 const ti=MATH_SUBTOPICS.indexOf(subtopic),li=MATH_LEVELS.indexOf(level),mi=MATH_MODES.indexOf(mode);
 let seed=600001+ti*50011+li*19001+mi*30011;
 for(let i=0;i<MATH_M3_NEW_PER_LEVEL[level];i++){
  let chosen:MathModel|undefined;
  for(let tries=0;tries<2500;tries++){
   const candidate=mathModel(topic,subtopic,level,mode,i%MATH_LEVEL_COUNT[level],seed);
   seed+=131;
   const key=mathStimulusSignature(candidate);
   if(seen.has(key))continue;
   seen.add(key);chosen=candidate;break;
  }
  if(!chosen)throw Error("Variedad insuficiente M3: "+[topic,subtopic,mode,level].join("/"));
  const slot=i-(MATH_M3_NEW_PER_LEVEL[level]-3);
  // Corrective substitution only for the last three M3 variants per middle/advanced cell. Preserve IDs and quotas; old achievements are not evidence for revised content.
  if(subtopic==="Operaciones"&&level!=="principiante"&&slot>=0)chosen=repairRationalOperation(chosen,slot,mi);
  fresh.push({...chosen,id:"math-m3-"+[topic,subtopic,mode,level,i].map(x=>slug(String(x))).join("-"),
   family:"math-m3-"+slug(subtopic)+"-"+(chosen.operation??"original"),reviewStatus:"editorial-draft"});
 }
 return fresh;
}
/** R3 reproducible baseline for frozen evidence; never use for new student sessions. */
export function mathM3HistoricalPool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return [...mathM2Pool(topic,subtopic,level,mode),...mathM3NewPool(topic,subtopic,level,mode)];
}
export function mathM3R4Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3HistoricalPool(topic,subtopic,level,mode).map(repairOperationDistractors);
}
export function mathM3R5Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R4Pool(topic,subtopic,level,mode).map(x=>isOperationClassificationR5(x)?repairOperationClassification(x):x);
}
export function mathM3R6Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R5Pool(topic,subtopic,level,mode).map(x=>isOperationClassificationR6(x)?repairOperationClassification(x):x);
}
export function mathM3R8Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R6Pool(topic,subtopic,level,mode).map(repairOperationDiversity);
}
export function mathM3R9Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R8Pool(topic,subtopic,level,mode).map(repairOperationDiversityR9);
}
export function mathM3R10Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R9Pool(topic,subtopic,level,mode).map(repairOperationDiversityR10);
}
export function mathM3R11Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R10Pool(topic,subtopic,level,mode).map(repairOperationMixedR11);
}
export function mathM3R12Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R11Pool(topic,subtopic,level,mode).map(repairOperationTransferR12);
}
export function mathM3R13Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R12Pool(topic,subtopic,level,mode).map(repairOperationTransferR13);
}
export function mathM3R14Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R13Pool(topic,subtopic,level,mode).map(repairOperationAdvancedR14);
}
export function mathM3R15Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R14Pool(topic,subtopic,level,mode).map(repairOperationTransferR15);
}
export function mathM3R16Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R15Pool(topic,subtopic,level,mode).map(repairOperationClassificationR16);
}
export function mathM3R17Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R16Pool(topic,subtopic,level,mode).map(repairOperationRationalClassificationR17);
}
export function mathM3R18Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R17Pool(topic,subtopic,level,mode).map(repairOperationClassificationR18);
}
export function mathM3R19Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R18Pool(topic,subtopic,level,mode).map(repairOperationClassificationR19);
}
/** R20 frozen baseline, retained for historical regression and evidence. */
export function mathM3R20Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R19Pool(topic,subtopic,level,mode).map(repairOperationClassificationR20);
}
export const MATH_M3_NEW_TOTAL=MATH_SUBTOPICS.length*MATH_MODES.length*(10+15+25);
export const MATH_M3_TOTAL=MATH_SUBTOPICS.length*MATH_MODES.length*(30+50+70);

/** R21 selection preview only; production uses selective R26 successor layer. */
export function mathM3R21CandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R19Pool(topic,subtopic,level,mode).map(repairOperationClassificationR21Candidate);
}

/** Historical R26, preserved for evidence. */
export function mathM3R26Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R20Pool(topic,subtopic,level,mode).map(repairOperationR22Candidate).map(repairOperationR23Candidate);
}

/** R30: combine the disjoint R21, R26 and R28 successors. */
export function mathM3Pool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R21CandidatePool(topic,subtopic,level,mode).map(repairOperationR22Candidate).map(repairOperationR23Candidate).map(repairOperationZeroR28Candidate).map(repairOperationRootR28Candidate);
}

/** R38 preflight only. Preserve the R30 bank and all historical evidence until
 * the new oracles, manifest hashes, distribution and C09 are reconciled. */
export function mathM3R38CandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3Pool(topic,subtopic,level,mode).map(repairOperationR36Candidate).map(repairOperationR37Candidate);
}

/** R50 integration preview, intentionally not connected to student sessions.
 * R30/R38 retain their historical semantics. Activation requires bilateral G
 * adjudication, updated frozen selections and CI. */
export function mathM3R50ActivationPool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R38CandidatePool(topic,subtopic,level,mode).map(repairOperationR41Candidate);
}

/** Student-facing R56 pool. R30 remains reproducible for historical evidence. */
export function mathM3ActivePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 return mathM3R50ActivationPool(topic,subtopic,level,mode).map(repairOperationR61Candidate);
}

/** R103 production version. R64 remains reproducible for historical evidence. */
export function mathM3PublishedPool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 const bank=mathM3ActivePool(topic,subtopic,level,mode);
 return topic==="Aritmética"&&subtopic==="Operaciones"?bank.map(projectR99Activation):bank;
}

/** R114 runtime; R103 pool remains immutable for historical evidence. */
export function mathM3CurrentPool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 const bank=mathM3PublishedPool(topic,subtopic,level,mode);
 return topic==="Aritmética"&&subtopic==="Operaciones"?bank.map(projectR114Activation):bank;
}

/** R130 student-facing bank. R114 current-pool name remains an immutable legacy evidence API. */
import {adaptFactor} from './factors';
import {adaptPower} from './powers';
import {adaptTables} from './tables';
import {adaptDispersion} from './dispersion';
import {adaptProbability} from './probability';
import {adaptAverage} from "./averages";
export function mathM3RuntimePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{const bank=mathM3CurrentPool(topic,subtopic,level,mode);
 if(topic==="Aritmética" && subtopic==="MCD y MCM"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptFactor(item,k,start+index));
 }
 if(topic==="Aritmética" && subtopic==="Potencias"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptPower(item,k,start+index));
 }
 if(topic==="Estadística y probabilidad" && subtopic==="Tablas y gráficas"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptTables(item,k,start+index));
 }
 if(topic==="Estadística y probabilidad" && subtopic==="Dispersión de datos"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptDispersion(item,k,start+index));
 }
 if(topic==="Estadística y probabilidad" && subtopic==="Probabilidad"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptProbability(item,k,start+index));
 }
 if(topic==="Estadística y probabilidad" && subtopic==="Promedios"){
  const k=["principiante","intermedio","avanzado"].indexOf(level);
  const start=["clasificar","quiz","construir"].indexOf(mode)*bank.length;
  return bank.map((item,index)=>adaptAverage(item,k,start+index));
 }
 return topic==="Aritmética"&&subtopic==="Operaciones"?bank.map(repairOperationR119Candidate):bank;}

import {repairOperationR123Candidate} from "./math-operations-r123-candidate";
/** R141 live projection; R130 runtime pool stays frozen for historical tests. */
export function mathM3LivePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{const bank=mathM3RuntimePool(topic,subtopic,level,mode);return topic==="Aritmética"&&subtopic==="Operaciones"?bank.map(repairOperationR123Candidate):bank;}

import {repairOperationR173Candidate} from "./math-operations-r173-candidate";
/** R197 projection of the eleven remaining successors. Keep R141 frozen.
 * Not connected to student sessions until manifest reconciliation and admission. */
export function mathM3R197CandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):MathModel[]{
 const bank=mathM3LivePool(topic,subtopic,level,mode);
 return topic==="Aritmética"&&subtopic==="Operaciones"?bank.map(repairOperationR173Candidate):bank;
}
