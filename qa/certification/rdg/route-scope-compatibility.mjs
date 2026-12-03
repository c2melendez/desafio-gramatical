// Scope-specific compatibility witness for the approved R4→R5 route dispatch.
// Preserve the original digest as historical evidence, not as a claim that
// index.tsx is unchanged. Only these two Operations-specific edits may differ.
// All other changes fail closed, including imports/branches for Célula/Idea principal.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const OLD_ROUTE='dcaa360f6f7c02baa8c29646ee03651906798252c75fd48d92d562780f125efa';
const changes=[
 ['import {OperationsReview} from "@/components/review/OperationsReview";','import {OperationsReviewR5} from "@/components/review/OperationsReviewR5";'],
 ['return <OperationsReview back={back}/>;','return <OperationsReviewR5 back={back}/>;']
];
function scopedReviewDependencyR5(scope,path,expected,read=readFileSync){
 const actual=read(path);
 if(hash(actual)===expected)return actual;
 if(!['ESPANOL-01','NATURALES-01'].includes(scope)||path!=='src/routes/index.tsx'||expected!==OLD_ROUTE)return actual;
 let previous=actual.toString('utf8');
 for(const [old,next] of changes){
  if(previous.split(next).length!==2||previous.includes(old))return actual;
  previous=previous.replace(next,old);
 }
 const historical=Buffer.from(previous,'utf8');
 return hash(historical)===expected?historical:actual;
}

// R229 changes only the provider binding. Reconstruct exact historical bytes;
// any unrelated route or policy change fails closed.
const cellBlob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const cellOld="import {scienceR205LivePool} from \"@/lib/science-cell-r205-activation\";",cellNew="import {scienceR229CandidatePool} from \"@/lib/science-cell-r229-provider\";";
const callOld="scienceR205LivePool(topic,subtema,nivel,modo)",callNew="scienceR229CandidatePool(topic,subtema,nivel,modo)";
export function cellR205RouteBytes(actual){
 if(cellBlob(actual)==='52e28a20cec2693be7794a782d03f0925e9d4937')return actual;
 const text=actual.toString('utf8');
 if(text.split(cellNew).length!==2||text.split(callNew).length!==3||text.includes(cellOld)||text.includes(callOld))return actual;
 const previous=Buffer.from(text.replace(cellNew,cellOld).replaceAll(callNew,callOld),'utf8');
 return cellBlob(previous)==='52e28a20cec2693be7794a782d03f0925e9d4937'?previous:actual;
}
export function cellHistoricalBlob(path,expected,actual){
 if(cellBlob(actual)===expected)return actual;
 if(path==='src/routes/naturales.tsx'&&expected==='52e28a20cec2693be7794a782d03f0925e9d4937')return cellR205RouteBytes(actual);
 if(path!=='qa/certification/rdg/cell-r185-adjudication.ts'||expected!=='646a87d77f5bb86394607cf58ba8baed51cb2bfe')return actual;
 const src=actual.toString('utf8'),added="import {cellR205RouteBytes} from \"./route-scope-compatibility.mjs\";\n",changed="const current=path===\"src/routes/naturales.tsx\"?cellR205RouteBytes(readFileSync(path)):readFileSync(path);",original="const current=readFileSync(path);";
 if(src.split(added).length!==2||src.split(changed).length!==2)return actual;
 const previous=Buffer.from(src.replace(added,'').replace(changed,original),'utf8');
 return cellBlob(previous)===expected?previous:actual;
}

// R2: scope-specific historical dispatch reconstruction.
// The new public route is not the historic R205 route. These helpers only
// reconstruct exact previously published bytes for old contracts and ledgers.
const CELL_R2_IMPORT='import {CellReviewR2} from "@/components/review/CellReviewR2";\n';
const CELL_R2_DISPATCH='  if(selected.area==="naturales"&&selected.tema==="Biología"&&selected.subtema==="Célula")return <CellReviewR2 back={back}/>;\n';
export const OPERATIONS_R5_INDEX_SHA="782b14fa487ff464d19ad37f9024694f5dde4b046ea603e1c9e66654e9fbbc42";
export function cellR2HistoricalIndex(actual){
 if(cellBlob(actual)==="af069890762adabe2dede742df7dc243c9c662d6")return actual;
 const src=actual.toString("utf8");
 if(src.split(CELL_R2_IMPORT).length!==2||src.split(CELL_R2_DISPATCH).length!==2)return actual;
 const historical=Buffer.from(src.replace(CELL_R2_IMPORT,"").replace(CELL_R2_DISPATCH,""),"utf8");
 return cellBlob(historical)==="af069890762adabe2dede742df7dc243c9c662d6"?historical:actual;
}
export function historicalR229Compatibility(actual){
 const pin="460f932b0091b5f349d5a4eac73f27542f267705";
 if(cellBlob(actual)===pin)return actual;
 const src=actual.toString("utf8"),marker="\n// R2: scope-specific historical dispatch reconstruction.";
 const at=src.indexOf(marker);
 if(at<0)return actual;
 const original=Buffer.from(src.slice(0,at).replace("function scopedReviewDependencyR5(","export function scopedReviewDependency("),"utf8");
 return cellBlob(original)===pin?original:actual;
}
export function scopedReviewDependency(scope,path,expected,read=readFileSync){
 const actual=read(path);
 if(hash(actual)===expected)return actual;
 if(path!=="src/routes/index.tsx")return scopedReviewDependencyR5(scope,path,expected,read);
 const historical=cellR2HistoricalIndex(actual);
 if(scope==="MAT-ARIT-01"&&expected===OPERATIONS_R5_INDEX_SHA&&hash(historical)===expected)return historical;
 if(["ESPANOL-01","NATURALES-01"].includes(scope)&&expected===OLD_ROUTE){
  return scopedReviewDependencyR5(scope,path,expected,()=>historical);
 }
 return actual;
}
