// Real Chromium/Firefox candidate checks, separate local-only test bundle.
// Reuses M4 installed browsers and production CSS. R142 opt-in tests actual route.
import assert from 'node:assert/strict';import {createServer} from 'node:http';import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';import {join,resolve} from 'node:path';import {tmpdir} from 'node:os';import {spawnSync} from 'node:child_process';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const sha=x=>createHash('sha256').update(x).digest('hex');
const production=process.env.RDG_PRODUCTION_ROUTE==='1';
const temp=mkdtempSync(join(tmpdir(),'rdg-r131-')),bundle=join(temp,'fixture.js'),out=production?'m4-rdg-production-evidence':'m4-rdg-candidate-evidence';mkdirSync(out,{recursive:true});
if(!production){const compile=spawnSync('bun',['build','scripts/rdg-candidate-browser-entry.tsx','--target=browser','--outfile='+bundle],{stdio:'inherit'});assert.equal(compile.status,0,'isolated bundle build');}
const cssPaths=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).sort();assert.ok(cssPaths.length,'actual compiled stylesheet unavailable');
const css=cssPaths.map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');
const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><title>RDG candidate browser harness</title></head><body><div id="app"></div><script type="module" src="/fixture.js"></script></body></html>';
const server=production?null:createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle));}else if(p==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css);}else if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);}else{res.statusCode=404;res.end();}});
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=production?(process.env.M4_BASE_URL??'http://127.0.0.1:4173'):'http://127.0.0.1:'+server.address().port;
const specs=[
 {key:'reading',name:'Idea principal',guided:3,answers:['Conservar semillas locales para la próxima siembra','Clientes y puestos ayudan a reducir los desechables','Horario sabatino ampliado para facilitar el acceso estudiantil','El grupo aprovecha agua de lluvia para regar el huerto','Los grupos ajustan y revisan horarios para reducir conflictos por ruido','Cómo conservar y organizar las fotografías familiares'],decisions:[0,1,2]},
 {key:'cell',name:'Célula',guided:4,answers:['Porque carece de organización celular y replicación autónoma','A procariota; B eucariota','Síntesis de proteínas','Pared de celulosa y cloroplastos','Las células nuevas provienen de células preexistentes','El microorganismo con envoltura nuclear presenta organización eucariota','Producción de ATP por respiración aerobia mitocondrial','Puede ser una célula vegetal no fotosintética'],decisions:[0,1,2,0]}
].filter(spec=>!production||spec.key!=="cell");
const results=[];
try{for(const [engine,browserType] of [['chromium',chromium],['firefox',firefox]]){const browser=await browserType.launch({headless:true});try{
 for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]])for(const spec of specs){
 const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});try{const page=await context.newPage(),errors=[],third=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(origin+'/'))third.push(req.url());});
 const selection=spec.key==='reading'?{area:'espanol',tema:'Comprensión lectora',subtema:'Idea principal',modo:'quiz',nivel:'avanzado'}:{area:'naturales',tema:'Biología',subtema:'Célula',modo:'construir',nivel:'intermedio'};
 const path=production?'/?'+new URLSearchParams(selection):'/?route='+spec.key;
 await page.goto(origin+path);const entry=page.getByRole('link',{name:/Modo Repaso/});await entry.waitFor();await page.evaluate(()=>localStorage.setItem('rdg-test-sentinel','preserve'));const before=await page.evaluate(()=>JSON.stringify(localStorage));await entry.focus();await page.keyboard.press('Enter');await page.getByRole('heading',{name:'Modo Repaso: '+spec.name}).waitFor();
 // Each foundation lab has real progressive decisions and causal feedback.
 let lab=0;
 if(spec.key==='reading'){await page.getByRole('button',{name:'Explorar mapa de tema, idea y evidencias'}).click();for(const [i,key] of [0,1,2,0].entries()){const buttons=page.getByRole('group',{name:'Decisiones del mapa de lectura'}).getByRole('button');await buttons.nth((key+1)%3).click();await buttons.nth(key).click();await page.getByText('Relaciones construidas: '+(i+1)+' de 4',{exact:true}).waitFor();lab++;if(i<3)await page.getByRole('button',{name:'Construir siguiente vínculo'}).click();}await page.getByRole('button',{name:'Cerrar mapa de lectura'}).click();}
 else{await page.getByRole('button',{name:'Construir relaciones de teoría celular y función'}).click();for(const [i,key] of [0,1,2,0,1,2,0,1].entries()){const buttons=page.getByRole('group',{name:'Decisiones de aplicación celular'}).getByRole('button');await buttons.nth((key+1)%3).click();await buttons.nth(key).click();await page.getByText('Relaciones aplicadas: '+(i+1)+' de 8',{exact:true}).waitFor();lab++;if(i<7)await page.getByRole('button',{name:'Aplicar siguiente relación'}).click();}await page.getByRole('button',{name:'Cerrar laboratorio celular'}).click();}
 let correct=0,wrong=0,transferCorrect=0;
 for(const [i,answer] of spec.answers.entries()){
 const group=page.getByRole('group',{name:'Alternativas'}),right=group.getByRole('button',{name:answer,exact:true});await right.waitFor();
 if(i<spec.guided){assert.ok(await right.isDisabled());const reveal=page.getByRole('button',{name:'Revelar siguiente relación'});while(await reveal.isEnabled())await reveal.click();const concepts=page.getByRole('group',{name:'Relaciones conceptuales'}).getByRole('button'),key=spec.decisions[i];await concepts.nth((key+1)%3).click();assert.ok(await right.isDisabled());await concepts.nth(key).click();assert.ok(await right.isEnabled());}
 else{assert.equal(await page.getByRole('region',{name:'Organizador de razonamiento'}).count(),0);assert.equal(await page.getByRole('region',{name:'Decisión conceptual'}).count(),0);assert.equal(await page.getByRole('region',{name:/Fundamentos de la idea principal|Laboratorio de relaciones celulares|Fundamentos de la célula/}).count(),0);}
 const chooseRight=(i+(profile==='mobile'?1:0))%2===0;
 if(chooseRight){await right.focus();await page.keyboard.press('Enter');correct++;if(i>=spec.guided)transferCorrect++;}
 else{const opts=group.getByRole('button');let chosen=false;for(let j=0;j<await opts.count();j++)if((await opts.nth(j).innerText())!==answer){await opts.nth(j).click();chosen=true;break;}assert.ok(chosen);wrong++;}
 const feedback=page.getByRole('status');await feedback.getByText(chooseRight?'Correcto':'Revisa tu decisión',{exact:true}).waitFor();assert.ok((await feedback.innerText()).length>40);assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('role')),'status');await feedback.getByRole('button',{name:'Continuar'}).click();
 const expectedHeading=i+1===spec.answers.length?'H2':'H3';
 await page.waitForFunction(tag=>document.activeElement?.tagName===tag&&document.activeElement?.getAttribute('tabindex')==='-1',expectedHeading);
 assert.equal(await page.evaluate(()=>document.activeElement?.tagName),expectedHeading,'focus after Continue');
 }
 await page.getByRole('status').getByText('Aciertos de transferencia: '+transferCorrect+' de '+(spec.answers.length-spec.guided),{exact:true}).waitFor();
 await page.getByRole('button',{name:'Reiniciar repaso'}).click();await page.getByText('Actividad 1 de '+spec.answers.length,{exact:true}).waitFor();await page.waitForFunction(()=>document.activeElement?.tagName==='H3'&&document.activeElement?.getAttribute('tabindex')==='-1');
 await page.setViewportSize({width:360,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
 await page.screenshot({path:out+'/'+engine+'-'+profile+'-'+spec.key+'.png',fullPage:true});
 const back=page.getByRole('link',{name:'Volver a los juegos'}).first();await back.focus();await page.keyboard.press('Enter');if(production){
  const sub=page.getByRole('combobox',{name:'Subtema de estudio',exact:true});await sub.waitFor();assert.equal(await sub.inputValue(),selection.subtema);
  assert.equal(await page.getByRole('combobox',{name:'Tema de estudio',exact:true}).inputValue(),selection.tema);
  const q=new URL(page.url()).searchParams;for(const [k,v] of Object.entries(selection))assert.equal(q.get(k),v,k+' return');assert.equal(q.has('repaso'),false);
  assert.equal(await page.getByRole('link',{name:/Modo Repaso/}).count(),1);
 }else await page.getByRole('heading',{name:spec.name,exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before);assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
 const record={route:spec.key,engine,profile,activities:spec.answers.length,correct,wrong,lab,transfer:spec.answers.length-spec.guided,scope:production?'PRODUCTION_ROUTE_CANDIDATE':'ISOLATED_CANDIDATE_SHELL',status:'PASS'};results.push(record);console.log((production?'ADM_R142_RDG ':'ADM_R131_RDG ')+JSON.stringify(record));
 }finally{await context.close();}}
 }finally{await browser.close();}}
 assert.equal(results.length,production?4:8);writeFileSync(out+'/report.json',JSON.stringify({authority:production?'PRODUCTION_ROUTE_CANDIDATE_NO_RDG_READY':'CANDIDATE_BROWSER_ONLY_NO_RDG_READY',results,stylesheet_sha256:sha(css),entry_sha256:sha(readFileSync(production?'src/routes/index.tsx':'scripts/rdg-candidate-browser-entry.tsx')),physical_device:false,screen_reader:false},null,2)+'\n');
}finally{if(server)await new Promise(r=>server.close(r));rmSync(temp,{recursive:true,force:true});}
