import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inspectGE,reviewGE} from './ge-review.mjs';
const all=reviewGE();
for(const {item,mode} of all){
 const bad=structuredClone(item);
 if(mode==='quiz')bad.answerIndex=(bad.answerIndex+1)%4;
 if(mode==='clasificar')bad.assertions[1].truth=!bad.assertions[1].truth;
 if(mode==='construir')bad.steps[1].answerIndex=(bad.steps[1].answerIndex+1)%4;
 assert.throws(()=>inspectGE(bad));assert.throws(()=>inspectGE({...item,prompt:'Sin pistas'}));
}
console.log(all.length,createHash('sha256').update(JSON.stringify(all.map(x=>[x.item.id,x.content_sha256]))).digest('hex'));
