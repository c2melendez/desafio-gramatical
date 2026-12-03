import {cellR205RouteBytes} from "./route-scope-compatibility.mjs";
// R185: the existing native assembler, applied to the *projected* Cell cohort.
// These are candidate receipts, never evidence that the live bank was activated.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {SCIENCE_LEVELS,SCIENCE_MODES,type ScienceItem} from "../../../src/lib/science-m1";
import {scienceM3Pool} from "../../../src/lib/science-m3";
import {cellR147Classification} from "../../../src/lib/science-cell-r147-candidate";
import {cellR177Quiz,cellR177Construction,addCellCausalFeedback} from "../../../src/lib/science-cell-r177-feedback";
import {assessCellR147} from "../../../src/lib/science-cell-r147-oracle";
import {assessCellQuiz,assessCellConstruction} from "../../../src/lib/science-cell-r175-oracles";
// @ts-expect-error native JS
import {assembleDossiers} from "./adjudication.mjs";
const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");
const hash=(q:ScienceItem)=>sha(JSON.stringify(q));
const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/[.,;:¿?¡!]/g,"").replace(/\s+/g," ").trim();
const need=(v:unknown,m:string)=>{if(!v)throw Error(m)};
const planPath="qa/certification/rdg/plans/NATURALES-01-Celula.json",oracleClass="src/lib/science-cell-r147-oracle.ts",oracleOther="src/lib/science-cell-r175-oracles.ts";
const bilateralPath="qa/certification/rdg/evidence/NATURALES-01-R200-bilateral-observed.json";
const hPath="qa/certification/rdg/evidence/NATURALES-01-R203-H-observed.json";
const paths=[hPath,...["src/components/games/GameSessionHeader.tsx","src/routes/naturales.tsx","src/lib/round-ledger.ts","src/lib/rotation.ts","src/lib/study-context.ts","src/test/rdg-cell-r177-feedback.test.tsx","scripts/audit-m4-browser.mjs","scripts/audit-game-progression.mjs"],bilateralPath,planPath,"docs/fuentes_certificacion_paa_phuma_v6.json","src/lib/rdg/reading-cell-candidates.ts","src/lib/science-cell-r147-candidate.ts","src/lib/science-cell-r148-quiz-candidate.ts","src/lib/science-cell-r149-construction-candidate.ts","src/lib/science-cell-r177-feedback.ts",oracleClass,oracleOther,"src/components/games/ScienceExerciseCard.tsx","src/components/games/LearningFeedback.tsx"];
type CandidateEntry={id:string;content_sha256:string;live_content_sha256:string;queue:string;reasons:string[]};
type Receipt={receipt_id:string;id:string;content_sha256:string;repository:string;scope:string;criteria_revision:string;dependencies:Record<string,string>;criterion:string;kind:string;reason:string;source_ref:string;source_sha256:string;score?:number;oracle_status?:string;adaptive?:Record<string,unknown>};
type CandidateMetadata={id:string;predecessor_sha256:string;candidate_sha256:string;mode:string;level:string;objectives:string[];literal_cues:number[];decision_count:number;activation_status:string};
type Criterion={status:string;score:number|null;reason:string|null;oracle_status?:string};
type Dossier={id:string;criteria:Record<string,Criterion>;pending:string[];decision:string;semantic_status:string};
export function buildCellCandidateDossiers(){
 const dependencies=Object.fromEntries(paths.map(p=>[p,sha(readFileSync(p))]));
 // R199 reviewed reusable causal content; a changed source requires re-review.
 const reviewedCausal:Record<string,string>={
 "src/lib/science-cell-r148-quiz-candidate.ts":"80a8702b00d7a257a8000c930b67cf7a69a8bd14",
 "src/lib/science-cell-r149-construction-candidate.ts":"7cd11cd3cea5e0464b4b60d2474b640719a293a9",
 "src/lib/science-cell-r177-feedback.ts":"26db44bba5ff1f77f4b3cbbcc00ada28a0ff4398"
 };
 for(const [path,pin] of Object.entries(reviewedCausal)){
  const bytes=readFileSync(path);need(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")===pin,"R199 causal source changed "+path);
 }
 // R202: only the R193 explanatory correction differs in this generator.
 // Reconstruct the exact historical blob, then the historical candidate hash.
 // The original wording is used solely for evidence identity, never displayed.
 const corrected="La mitocondria aporta ATP mediante respiración aerobia; el cloroplasto realiza fotosíntesis y la glucólisis puede continuar en el citosol aunque disminuya la producción mitocondrial de ATP.";
 const historical="La mitocondria aporta ATP por respiración aerobia; la glucólisis no depende directamente del cloroplasto.";
 const quizSource=readFileSync("src/lib/science-cell-r148-quiz-candidate.ts","utf8");
 const oldSource=Buffer.from(quizSource.replace(corrected,historical),"utf8");
 need(quizSource.split(corrected).length===2&&createHash("sha1").update("blob "+oldSource.length+"\0").update(oldSource).digest("hex")==="84cba6596cb361345d5c4fe7e05530a782b2b314","R202 historical generator reconciliation");
 const plan=JSON.parse(readFileSync(planPath,"utf8")),objectives=new Set<string>(plan.route_specs[0].objectives.map((o:{id:string})=>o.id));
 need(objectives.size===4&&["CE-01","CE-02","CE-03","CE-04"].every(x=>objectives.has(x)),"Cell plan coverage");
 const context={scope:"NATURALES-01",repository:"c2melendez/desafio-gramatical",criteria_revision:"7.11",dependencies};
 // R200: preserve actual R187 observations, never infer a new screen.
 const bilateralBytes=readFileSync(bilateralPath);
 need(createHash("sha1").update("blob "+bilateralBytes.length+"\0").update(bilateralBytes).digest("hex")==="63e13604af7ce26fffdbc185b79884974514dcdd","R200 bilateral evidence changed");
 const bilateral=JSON.parse(bilateralBytes.toString("utf8"));
 need(bilateral.authority==="OBSERVED_BILATERAL_SUBCHECK_NO_PASS"&&bilateral.repository==="c2melendez/academia-paa-phuma"&&bilateral.run===46838569698&&bilateral.job===143313026128&&bilateral.artifact===15583333427&&bilateral.conclusion==="success"&&bilateral.records.length===450,"R200 provenance");
 type Signal={exact:string[];compound:string[];near:unknown[]};
 type BilateralRow={id:string;hash:string;local_exact_count:number;local_compound_count:number;reserved:Signal;bilateral:Signal};
 const bilateralById=new Map<string,BilateralRow>(bilateral.records.map((v:BilateralRow)=>[v.id,v]));
 need(bilateralById.size===450,"duplicate bilateral evidence");
 // R203 shared component controls + exact per-ID candidate interaction.
 const hBytes=readFileSync(hPath);
 need(createHash("sha1").update("blob "+hBytes.length+"\0").update(hBytes).digest("hex")==="2f3767848d994764d33bc907a4a870b794578f03","changed H observations");
 const hProof=JSON.parse(hBytes.toString("utf8"));
 need(hProof.authority==="OBSERVED_CANDIDATE_COMPONENT_H_NO_ACTIVATION"&&hProof.head==="f04b09332cf51022d7bd6db125c197f7801e0e55"&&hProof.run===46870907499&&hProof.dom_job===143424502998&&hProof.browser_job===143424503642&&hProof.conclusion==="success"&&hProof.compatibility.status==="PASS"&&hProof.compatibility.checks===561&&hProof.compatibility.profiles===4&&hProof.gameplay.status==="PASS"&&hProof.gameplay.scenarios===12&&hProof.gameplay.rounds===120,"H shared evidence");
 for(const [path,pin] of Object.entries(hProof.pins)){
  // R205 changes only the provider import/calls; historical H proof binds route mechanics.
  const current=path==="src/routes/naturales.tsx"?cellR205RouteBytes(readFileSync(path)):readFileSync(path);
  const bytes=path==="src/routes/naturales.tsx"?Buffer.from(current.toString("utf8").replace('import {scienceR205LivePool} from "@/lib/science-cell-r205-activation";','import {scienceM3Pool} from "@/lib/science-m3";').replaceAll("scienceR205LivePool(topic,subtema,nivel,modo)","scienceM3Pool(topic,subtema,nivel,modo)")):current;
  need(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")===pin,"H dependency changed "+path);
 }
 type HRow={id:string;hash:string;paths:number;focus:boolean;one_score:boolean;no_early_feedback:boolean;continuation:boolean;authority:string};
 const hById=new Map<string,HRow>(hProof.records.map((v:HRow)=>[v.id,v]));
 need(hProof.records.length===450&&hById.size===450,"H cohort");
 const entries:CandidateEntry[]=[],receipts:Receipt[]=[],metadata=new Map<string,CandidateMetadata>(),identities=new Set<string>();
 for(const level of SCIENCE_LEVELS)for(const mode of SCIENCE_MODES){
  const old=scienceM3Pool("Biología","Célula",level,mode),rows=mode==="clasificar"?cellR147Classification(level):mode==="quiz"?cellR177Quiz(level):cellR177Construction(level);
  need(old.length===rows.length&&rows.length===({principiante:30,intermedio:50,avanzado:70})[level],"cell quota");
  for(const [i,q] of rows.entries()){
   need(q.id===old[i].id&&hash(q)!==hash(old[i])&&!metadata.has(q.id)&&q.source==="GUIA-PRE-U-UNAH-2026:p7","candidate identity "+q.id);
   let visible:string[],answers:string[],mapped:string[],decisions:unknown[],classFeedback:string[]=[],stages:number[]=[];
   if(mode==="clasificar"){const a=assessCellR147(q);visible=a.decisions.map(d=>d.visible);answers=a.decisions.map(d=>d.attribution);mapped=a.objectives;decisions=a.decisions;classFeedback=a.decisions.map(d=>d.feedback);stages=a.decisions.map(()=>a.stage);}
   else if(mode==="quiz"){const a=assessCellQuiz(q);visible=a.map(d=>d.visible);answers=a.map(d=>d.answer);mapped=a.map(d=>d.objective);decisions=a;stages=a.map(d=>d.stage);}
   else{const a=assessCellConstruction(q);visible=a.stimuli;answers=a.keys;mapped=a.objectives;stages=a.stages;decisions=a.stimuli.map((v,j)=>({visible:v,answer:a.keys[j],objective:a.objectives[j]}));}
   need(mapped.length>0&&mapped.every(x=>objectives.has(x))&&visible.every(x=>x.length>10),"objective/evidence "+q.id);
   const identity=JSON.stringify([mode,...visible.map(norm).sort()]);
   need(!identities.has(identity),"duplicate projected stimulus "+q.id);identities.add(identity);
   const h=hash(q),source=mode==="clasificar"?oracleClass:oracleOther;
   // Exact projected candidate index: no active bank hash or prior PASS is copied.
   entries.push({id:q.id,content_sha256:h,live_content_sha256:h,queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]});
   const add=(criterion:string,reason:string,source_ref:string,score?:number,oracle_status?:string,adaptive?:Record<string,unknown>)=>receipts.push({receipt_id:q.id+":r185:"+criterion,id:q.id,content_sha256:h,repository:context.repository,scope:context.scope,criteria_revision:"7.11",dependencies,criterion,kind:score===undefined?"SUBCHECK":"INDIVIDUAL_CRITERION",reason,source_ref,source_sha256:dependencies[source_ref],...(score===undefined?{}:{score}),...(oracle_status?{oracle_status}:{}),...(adaptive?{adaptive}:{})});
   add("A","Guía PRE-U UNAH 2026 p. impresa 7, objetivos "+[...new Set(mapped)].join("/")+". La evidencia disciplinar reconstruida corresponde a teoría celular, organización, estructura/función o comparación de tipos: "+visible.join(" | "),planPath,3);
   add("B","Reconstrucción independiente de "+decisions.length+" decisiones visibles: "+JSON.stringify(decisions),source,3,"VERIFIED");
   add("D","Registros individualizados, información textual autosuficiente para el oráculo; decisiones "+visible.join(" | ")+". Las pistas directas se examinan en C/F.",source,3);
   const cues=visible.flatMap((v,j)=>norm(v).includes(norm(answers[j]))?[j]:[]);
   if(mode==="clasificar"){
    need(classFeedback.join(" ")===q.explanation,"classification feedback "+q.id);
    add("E","Atribuciones verdaderas y falsas contrastadas por el oráculo; causas individuales: "+classFeedback.join(" | "),source,3);
    if(!cues.length)add("C","Tres observaciones y atribuciones independientes, mezcla de verdaderas y falsas y contraste conceptual comprobado: "+JSON.stringify(decisions),source,3);
    else add("C","Atribuciones reconstruidas; coincidencia literal entre observación y atribución en registros "+cues.join(",")+" requiere revisión de pistas.",source);
   }else{
    const rivals:Record<string,string>={"entidad acelular":"célula procariota","células a partir de células preexistentes":"aparición espontánea de células","unidad estructural y funcional":"organismo multicelular obligatorio","componentes celulares compartidos":"núcleo como componente universal","organización procariota":"organización eucariota","núcleo eucariota":"citoplasma","ribosoma":"aparato de Golgi","aparato de Golgi":"ribosoma","mitocondria":"cloroplasto","cloroplasto":"mitocondria","pared celular vegetal":"membrana plasmática","membrana plasmática":"pared celular vegetal","vacuola central vegetal":"núcleo eucariota","retículo endoplasmático rugoso":"aparato de Golgi"};
    if(q.mode==="quiz"&&!cues.length){
     const options=q.options.map(o=>/^A: (.+) \| B: (.+)$/.exec(o));
     need(options.every(o=>o&&answers.every((a,k)=>o[k+1]===a||o[k+1]===rivals[a])),"unreviewed distractor "+q.id);
     add("C","Cuatro combinaciones de dos decisiones; rival disciplinar revisado por cada caso: "+answers.map(a=>a+" / "+rivals[a]).join(" | ")+". Clave reconstruida, sin coincidencia literal completa detectada.",source,3);
    }else if(q.mode==="construir"){
     // R203 strict C: independent key is already reconstructed. Require
     // a reviewed concept competitor and the exact misconception effect.
     // A direct lexical root or weak competitor is a real hold, not flex.
     const contrasts:Record<string,string[]>={"membrana plasmática":["pared celular vegetal","vacuola central vegetal","núcleo eucariota","retículo endoplasmático rugoso"],"pared celular vegetal":["membrana plasmática","vacuola central vegetal","cloroplasto"],"ribosoma":["aparato de Golgi","retículo endoplasmático rugoso","mitocondria"],"aparato de Golgi":["ribosoma","retículo endoplasmático rugoso","núcleo eucariota"],"retículo endoplasmático rugoso":["ribosoma","aparato de Golgi","núcleo eucariota","membrana plasmática"],"mitocondria":["cloroplasto","ribosoma","membrana plasmática"],"cloroplasto":["mitocondria","pared celular vegetal","vacuola central vegetal"],"vacuola central vegetal":["pared celular vegetal","membrana plasmática","núcleo eucariota"],"núcleo eucariota":["organización procariota","citoplasma","membrana plasmática"],"organización procariota":["núcleo eucariota","entidad acelular","componentes celulares compartidos"],"citoplasma":["núcleo eucariota","membrana plasmática","retículo endoplasmático rugoso"],"entidad acelular":["organización procariota","división de células preexistentes","componentes celulares compartidos"],"división de células preexistentes":["entidad acelular","componentes celulares compartidos","organización procariota"],"componentes celulares compartidos":["organización procariota","núcleo eucariota","división de células preexistentes"]};
     const misconception:Record<string,string>={"cambia el intercambio selectivo":"se pierde soporte por degradación de celulosa","disminuye el soporte mecánico":"desaparece la traducción de ARN mensajero","disminuye el ensamblaje de polipéptidos":"se detiene directamente la fijación fotosintética de carbono","se altera la clasificación de proteínas hacia sus destinos":"se impide directamente la lectura del ARN mensajero","se altera la entrada inicial de proteínas secretoras al lumen":"se elimina directamente el ADN nuclear","disminuye el aporte de ATP de la respiración aerobia":"se pierde directamente el soporte de celulosa","disminuye la fotosíntesis del tejido iluminado":"se pierde necesariamente toda producción de ATP celular","disminuye la presión de turgencia":"desaparecen los cromosomas nucleares","se pierde la delimitación del genoma nuclear":"se vuelve imposible todo metabolismo de forma inmediata","el ADN no está en un núcleo delimitado":"la célula carece necesariamente de ribosomas","la fracción contiene citosol y estructuras fuera del núcleo":"la fracción contiene obligatoriamente cromosomas nucleares","depende de una célula hospedera para replicarse":"se reproduce por división celular autónoma","la nueva célula procede de otra célula observada":"la nueva célula aparece sin una célula previa","ambos modelos poseen ADN y ribosomas":"ambos modelos poseen núcleo delimitado"};
     const root:Record<string,string>={"retículo endoplasmático rugoso":"retículo","mitocondria":"mitocondri","vacuola central vegetal":"vacuol","núcleo eucariota":"nuclear","citoplasma":"citoplasm"};
     const [concept,effect]=answers;
     const competing=q.steps[0].choices.filter(v=>v!==concept&&contrasts[concept]?.includes(v));
     const direct=cues.length>0||Boolean(root[concept]&&norm(visible[0]).includes(root[concept]));
     const exactEffectRival=q.steps[1].choices.includes(misconception[effect]);
     const conceptKnown=q.steps[0].choices.every(v=>Object.hasOwn(contrasts,v));
     const effectsKnown=q.steps[1].choices.every(v=>Object.hasOwn(misconception,v)||Object.values(misconception).includes(v));
     need(conceptKnown&&effectsKnown&&exactEffectRival,"unreviewed construction options "+q.id);
     if(!direct&&competing.length>0){
      add("C","Dos decisiones independientes con clave reconstruida. A: "+concept+"; competidores disciplinares revisados "+competing.join(", ")+". B: "+effect+"; error causal específico "+misconception[effect]+". Cuatro opciones distintas por paso, explicaciones de cada alternativa revisadas en E; no señal literal completa ni raíz reveladora de la clave A.",source,3);
     }else add("C","REVIEW R203: "+(direct?"posible pista léxica en registro A/B; ":"")+(competing.length?"":"sin rival conceptual suficientemente próximo; ")+"conservar la excepción y reparar sin relajar C.",source);
    }else add("C","Clave única y alternativas distintas reconstruidas; revisar plausibilidad y pistas literales"+(cues.length?": "+cues.join(","):".") ,source);
    // Reconstruct the feedback decision separately from the generator's answer index.
    const observed:string[]=[];
    if(q.mode==="quiz"){
     for(const [j,option] of q.options.entries()){
      const pair=/^A: (.+) \| B: (.+)$/.exec(option);
      const feedback=q.causalFeedback?.optionExplanations?.[j];
      need(pair&&feedback,"missing quiz feedback "+q.id);
      const segments=feedback!.split(/ (?=Caso B: (?:Correcto|Elegiste))/);
      need(segments.length===2,"feedback decision boundaries "+q.id);
      for(let k=0;k<2;k++){
       const chosen=pair![k+1],correct=answers[k],segment=segments[k];
       need(segment.includes("Regla:")&&segment.includes(correct)&&segment.includes(chosen===correct?"Correcto.":"Elegiste «"+chosen+"»"),"feedback contradicts independent decision "+q.id);
       observed.push(segment);
      }
     }
    }else if(q.mode==="construir"){
     for(const [k,step] of q.steps.entries())for(const [j,chosen] of step.choices.entries()){
      const segment=q.causalFeedback?.stepOptionExplanations?.[k]?.[j];
      need(segment&&segment.includes("Regla:")&&segment.includes(answers[k])&&segment.includes(chosen===answers[k]?"Correcto.":"Elegiste «"+chosen+"»"),"feedback contradicts independent decision "+q.id);
      observed.push(segment!);
     }
    }
    need(observed.length===8,"incomplete feedback decisions "+q.id);
    add("E","Ocho decisiones cotejadas con la clave independiente y con las reglas disciplinares reutilizables revisadas (R199): estructura-función, ribosoma/retículo/Golgi, mitocondria/cloroplasto, membrana/pared, turgencia, núcleo/ADN, teoría celular y virus. El contraste contextual explica la alternativa elegida y la regla correcta. "+observed.join(" | "),"src/lib/science-cell-r177-feedback.ts",3,undefined,{
     criterion:"E",breadth:"limitada",source:"Plan NATURALES-01 CE-01–04 y OpenStax Biology 2e 4.2/4.3; revisión del contenido exacto de las tres fuentes causales fijadas en R199.",family:q.family,
     exhaustion_reason:"R147–R194 ya exploraron atribuciones, interpretación de pares y conclusiones independientes; las mismas reglas de biología sustentan múltiples registros sin necesidad de paráfrasis artificial.",
     alternatives:["causa específica de selección errónea","contraste entre funciones","regla correcta aplicada al registro"],
     application:observed.join(" | "),preserved_controls:"Clave independiente, explicación pertinente, contraste de alternativa y causa; H y C separados.",attempt:2
    });
   }
   // ADM v1.5: the source bounds the four objectives; PAA is a reasoning
   // comparator, not a biology syllabus. Visible-case stages come from the
   // independently authored dictionaries, never from the generator's label.
   const stage=SCIENCE_LEVELS.indexOf(level);
   need(stages.length===visible.length&&stages.every(v=>v===stage),"visible difficulty stage mismatch "+q.id);
   const operation=stage===0?"Reconocer estructuras, rasgos o funciones por observación directa":stage===1?"Relacionar una observación o cambio con un rasgo, estructura o función, separando alternativas": "Interpretar registros con condiciones, contrastes o consecuencias; cuando la identificación sigue siendo directa, aceptar el techo relativo del concepto";
   const calibration="GUIA-PRE-U-UNAH-2026.pdf SHA256 cd248afe2a90605b1037f3b2fa6d32f070a6a457a6c4830d24b6c6784eaeabf0, p. física 8/impresa 7 (teoría, tipos, estructura y funciones); p. física 28/impresa 27 (explicación causal en genética, no calibración celular directa). Guía PAA College Board 2021, índice y lectura pp. 5–7: interpretación e inferencia como contraste de operación, no fuente de biología. OpenStax Biology 2e 4.2/4.3, recuperado del plan: organización y relaciones estructura-función. No hay medida psicométrica ni niveles oficiales.";
   add("F",operation+". Registros independientes de etapa "+stage+": "+visible.join(" | ")+". La etiqueta por sí sola no puntúa; la decisión se cotejó con los casos visibles del oráculo. Progresión cualitativa limitada a CE-01–04.",source,3,undefined,{
    criterion:"F",breadth:"limitada",source:calibration,family:q.family,
    exhaustion_reason:"Se recuperaron tres diseños de clasificación, pares de interpretaciones y dos conclusiones independientes del intento R147–R194. Los cuatro objetivos admiten reconocimiento, contraste y consecuencia sin invadir división celular, tejidos o bioquímica como temas independientes.",
    alternatives:["reconocimiento de observación","relación estructura-función","comparación de modelos y consecuencias con condiciones"],
    application:operation+" | "+visible.join(" | "),
    preserved_controls:"B independiente y C separado; no confundir recurrencia o techo curricular con error conceptual ni con validación empírica.",attempt:2,
    difficulty_research:calibration,exam_comparison:"PHUMA p. 27 evalúa explicación causal con una decisión; PAA lectura distingue interpretación e inferencia, sin certificar dificultad de biología.",relative_ceiling:"La operación puede repetirse al cambiar el contexto; no exigir un proceso nuevo por ID ni incorporar contenido ajeno."
   });
   const prior=bilateralById.get(q.id);
   need(prior,"missing historical screen "+q.id);
   const noConflicts=(v:Signal)=>!v.exact.length&&!v.compound.length&&!v.near.length;
   let historicalHash:string|undefined;
   if(prior!.hash!==h&&q.mode==="quiz"&&q.explanation.includes(corrected)){
    const old=addCellCausalFeedback({...q,explanation:q.explanation.replaceAll(corrected,historical)});
    // All fields except the corrected explanation/feedback must be identical.
    const {explanation:oldExplanation,causalFeedback:oldFeedback,...oldIdentity}=old;
    const {explanation:newExplanation,causalFeedback:newFeedback,...newIdentity}=q;
    need(oldExplanation!==newExplanation&&JSON.stringify(oldFeedback)!==JSON.stringify(newFeedback)&&JSON.stringify(oldIdentity)===JSON.stringify(newIdentity),"R202 change affects G identity "+q.id);
    historicalHash=hash(old);
   }
   const feedbackOnly=historicalHash===prior!.hash;
   if((prior!.hash===h||feedbackOnly)&&prior!.local_compound_count===0&&noConflicts(prior!.reserved)&&noConflicts(prior!.bilateral)){
    add("G","Consolidación pedagógica controlada de "+visible.join(" | ")+". Firma completa no repetida en el banco proyectado. R187 observó "+prior!.local_exact_count+" coincidencias de registros individuales; repetir un registro dentro de otra combinación de decisiones no equivale a duplicar el ejercicio completo. Sin señales exactas, compuestas ni próximas en reserva/Sim en la ejecución histórica; "+(feedbackOnly?"R193: solo explicación/feedback; hash histórico reconstruido "+historicalHash+" y estímulo, opciones y demás campos idénticos.":"hash individual idéntico.")+" Comparación bilateral actual al cierre sigue obligatoria.",bilateralPath,3,undefined,{
      criterion:"G",breadth:"limitada",source:"NATURALES-01 CE-01–04 y observación bilateral R187, job 143313026128, artefacto 15583333427.",family:q.family,
      exhaustion_reason:"Diseños previos de observación, interpretación y construcción exploran los cuatro objetivos; se permiten combinaciones distintas de decisiones sin exigir conceptos nuevos.",
      alternatives:["clasificar tres atribuciones","interpretar dos casos","construir dos conclusiones"],
      application:visible.join(" | "),preserved_controls:"Identidad completa única, B independiente, ausencia de señales de reserva/bilateral en R187; actualizar bilateral antes del cierre; no transferencia de PASS.",attempt:2
    });
   }else add("G","Evidencia bilateral anterior no reutilizable para este hash o señal pendiente; actualizar solo los registros afectados.",bilateralPath);
   const hv=hById.get(q.id);
   if(hv?.hash===h&&hv.paths===2&&hv.focus&&hv.one_score&&hv.no_early_feedback&&hv.continuation&&hv.authority==="COMPONENT_DOM_SUBCHECK_NO_PASS"){
    add("H","Integración de este candidato en ScienceExerciseCard: dos trayectorias exactas, acierto/error, foco, resultado único, retroalimentación posterior y continuación. Controles compartidos del mismo componente/ruta: 561 comprobaciones de navegador en cuatro perfiles y 120 rondas reales en 12 escenarios. Dependencias fijadas por blob. Suficiencia del candidato, no prueba de selección del nuevo banco ni autorización RDG/producción.",hPath,3,undefined,{
     criterion:"H",breadth:"limitada",source:"R201 CI 46870907499, jobs 143424502998 y 143424503642, componente compartido y evidencia DOM por ID/hash.",family:q.family,
     exhaustion_reason:"La modalidad y los componentes se reutilizan; no se exige una interfaz distinta para cada variante.",
     alternatives:["clasificación con tres decisiones","selección con cuatro alternativas","construcción de dos pasos"],
     application:"Hash "+h+"; dos trayectorias verificadas con oráculo independiente; foco, envío único y continuación.",
     preserved_controls:"Accesibilidad funcional y privacidad del componente/ruta comprobadas en CI; comprobar selección real, RDG, C09 y Render al activar.",attempt:2
    });
   }else add("H","Evidencia individual no vigente o incompleta",hPath);
   metadata.set(q.id,{id:q.id,predecessor_sha256:hash(old[i]),candidate_sha256:h,mode,level,objectives:[...new Set(mapped)],literal_cues:cues,decision_count:decisions.length,activation_status:"CANDIDATE_ONLY"});
  }
 }
 need(entries.length===450&&identities.size===450,"incomplete cohort");
 const assembled=assembleDossiers({entries},receipts,context);
 need(assembled.new_pass===0&&assembled.publication_authorized===false,"unexpected promotion");
 const records=assembled.records.map((d:Dossier)=>({...d,...metadata.get(d.id)!,decision:d.decision,semantic_status:"REVIEW",publication_authorized:false}));
 return {...assembled,authority:"PROJECTED_NATIVE_CELL_DOSSIERS_NO_ACTIVATION",records,activation_authorized:false,new_pass:0};
}
