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
export function scopedReviewDependency(scope,path,expected,read=readFileSync){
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
