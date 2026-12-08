// Real Chromium/Firefox candidate checks, separate local-only test bundle.
// Reuses M4 installed browsers and production CSS. R142 opt-in tests actual route.
import assert from 'node:assert/strict';import {createServer} from 'node:http';import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';import {join,resolve} from 'node:path';import {tmpdir} from 'node:os';import {spawnSync} from 'node:child_process';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const sha=x=>createHash('sha256').update(x).digest('hex');
const production=process.env.RDG_PRODUCTION_ROUTE==='1';
const temp=mkdtempSync(join(tmpdir(),'rdg-r5-')),bundle=join(temp,'fixture.js'),out='m4-rdg-operations-r5-evidence';mkdirSync(out,{recursive:true});
if(!production){const compile=spawnSync('bun',['build','scripts/rdg-operations-r5-browser-entry.tsx','--target=browser','--outfile='+bundle],{stdio:'inherit'});assert.equal(compile.status,0,'isolated bundle build');}
const cssPaths=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).sort();assert.ok(cssPaths.length,'actual compiled stylesheet unavailable');
const css=cssPaths.map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');
const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><title>RDG candidate browser harness</title></head><body><div id="app"></div><script type="module" src="/fixture.js"></script></body></html>';
const server=production?null:createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle));}else if(p==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css);}else if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);}else{res.statusCode=404;res.end();}});
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=production?(process.env.M4_BASE_URL??'http://127.0.0.1:4173'):'http://127.0.0.1:'+server.address().port;

const results=[];
try{
 for(const [engine,browserType] of [['chromium',chromium],['firefox',firefox]]){
  const browser=await browserType.launch({headless:true});
  try{for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]]){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});
   try{
    const page=await context.newPage(),errors=[],third=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(origin+'/'))third.push(req.url());});
    await page.goto(origin+(production?'/?area=matematicas&tema=Aritm%C3%A9tica&subtema=Operaciones&modo=construir&nivel=avanzado&repaso=true':''));await page.getByRole('heading',{name:'Modo Repaso: Operaciones'}).waitFor();
    const next=page.getByRole('button',{name:'Siguiente',exact:true});
    let guided=0,transfers=0,chapters=0,wrong=0,visuals=0,bridges=0;
    const decisions=[0,1,0,1,2,0,1,2,0,1,2,0,1,2,0,1,2,1,0,1,2,0,1,2,0];
    const answers=['−1','9','−16','5 y 16','13','23','741','12','10','−32','85','10','−35','75','3','42','16','11','5','11','12','−1/7','1/8','33','8'];
    const transferAnswers=['20','−2','29','12','−1/8','323','29','4/7','No está definida','(48 − 5 × 6) ÷ 3','El resultado es 4 × 2','7','10'];
    for(let i=0;i<42;i++){
     const chapter=page.getByRole('heading',{name:'Reglas y condiciones indispensables'});
     if(await chapter.count()){chapters++;assert.ok(await page.getByText('Meta:',{exact:true}).isVisible());}
     else{
      const decision=page.getByRole('group',{name:'Decisión de razonamiento'});
      if(await decision.count()){
       assert.equal(await page.getByRole('group',{name:'Respuestas'}).count(),0);
       const btns=decision.getByRole('button'),key=decisions[guided];
       await btns.nth((key+1)%3).click();await page.getByText(/^Reconsidera\./).waitFor();wrong++;
       await btns.nth(key).click();await page.getByText(/^Correcto\./).waitFor();
       const representation=page.getByRole('button',{name:'Explorar representación'});
       if(await representation.count()){await representation.click();visuals++;
        if(guided===0){const plus=page.getByRole('button',{name:'+6',exact:true}),minus=page.getByRole('button',{name:'−3',exact:true});assert.ok(await minus.isDisabled());await plus.click();assert.ok(await plus.isDisabled());await minus.click();await page.getByText(/Recorrido completo/).waitFor();}
        if(guided===3){await page.getByRole('button',{name:'11 − 3',exact:true}).nth(0).click();await page.getByText(/Revisa: el paréntesis/).waitFor();await page.getByRole('button',{name:'3 × 2',exact:true}).nth(0).click();await page.getByRole('button',{name:'11 − 3',exact:true}).nth(1).click();}
        if(guided===4){await page.getByRole('button',{name:'Subir 42 ÷ 7'}).click();await page.getByRole('button',{name:'Subir 6 × 3'}).click();await page.getByText(/Secuencia válida/).waitFor();}
        if(guided===6){await page.getByRole('button',{name:'−3',exact:true}).click();await page.getByRole('button',{name:'+2',exact:true}).click();await page.getByText('(28 + 29) × 13',{exact:true}).waitFor();}
        if(guided===12){await page.getByRole('button',{name:'Ver las dos ramas'}).click();await page.getByRole('button',{name:'7 × 12',exact:true}).click();await page.getByRole('button',{name:'−7 × 12',exact:true}).click();await page.getByText(/los productos opuestos se cancelan/).waitFor();}
        if(guided===21){await page.getByRole('button',{name:'−3/7',exact:true}).click();await page.getByText(/Comprueba el cuadrado y el signo/).waitFor();await page.getByRole('button',{name:'3/7',exact:true}).click();await page.getByRole('button',{name:'5/7 − 6/7',exact:true}).click();await page.getByText(/conserva las unidades de séptimo/).waitFor();}
       }
       const reveal=page.getByRole('button',{name:'Revelar siguiente paso'});
       if(await reveal.count()){while(await reveal.isEnabled())await reveal.click();bridges++;}
       const group=page.getByRole('group',{name:'Respuestas'});
       await group.getByRole('button',{name:answers[guided],exact:true}).click();guided++;
      }else{
       assert.equal(await page.getByRole('button',{name:'Necesito una pista'}).count(),0);
       assert.equal(await page.getByRole('button',{name:'Explorar representación'}).count(),0);
       await page.getByRole('group',{name:'Respuestas'}).getByRole('button',{name:transferAnswers[transfers],exact:true}).click();transfers++;
      }
      await page.getByRole('button',{name:'Comprobar',exact:true}).click();await page.getByText('Correcto',{exact:true}).waitFor();
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+i);
     if(i<41)await next.click();
    }
    assert.deepEqual([chapters,guided,transfers,wrong,visuals,bridges],[4,25,13,25,6,19]);assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
    await page.reload();await page.getByRole('heading',{name:'Recuperar un valor en una igualdad mixta'}).waitFor();
    await page.getByRole('button',{name:'Volver al inicio'}).click();await page.getByRole('heading',{name:'Reglas y condiciones indispensables'}).waitFor();
    if(production){await page.getByRole('link',{name:/Volver a los juegos/}).first().click();await page.getByRole('heading',{name:/Elige un juego/}).waitFor();assert.equal(new URL(page.url()).searchParams.get('subtema'),'Operaciones');}
    // Recheck after reload, reset and return navigation: early checks alone cannot certify these steps.
    assert.deepEqual(errors,[],engine+'/'+profile+' final page errors');
    assert.deepEqual(third,[],engine+'/'+profile+' final external requests');
    results.push({engine,profile,chapters,guided,transfers,wrong,visuals,bridges,resume:true,authority:production?'PUBLIC_ROUTE_BROWSER_NO_PASS':'CANDIDATE_BROWSER_NO_PASS'});
   }finally{await context.close();}
  }}finally{await browser.close();}
 }
 writeFileSync(join(out,'report.json'),JSON.stringify({results,source_sha:sha(readFileSync('src/components/review/OperationsReviewR5.tsx')),data_sha:sha(readFileSync('src/lib/rdg/operations-r5.ts'))},null,2));console.log('ADM_R5_BROWSER '+JSON.stringify(results));
}finally{if(server)await new Promise(r=>server.close(r));rmSync(temp,{recursive:true,force:true});}
