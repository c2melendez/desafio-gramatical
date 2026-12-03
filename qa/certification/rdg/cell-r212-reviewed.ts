// Successor-specific review, using the historical R185 criterion policy,
 // independently reconstructed decisions and current exact-content H evidence.
 // G remains open until material comparison is reconciled. No promotion.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {SCIENCE_LEVELS} from "../../../src/lib/science-m1";
import {cellR212Repairs} from "../../../src/lib/science-cell-r212-c-repair";
import {assessCellR212Successor} from "../../../src/lib/science-cell-r212-oracle";
import {assessCellConstruction} from "../../../src/lib/science-cell-r175-oracles";
import {assembleCellR212B} from "./cell-r212-b-admission";
import {assembleDossiers} from "./adjudication.mjs";
const contrasts:Record<string,string[]>={"membrana plasmática":["pared celular vegetal","vacuola central vegetal","núcleo eucariota","retículo endoplasmático rugoso"],"pared celular vegetal":["membrana plasmática","vacuola central vegetal","cloroplasto"],"ribosoma":["aparato de Golgi","retículo endoplasmático rugoso","mitocondria"],"aparato de Golgi":["ribosoma","retículo endoplasmático rugoso","núcleo eucariota"],"retículo endoplasmático rugoso":["ribosoma","aparato de Golgi","núcleo eucariota","membrana plasmática"],"mitocondria":["cloroplasto","ribosoma","membrana plasmática"],"cloroplasto":["mitocondria","pared celular vegetal","vacuola central vegetal"],"vacuola central vegetal":["pared celular vegetal","membrana plasmática","núcleo eucariota"],"núcleo eucariota":["organización procariota","citoplasma","membrana plasmática"],"organización procariota":["núcleo eucariota","entidad acelular","componentes celulares compartidos"],"citoplasma":["núcleo eucariota","membrana plasmática","retículo endoplasmático rugoso"],"entidad acelular":["organización procariota","división de células preexistentes","componentes celulares compartidos"],"división de células preexistentes":["entidad acelular","componentes celulares compartidos","organización procariota"],"componentes celulares compartidos":["organización procariota","núcleo eucariota","división de células preexistentes"]};
     const misconception:Record<string,string>={"cambia el intercambio selectivo":"se pierde soporte por degradación de celulosa","disminuye el soporte mecánico":"desaparece la traducción de ARN mensajero","disminuye el ensamblaje de polipéptidos":"se detiene directamente la fijación fotosintética de carbono","se altera la clasificación de proteínas hacia sus destinos":"se impide directamente la lectura del ARN mensajero","se altera la entrada inicial de proteínas secretoras al lumen":"se elimina directamente el ADN nuclear","disminuye el aporte de ATP de la respiración aerobia":"se pierde directamente el soporte de celulosa","disminuye la fotosíntesis del tejido iluminado":"se pierde necesariamente toda producción de ATP celular","disminuye la presión de turgencia":"desaparecen los cromosomas nucleares","se pierde la delimitación del genoma nuclear":"se vuelve imposible todo metabolismo de forma inmediata","el ADN no está en un núcleo delimitado":"la célula carece necesariamente de ribosomas","la fracción contiene citosol y estructuras fuera del núcleo":"la fracción contiene obligatoriamente cromosomas nucleares","depende de una célula hospedera para replicarse":"se reproduce por división celular autónoma","la nueva célula procede de otra célula observada":"la nueva célula aparece sin una célula previa","ambos modelos poseen ADN y ribosomas":"ambos modelos poseen núcleo delimitado"};
     const root:Record<string,string>={"retículo endoplasmático rugoso":"retículo","mitocondria":"mitocondri","vacuola central vegetal":"vacuol","núcleo eucariota":"nuclear","citoplasma":"citoplasm"};
     
const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");
const blob=(b:Buffer)=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const need=(v:unknown,m:string)=>{if(!v)throw Error(m);};
const norm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase("es").replace(/[.,;:¿?¡!]/g,"").replace(/\s+/g," ").trim();
const rootPath="qa/certification/rdg/";
const hPath=rootPath+"evidence/NATURALES-01-R212-H-current.json";
const bPath=rootPath+"evidence/NATURALES-01-R212-B-observed.json";
const planPath=rootPath+"plans/NATURALES-01-Celula.json";
const oraclePath="src/lib/science-cell-r212-oracle.ts";
const feedbackPath="src/lib/science-cell-r177-feedback.ts";
const policyPath=rootPath+"cell-r185-adjudication.ts";
type H={id:string;hash:string;paths:number;focus:boolean;one_score:boolean;no_early_feedback:boolean;continuation:boolean;authority:string};
type BRow={id:string;content_sha256:string;criteria:{B:{score:number;reason:string;oracle_status:string}}};
type Receipt={receipt_id:string;id:string;content_sha256:string;repository:string;scope:string;criteria_revision:string;dependencies:Record<string,string>;criterion:string;kind:string;reason:string;source_ref:string;source_sha256:string;score:number;oracle_status?:string};
export function assembleCellR212Reviewed(read=readFileSync){
 const b=assembleCellR212B(read),hBytes=read(hPath);
 need(blob(hBytes)==="4579c140c0e9700c8d3a6ea755d6629e127b7019","changed current H proof");
 const h=JSON.parse(hBytes.toString("utf8"));
 need(h.authority==="H_INDIVIDUAL_CANDIDATE_REVIEW_NO_PASS"&&h.source.run===47089729468&&h.source.dom_subtest==="PASS"&&h.source.browser_conclusion==="success"&&h.source.profiles===4&&h.source.gameplay_rounds===120,"H provenance");
 const dependencies:Record<string,string>={};
 const fixed:Record<string,string>={[policyPath]:"646a87d77f5bb86394607cf58ba8baed51cb2bfe",[feedbackPath]:"26db44bba5ff1f77f4b3cbbcc00ada28a0ff4398"};
 for(const [path,pin] of Object.entries({...fixed,...h.source_blob_pins,...JSON.parse(read(bPath).toString("utf8")).source_blob_pins})){
  const bytes=read(path);need(blob(bytes)===pin,"stale review dependency "+path);dependencies[path]=sha(bytes);
 }
 for(const path of [bPath,hPath,planPath])dependencies[path]=sha(read(path));
 const plan=JSON.parse(read(planPath).toString("utf8")),objectives=new Set<string>(plan.route_specs[0].objectives.map((o:{id:string})=>o.id));
 need(objectives.size===4&&["CE-01","CE-02","CE-03","CE-04"].every(o=>objectives.has(o)),"scope");
 const context={scope:"NATURALES-01",repository:"c2melendez/desafio-gramatical",criteria_revision:"7.11",dependencies};
 const hBy=new Map<string,H>((h.records as H[]).map(x=>[x.id,x])),bBy=new Map<string,BRow>((b.records as BRow[]).map(x=>[x.id,x]));
 need(hBy.size===75&&bBy.size===75&&h.records.length===75,"review cohort");
 const entries:{id:string;content_sha256:string;live_content_sha256:string;queue:string;reasons:string[]}[]=[],receipts:Receipt[]=[];
 const unique=new Set<string>();
 for(const {id,predecessor,successor:q} of SCIENCE_LEVELS.flatMap(cellR212Repairs)){
  const hash=sha(JSON.stringify(q)),o=assessCellR212Successor(q),prior=assessCellConstruction(predecessor),bb=bBy.get(id),hh=hBy.get(id);
  need(bb?.content_sha256===hash&&bb.criteria.B.oracle_status==="VERIFIED"&&hh?.hash===hash,"exact candidate identity "+id);
  need(q.source==="GUIA-PRE-U-UNAH-2026:p7"&&o.objectives.every(x=>objectives.has(x))&&JSON.stringify(o.objectives)===JSON.stringify(prior.objectives),"A scope "+id);
  need(o.stages.every(x=>x===SCIENCE_LEVELS.indexOf(q.level))&&JSON.stringify(o.keys)===JSON.stringify(prior.keys),"independent progression "+id);
  const [concept,effect]=o.keys,competing=q.steps[0].choices.filter(v=>v!==concept&&contrasts[concept]?.includes(v));
  need(!norm(o.stimuli[0]).includes(norm(concept))&&!norm(o.stimuli[1]).includes(norm(effect))&&!(root[concept]&&norm(o.stimuli[0]).includes(root[concept]))&&competing.length>0,"C cue or rival "+id);
  need(q.steps[0].choices.every(v=>Object.hasOwn(contrasts,v))&&q.steps[1].choices.every(v=>Object.hasOwn(misconception,v)||Object.values(misconception).includes(v))&&q.steps[1].choices.includes(misconception[effect]),"C disciplinary alternatives "+id);
  const signature=JSON.stringify(o.stimuli.map(norm).sort());need(!unique.has(signature),"duplicate repaired task "+id);unique.add(signature);
  const feedback:string[]=[];
  for(const [k,step] of q.steps.entries())for(const [j,chosen] of step.choices.entries()){
   const f=q.causalFeedback?.stepOptionExplanations?.[k]?.[j];
   need(f&&f.includes("Regla:")&&f.includes(o.keys[k])&&f.includes(chosen===o.keys[k]?"Correcto.":"Elegiste «"+chosen+"»"),"E mismatch "+id);feedback.push(f!);
  }
  need(feedback.length===8&&hh!.paths===16&&hh!.focus&&hh!.one_score&&hh!.no_early_feedback&&hh!.continuation&&hh!.authority==="COMPONENT_DOM_SUBCHECK_NO_PASS","H controls "+id);
  entries.push({id,content_sha256:hash,live_content_sha256:hash,queue:"REVISION_SEMANTICA",reasons:["NO_PASS_RECORD"]});
  const add=(criterion:string,reason:string,source_ref:string,oracle_status?:string)=>receipts.push({receipt_id:id+":R212:"+criterion,id,content_sha256:hash,repository:context.repository,scope:context.scope,criteria_revision:context.criteria_revision,dependencies,criterion,kind:"INDIVIDUAL_CRITERION",reason,source_ref,source_sha256:dependencies[source_ref],score:3,...(oracle_status?{oracle_status}:{})});
  add("A","PHUMA 2026 p. impresa 7, "+o.objectives.join("/")+"; dos registros reconstruidos: "+o.stimuli.join(" | "),planPath);
  add("B",bb!.criteria.B.reason,bPath,"VERIFIED");
  add("C","Dos decisiones independientes; concepto "+concept+", rival revisado "+competing.join(", ")+", efecto "+effect+", error causal "+misconception[effect]+". Sin raíz reveladora ni coincidencia literal completa; cuatro opciones únicas por paso verificadas por oráculo.",oraclePath);
  add("D","Registros textuales autosuficientes y separados, reconocidos exactamente por oráculo: "+o.stimuli.join(" | "),oraclePath);
  add("E","Reglas R199 fijadas por blob; ocho explicaciones cotejadas con decisión independiente y contraste causal de alternativa: "+feedback.join(" | "),feedbackPath);
  const operation=["Reconocimiento de rasgos y funciones","Relación entre alteración y consecuencia","Inferencia con condiciones o comparación"][SCIENCE_LEVELS.indexOf(q.level)];
  add("F",operation+". Etapa reconstruida de ambos registros coincide con el diseño revisado R185 y se conserva al retirar pistas. Calibración cualitativa PHUMA 2026 p. impresa 7, PAA como contraste de operación, no psicometría. "+o.stimuli.join(" | "),policyPath);
  add("H","16 trayectorias por hash, foco, resultado único, feedback posterior y continuación. CI 47089729468: 117 controles de navegador en cuatro perfiles y 120 rondas en 12 escenarios; no prueba de selección publicada.",hPath);
 }
 need(entries.length===75&&unique.size===75,"incomplete review");
 return assembleDossiers({entries},receipts,context);
}
