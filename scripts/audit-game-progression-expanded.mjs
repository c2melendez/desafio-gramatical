/**
 * E2E de progresión de rondas: pruebas efectivas del botón Continuar.
 * Ejecuta 4 áreas × 3 mecánicas × 3 niveles sobre un navegador real.
 * Comprueba el estímulo, Continuar, 10/10 rondas y el cierre de partida.
 */
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {mkdirSync,writeFileSync} from "node:fs";
const root=process.env.M4_PLAYWRIGHT_ROOT??"/tmp/m4-playwright";

const base=process.env.M4_BASE_URL??"http://127.0.0.1:4173";
const scenarios=[
 ["matematicas","Operaciones"],
 ["naturales","Célula"],
 ["sociales","Independencia"],
 ["blandas","Pensamiento crítico"]
];
const modes=["quiz","clasificar","construir"];
const scope=process.env.M4_ADVISORY_SCOPE??"full";
if(!["full","delta"].includes(scope))throw Error("Invalid M4_ADVISORY_SCOPE: "+scope);
const levels=scope==="delta"?["intermedio","avanzado"]:["principiante","intermedio","avanzado"];
const planned=scenarios.length*modes.length*levels.length;
if(planned!==(scope==="delta"?24:36))throw Error("Unexpected general E2E plan size");
const plan={scope,scenarios:planned,rounds:planned*10,baseline_scenarios_required:scope==="delta"?12:0};
if(process.argv.includes("--plan")){console.log(JSON.stringify(plan));process.exit(0);}
const {chromium}=await import(pathToFileURL(resolve(root,"node_modules/playwright/index.mjs")).href);
const results=[],issues=[];
mkdirSync("m4-gameplay-evidence",{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const [area,subtopic] of scenarios){
  for(const mode of modes){
   for(const level of levels){
   const context=await browser.newContext({viewport:{width:390,height:844},locale:"es-HN",reducedMotion:"reduce"});
   const page=await context.newPage();
   const route="/"+area+"?subtema="+encodeURIComponent(subtopic)+"&modo="+mode+"&nivel="+level;
   const record={area,subtopic,mode,level,rounds_passed:0,checks:[],issues:[]};
   try{
    const response=await page.goto(base+route,{waitUntil:"load",timeout:40000});
    if(response?.status()!==200)throw Error("HTTP "+response?.status());
    const card=page.locator('section[aria-label^="Ejercicio"]').first();
    await card.waitFor({state:"visible",timeout:20000});
    const maxRounds=10; // Contrato universal: observar el avance y cierre hasta 10/10, no solo el inicio.
    for(let round=1;round<=maxRounds;round++){
     const header=page.getByTestId("game-session-header");
     await header.getByText(round+"/10",{exact:true}).waitFor({timeout:5000});
     const decisionCount=mode==="quiz"?1:mode==="clasificar"?3:2;
     for(let n=0;n<decisionCount;n++){
      const options=card.locator("div.grid button:visible");
      if(!(await options.count()))throw Error("No hay opciones en ronda "+round+", paso "+(n+1));
      await options.first().click({timeout:5000});
     }
     const continueButton=card.getByRole("button",{name:round===10?"Ver resultados":"Continuar",exact:true});
     await continueButton.waitFor({state:"visible",timeout:5000});
     await continueButton.click({timeout:5000});
     if(round<10){
      await page.getByTestId("game-session-header").getByText((round+1)+"/10",{exact:true}).waitFor({timeout:5000});
     }else{
      await page.getByRole("heading",{name:/completado/i}).waitFor({timeout:6000});
     }
     record.rounds_passed++;
    }
    record.checks.push("Avance "+maxRounds+" rondas por interacción real");
   }catch(e){
    const message=String(e?.message??e).slice(0,700);
    record.issues.push(message);issues.push(area+"/"+subtopic+"/"+mode+"/"+level+": "+message);
    await page.screenshot({path:"m4-gameplay-evidence/fallo-"+area+"-"+mode+"-"+level+".png",fullPage:true}).catch(()=>{});
   }finally{
    results.push(record);
    await context.close();
   }
   }
  }
 }
}finally{await browser.close();}
const report={module:"M4",kind:"GAME_PROGRESS_BROWSER",status:issues.length?"FAIL":"PASS",
 sha:process.env.GITHUB_SHA??"local",plan,results,issues,
 limitations:"Diez rondas por escenario en Chromium móvil. En delta, las 12 combinaciones básicas se deben verificar mediante el recibo nativo del mismo checkout; este informe no demuestra su ejecución ni otorga PASS integral. No sustituye la matriz de 810 celdas ni la aceptación semántica/pedagógica."};
writeFileSync("m4-gameplay-evidence/report.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({status:report.status,scenarios:results.length,rounds:results.reduce((n,r)=>n+r.rounds_passed,0),issues},null,2));
if(issues.length)process.exitCode=1;
