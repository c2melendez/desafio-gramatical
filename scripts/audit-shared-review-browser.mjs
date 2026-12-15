// One candidate audit for the shared routes. Reuse the M4 browser install, compiled CSS,
// native SharedReview and original stimuli. No public navigation or semantic PASS.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync,execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const entry='scripts/rdg-shared-review-browser-entry.tsx',out='m4-rdg-shared-candidate-evidence';
const tmp=mkdtempSync(join(tmpdir(),'rdg-shared-')),bundle=join(tmp,'fixture.js');
mkdirSync(out,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
let server;
const records=[],gameRecords=[];
// Independently reviewed visible solutions for the actual candidate stimuli.
// This oracle is not imported from the candidate or from its answer fields.
const specs=[
 {scope:'proportions',title:'Proporciones',prefix:'PR',guided:[52/8*14,6*2500/100,5*18/15,96*7/12,144/(3*4)*5*6,42*2/7+24/4,76/4*9].map(String),transfer:[18/(45/5-28/4),18*240/160,8*(15-3)/6,12/3*5,(142-14*5)/9,100*(32/4+18*2/9)/(32+18),150/6*(14-3)*88/100].map(String)},
 {scope:'inference',title:'Inferencias',prefix:'IN',guided:['El grupo probablemente no verá esa función','La humedad dificultó que las piezas estuvieran listas','El sistema nuevo pudo contribuir, pero no se aisló su efecto'],transfer:['Nuria probablemente busca algo que olvidó','Dependía de información que todavía no estaba disponible','El horario pudo ayudar, pero la gratuidad también pudo influir']},
 {scope:'critical',title:'Lectura crítica',prefix:'LC',guided:['La afirmación de que es el espacio más acogedor','Mediciones comparables de gradas cubiertas y descubiertas en horarios equivalentes','El anuncio busca persuadir y la selección desconocida limita la generalización'],transfer:['El registro contradice la cifra del acta: en junio solo constan 4 reparaciones terminadas','Los tiempos de espera antes y después, con demanda y personal comparables','La selección de casos y la ausencia de comparación impiden establecer superioridad general']},
 {scope:'vocabulary',title:'Vocabulario en contexto',prefix:'VC',guided:['Pérdida','Breve','Nivel del edificio','La intervención se puede deshacer donde se conserva el barniz original','Como fecha posible, pendiente de comprobación'],transfer:['Cambiar la fecha','A intervalos','Grupo organizado para colaborar','Las correas de los relojes de la serie L pueden sustituirse entre sí','Guardar semillas es una posibilidad que aún requiere pruebas']},
 {scope:'genetics',title:'Genética',prefix:'GE',guided:['La información de la región de ADN se transcribe en ARN','50 %','El ambiente puede influir en el fenotipo aun con genotipos iguales','A y O','Alteración numérica cromosómica','B+','Las hijas XX','La variante somática se detectó en piel, sin evidencia de transmisión germinal'],transfer:['ARN mensajero','25 %','Una comparación directa de las secuencias de ADN relevantes','A y B','Secuencia con sustitución; número de cromosomas habitual.','A−','De la madre','Se observó un cambio de color. Falta comprobar su transmisión.']}
];
try{
 const gameModels=execFileSync('bun',['-e','import {projectProportionsGames} from "./qa/certification/rdg/proportions-game-candidates.mjs"; process.stdout.write(JSON.stringify(projectProportionsGames().map(({model})=>model)));'],{encoding:'utf8'});
 assert.equal(JSON.parse(gameModels).length,15);
 assert.equal(spawnSync('bun',['build',entry,'--target=browser','--outfile='+bundle,'--define','ADM_PROPORTIONS_GAME_MODELS='+gameModels],{stdio:'inherit'}).status,0);
 const css=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).sort().map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');assert.ok(css.length);
 server=createServer((req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle));}else if(path==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css);}else if(path==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><div id="app"></div><script type="module" src="/fixture.js"></script></html>');}else{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 for(const [engine,kind] of [['chromium',chromium],['firefox',firefox]]){const browser=await kind.launch({headless:true});try{
  for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]])for(const spec of specs){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))third.push(r.url());});
    const url=origin+'/?route='+spec.scope,storage='rdg:shared-candidate:'+spec.scope+':r1',btn=name=>page.getByRole('button',{name,exact:true}),feedback=page.getByTestId('review-feedback'),group=page.getByRole('group',{name:'Respuestas'}),bridge=page.getByRole('region',{name:'Organizador de razonamiento'});
    await page.goto(url);await page.evaluate(()=>localStorage.setItem('rdg-test-sentinel','preserve'));await page.getByRole('link',{name:'Modo Repaso · Candidato'}).press('Enter');await page.getByRole('heading',{name:'Modo Repaso: '+spec.title}).waitFor();
    let guided=0,transfer=0,retries=0,optional=0;
    for(const [i,key] of spec.guided.entries()){
     await page.locator('#task-'+spec.prefix+'-A'+(i+1)).waitFor();assert.equal(await group.getByRole('button').count(),4);
     assert.ok(await bridge.isVisible());assert.ok(await group.getByRole('button',{name:key,exact:true}).isEnabled());
     if(i%2===0){const reveal=btn('Revelar siguiente paso');while(await reveal.isEnabled())await reveal.click();optional++;}
     if(i===0){const options=group.getByRole('button');const wrong=options.filter({hasNotText:key});assert.ok(await wrong.count());await wrong.first().click();await btn('Comprobar').click();await feedback.getByText('Revisa este paso',{exact:true}).waitFor();await btn('Intentar de nuevo').click();await page.waitForFunction(()=>document.activeElement?.closest('[role=group]')?.getAttribute('aria-label')==='Respuestas');retries++;}
     await group.getByRole('button',{name:key,exact:true}).press('Enter');await btn('Comprobar').click();await feedback.getByText('¡Bien razonado!',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('data-testid')),'review-feedback');
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+spec.scope+' guided '+i);
     guided++;await btn('Siguiente').click();
    }
    await page.getByRole('heading',{name:'Conecta las ideas'}).waitFor();await btn('Siguiente').click();
    for(const [i,key] of spec.transfer.entries()){
     await page.locator('#task-'+spec.prefix+'-T'+(i+1)).waitFor();assert.equal(await bridge.count(),0);assert.equal(await btn('Necesito una pista').count(),0);assert.equal(await group.getByRole('button').count(),4);
     await group.getByRole('button',{name:key,exact:true}).press('Enter');await btn('Comprobar').click();await feedback.getByText('¡Bien razonado!',{exact:true}).waitFor();assert.equal(await btn('Intentar de nuevo').count(),0);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+spec.scope+' transfer '+i);
     transfer++;if(i<spec.transfer.length-1)await btn('Siguiente').click();
    }
    const final=spec.guided.length+spec.transfer.length;assert.equal(await page.evaluate(k=>localStorage.getItem(k),storage),String(final));await page.reload();await page.locator('#task-'+spec.prefix+'-T'+spec.transfer.length).waitFor();assert.equal(await feedback.count(),0);assert.ok(await btn('Comprobar').isDisabled());
    assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).sort()),[storage,'rdg-test-sentinel'].sort());assert.equal(await page.evaluate(()=>localStorage.getItem('rdg-test-sentinel')),'preserve');
    await page.screenshot({path:join(out,spec.scope+'-'+engine+'-'+profile+'.png'),fullPage:true,animations:'disabled'});await page.getByRole('link',{name:'Volver a los juegos'}).first().press('Enter');await page.getByRole('heading',{name:spec.title,exact:true}).waitFor();assert.equal(page.url(),url);assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
    records.push({scope:spec.scope,engine,profile,guided,transfer,retries,optional,resume:true,answerPersistence:false,new_pass:0});console.log('ADM_SHARED_REVIEW_BROWSER '+JSON.stringify(records.at(-1)));
   }finally{await context.close();}
  }
  // Use the same browser and viewport matrix for the staged Games provider.
  const gameCases=[
   {mode:'clasificar',buttons:['Verdadero','Verdadero','Verdadero'],cause:'Conservaste la distancia en centímetros.'},
   {mode:'quiz',buttons:['7200'],cause:'Conservaste la distancia en centímetros.'},
   {mode:'construir',buttons:['300','48'],cause:'Usaste la escala de un centímetro dibujado para todo el tramo.'}
  ];
  for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]]){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});
   try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))third.push(r.url());});
    for(const spec of gameCases){
     await page.goto(origin+'/?route=proportions-game&mode='+spec.mode);
     await page.getByRole('heading',{name:/En un croquis de un sendero/}).waitFor();
     for(const button of spec.buttons) await page.getByRole('button',{name:button,exact:true}).press('Enter');
     const feedback=page.getByRole('region',{name:'Explicación del resultado'});
     await feedback.getByText(spec.cause,{exact:false}).waitFor();
     assert.ok((await feedback.textContent()).includes('La escala 1:n representa'));
     assert.ok(await feedback.evaluate(element=>document.activeElement===element));
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
     await page.getByRole('button',{name:'Continuar',exact:true}).press('Enter');
     await page.getByText('2/10',{exact:true}).waitFor();
     assert.equal(await page.evaluate(()=>localStorage.length),0);
     gameRecords.push({engine,profile,mode:spec.mode,specific_feedback:true,keyboard:true,round_advanced:true,storage_isolated:true,new_pass:0});
     console.log('ADM_PROPORTIONS_GAME_PREVIEW '+JSON.stringify(gameRecords.at(-1)));
    }
    assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
   }finally{await context.close();}
  }
 }finally{await browser.close();}}
 assert.equal(records.length,specs.length*4);
 assert.equal(gameRecords.length,12);
 const paths=[entry,'scripts/audit-shared-review-browser.mjs','src/components/review/SharedReview.tsx','src/lib/rdg/proportions-candidate.ts','src/lib/rdg/inference-candidate.ts','src/lib/rdg/critical-candidate.ts','src/lib/rdg/genetics-candidate.ts','src/lib/rdg/vocabulary-candidate.ts','src/routes/matematicas.tsx','qa/certification/rdg/proportions-game-preview.tsx','qa/certification/rdg/proportions-game-candidates.mjs'];
 writeFileSync(join(out,'report.json'),JSON.stringify({authority:'ISOLATED_SHARED_REVIEW_BROWSER_NO_RDG_READY',checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dependencies:Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))])),stylesheet_sha256:sha(css),records,game_preview:gameRecords,physical_device:false,screen_reader:false,new_pass:0},null,2)+'\n');
}finally{if(server)await new Promise(r=>server.close(r));rmSync(tmp,{recursive:true,force:true});}
