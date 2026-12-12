// Successor-specific extension of M4: reuse installed browsers, native CSS and
// the independently established R5/R3 keys. Historical receipts stay immutable.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync,execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const {chromium,firefox}=await import(pathToFileURL(resolve(process.env.M4_PLAYWRIGHT_ROOT??'/tmp/m4-playwright','node_modules/playwright/index.mjs')).href);
const publicCell=process.env.RDG_CELL_R4_PUBLIC==='1';
const temp=mkdtempSync(join(tmpdir(),'rdg-uni-successors-')),bundle=join(temp,'fixture.js'),out=publicCell?'m4-rdg-cell-r4-public-evidence':'m4-rdg-uni-successor-evidence';
mkdirSync(out,{recursive:true});
if(!publicCell)assert.equal(spawnSync('bun',['build','scripts/rdg-uni-successors-browser-entry.tsx','--target=browser','--outfile='+bundle],{stdio:'inherit'}).status,0);
const css=readdirSync('.output/public',{recursive:true}).filter(p=>typeof p==='string'&&p.endsWith('.css')).sort().map(p=>readFileSync(join('.output/public',p),'utf8')).join('\n');assert.ok(css.length);
const server=publicCell?null:createServer((req,res)=>{if(req.url==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(readFileSync(bundle))}else if(req.url==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css)}else if(['/','/cell'].includes(req.url)){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><div id="app"></div><script type="module" src="/fixture.js"></script></html>')}else{res.statusCode=404;res.end()}});
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=publicCell?(process.env.M4_BASE_URL??'http://127.0.0.1:4173'):'http://127.0.0.1:'+server.address().port;
// Independent oracle for the visible T35-R6 stimulus: invert all signed movements.
const inventoryRecovery=(()=>{
 const final=94,delivered=5*8,received=3*12,recovered=6;
 const initial=final+delivered-received-recovered;
 assert.equal(initial,92);
 assert.equal(initial-delivered+received+recovered,final);
 return {expression:'94 + 5 × 8 − 3 × 12 − 6',initial};
})();
const keys={operations:{guided:['−1','9','−16','5 y 16','13','23','741','12','10','−32','85','10','−35','75','3','42','16','11','5','11','12','−1/7','1/8','33','8'],transfer:['20','−2','29','12','−1/8','323','29','4/7','No está definida','(48 − 5 × 6) ÷ 3','El resultado es 4 × 2','7','10',inventoryRecovery.expression,'72 ÷ 8 primero; '+((72/8)*3),'12 × (9 − 4) ÷ 6 − 2',String(45/(Math.sqrt(81)-4)-Math.sqrt(16))]},cell:{guided:['Porque carece de organización celular y replicación autónoma','El registro de separación de la célula inicial','Las células existentes aumentaron de tamaño; no se demuestra aumento de su número.','La célula es unidad estructural y funcional de los seres vivos.','La organización celular y la maquinaria propia para traducir proteínas.','A procariota; B eucariota','Si el ADN está dentro de una envoltura nuclear','Síntesis de proteínas','Puede disminuir el intercambio de esa sustancia sin detener todo transporte.','Los ribosomas sintetizan; el retículo y el Golgi participan en procesamiento y destino.','Procesos de distintos compartimentos pueden contribuir al ATP celular.','Pared de celulosa y cloroplastos','Menor turgencia por pérdida de agua, aun con pared intacta.','Reconocer que núcleo y mitocondrias son rasgos compartidos y buscar características distintivas adicionales.'],transfer:[...['Las células nuevas provienen de células preexistentes','El microorganismo con envoltura nuclear presenta organización eucariota','Producción de ATP por respiración aerobia mitocondrial','Solo en el tejido exterior se detectó la estructura fotosintética; la actividad de ambos tejidos sigue sin medirse.'],'Cultivos equivalentes al inicio, con distinta salinidad y las demás condiciones controladas','La contribución mitocondrial inicial era '+(54-16)+' y las otras vías después aportan '+(42-26)]}};
const result=[];
try{
 for(const [engine,kind] of [['chromium',chromium],['firefox',firefox]]){const browser=await kind.launch({headless:true});try{
  for(const [profile,viewport] of [['desktop',{width:1365,height:768}],['mobile',{width:390,height:844}]])for(const scope of (publicCell?['cell']:['operations','cell'])){
   const context=await browser.newContext({viewport,locale:'es-HN',reducedMotion:'reduce'});try{
    const page=await context.newPage(),errors=[],third=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(origin+'/'))third.push(q.url())});
    await page.goto(origin+(publicCell?'/?area=naturales&tema=Biolog%C3%ADa&subtema=C%C3%A9lula&modo=construir&nivel=intermedio':scope==='cell'?'/cell':'/'));
    if(publicCell){const entry=page.getByRole('link',{name:/Modo Repaso/});await entry.focus();await page.keyboard.press('Enter');}
    await page.getByRole('heading',{name:scope==='cell'?'Modo Repaso: Célula':'Modo Repaso: Operaciones'}).waitFor();
    const k=keys[scope],count=4+k.guided.length+k.transfer.length,button=name=>page.getByRole('button',{name,exact:true});let chapters=0,guided=0,transfer=0,optional=0,models=0,wrong=0,anatomy=0,worked=0,contrast=0,contextual=0;
    for(let i=0;i<count;i++){
     const responses=page.getByRole('group',{name:'Respuestas'}),bridge=page.getByRole('region',{name:'Fundamentos y puente a otros modos'});
     if(await responses.count()===0){
      assert.equal(await bridge.count(),1);chapters++;
      const details=bridge.locator('summary').first();await details.click();
      if(publicCell){
       const intro=page.getByRole('region',{name:'Objetivo y fundamentos'});
       await intro.getByRole('heading',{name:'Primero comprende'}).waitFor();
       if(chapters===1){
        const scale=intro.getByRole('region',{name:'Niveles de organización biológica'});
        for(const [label,expected] of [['Célula','unidad estructural y funcional'],['Tejido','Células organizadas'],['Órgano','muscular y epitelial'],['Organismo','levadura unicelular']]){
         const b=scale.getByRole('button',{name:label,exact:true});await b.focus();await page.keyboard.press('Enter');
         assert.equal(await b.getAttribute('aria-pressed'),'true');assert.ok((await scale.getByRole('status').innerText()).includes(expected));
        }
       }
       if(chapters===3||chapters===4){
        await intro.getByText('Aclarar términos de las aplicaciones',{exact:true}).click();
        const panel=intro.getByRole('region',{name:'Puentes de estructura y función'});
        for(const [label,normal,changed] of chapters===3?[['Gradiente de protones','ATP sintasa','puede disminuir el aporte mitocondrial'],['Lumen del retículo','Espacio interior delimitado','aunque otras proteínas'],['Ósmosis y turgencia','medio hipertónico','presión de turgencia'],['Transporte selectivo','mismo tiempo','efecto observado es selectivo']]:[['Tilacoides','Membranas internas del cloroplasto','puede disminuir la fotosíntesis'],['Ósmosis y turgencia','medio hipertónico','presión de turgencia']]){
         const target=panel.getByRole('button',{name:label,exact:true});await target.focus();await page.keyboard.press('Enter');
         assert.ok((await panel.innerText()).includes(normal));
         if(label==='Gradiente de protones')assert.match(await panel.innerText(),/cadena respiratoria ayuda a mantener/);
         if(label==='Ósmosis y turgencia')assert.match(await panel.innerText(),/medio isotónico no hay una tendencia neta/);
         await panel.getByRole('button',{name:'Explorar cambio'}).click();assert.ok((await panel.getByRole('status').innerText()).includes(changed));
         await panel.getByRole('button',{name:'Restaurar condición'}).click();assert.match(await panel.getByRole('status').innerText(),/Explora el cambio/);
        }
       }
       const explorer=intro.getByRole('region',{name:'Explorador anatómico de células'});
       for(const [model,part] of [['Célula animal','Núcleo'],['Célula vegetal de hoja','Cloroplasto'],['Bacteria (procariota)','Nucleoide']]){
        await explorer.getByRole('button',{name:model,exact:true}).click();
        const target=explorer.getByRole('button',{name:'Localizar '+part,exact:true});await target.focus();await page.keyboard.press('Enter');
        await explorer.getByRole('heading',{name:part,exact:true}).waitFor();anatomy++;
       }
       const ex=intro.getByRole('region',{name:'Ejemplo resuelto'});await ex.getByRole('img').waitFor();
       const forward=ex.getByRole('button',{name:'Siguiente paso del ejemplo'});while(await forward.isEnabled())await forward.click();
       await ex.getByText('Regla:',{exact:true}).waitFor();worked++;
       const discovery=intro.getByRole('group',{name:'Descubrimiento guiado'}),right=['La levadura','La envoltura nuclear','La síntesis de proteínas','El cloroplasto'][chapters-1];
       const incorrect=(await discovery.getByRole('button').allTextContents()).find(t=>t.trim()!==right);assert.ok(incorrect);
       await discovery.getByRole('button',{name:incorrect.trim(),exact:true}).click();await intro.getByText(/^Revisa el modelo\./).waitFor();
       await discovery.getByRole('button',{name:right,exact:true}).click();await intro.getByText(/^Correcto\./).waitFor();
       assert.ok(await intro.getByText('Meta:',{exact:true}).isVisible());
       if(chapters===2||chapters===4){
        const model=page.getByRole('region',{name:'Modelo de contraste'}),target=chapters===2?'Eucariota típica':'Mayor turgencia';
        await model.getByRole('button',{name:target,exact:true}).click();await model.getByText(/^Reconsidera:/).waitFor();
        await button(chapters===2?'Comparar el otro modelo':'Cambiar estado hídrico').click();assert.equal(await model.getByText(/^Reconsidera:/).count(),0);
        await model.getByRole('button',{name:target,exact:true}).click();await model.getByText(/^Correcto:/).waitFor();contrast++;
       }
      }
      if(scope==='operations'&&chapters===2){assert.match(await bridge.innerText(),/si aumenta el sustraendo, disminuye la diferencia/);assert.match(await bridge.innerText(),/retirar solo 2 del total/);}
      if(scope==='operations'&&chapters===3){assert.match(await bridge.innerText(),/Una identidad conserva/);assert.match(await bridge.innerText(),/Probar un solo número no demuestra una identidad/);assert.match(await bridge.innerText(),/basta probar □ = 0/);assert.match(await bridge.innerText(),/Si el divisor es desconocido/);assert.match(await bridge.innerText(),/56 ÷ \(6 \+ 2\) = 7/);assert.match(await bridge.innerText(),/Si el cociente es cero, no uses esa división inversa/);}
      if(scope==='cell'&&chapters===1){const lab=bridge.getByRole('region',{name:'Comparación de variables'});await lab.getByRole('button',{name:'Cambiar también temperatura'}).click();assert.match(await lab.getByRole('status').innerText(),/no permite atribuir/);assert.match(await lab.getByRole('status').innerText(),/A, 21 − 12 = 9; B, 15 − 12 = 3/);await lab.getByRole('button',{name:'Igualar temperatura'}).click();assert.match(await lab.getByRole('status').innerText(),/Solo cambia/);assert.match(await lab.getByRole('status').innerText(),/mediciones repetidas/);models++}
      if(scope==='cell'&&chapters===3){const fraction=bridge.getByRole('region',{name:'Interpretar fracciones celulares'});assert.ok(await fraction.getByRole('table',{name:'Observaciones de una preparación separada'}).isVisible());assert.match(await fraction.innerText(),/No conocemos cuánto aporta cada una en la célula intacta/);assert.match(await fraction.innerText(),/mediciones separadas en condiciones comparables/);const lab=bridge.getByRole('region',{name:'Balance de ATP'});const slider=lab.getByRole('slider');await slider.focus();await slider.press('Home');assert.match(await lab.getByRole('status').innerText(),/ATP total medido: 10 unidades/);assert.match(await lab.getByRole('status').innerText(),/40 ÷ 50 × 100 = 80 %/);for(let n=0;n<4;n++)await slider.press('ArrowRight');assert.match(await lab.getByRole('status').innerText(),/20 ÷ 50 × 100 = 40 %/);await slider.press('End');assert.match(await lab.getByRole('status').innerText(),/ATP total medido: 50 unidades/);assert.match(await lab.getByRole('status').innerText(),/No hay disminución/);models++}
      assert.ok(await bridge.getByText('Simulacro',{exact:true}).first().isVisible());
     }else if(await bridge.count()){
      // Verify that each guided decision can be completed without prerequisite prediction.
      await bridge.locator('summary').first().click();assert.ok(await bridge.getByText('Estudio',{exact:true}).first().isVisible());
      if(scope==='operations'){assert.ok(await page.getByRole('group',{name:'Decisión de razonamiento'}).count());const visual=button('Explorar representación');if(await visual.count()){await visual.click();optional++}}
      if(scope==='cell'){assert.ok(await button('Necesito una pista').isVisible());optional++}
      if(publicCell){
       await page.getByRole('region',{name:'Comprender la consigna'}).waitFor();contextual++;
       if(guided===2)await page.getByRole('img',{name:/Tejido A: cuatro células/}).waitFor();
       const incorrect=(await responses.getByRole('button').allTextContents()).find(t=>t.trim()!==k.guided[guided]);assert.ok(incorrect);
       await responses.getByRole('button',{name:incorrect.trim(),exact:true}).focus();await page.keyboard.press('Space');
       if(guided===0){await button('Necesito una pista').click();await button('Revelar siguiente relación').click();}
       await button('Comprobar').click();await page.getByText('Reconsidera la evidencia',{exact:true}).waitFor();
       assert.ok(await page.evaluate(()=>document.activeElement?.getAttribute('role')==='status'));
       await button('Intentar de nuevo').click();wrong++;
      }
      await responses.getByRole('button',{name:k.guided[guided],exact:true}).click();await button('Comprobar').click();await page.getByText('Correcto',{exact:true}).waitFor();guided++;
     }else{
      assert.equal(await page.getByRole('region',{name:'Interpretar fracciones celulares'}).count(),0);assert.equal(await button('Necesito una pista').count(),0);assert.equal(await button('Explorar representación').count(),0);assert.equal(await page.getByRole('slider').count(),0);assert.equal(await page.getByRole('group',{name:'Decisión de razonamiento'}).count(),0);
      await responses.getByRole('button',{name:k.transfer[transfer],exact:true}).click();await button('Comprobar').click();await page.getByText('Correcto',{exact:true}).waitFor();transfer++;
      if(publicCell){assert.equal(await page.getByRole('region',{name:'Comprender la consigna'}).count(),0);assert.equal(await page.getByRole('region',{name:'Ejemplo resuelto'}).count(),0);assert.equal(await button('Intentar de nuevo').count(),0);}
      if(scope==='operations'&&transfer===14){assert.ok(await page.getByText('Reconstruir un inventario tras movimientos mixtos',{exact:true}).isVisible());assert.ok((await page.getByRole('status').filter({hasText:'Correcto'}).innerText()).includes('Inicial = 94 + 40 − 36 − 6 = '+inventoryRecovery.initial));}
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+scope+' '+i);
     if(i<count-1)await button('Siguiente').click();
    }
    assert.deepEqual([chapters,guided,transfer],[4,k.guided.length,k.transfer.length]);assert.equal(models,scope==='cell'?2:0);assert.equal(optional,scope==='cell'?14:6);
    const lastStep=page.getByText('Paso '+count+' de '+count+'.',{exact:false});await lastStep.waitFor();
    if(scope==='operations'){assert.equal(transfer,17);assert.ok(await page.getByText('Reconstruir una igualdad con dos raíces',{exact:true}).isVisible());assert.match(await page.getByRole('status').filter({hasText:'Correcto'}).innerText(),/□ = 9 − 4 = 5/);}
    await page.reload();await lastStep.waitFor();
    if(publicCell){await page.getByRole('heading',{name:'Reconstruir contribuciones de ATP'}).waitFor();assert.equal(await page.getByText('Correcto',{exact:true}).count(),0);}
    if(scope==='operations'){assert.ok(await page.getByText('Reconstruir una igualdad con dos raíces',{exact:true}).isVisible());assert.equal(await page.getByText('Correcto',{exact:true}).count(),0);}await button('Volver al inicio').click();
    if(publicCell){await page.getByRole('heading',{name:'Teoría celular y límite acelular'}).waitFor();assert.deepEqual([chapters,guided,transfer,wrong,worked,anatomy,contrast,contextual],[4,14,6,14,4,12,2,14]);await page.getByRole('link',{name:/Volver a los juegos/}).first().click();await page.getByRole('heading',{name:/Elige un juego/}).waitFor();const url=new URL(page.url());for(const [key,value] of Object.entries({area:'naturales',tema:'Biología',subtema:'Célula',modo:'construir',nivel:'intermedio'}))assert.equal(url.searchParams.get(key),value);assert.equal(url.searchParams.has('repaso'),false);}
    assert.deepEqual(errors,[]);assert.deepEqual(third,[]);
    await page.screenshot({path:join(out,scope+'-'+engine+'-'+profile+'.png'),fullPage:true,animations:'disabled'});
    result.push({scope,engine,profile,chapters,guided,transfer,optional,models,resume:true,...(publicCell?{wrong,worked,anatomy,contrast,contextual,return_to_games:true}:{}),authority:publicCell?'COMPILED_PUBLIC_ROUTE_CANDIDATE_NO_PASS':'CANDIDATE_BROWSER_NO_PASS'});
   }finally{await context.close()}
  }
 }finally{await browser.close()}}
 const dependencies=Object.fromEntries(['src/components/review/OperationsReviewR6.tsx','src/components/review/CellReviewR4.tsx','src/components/review/LearningBridge.tsx','scripts/rdg-uni-successors-browser-entry.tsx','scripts/audit-uni-successors-browser.mjs',...(publicCell?['src/routes/index.tsx']:[])].map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')]));
 assert.equal(result.length,publicCell?4:8);
 const report={checkout:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dependencies,results:result,new_pass:0,...(publicCell?{revision:4,publication_authorized:false,rdg_ready:false}:{})};
 writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log((publicCell?'ADM_CELL_R4_PUBLIC_CANDIDATE_BROWSER ':'ADM_UNI_SUCCESSOR_BROWSER ')+JSON.stringify(report));
}finally{if(server)await new Promise(r=>server.close(r));rmSync(temp,{recursive:true,force:true})}
