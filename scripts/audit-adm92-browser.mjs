import {mkdtempSync,rmSync,readFileSync,writeFileSync,copyFileSync,cpSync,symlinkSync,appendFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const cwd=mkdtempSync(join(tmpdir(),'adm92-'));
const run=(cmd,args)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const browser=await chromium.launch();
try{
 const native=join(cwd,'native.json');
 const models=join(cwd,'games.json');
 execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','scripts/adm92-c09.mjs',models,native],{stdio:'inherit'});
 const games=JSON.parse(readFileSync(models));
 cpSync('src',join(cwd,'src'),{recursive:true});
 symlinkSync(resolve('node_modules'),join(cwd,'node_modules'),'dir');
 mkdirSync(join(cwd,'qa/certification/rdg'),{recursive:true});
 for(const f of ['tsconfig.json','qa/certification/rdg/proportions-game-preview.tsx'])copyFileSync(f,join(cwd,f));
 copyFileSync('scripts/probe-adm92.tsx',join(cwd,'probe.tsx'));
 // Test private lesson components in a disposable copy, with unchanged logic.
 for(const file of ['OperationsReviewR6','CellReviewR4'])appendFileSync(join(cwd,'src/components/review',file+'.tsx'),'\nexport {Guided};\n');
 async function check(interactive=false){
   run('bun',['build','probe.tsx','--target=browser','--outfile=probe.js']);
   const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
   const inputs={Enter:0,Space:0,tap:0};
   if(interactive)await page.exposeFunction('admInput',async(kind,x,y)=>{
     assert(Object.hasOwn(inputs,kind));
     if(kind==='tap')await page.touchscreen.tap(x,y);
     else await page.keyboard.press(kind);
     inputs[kind]++;
   });
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body><div id="app"></div></body></html>'}));
   await page.goto('http://127.0.0.1/');
   // Both bundles must receive the same permutations.
   await page.evaluate(()=>{let seed=92;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);});
   await page.addScriptTag({path:join(cwd,'probe.js'),type:'module'});
   await page.waitForFunction(()=>typeof window.probe==='function');
   const report=await page.evaluate(data=>window.probe(data),games);
   if(interactive){
     const decisions=games.reduce((n,[,q])=>n+(q.mode==='quiz'?1:q.mode==='clasificar'?q.assertions.length:q.steps.length),0);
     assert.equal(inputs.Enter+inputs.Space+inputs.tap,decisions+report.reviewChecks.length*2);
     assert(Object.values(inputs).every(n=>n>0));
     console.log('ADM92_H_DRIVER',decisions,'game decisions',report.reviewChecks.length*2,'review actions',inputs,'Chromium emulation only');
   }
   await page.close();
   assert.deepEqual(errors,[]);
   return report;
 }
 const before=await check();
 run('git',['apply',resolve('qa/certification/adm92-preview.patch')]);
 const after=await check(true);
 const bundle=createHash('sha256').update(readFileSync(join(cwd,'probe.js'))).digest('hex');
 assert.deepEqual(after.observations,before.observations);
 assert.deepEqual(after.reviewChecks,before.reviewChecks);
 const reviewChecks=after.reviewChecks;
 assert.equal(reviewChecks.filter(x=>x.kind==='transfer').length,30);
 console.log('ADM92_REVIEW_OPTIONS',reviewChecks.length,reviewChecks.reduce((n,x)=>n+x.paths,0),
   'recovered',after.mathGames+after.mathReview,'new_pass=0');
 delete after.reviewChecks;
 delete before.reviewChecks;
 assert(reviewChecks.every(x=>x.production==='NO_APLICA'));
 const historical=JSON.parse(readFileSync(native));
 assert.equal(historical.length,after.observations.length);
 const rows=historical.map((e,i)=>{
   const observation=after.observations[i];
   assert.equal(e.id,observation.id);
   assert.equal(observation.production,'NO_APLICA');
   assert(e.id.includes('-'+observation.mode+'-'));
   return {...e,paths:observation.paths,visible_hash:observation.hash,
    H:{status:'PARTIAL',component:observation.component,version:bundle,mode:observation.mode,production:observation.production,
     physical:['navigation','touch','screen_reader'],revision:'d0243b23062501f4843d465c1993882016d3919c'}};
 });
 console.log('ADM92_H_CHOICE_ONLY',rows.length,reviewChecks.length,'production=NO_APLICA physical=PENDING new_pass=0');
 delete before.observations;
 delete after.observations;
 const paths=[...readFileSync('qa/certification/adm92-preview.patch','utf8').matchAll(/^\+\+\+ b\/(.+)$/gm)].map(m=>m[1]);
 const dependencies=Object.fromEntries([...paths,'src/Natural.tsx','src/notation.mjs','src/vendor/temml.mjs'].map(path=>{
   const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
   return [path,{original:sha(path),candidate:sha(join(cwd,path))}];
 }));
 console.log('ADM92_PLAY_BROWSER',JSON.stringify({before,after}));
 assert.equal(before.hash,after.hash);
 assert.equal(before.reflow.tasks,14);
 assert.deepEqual(after.reflow,{tasks:14,overflow:[]});
 const coverage=checkCoverage(rows,JSON.parse(readFileSync('qa/certification/adm92-c09.json')).topics,readFileSync);
 const {topics}=JSON.parse(readFileSync('qa/certification/adm92-c09.json'));
 assert.deepEqual(after.mathByTopic,Object.fromEntries(Object.entries(topics).map(([name,t])=>[name,t.banks.juegos.math_ids])));
 assert.deepEqual([after.games,after.lessons,after.transfer,after.mathReview,after.paths],[1350,46,30,55,6826]);
 const physical={};
 for(const item of [...rows,...reviewChecks]){
   const component=item.H?.component??item.component;
   assert(['CandidateCard','ScienceExerciseCard','MathExerciseCardR181','MathExerciseCard','ReviewActivity','OperationsReviewR6','CellReviewR4'].includes(component));
   physical[component]??={version:bundle,pending:['navigation','touch','screen_reader'],count:0};
   physical[component].count++;
 }
 assert.equal(Object.values(physical).reduce((n,r)=>n+r.count,0),1426);
 console.log('ADM92_H_COMPONENTS',JSON.stringify(Object.fromEntries(Object.entries(physical).map(([k,v])=>[k,v.count]))));
 const receipt='m4-rdg-shared-candidate-evidence/adm92.json';
 writeFileSync(receipt,JSON.stringify({physical,bundle,checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),before,after,dependencies,coverage,reviewChecks,rows,new_pass:0})+'\n');
 execFileSync(process.execPath,['--import','./scripts/ts-resolve.mjs','scripts/adm92-c09.mjs',models,native,receipt],{stdio:'inherit'});
}finally{
 await browser.close();
 rmSync(cwd,{recursive:true,force:true});
}

// C09: compare M4 observations with each selected ID, not only global totals.
// Peer manifest at academia-paa-phuma 67ab5f844ae452dbbbed49409d633561918b19d7.
function checkCoverage(rows,topics,read){
 const sha=value=>createHash('sha256').update(value).digest('hex');
 assert.equal(sha(read('qa/certification/adm92-c09.json')),'13073d4840c3999ad7a575a7d5f52a98844835ff7aaa6e6e4b9ed3000253cb8e');
 const remaining=new Map(rows.map(r=>[r.id,r]));
 assert.equal(remaining.size,rows.length);
 const {fronts}=JSON.parse(read('qa/certification/rdg/continuity-v242.json'));
 const coverage={};
 for(const [topic,spec] of Object.entries(topics)){
  const front=fronts.find(f=>f.scope.subtopic===topic);
  const index=[],visible=[],strata={};
  for(const manifest of front.selection_paths){
   for(const q of JSON.parse(read(manifest)).items){
    const r=remaining.get(q.id);
    assert(remaining.delete(q.id),q.id);
    assert.equal(r.hash,q.content_sha256,q.id);
    assert.equal(r.plan,spec.plan_sha256,q.id);
    assert.match(r.visible_hash,/^[a-f0-9]{64}$/);
    const [,mode,level]=q.id.match(/-(clasificar|quiz|construir)-(principiante|intermedio|avanzado)-\d+$/u);
    assert.equal(r.paths,mode==='construir'?7:4,q.id);
    const key=mode+'-'+level;
    strata[key]=(strata[key]??0)+1;
    index.push([q.id,r.hash,level,[...q.objective_ids].sort()]);
    visible.push([q.id,r.visible_hash,r.paths]);
   }
  }
  assert.equal(Object.keys(strata).length,9);
  for(const mode of ['clasificar','quiz','construir']){
   assert.deepEqual(['principiante','intermedio','avanzado'].map(l=>strata[mode+'-'+l]),[30,50,70]);
  }
  const byId=([a],[b])=>a<b?-1:a>b?1:0;
  assert.equal(sha(JSON.stringify(index.sort(byId))),spec.banks.juegos.index,topic);
  coverage[topic]={strata,paths:visible.reduce((n,r)=>n+r[2],0),
   visible_index:sha(JSON.stringify(visible.sort(byId))),new_pass:0};
 }
 assert.equal(remaining.size,0);
 return coverage;
}
