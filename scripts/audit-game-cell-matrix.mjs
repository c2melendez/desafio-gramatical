/** Matriz E2E de las 810 celdas del catálogo PHUMA Play.
 * Revisa disponibilidad, cobertura, destino de navegación y arranque real
 * de cada celda activa. No convierte catálogo ni cantidad en PASS pedagógico.
 */
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {mkdirSync,writeFileSync} from "node:fs";
import {AREAS,GAME_IDS} from "../src/lib/phuma-catalog.ts";
import {LEVELS} from "../src/lib/grammar.ts";
const root=process.env.M4_PLAYWRIGHT_ROOT??"/tmp/m4-playwright";
const {chromium}=await import(pathToFileURL(resolve(root,"node_modules/playwright/index.mjs")).href);
const base=process.env.M4_BASE_URL??"http://127.0.0.1:4173";
const EXPECTED_CELLS=810;
const TARGETS={principiante:30,intermedio:50,avanzado:70};
const expectedPath=(area,topic)=>area==="blandas"?"/blandas":
 area==="sociales"?"/sociales":area==="naturales"?"/naturales":
 area==="matematicas"?"/matematicas":
 topic==="Comprensión lectora"?"/lectura":
 topic==="Redacción"?"/redaccion":"/jugar";
const cellKey=c=>[c.area,c.topic,c.subtopic,c.mode,c.level].join("|");
const cells=AREAS.flatMap(area=>area.topics.flatMap(topic=>topic.subtopics.flatMap(subtopic=>
 GAME_IDS.flatMap(mode=>LEVELS.map(level=>({area:area.id,topic:topic.name,subtopic,mode,level}))))));
const issues=[],results=[],launchSamples=new Set();
const byArea=Object.fromEntries(AREAS.map(a=>[a.id,{cells:0,active:0,planned:0,launched:0,repaso_links:0}]));
if(cells.length!==EXPECTED_CELLS)issues.push("El catálogo contiene "+cells.length+" celdas; el contrato vigente exige "+EXPECTED_CELLS+".");
if(new Set(cells.map(cellKey)).size!==cells.length)issues.push("El catálogo contiene claves de celda duplicadas.");
mkdirSync("m4-cell-matrix-evidence",{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},locale:"es-HN",reducedMotion:"reduce"});
const page=await context.newPage();
page.setDefaultTimeout(8000);
page.setDefaultNavigationTimeout(20000);
try{
 const initial=await page.goto(base+"/",{waitUntil:"load",timeout:40000});
 if(initial?.status()!==200)throw Error("No se pudo abrir la selección principal.");
 await page.getByRole("heading",{name:/Academia PHUMA Play/}).waitFor({timeout:15000});
 for(const [areaIndex,area] of AREAS.entries()){
  await page.locator('section[aria-labelledby="select-area"] button').nth(areaIndex).click();
  for(const topic of area.topics){
   await page.locator('section[aria-labelledby="select-topic"] select[aria-label="Tema de estudio"]').selectOption(topic.name);
   for(const subtopic of topic.subtopics){
    await page.locator('section[aria-labelledby="select-topic"] select[aria-label="Subtema de estudio"]').selectOption(subtopic);
    for(const [modeIndex,mode] of GAME_IDS.entries()){
     await page.locator('section[aria-labelledby="select-game"] button').nth(modeIndex).click();
     for(const [levelIndex,level] of LEVELS.entries()){
      const cell={area:area.id,topic:topic.name,subtopic,mode,level};
      const key=cellKey(cell);
      const params=new URLSearchParams({area:area.id,tema:topic.name,subtema:subtopic,modo:mode,nivel:level});
      const homeUrl=base+"/?"+params.toString();
      const stats=byArea[area.id];
      stats.cells++;
      let available=null,target=null,active=false,repasoAvailable=false,launchPath=null,launchSample=false;
      try{
       await page.locator('section[aria-labelledby="select-level"] button').nth(levelIndex).click();
       const selectedMode=await page.locator('section[aria-labelledby="select-game"] button').nth(modeIndex).getAttribute("aria-pressed");
       const selectedLevel=await page.locator('section[aria-labelledby="select-level"] button').nth(levelIndex).getAttribute("aria-pressed");
       if(selectedMode!=="true"||selectedLevel!=="true")throw Error("La selección de modalidad/nivel no se conservó.");
       const statusText=await page.locator('main p[role="status"]').innerText();
       const coverageText=await page.locator('section[aria-label="Cobertura del banco de ejercicios"] p').first().innerText();
       const coverage=coverageText.match(/^(\d+)\s*\/\s*(\d+)\s*ejercicios registrados$/);
       if(!coverage)throw Error("No se pudo leer cobertura: "+coverageText);
       available=Number(coverage[1]);target=Number(coverage[2]);
       if(target!==TARGETS[level])throw Error("Meta de contenido inesperada: "+target+" para "+level);
       active=statusText.includes("Contenido disponible para practicar.");
       const cta=page.getByRole("link",{name:/Comenzar desafío/});
       const ctaCount=await cta.count();
       const locked=page.locator('div[role="status"]').filter({hasText:"Juego en desarrollo"});
       const lockedCount=await locked.count();
       const review=page.getByRole("link",{name:/Modo Repaso/});
       repasoAvailable=await review.count()===1;
       if(repasoAvailable){
        stats.repaso_links++;
        const reviewUrl=new URL(await review.getAttribute("href"),base);
        if(reviewUrl.pathname!=="/"||reviewUrl.searchParams.get("repaso")!=="true")throw Error("El enlace Modo Repaso no conserva el contexto de selección.");
        for(const [name,value] of params){
         if(reviewUrl.searchParams.getAll(name).length!==1||reviewUrl.searchParams.get(name)!==value)throw Error("Modo Repaso: parámetro incorrecto "+name+" para "+key);
        }
       }
       if(active){
        stats.active++;
        if(available<10)throw Error("Celda activa con menos de 10 ejercicios: "+available);
        if(ctaCount!==1||lockedCount!==0)throw Error("Celda activa sin un único CTA disponible.");
        const href=await cta.getAttribute("href");
        const launchUrl=new URL(href,base);
        launchPath=launchUrl.pathname;
        const expected=expectedPath(area.id,topic.name);
        const required={modo:mode,nivel:level};
        // The legacy /jugar route supports a generic grammar game without
        // a subtopic. Specialized routes and explicit pilot subtopics must match.
        if(expected!=="/jugar"||launchUrl.searchParams.has("subtema"))required.subtema=subtopic;
        for(const [name,value] of Object.entries(required)){
         if(launchUrl.searchParams.getAll(name).length!==1||launchUrl.searchParams.get(name)!==value)throw Error("CTA: parámetro incorrecto "+name+" para "+key);
        }
        if(launchPath!==expected)throw Error("Destino incorrecto: "+launchPath+"; esperado "+expected);
        const launchKey=[area.id,mode,level].join("|");
        launchSample=!launchSamples.has(launchKey);
        if(launchSample){
         await cta.click();
         const header=page.getByTestId("game-session-header");
         await header.waitFor({state:"visible",timeout:10000});
         await header.getByText("1/10",{exact:true}).waitFor({timeout:10000});
         stats.launched++;
         launchSamples.add(launchKey);
         await page.getByRole("link",{name:"Volver a la selección del juego"}).click();
         await page.getByRole("heading",{name:/Academia PHUMA Play/}).waitFor({timeout:10000});
        }
       }else{
        stats.planned++;
        if(ctaCount!==0||lockedCount!==1)throw Error("Celda planificada expone un CTA o carece de bloqueo explícito.");
       }
       results.push({...cell,available,target,status:active?"AVAILABLE":"PLANNED",repasoAvailable,launchPath,launchSample});
       if(results.length%90===0)console.log(`M4_CELL_MATRIX_PROGRESS ${results.length}/${cells.length}`);
      }catch(error){
       const message=String(error?.message??error).slice(0,500);
       issues.push(key+": "+message);
       results.push({...cell,available,target,status:active?"AVAILABLE":"PLANNED",repasoAvailable,launchPath,launchSample,error:message});
       if(results.length%90===0)console.log(`M4_CELL_MATRIX_PROGRESS ${results.length}/${cells.length}`);
       await page.screenshot({path:"m4-cell-matrix-evidence/fallo-"+results.length+".png",fullPage:true}).catch(()=>{});
       await page.goto(homeUrl,{waitUntil:"domcontentloaded",timeout:40000}).catch(()=>{});
       await page.locator('main p[role="status"]').waitFor({timeout:10000}).catch(()=>{});
      }
     }
    }
   }
  }
 }
}finally{
 await context.close();
 await browser.close();
}
const scopeKey=item=>[item.area,item.topic,item.subtopic].join("|");
const scopes=[...new Map(cells.map(item=>[scopeKey(item),{area:item.area,topic:item.topic,subtopic:item.subtopic}])).values()];
const repasoAvailableScopes=new Set(results.filter(item=>item.repasoAvailable).map(scopeKey));
const missingRepasoScopes=scopes.filter(item=>!repasoAvailableScopes.has(scopeKey(item)));
const repasoByArea=Object.fromEntries(AREAS.map(area=>{
 const areaScopes=scopes.filter(item=>item.area===area.id);
 const available=areaScopes.filter(item=>repasoAvailableScopes.has(scopeKey(item))).length;
 return [area.id,{subtopics:areaScopes.length,available,missing:areaScopes.length-available}];
}));
const report={module:"M4",kind:"GAME_CELL_MATRIX_810",status:issues.length?"FAIL":"PASS",
 sha:process.env.GITHUB_SHA??"local",total_cells:cells.length,launch_samples:launchSamples.size,subtopics:AREAS.reduce((n,a)=>n+a.topics.reduce((m,t)=>m+t.subtopics.length,0),0),
 by_area:byArea,repaso_coverage:{status:missingRepasoScopes.length?"PARTIAL":"COMPLETE",target_subtopics:scopes.length,available_subtopics:repasoAvailableScopes.size,missing_subtopics:missingRepasoScopes.length,by_area:repasoByArea,missing_scopes:missingRepasoScopes},results,issues,
 limitations:"Las 810 celdas se contrastan en selección, disponibilidad, meta, CTA, destino y contexto de Modo Repaso. El arranque real se muestrea por área×modalidad×nivel (máximo 45 rutas) para acotar el coste del navegador; no juega diez rondas en cada celda ni acredita independencia, oráculos o aceptación académica/psicométrica. La cobertura de Repaso se informa por separado y no se convierte en aceptación ni en gate de esta matriz."};
writeFileSync("m4-cell-matrix-evidence/report.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({status:report.status,total_cells:report.total_cells,active:Object.values(byArea).reduce((n,x)=>n+x.active,0),
 planned:Object.values(byArea).reduce((n,x)=>n+x.planned,0),launched:Object.values(byArea).reduce((n,x)=>n+x.launched,0),launch_samples:launchSamples.size,issues:issues.length},null,2));
if(issues.length)process.exitCode=1;
