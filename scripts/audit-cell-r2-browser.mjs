// Reuse the installed M4 browsers, compiled product CSS and isolated harness
// pattern from Operations R5. Candidate only, no production mutation.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {cellBrowserReceipt} from './cell-browser-receipt.mjs';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const production=process.env.RDG_PRODUCTION_ROUTE==='1',r3=process.env.RDG_CELL_REVISION==='3';
assert.ok(!production||r3,'Public route now targets R3; R2 historical fixture remains isolated');
const temp=mkdtempSync(join(tmpdir(),'rdg-cell-r2-')),bundle=join(temp,'fixture.js');
const out=r3?'m4-rdg-cell-r3-evidence':'m4-rdg-cell-r2-evidence';mkdirSync(out,{recursive:true});
if(!production){const compile=spawnSync('bun',['build','scripts/rdg-cell-r2-browser-entry.tsx','--target=browser','--outfile='+bundle,'--define','RDG_CELL_R3='+String(r3)],{stdio:'inherit'});assert.equal(compile.status,0);}
const css=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');assert.ok(css.length);
const server=production?null:createServer((req,res)=>{if(req.url==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle))}else if(req.url==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css)}else if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><div id="app"></div><script type="module" src="/fixture.js"></script></html>')}else{res.statusCode=404;res.end()}});
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=production?(process.env.M4_BASE_URL??'http://127.0.0.1:4173'):'http://127.0.0.1:'+server.address().port;
const guidedKeys=['Porque carece de organización celular y replicación autónoma','El registro de separación de la célula inicial','Las células existentes aumentaron de tamaño; no se demuestra aumento de su número.','La célula es unidad estructural y funcional de los seres vivos.','La organización celular y la maquinaria propia para traducir proteínas.','A procariota; B eucariota','Si el ADN está dentro de una envoltura nuclear','Síntesis de proteínas','Puede disminuir el intercambio de esa sustancia sin detener todo transporte.','Los ribosomas sintetizan; el retículo y el Golgi participan en procesamiento y destino.','Procesos de distintos compartimentos pueden contribuir al ATP celular.','Pared de celulosa y cloroplastos','Menor turgencia por pérdida de agua, aun con pared intacta.','Reconocer que núcleo y mitocondrias son rasgos compartidos y buscar características distintivas adicionales.'];
const transferKeys=['Las células nuevas provienen de células preexistentes','El microorganismo con envoltura nuclear presenta organización eucariota','Producción de ATP por respiración aerobia mitocondrial','Puede ser una célula vegetal no fotosintética'];
const results=[];
try{
 for(const [engine,type] of [['chromium',chromium],['firefox',firefox]]){
  const browser=await type.launch({headless:true});
  try{for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]]){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});
   try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(origin+'/'))third.push(q.url())});
    await page.goto(origin+(production?'/?area=naturales&tema=Biolog%C3%ADa&subtema=C%C3%A9lula&modo=construir&nivel=intermedio':''));if(production){const entry=page.getByRole('link',{name:/Modo Repaso/});await entry.focus();await page.keyboard.press('Enter');}await page.getByRole('heading',{name:'Modo Repaso: Célula'}).waitFor();
    const button=name=>page.getByRole('button',{name,exact:true});
    let chapters=0,guided=0,transfers=0,wrong=0,models=0,worked=0,anatomy=0,contextual=0;
    for(let i=0;i<22;i++){
     const intro=page.getByRole('region',{name:'Objetivo y fundamentos'});
     if(await intro.count()){
      if(r3){
       await intro.getByRole('heading',{name:'Primero comprende'}).waitFor();
       const explorer=intro.getByRole('region',{name:'Explorador anatómico de células'});
       for(const [model,part] of [['Célula animal','Núcleo'],['Célula vegetal de hoja','Cloroplasto'],['Bacteria (procariota)','Nucleoide']]){
        await explorer.getByRole('button',{name:model,exact:true}).click();
        const target=explorer.getByRole('button',{name:'Localizar '+part,exact:true});
        await target.focus();await page.keyboard.press('Enter');
        await explorer.getByRole('heading',{name:part,exact:true}).waitFor();anatomy++;
       }
       const ex=intro.getByRole('region',{name:'Ejemplo resuelto'});
       await ex.getByRole('img').waitFor();
       const forward=ex.getByRole('button',{name:'Siguiente paso del ejemplo'});
       while(await forward.isEnabled())await forward.click();
       await ex.getByText('Regla:',{exact:true}).waitFor();worked++;
       const discovery=intro.getByRole('group',{name:'Descubrimiento guiado'});
       const right=['La levadura','La envoltura nuclear','La síntesis de proteínas','El cloroplasto'][chapters];
       const wrongAnswer=(await discovery.getByRole('button').allTextContents()).find(t=>t.trim()!==right);
       assert.ok(wrongAnswer);await discovery.getByRole('button',{name:wrongAnswer.trim(),exact:true}).click();
       await intro.getByText(/^Revisa el modelo\./).waitFor();
       await discovery.getByRole('button',{name:right,exact:true}).click();await intro.getByText(/^Correcto\./).waitFor();
       await page.screenshot({path:join(out,engine+'-'+profile+'-CE0'+(chapters+1)+'.png'),fullPage:true,animations:'disabled'});
      }else{
       await intro.getByRole('group',{name:'Diagnóstico no punitivo'}).getByRole('button').first().click();
       await button('Consultar fundamentos y reglas').click();
      }
      assert.ok(await intro.getByText('Meta:',{exact:true}).isVisible());
      if(chapters===1||chapters===3){
       const model=page.getByRole('region',{name:'Modelo de contraste'});
       const name=chapters===1?(r3?'Comparar el otro modelo':'Cambiar condición de envoltura'):'Cambiar estado hídrico';
       const target=chapters===1?'Eucariota típica':'Mayor turgencia';
       await model.getByRole('button',{name:target,exact:true}).click();await model.getByText(/^Reconsidera:/).waitFor();
       await button(name).click();assert.equal(await model.getByText(/^Reconsidera:/).count(),0);
       await model.getByRole('button',{name:target,exact:true}).click();await model.getByText(/^Correcto:/).waitFor();models++;
      }
      if(chapters===2&&!r3){await button('Explorar mapa de estructuras y funciones').click();await button('Ribosoma').click();await page.getByRole('heading',{name:'Ribosoma → función'}).waitFor();}
      chapters++;
     }else{
      const group=page.getByRole('group',{name:'Respuestas'}),isTransfer=await page.getByRole('region',{name:'Transferencia autónoma'}).count()>0;
      assert.equal(await button('Necesito una pista').count(),r3&&!isTransfer?1:0);
      if(r3&&!isTransfer){await page.getByRole('region',{name:'Comprender la consigna'}).waitFor();contextual++;if(guided===2)await page.getByRole('img',{name:/Tejido A: cuatro células/}).waitFor();}
      if(r3&&isTransfer){assert.equal(await page.getByRole('region',{name:'Comprender la consigna'}).count(),0);assert.equal(await page.getByRole('region',{name:'Ejemplo resuelto'}).count(),0);}
      const key=isTransfer?transferKeys[transfers]:guidedKeys[guided];
      if(!isTransfer){
       const options=await group.getByRole('button').allTextContents();
       const incorrect=options.find(o=>o.trim()!==key);assert.ok(incorrect);
       await group.getByRole('button',{name:incorrect.trim(),exact:true}).focus();await page.keyboard.press('Space');
       await button('Necesito una pista').waitFor();
       if(guided===0){await button('Necesito una pista').click();await button('Revelar siguiente relación').click();}
       await button('Comprobar').click();await page.getByText('Reconsidera la evidencia',{exact:true}).waitFor();
       assert.ok(await page.evaluate(()=>document.activeElement?.getAttribute('role')==='status'));
       await button('Intentar de nuevo').click();wrong++;guided++;
      }else transfers++;
      await group.getByRole('button',{name:key,exact:true}).click();
      if(isTransfer){assert.equal(await button('Necesito una pista').count(),0);assert.equal(await page.getByRole('region',{name:'Exploración voluntaria'}).count(),0)}
      await button('Comprobar').click();await page.getByText('Correcto',{exact:true}).waitFor();
      if(isTransfer)assert.equal(await button('Intentar de nuevo').count(),0);
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow stage '+i);
     if(i<21)await button('Siguiente').click();
    }
    assert.deepEqual([chapters,guided,transfers,wrong,models],[4,14,4,14,2]);if(r3)assert.deepEqual([worked,anatomy,contextual],[4,12,14]);assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
    await page.reload();await page.getByRole('heading',{name:'Una excepción vegetal'}).waitFor();
    await button('Volver al inicio').click();await page.getByRole('heading',{name:'Teoría celular y límite acelular'}).waitFor();
    if(production){await page.getByRole('link',{name:/Volver a los juegos/}).first().click();await page.getByRole('heading',{name:/Elige un juego/}).waitFor();assert.equal(new URL(page.url()).searchParams.get('subtema'),'Célula');assert.equal(new URL(page.url()).searchParams.get('modo'),'construir');assert.equal(new URL(page.url()).searchParams.get('nivel'),'intermedio');assert.equal(new URL(page.url()).searchParams.has('repaso'),false);}
    // Recheck after reload, reset and return navigation: early checks alone cannot certify these steps.
    assert.deepEqual(errors,[],engine+'/'+profile+' final page errors');
    assert.deepEqual(third,[],engine+'/'+profile+' final external requests');
    results.push({engine,profile,chapters,guided,transfers,wrong,models,worked,anatomy,contextual,resume:true,authority:production?'PUBLIC_ROUTE_BROWSER_NO_PASS':'CANDIDATE_BROWSER_NO_PASS'});
   }finally{await context.close()}
  }}finally{await browser.close()}
 }
 const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
 const receipt=cellBrowserReceipt({r3,production,results,sha,checkout:()=>{const git=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8'});assert.equal(git.status,0,'Cannot establish executed checkout');return git.stdout.trim();}});
 const reportBytes=JSON.stringify(receipt,null,2);
 writeFileSync(join(out,'report.json'),reportBytes);
 console.log('ADM_CELL_BROWSER_RECEIPT '+JSON.stringify({checkout_sha:receipt.checkout_sha,revision:receipt.revision,authority:receipt.authority,report_sha256:createHash('sha256').update(reportBytes).digest('hex'),dependencies_sha256:receipt.dependencies_sha256}));console.log((r3?'ADM_CELL_R3_BROWSER ':'ADM_CELL_R2_BROWSER ')+JSON.stringify(results));
}finally{if(server)await new Promise(r=>server.close(r));rmSync(temp,{recursive:true,force:true})}
