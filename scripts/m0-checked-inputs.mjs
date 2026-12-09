import {execFileSync} from 'node:child_process';
import {readFileSync,lstatSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Fingerprint actual audit inputs, not cleanliness. Generated tracked inputs
// may legitimately differ from HEAD after build; both endpoints must agree.
// Include tracked paths and nonignored untracked inputs, modes and bytes.
const scope=['src','scripts','package.json','bun.lock','bun.lockb','tsconfig.json','qa','docs','public','vite.config.ts'];
export function inputDigest(){
 const git=args=>execFileSync('git',args,{maxBuffer:64*1024*1024});
 const names=[...new Set(git(['ls-files','-z','--cached','--others','--exclude-standard','--',...scope]).toString('utf8').split('\0').filter(Boolean))].sort();
 const hash=createHash('sha256');
 hash.update(JSON.stringify([git(['rev-parse','HEAD']).toString().trim(),process.version,process.platform,process.arch]));
 for(const name of names){
  const st=lstatSync(name);
  if(!st.isFile()||st.isSymbolicLink())throw new Error('nonregular audit input: '+name);
  hash.update(JSON.stringify([name,st.mode&0o777,createHash('sha256').update(readFileSync(name)).digest('hex')]));
 }
 return hash.digest('hex');
}
export function exportChecked(file,data,before){
 if(process.env.M0_EXPORT_CHECKED_REPORTS!=='1')return;
 if(!before)return;
 // Reuse is optional: an unavailable post-scan fingerprint must not turn
 // a successful native audit into FAIL. The downstream consumer runs fresh.
 let after;
 try{after=inputDigest()}catch{return;}
 if(before!==after)return;
 const bytes=JSON.stringify(data,null,2)+'\n';
 writeFileSync(file+'.checked',bytes,{flag:'wx'});
 console.log('M0_CHECKED_REPORT '+file+' '+createHash('sha256').update(bytes).digest('hex')+' '+before);
}
export function captureInputs(){
 if(process.env.M0_EXPORT_CHECKED_REPORTS!=='1')return null;
 try{return inputDigest()}catch{return null}
}
if(process.argv[1]?.endsWith('/m0-checked-inputs.mjs')||process.argv[1]==='scripts/m0-checked-inputs.mjs')console.log(inputDigest());
