// Pages only. Compile the nine reviewed presentation changes in memory.
// Never copy the QA probe, the private preview tree or the M4-only exports.
import {readFileSync,writeFileSync,mkdirSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,resolve,relative} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const hash=b=>createHash('sha256').update(b).digest('hex');
export function admPresentation(){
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
     modules:seen.size,reviewed:spec.retained,sourceRun:spec.run})});
  }};
}
