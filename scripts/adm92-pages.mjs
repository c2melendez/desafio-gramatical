// Pages only. Verify the nine M4 changes before composing the AMS successor.
// Never copy the QA probe, the private preview tree or the M4-only exports.
import {readFileSync,writeFileSync,mkdirSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,resolve,relative} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const hash=b=>createHash('sha256').update(b).digest('hex');
export function admPresentation(amsSurface){
 const spec=JSON.parse(readFileSync('qa/certification/adm92-pages.json'));
 const patch=resolve('qa/certification/adm92-preview.patch');
 assert.equal(hash(readFileSync(patch)),'55e32cf069f031cc6943dcc48ff3ba94d4acddba1e8a723ff8437dafcfc84b3d');
 const files=new Map(),seen=new Set(),root=mkdtempSync(resolve(tmpdir(),'pages92-'));
 try{
  for(const [path,v] of Object.entries(spec.dependencies)){
   const dest=resolve(root,path);
   assert(dest.startsWith(root+'/'));
   const bytes=readFileSync(path);
   assert.equal(hash(bytes),v.original,path);
   mkdirSync(dirname(dest),{recursive:true});
   writeFileSync(dest,bytes);
  }
  execFileSync('git',['apply',patch],{cwd:root});
  for(const [path,v] of Object.entries(spec.dependencies)){
   const source=readFileSync(resolve(root,path),'utf8');
   assert.equal(hash(source),v.candidate,path);
   if(v.original!==v.candidate)files.set(path,source);
  }
  assert.equal(files.size,9);

  // Keep the original admissions reproducible. Only the teacher build
  // consumes these extra views. No question provider or key is rewritten.
  const r5='src/components/review/OperationsReviewR5.tsx';
  const student=readFileSync(r5);
  assert.equal(hash(student),'f98f49dbbabd2289192e648a21e8bd6d9e24f106d479e0390edfb81cb227f455',r5);
  writeFileSync(resolve(root,r5),student);
  const bridge='src/components/review/LearningBridge.tsx';
  const base=readFileSync(bridge);
  assert.equal(hash(base),'a6ac132fd0fac95ed61bcecdb6630170c5cd9987696fd2733bceb5d57f2c3476',bridge);
  writeFileSync(resolve(root,bridge),base);
  execFileSync('git',['apply',resolve('scripts/adm92-fields.patch')],{cwd:root});
  for(const name of ['OperationsReviewR5','OperationsReviewR6','CellReviewR4','SharedReview','LearningBridge']){
   const path='src/components/review/'+name+'.tsx';
   const updated=readFileSync(resolve(root,path),'utf8');
   assert.notEqual(updated,files.get(path)??(path===r5?student:base).toString(),name);
   files.set(path,updated);
  }
  const grammar='src/notation.mjs';
  files.set(grammar,amsSurface(readFileSync(resolve(root,grammar),'utf8')));
 }finally{rmSync(root,{recursive:true,force:true})}
 return {name:'adm92-pages',enforce:'pre',apply:'build',
  load(id){
   const path=relative(process.cwd(),id);
   if(!files.has(path))return null;
   seen.add(path);
   return files.get(path);
  },
  generateBundle(){
   assert.deepEqual(seen,new Set(files.keys()),'Incomplete ADM presentation');
   this.emitFile({type:'asset',fileName:'adm92.json',source:JSON.stringify({
     revision:spec.review,checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
     modules:seen.size,ams:hash(files.get('src/notation.mjs')),fields:hash(readFileSync('scripts/adm92-fields.patch')),reviewed:spec.retained,sourceRun:spec.run})});
  }};
}
