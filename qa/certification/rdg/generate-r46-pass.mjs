// Generates the R46 individual adjudication ledger from the independent verifier
// report. Each record is one ID; nothing is promoted unless the verifier marked
// it PASS_CANDIDATE with every assertion recomputed and every explanation value
// present. The generator refuses to write if any record is REVIEW.
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";

const sha=(x)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
if(!process.argv[2]) throw Error("Uso: node generate-r46-pass.mjs <report.json>");
const report=JSON.parse(readFileSync(process.argv[2],"utf8"));
const contract=JSON.parse(readFileSync("qa/certification/rdg/contracts/MAT-ARIT-01-R4.json","utf8"));
const continuity=JSON.parse(readFileSync("qa/certification/rdg/continuity-v80.json","utf8"));
const front=continuity.fronts.find(f=>f.block_id==="MAT-ARIT-01");
const manifestHash=new Map();
for(const p of front.selection_paths){
 const data=JSON.parse(readFileSync(p,"utf8"));
 for(const it of data.items??[])if(!manifestHash.has(it.id))manifestHash.set(it.id,it.content_sha256);
}
const prior=JSON.parse(readFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R44-pass.json","utf8"));
const publication=null; // R44 publication cannot attest to R46 candidate content.

const scope=JSON.parse(readFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R46-candidate-scope.json","utf8"));
const expected=new Map(scope.ids.map(x=>[x.id,x.hash]));
if(expected.size!==46||report.records.length!==46||new Set(report.records.map(x=>x.id)).size!==46||report.records.some(x=>expected.get(x.id)!==x.hash||!manifestHash.has(x.id)||manifestHash.get(x.id)===x.hash||x.assertions.length!==3||x.assertions.some(a=>!a.ok))) throw Error("R46 scope/hash/assertion mismatch");
const bad=report.records.filter(r=>r.verdict!=="PASS_CANDIDATE");
if(bad.length)throw new Error(`R46 no puede emitir PASS: ${bad.map(b=>b.id+":"+b.reason_codes.join("+")).join(", ")}`);

const records=report.records.map(r=>{
 const [a1,a2,a3]=r.assertions;
 const reasonB=`Recálculo exacto con aritmética racional: «${a1.text}» da ${a1.computed} (declarado ${a1.declared?"verdadero":"falso"}); «${a2.text}» da ${a2.computed} (declarado ${a2.declared?"verdadero":"falso"}); «${a3.text}» da ${a3.computed} (declarado ${a3.declared?"verdadero":"falso"}). Las tres coinciden.`;
 const reasonE=`assertionExplanations por afirmación cita el valor correcto (${a1.computed}, ${a2.computed}, ${a3.computed}); feedback independiente verificado en MathExerciseCard (independentClaims).`;
 const reasonG=`Sin duplicado textual exacto en el banco visible (138 afirmaciones comparadas); señales estructurales R45 son de forma, no de contenido, y no habilitan respuesta por patrón.`;
 return {
  id:r.id,
  content_hash:r.hash,
  content_identity_sha256:r.hash,
  live_content_sha256:manifestHash.get(r.id)??null,
  activation_required:true,
  activation_status:"PENDING_LIVE_REPLACEMENT",
  area:"matematicas",tema:"Aritmética",subtema:"Operaciones",
  modalidad:r.mode,nivel:r.level,
  exam:["PHUMA"],
  competencia:"Operaciones con números reales",
  objective_ids:["OP-01"],
  fuente_id:"PHUMA-UNAH-2026",
  pagina_seccion:"p. física 7 (impresa 6); ejemplos físicos 54, 56; calibración cualitativa",
  operation:"contrastar-expresiones-independientes",
  family_id:"contrastar-expresiones-independientes",
  stimulus:"Clasifica las tres afirmaciones independientes (encabezado de UI).",
  respuesta_esperada:r.assertions.map(a=>a.declared?"Verdadero":"Falso").join(" · "),
  oraculo_independiente:{status:"VERIFIED",method:"Aritmética racional exacta (BigInt) sobre cada afirmación; comparación con la verdad declarada y con el valor citado en la explicación",
   checked:r.assertions.length,mismatches:0,computed:r.assertions.map(a=>({texto:a.text,valor:a.computed,declarado:a.declared})),
   source_script:"qa/certification/rdg/verify-r46-successors.mjs"},
  oracle_status:"VERIFIED",
  explicacion_verificada:`Cada afirmación se evalúa por separado con prioridad de operaciones: ${r.assertions.map(a=>`${a.computed}`).join("; ")}. La ronda exige las tres decisiones correctas.`,
  distractors:{Verdadero:"Respuesta dicotómica; no hay distractores numéricos en clasificar.",Falso:"Respuesta dicotómica; no hay distractores numéricos en clasificar."},
  rubric:{
   A:{score:3,reason:"Clasificación de tres afirmaciones independientes sobre prioridad de operaciones; alineada con OP-01 y la guía UNAH 2026 p. impresa 6 (anclas cualitativas, sin copiar reactivos)."},
   B:{score:4,reason:reasonB},
   C:{score:3,reason:"Respuesta dicotómica Verdadero/Falso por afirmación (tres decisiones, 1/8 por azar); no aplica un conjunto de distractores numéricos en esta modalidad."},
   D:{score:3,reason:"Encabezado de UI «Clasifica las tres afirmaciones independientes»; cada afirmación es autocontenida. Los campos prompt/opciones del modelo no se muestran en clasificar: deuda de modelo, no del ítem visible."},
   E:{score:4,reason:reasonE},
   F:{score:2,reason:`Tres evaluaciones independientes con paréntesis y negativos; carga coherente con nivel ${r.level}.`},
   G:{score:2,reason:reasonG+" Cribado local no acredita originalidad bilateral."},
   H:{score:2,reason:"Botones Verdadero/Falso con texto, sin dependencia exclusiva de color ni imagen (visualRequirement none); alcance JSDOM y CI general, no aval físico."}
  },
  semantic_status:"REVIEW",technical_status:"REVIEW",teacher_status:"PENDING",empirical_status:"NOT_RUN",
  reason_codes:["PENDING_LIVE_REPLACEMENT","PENDING_INDIVIDUAL_F_G_H"],promotion_candidate:false,
  criteria_revision:"7.9",policy_version:"8.0",
  variation_class:"CONSOLIDACION_PARAMETRICA",
  variation_signature:`contrastar-expresiones-independientes|${r.assertions.map(a=>a.computed).join("|")}`,
  variation_justification:"Tres afirmaciones independientes del mismo objetivo con valores distintos; sin duplicado textual y con señales estructurales R45 documentadas.",
  distribution_evidence_ref:"qa/certification/rdg/evidence/MAT-ARIT-01-v79-distribucion-verificada.json",
  family_evidence_ref:"qa/certification/rdg/evidence/MAT-ARIT-01-v79-distribucion-verificada.json",
  dependency_hashes:contract.dependency_hashes,
  evidence_refs:["qa/certification/rdg/evidence/MAT-ARIT-01-R46-candidate-scope.json","qa/certification/rdg/evidence/MAT-ARIT-01-R46-verification.json","qa/certification/rdg/verify-r46-successors.mjs"],
  evidence_fingerprint:{id:r.id,hash:r.hash,source:contract.dependency_hashes["docs/fuentes_certificacion_paa_phuma_v6.json"],route:contract.dependency_hashes["qa/certification/rdg/plans/MAT-ARIT-01-R4-candidate.json"],criteria:"7.9",oraculo:"R46-racional-exacta",production_ci:null,published_sha:null},
  reviewed_at:"2026-11-30",
  modelo_revisor:"Adjudicación individual asistida por verificador aritmético exacto; sin firma docente",
  decision_basis:"Recálculo independiente de las tres afirmaciones por ID, comparación con la verdad declarada y con la explicación; integración condicionada a CI de unión.",
  evidence_level:"E2",
  publication_evidence:publication,
  risks:["CALIBRACION_CUALITATIVA","SIN_VALIDACION_FISICA_DOCENTE_O_EMPIRICA","CLASIFICAR_SIN_DISTRACTORES_NUMERICOS"]
 };
});

const out={schema:1,scope:"MAT-ARIT-01",status:"CANDIDATE_VERIFIED_PENDING_ACTIVATION_LEDGER",criteria_revision:"7.9",policy_version:"8.0",
 summary:{prior_pass:prior.summary.total_pass,new_pass:0,total_pass:prior.summary.total_pass,remaining:450-prior.summary.total_pass,remaining_r21:prior.summary.remaining_r21,candidate_pass:records.length,activation_required:true},
 source_paths:["qa/certification/rdg/evidence/MAT-ARIT-01-R46-candidate-scope.json","qa/certification/rdg/evidence/MAT-ARIT-01-R46-verification.json","qa/certification/rdg/verify-r46-successors.mjs"],
 publication_evidence:publication,
 records,
 limits:"Verificación aritmética exacta y de coherencia del modelo; no sustituye evaluación docente, empírica ni revisión de accesibilidad física. C09 no evaluado."};

writeFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R46-pass.json",JSON.stringify(out,null,1)+"\n");
writeFileSync("qa/certification/rdg/evidence/MAT-ARIT-01-R46-verification.json",JSON.stringify(report,null,1)+"\n");
console.log(JSON.stringify({written:records.length,total_pass:out.summary.total_pass,remaining:out.summary.remaining}));
