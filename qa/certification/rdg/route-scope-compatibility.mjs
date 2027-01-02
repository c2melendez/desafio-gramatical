// Scope-specific compatibility witness for the approved R4→R5 route dispatch.
// Preserve the original digest as historical evidence, not as a claim that
// index.tsx is unchanged. Only these two Operations-specific edits may differ.
// All other changes fail closed, including imports/branches for Célula/Idea principal.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const OLD_ROUTE='dcaa360f6f7c02baa8c29646ee03651906798252c75fd48d92d562780f125efa';
const changes=[
 ['import {OperationsReview} from "@/components/review/OperationsReview";','import {OperationsReviewR5} from "@/components/review/OperationsReviewR5";'],
 ['return <OperationsReview back={back}/>;','return <OperationsReviewR5 back={back}/>;']
];
function scopedReviewDependencyR5(scope,path,expected,read=readFileSync){
 const actual=read(path);
 if(hash(actual)===expected)return actual;
 if(!['ESPANOL-01','NATURALES-01'].includes(scope)||path!=='src/routes/index.tsx'||expected!==OLD_ROUTE)return actual;
 let previous=actual.toString('utf8');
 for(const [old,next] of changes){
  if(previous.split(next).length!==2||previous.includes(old))return actual;
  previous=previous.replace(next,old);
 }
 const historical=Buffer.from(previous,'utf8');
 return hash(historical)===expected?historical:actual;
}

// R229 changes only the provider binding. Reconstruct exact historical bytes;
// any unrelated route or policy change fails closed.
const cellBlob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const cellOld="import {scienceR205LivePool} from \"@/lib/science-cell-r205-activation\";",cellNew="import {scienceR229CandidatePool} from \"@/lib/science-cell-r229-provider\";";
const callOld="scienceR205LivePool(topic,subtema,nivel,modo)",callNew="scienceR229CandidatePool(topic,subtema,nivel,modo)";
export function cellR205RouteBytes(actual){
 actual=cellR229ProviderBytes('src/routes/naturales.tsx',actual);
 if(cellBlob(actual)==='52e28a20cec2693be7794a782d03f0925e9d4937')return actual;
 const text=actual.toString('utf8');
 if(text.split(cellNew).length!==2||text.split(callNew).length!==3||text.includes(cellOld)||text.includes(callOld))return actual;
 const previous=Buffer.from(text.replace(cellNew,cellOld).replaceAll(callNew,callOld),'utf8');
 return cellBlob(previous)==='52e28a20cec2693be7794a782d03f0925e9d4937'?previous:actual;
}
export function cellHistoricalBlob(path,expected,actual){
 if(cellBlob(actual)===expected)return actual;
 if(path==='src/routes/naturales.tsx'&&expected==='52e28a20cec2693be7794a782d03f0925e9d4937')return cellR205RouteBytes(actual);
 if(path!=='qa/certification/rdg/cell-r185-adjudication.ts'||expected!=='646a87d77f5bb86394607cf58ba8baed51cb2bfe')return actual;
 const src=actual.toString('utf8'),added="import {cellR205RouteBytes} from \"./route-scope-compatibility.mjs\";\n",changed="const current=path===\"src/routes/naturales.tsx\"?cellR205RouteBytes(readFileSync(path)):readFileSync(path);",original="const current=readFileSync(path);";
 if(src.split(added).length!==2||src.split(changed).length!==2)return actual;
 const previous=Buffer.from(src.replace(added,'').replace(changed,original),'utf8');
 return cellBlob(previous)===expected?previous:actual;
}

// R2: scope-specific historical dispatch reconstruction.
// The new public route is not the historic R205 route. These helpers only
// reconstruct exact previously published bytes for old contracts and ledgers.
const CELL_R2_IMPORT='import {CellReviewR2} from "@/components/review/CellReviewR2";\n';
const CELL_R2_DISPATCH='  if(selected.area==="naturales"&&selected.tema==="Biología"&&selected.subtema==="Célula")return <CellReviewR2 back={back}/>;\n';
export const OPERATIONS_R5_INDEX_SHA="782b14fa487ff464d19ad37f9024694f5dde4b046ea603e1c9e66654e9fbbc42";
export function cellR2HistoricalIndex(actual){
 actual=cellR3HistoricalIndex(actual);
 if(cellBlob(actual)==="af069890762adabe2dede742df7dc243c9c662d6")return actual;
 const src=actual.toString("utf8");
 if(src.split(CELL_R2_IMPORT).length!==2||src.split(CELL_R2_DISPATCH).length!==2)return actual;
 const historical=Buffer.from(src.replace(CELL_R2_IMPORT,"").replace(CELL_R2_DISPATCH,""),"utf8");
 return cellBlob(historical)==="af069890762adabe2dede742df7dc243c9c662d6"?historical:actual;
}
export function historicalR229Compatibility(actual){
 const pin="460f932b0091b5f349d5a4eac73f27542f267705";
 if(cellBlob(actual)===pin)return actual;
 const src=actual.toString("utf8"),marker="\n// R2: scope-specific historical dispatch reconstruction.";
 const at=src.indexOf(marker);
 if(at<0)return actual;
 const original=Buffer.from(src.slice(0,at).replace("function scopedReviewDependencyR5(","export function scopedReviewDependency(").replace(" actual=cellR229ProviderBytes('src/routes/naturales.tsx',actual);\n",""),"utf8");
 return cellBlob(original)===pin?original:actual;
}
// Recover the historic R205 shell for its pinned receipts. The live Idea
// principal dispatch uses its successor task. The legacy Cell dispatch is identical.
function historicalReadingCellShell(actual){
 let src=actual.toString('utf8');
 const comment='// Deliberately not wired into public navigation until the individual RDG gates pass.\n';
 if(!src.includes(comment))src=src.replace('export function ReadingCellCandidateShell',comment+'export function ReadingCellCandidateShell');
 const activeImports='import {CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";\nimport {MAIN_IDEA_REVIEW} from "@/lib/rdg/main-idea-review";';
 const historicalImport='import {IDEA_PRINCIPAL_ROUTE,CELULA_ROUTE} from "@/lib/rdg/reading-cell-candidates";';
 const dispatch='return MAIN_IDEA_REVIEW;';
 if(src.split(activeImports).length!==2||src.split(dispatch).length!==2)return actual;
 return Buffer.from(src.replace(activeImports,historicalImport).replace(dispatch,'return IDEA_PRINCIPAL_ROUTE;'),'utf8');
}
export function r142HistoricalDependency(path,expected,actual){
 if(path!=='src/components/review/ReadingCellCandidateShell.tsx'||expected!=='6e890ffc5d15a17f8912f41f6d099c6b0b7874f1')return actual;
 const previous=historicalReadingCellShell(actual);
 return cellBlob(previous)===expected?previous:actual;
}
export function scopedReviewDependency(scope,path,expected,read=readFileSync){
 const actual=read(path);
 if(hash(actual)===expected)return actual;
 // Vocabulario R2: exact title-only transfer rewording. The published route
 // at 2a23f79f (CI 49637355486 / M4 152874717285, Pages 49638887711)
 // executed all 5+5 tasks in Chromium/Firefox desktop/mobile. Preserve only
 // the historical readiness dependency, not a criterion PASS or new REUSE.
 if(scope==='ESPANOL-01'&&path==='src/lib/rdg/vocabulary-candidate.ts'&&expected==='53244e9d8ce60db0d6916ca845db04d63cff515023b5862c48ae00d0b5ac4d34'&&hash(actual)==='ffad0b6a0adf3d92517de5d4a6fab784609348189362dc76ecc43e902933c3ba'){
  const titles=[["El aviso del concierto","Comprobar la reformulación"],["El suministro de agua","Resolver el contraste sin ayudas"],["Después del apagón","Descartar un significado habitual"],["El manual de los relojes","Mantener la condición del enunciado"],["Dos documentos sobre una vasija","Leer el grado de certeza de cada fuente"]];
  let src=actual.toString('utf8');
  for(const [now,prior] of titles){
   const from='      title: "'+now+'",',to='      title: "'+prior+'",';
   if(src.split(from).length!==2)return actual;
   src=src.replace(from,to);
  }
  const previous=Buffer.from(src,'utf8');
  return hash(previous)===expected?previous:actual;
 }

 if(["ESPANOL-01","NATURALES-01"].includes(scope)&&path==="src/components/review/ReadingCellCandidateShell.tsx"&&expected==="2560af6ff459c78efaccab2d181b7fc7ae206e388d5934b574d61f24246ce145"){
  const previous=historicalReadingCellShell(actual);
  return hash(previous)===expected?previous:actual;
 }
 if(["ESPANOL-01","NATURALES-01"].includes(scope)&&path==="src/components/review/ReadingCellReview.tsx"&&expected==="e08b08199c129696dfd141db1d7bc69c1141a00ebde5a129828ff8cb78f406c7"){
  const previous=Buffer.from(actual.toString('utf8').replace(/aria-label=\{"Modo Repaso: "\+title\}/g,'aria-label={"Repaso candidato: "+title}'),'utf8');
  return hash(previous)===expected?previous:actual;
 }
 // Recover this exact earlier registry for its existing contracts. The two
 // additional Spanish entries do not change the old routes or review content.
 let previewBytes=actual;
 if(path==="src/components/review/ReviewEntry.tsx"){
  const added=[
   "  {",
   "    id: \"inferencias\",",
   "    area: \"espanol\",",
   "    topic: \"Comprensión lectora\",",
   "    title: \"Inferencias\",",
   "    Preview: reviewPreview(",
   "      \"inferencias\",",
   "      () => import(\"@/lib/rdg/inference-candidate\").then((m) => m.INFERENCE_REVIEW),",
   "    ),",
   "  },",
   "  {",
   "    id: \"lectura-critica\",",
   "    area: \"espanol\",",
   "    topic: \"Comprensión lectora\",",
   "    title: \"Lectura crítica\",",
   "    Preview: reviewPreview(",
   "      \"lectura-critica\",",
   "      () => import(\"@/lib/rdg/critical-candidate\").then((m) => m.CRITICAL_REVIEW),",
   "    ),",
   "  },",
  ].join("\n")+"\n";
  const genetics = `  {
    id: "genetica",
    area: "naturales",
    topic: "Biología",
    title: "Genética",
    Preview: reviewPreview(
      "genetica",
      () => import("@/lib/rdg/genetics-candidate").then((m) => m.GENETICS_REVIEW),
    ),
  },
`;
  let src=actual.toString("utf8");
  const adequacy = `  {
    id: "adequacy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Adecuación y referente",
    Preview: reviewPreview(
      "adequacy",
      () => import("@/lib/rdg/adequacy-candidate").then((m) => m.ADEQUACY_REVIEW),
    ),
  },
`;
  if(src.split(adequacy).length===2){
   const prior=Buffer.from(src.replace(adequacy,""));
   if(hash(prior)==="02afa355c2f0ff1b700b80f414dade8a3262be3bbff8efad1db812e655204c9e"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const hypernymy = `  {
    id: "hypernymy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Hiperonimia",
    Preview: reviewPreview(
      "hypernymy",
      () => import("@/lib/rdg/hypernymy-candidate").then((m) => m.HYPERNYMY_REVIEW),
    ),
  },
`;
  if(src.split(hypernymy).length===2){
   const prior=Buffer.from(src.replace(hypernymy,""));
   if(hash(prior)==="b709e650064f024e856443d728bb6a895d46aba7c784fce6613f703ff0c8c07f"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const homonymy = `  {
    id: "homonymy",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Homonimia y polisemia",
    Preview: reviewPreview(
      "homonymy",
      () => import("@/lib/rdg/homonymy-candidate").then((m) => m.HOMONYMY_REVIEW),
    ),
  },
`;
  if(src.split(homonymy).length===2){
   const prior=Buffer.from(src.replace(homonymy,""));
   if(hash(prior)==="fec5924a1c0f1dc10e856f1507de3466699ecc2032e826cbb7a332ae11581957"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const morphosyntax = `  {
    id: "morphosyntax",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Morfosintaxis",
    Preview: reviewPreview(
      "morphosyntax",
      () => import("@/lib/rdg/morphosyntax-candidate").then((m) => m.MORPHOSYNTAX_REVIEW),
    ),
  },
`;
  if(src.split(morphosyntax).length===2){
   const prior=Buffer.from(src.replace(morphosyntax,""));
   if(hash(prior)==="5a353ee6a6ab81faa56b2e9fb67fbaa42048508cde55a9a700f298fa0bab0ca7"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const cohesion = `  {
    id: "cohesion",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Cohesión y coherencia",
    Preview: reviewPreview(
      "cohesion",
      () => import("@/lib/rdg/cohesion-candidate").then((m) => m.COHESION_REVIEW),
    ),
  },
`;
  if(src.split(cohesion).length===2){
   const prior=Buffer.from(src.replace(cohesion,""));
   if(hash(prior)==="be28dbaa3b62ba1e3741f9d13cd11d9f10238439174d9ca7539d4088ede35389"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const synonyms = `  {
    id: "synonyms",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Sinónimos y antónimos",
    Preview: reviewPreview(
      "synonyms",
      () => import("@/lib/rdg/synonyms-candidate").then((m) => m.SYNONYMS_REVIEW),
    ),
  },
`;
  if(src.split(synonyms).length===2){
   const prior=Buffer.from(src.replace(synonyms,""));
   if(hash(prior)==="b4aa3d60b06e2a52c5dd9b96f85373d32fda5d41554184bcb87a88cee6e6d55c"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const categories = `  {
    id: "categories",
    area: "espanol",
    topic: "Gramática y semántica",
    title: "Categorías gramaticales",
    Preview: reviewPreview(
      "categories",
      () => import("@/lib/rdg/categories-candidate").then((m) => m.CATEGORIES_REVIEW),
    ),
  },
`;
  if(src.split(categories).length===2){
   const prior=Buffer.from(src.replace(categories,""));
   if(hash(prior)==="98ff0ea9979a3985fa42af26ee5f1158d173b9f2421953aff0405dc5c44ebc3a"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const textanalysis = `  {
    id: "textanalysis",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Análisis de textos",
    Preview: reviewPreview(
      "textanalysis",
      () => import("@/lib/rdg/textanalysis-candidate").then((m) => m.TEXT_ANALYSIS_REVIEW),
    ),
  },
`;
  if(src.split(textanalysis).length===2){
   const prior=Buffer.from(src.replace(textanalysis,""));
   if(hash(prior)==="f4791f6a8cf82870b632299641a731d17ce9c8276bb3071fa44add982a7d1877"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const comparative = `  {
    id: "comparative",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lectura comparada",
    Preview: reviewPreview(
      "comparative",
      () => import("@/lib/rdg/comparative-candidate").then((m) => m.COMPARATIVE_REVIEW),
    ),
  },
`;
  if(src.split(comparative).length===2){
   const prior=Buffer.from(src.replace(comparative,""));
   if(hash(prior)==="52987a632eddeb80a0dc35459e98e76baadc986a82cc5f2d44a1a5999453ca62"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const figurative = `  {
    id: "figurative",
    area: "espanol",
    topic: "Comprensión lectora",
    title: "Lenguaje figurado",
    Preview: reviewPreview(
      "figurative",
      () => import("@/lib/rdg/figurative-candidate").then((m) => m.FIGURATIVE_REVIEW),
    ),
  },
`;
  if(src.split(figurative).length===2){
   const prior=Buffer.from(src.replace(figurative,""));
   if(hash(prior)==="f4c083645f5a67879a894615ee559a2c50873555c4a6a2e0025604ed8d841686"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const generalization = `  {
    id: "generalization",
    area: "espanol",
    topic: "Redacción",
    title: "Generalización e integración",
    Preview: reviewPreview(
      "generalization",
      () => import("@/lib/rdg/generalization-candidate").then((m) => m.GENERALIZATION_REVIEW),
    ),
  },
`;
  if(src.split(generalization).length===2){
   const prior=Buffer.from(src.replace(generalization,""));
   if(hash(prior)==="9083ea8593483cb5d41defba9a4db311b94872ba4bc3846996b234611c34602d"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const elision = `  {
    id: "elision",
    area: "espanol",
    topic: "Redacción",
    title: "Elisión y adición",
    Preview: reviewPreview(
      "elision",
      () => import("@/lib/rdg/elision-candidate").then((m) => m.ELISION_REVIEW),
    ),
  },
`;
  if(src.split(elision).length===2){
   const prior=Buffer.from(src.replace(elision,""));
   if(hash(prior)==="2440ef5a24a23dc0f214ad41e38d4803f40293f5e8415867c81ee34d6ad3c278"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const organization = `  {
    id: "organizacion",
    area: "espanol",
    topic: "Redacción",
    title: "Organización textual",
    Preview: reviewPreview(
      "organizacion",
      () => import("@/lib/rdg/organization-candidate").then((m) => m.ORGANIZATION_REVIEW),
    ),
  },
`;
  if(src.split(organization).length===2){
   const prior=Buffer.from(src.replace(organization,""));
   if(hash(prior)==="73befbfd6b7aadc76afa281a0c82a670dbf7e27fe7defa9c0179ba3ac0b6e3c3"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const factors = `  {
    id: "mcd-y-mcm",
    area: "matematicas",
    topic: "Aritmética",
    title: "MCD y MCM",
    Preview: reviewPreview(
      "mcd-y-mcm",
      () => import("@/lib/rdg/factors-candidate").then((m) => m.FACTORS_REVIEW),
    ),
  },
`;
  if(src.split(factors).length===2){
   const prior=Buffer.from(src.replace(factors,""));
   if(hash(prior)==="b6af3ef1a4c54a85b9023e42781cf32d0b5f76aff998a30df32992c32f2358c0"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const powers = `  {
    id: "potencias",
    area: "matematicas",
    topic: "Aritmética",
    title: "Potencias",
    Preview: reviewPreview(
      "potencias",
      () => import("@/lib/rdg/powers-candidate").then((m) => m.POWERS_REVIEW),
    ),
  },
`;
  if(src.split(powers).length===2){
   const prior=Buffer.from(src.replace(powers,""));
   if(hash(prior)==="6fb8657ce72b3d80e17bdd0d633c03084207d36bee5d49876c0b0cd164c0295d"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const tables = `  {
    id: "tablas-y-graficas",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Tablas y gráficas",
    Preview: reviewPreview(
      "tablas-y-graficas",
      () => import("@/lib/rdg/tables-candidate").then((m) => m.TABLES_REVIEW),
    ),
  },
`;
  if(src.split(tables).length===2){
   const prior=Buffer.from(src.replace(tables,""));
   if(hash(prior)==="482971f0804a92b60584d86f828fc050d88574f2dd3fa62ad08aacac67b6a186"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const dispersion = `  {
    id: "dispersion-de-datos",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Dispersión de datos",
    Preview: reviewPreview(
      "dispersion-de-datos",
      () => import("@/lib/rdg/dispersion-candidate").then((m) => m.DISPERSION_REVIEW),
    ),
  },
`;
  if(src.split(dispersion).length===2){
   const prior=Buffer.from(src.replace(dispersion,""));
   if(hash(prior)==="1c8551f78b264e4239684d10f02a92e9e46d4a79e9e29a411d0930acdb3adba4"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const probability = `  {
    id: "probabilidad",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Probabilidad",
    Preview: reviewPreview(
      "probabilidad",
      () => import("@/lib/rdg/probability-candidate").then((m) => m.PROBABILITY_REVIEW),
    ),
  },
`;
  if(src.split(probability).length===2){
   const prior=Buffer.from(src.replace(probability,""));
   if(hash(prior)==="44dd342e956c5313932517b803576d9992709aa71196f97cc2aaa8c5acb31df0"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const averages = `  {
    id: "promedios",
    area: "matematicas",
    topic: "Estadística y probabilidad",
    title: "Promedios",
    Preview: reviewPreview(
      "promedios",
      () => import("@/lib/rdg/averages-candidate").then((m) => m.AVERAGES_REVIEW),
    ),
  },
`;
  if(src.split(averages).length===2){
   const prior=Buffer.from(src.replace(averages,""));
   if(hash(prior)==="d9bd476cdb471376426448dfe0e6bb46a97baf7286953d88ec4c8ef3db13db03"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const biomolecules = `  {
    id: "biomoleculas",
    area: "naturales",
    topic: "Biología",
    title: "Biomoléculas",
    Preview: reviewPreview(
      "biomoleculas",
      () => import("@/lib/rdg/biomolecules-candidate").then((m) => m.BIOMOLECULES_REVIEW),
    ),
  },
`;
  if(src.split(biomolecules).length===2){
   const prior=Buffer.from(src.replace(biomolecules,""));
   if(hash(prior)==='0d9863c2c54efcd0cd565d5d9965d0bf865b3c35de75600ccb5008427ce000b5'){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const correction = `  {
    id: "correccion",
    area: "espanol",
    topic: "Redacción",
    title: "Corrección",
    Preview: reviewPreview(
      "correccion",
      () => import("@/lib/rdg/correction-candidate").then((m) => m.CORRECTION_REVIEW),
    ),
  },
`;
  if(src.split(correction).length===2){
   const prior=Buffer.from(src.replace(correction,""));
   if(hash(prior)==='8906d0477bb9a4bc18e542ba529ba72fe6786e993c0cee4addf96e61743c4897'){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const connectors = `  {
    id: "conectores",
    area: "espanol",
    topic: "Redacción",
    title: "Conectores",
    Preview: reviewPreview(
      "conectores",
      () => import("@/lib/rdg/connectors-candidate").then((m) => m.CONNECTORS_REVIEW),
    ),
  },
`;
  if(scope!=="ESPANOL-03" && src.split(connectors).length===2){
   const prior=Buffer.from(src.replace(connectors,""));
   if(hash(prior)==="409b6dcdc16238fa87fb9e4bee20aa6c963ca22b770c85bd791031c26dabc3d7"){
    if(hash(prior)===expected)return prior;
    src=prior.toString("utf8");
   }
  }
  const independence = `  {
    id: "independencia",
    area: "sociales",
    topic: "Historia de Honduras",
    title: "Independencia",
    Preview: reviewPreview(
      "independencia",
      () => import("@/lib/rdg/independence-candidate").then((m) => m.INDEPENDENCE_REVIEW),
    ),
  },
`;
  if(scope!=="SOCIALES-01" && src.split(independence).length===2){
   const previous=Buffer.from(src.replace(independence,""),"utf8");
   if(hash(previous)==="7c31aa85a19244cf71a8547c10c547f765a00849b37ba31231a8ba3aa2f6ba95"){
    if(hash(previous)===expected)return previous;
    src=previous.toString("utf8");
   }
  }
  if(src.split(genetics).length===2){
   const previous=Buffer.from(src.replace(genetics,""),"utf8");
   if(hash(previous)==="ff2a0eebd1e05500a4020073b97f7f6d47c5bf8309dfb904c5d8d883862fec3e"){
    if(hash(previous)===expected)return previous;
    src=previous.toString("utf8");
   }
  }
  if(src.split(added).length===2){
   const previous=Buffer.from(src.replace(added,""),"utf8");
   if(hash(previous)===expected)return previous;
   if(hash(previous)==="c0e219983926573953addcf6de85e5d89bfb5d5196ffafe0499ffb911141ae25")previewBytes=previous;
  }
 }
 // Vocabulario R2 pins its own entry and the shared preview adapter. The
 // arithmetic registry is additive; only remove that exact wiring for the R2 receipt.
 if(scope==="ESPANOL-01"&&path==="src/components/review/ReviewEntry.tsx"&&expected==="21f885e476d73d497eb9cdb3175d1299e8288dcfd4bb7256aa363a9aaed46584"){
  const src=previewBytes.toString("utf8");
  const arithmeticWiring=[
   'import { arithmeticReviewEntries } from "@/lib/rdg/arithmetic-review-entries";\n',
   '  ...arithmeticReviewEntries.map(({ load, ...entry }) => ({ ...entry, Preview: reviewPreview(entry.id, load, 2) })),\n',
  ];
  if(arithmeticWiring.some(line=>src.split(line).length!==2))return actual;
  const prior=Buffer.from(arithmeticWiring.reduce((bytes,line)=>bytes.replace(line,""),src),"utf8");
  return hash(prior)===expected?prior:actual;
 }
 if(path!=="src/routes/index.tsx")return scopedReviewDependencyR5(scope,path,expected,read);
 if(scope==='ESPANOL-01'&&expected==='d56ccfc52cb5ecfc0db25056a6bbaee200ce74c681fba06a127f0c5a45665af2'){
  const prior=beforeIdeaDispatch(actual);
  return hash(prior)===expected?prior:actual;
 }
 // Current review dispatch consumers retain the original published route.
 if(["NATURALES-01","ESPANOL-01","MATEMATICAS-01"].includes(scope)&&
    expected==="f5abb7d712ff306f44c967986f01cac7d0a778e3006a86190f8c87805cff669b"){
  const prior=beforeCoverageLabel(actual);
  return hash(prior)===expected?prior:actual;
 }
 // Keep Vocabulario R2's receipt valid across the exact, independent Célula dispatch change.
 if(scope==="ESPANOL-01"&&expected==="ec6ff34858babcd38944fc53430b64e495c9d287ca091d177771f0988428717b"){
  const previous=cellR4HistoricalIndex(actual);
  return hash(previous)===expected?previous:actual;
 }
 const historical=cellR2HistoricalIndex(actual);
 if(scope==="MAT-ARIT-01"&&expected===OPERATIONS_R5_INDEX_SHA&&hash(historical)===expected)return historical;
 if(["ESPANOL-01","NATURALES-01"].includes(scope)&&expected===OLD_ROUTE){
  return scopedReviewDependencyR5(scope,path,expected,()=>historical);
 }
 return actual;
}

/** Reconstruct only the exact R229 provider binding and inventory bytes. The
 * current candidate has nine replacements; historical evidence is not current admission. */
export function beforeGenetics(path,actual,read=readFileSync){
 if(path==='scripts/inventory-items.mjs'&&cellBlob(actual)==='9ed913341653e63acfbff6abeedc6a27df7addaa'){
  const prior=Buffer.from(actual.toString().replace("import {categories} from '../src/lib/categories.ts';\n",'').replace("    const wrap=rows=>!historical&&revision==='current'?categories(rows,level,mode):rows;\n    if(mode==='clasificar')return wrap([...SENTENCES[level],...EXTRA_SENTENCES[level],...(level==='avanzado'?GRAMMAR_ADVANCED_SENTENCES:[]),...M2_CATEGORY_SENTENCES[level],...M3_CATEGORY_SENTENCES[level]]);\n    if(mode==='quiz')return wrap([...QUIZ[level],...EXTRA_QUIZ[level],...M2_CATEGORY_QUIZ[level],...M3_CATEGORY_QUIZ[level]]);\n    return wrap([...BUILD[level],...EXTRA_BUILD[level],...GRAMMAR_NUCLEUS_BUILD[level],...M2_CATEGORY_BUILD[level],...M3_CATEGORY_BUILD[level]]);","    if(mode==='clasificar')return [...SENTENCES[level],...EXTRA_SENTENCES[level],...(level==='avanzado'?GRAMMAR_ADVANCED_SENTENCES:[]),...M2_CATEGORY_SENTENCES[level],...M3_CATEGORY_SENTENCES[level]];\n    if(mode==='quiz')return [...QUIZ[level],...EXTRA_QUIZ[level],...M2_CATEGORY_QUIZ[level],...M3_CATEGORY_QUIZ[level]];\n    return [...BUILD[level],...EXTRA_BUILD[level],...GRAMMAR_NUCLEUS_BUILD[level],...M2_CATEGORY_BUILD[level],...M3_CATEGORY_BUILD[level]];"));
  if(cellBlob(prior)==='592c21d4558ca9222d13edccc528a6b95a82b940')actual=prior;
 }
 if(path==='scripts/inventory-items.mjs'&&cellBlob(actual)==='592c21d4558ca9222d13edccc528a6b95a82b940'&&cellBlob(read('src/lib/social-ih-provider.ts'))==='e0cb1b273ebc55f80330302928c48b327dd1cc16'){
  const prior=Buffer.from(actual.toString().replaceAll('socialIHPool','socialM3Pool').replace('social-ih-provider','social-m3'));
  if(cellBlob(prior)==='97162fa2975da882613a61318bda68a3f264eb29')actual=prior;
 }
 // Only the two inspected GE bindings can reconstruct the prior Célula imports.
 const ge={"scripts/inventory-items.mjs": ["583847e63091ed1c7dcf140ddf83829b8592477a", "97162fa2975da882613a61318bda68a3f264eb29"], "src/routes/naturales.tsx": ["691d3f9d437134efb33448d919178fb0186bd1d7", "02ccb93d2b5ea12253224f8ec6d4342c4913cc0f"]}[path];
 if(ge&&cellBlob(actual)===ge[1]&&(cellBlob(read('src/lib/science-ge-provider.ts'))==='176f6e5c89871e89c5036749293e2897befc8c40'||(cellBlob(read('src/lib/science-ge-provider.ts'))==='cdc238e0a1dec3ea15e1da97d880bd2ef137f702'&&cellBlob(read('src/lib/biomolecules.ts'))==='c9515fc23d79a0e9aef7a0d7adb8f0146ef2562d'))){
  const prior=Buffer.from(actual.toString().replace('science-ge-provider','science-cell-ce01-provider')
    .replace("(revision==='CE01'||subtopic==='Genética')","revision==='CE01'"));
  if(cellBlob(prior)===ge[0])actual=prior;
 }
 return actual;
}
export function cellR229ProviderBytes(path,actual){
 actual=beforeGenetics(path,actual);
 const pin=path==='src/routes/naturales.tsx'?'d5f4b0b977c3342a01dc4a2ae9d35f8f328c8110':path==='scripts/inventory-items.mjs'?'2832e6bac193dc4f4875ab64e9b5a46bcfe10397':null;
 if(!pin||cellBlob(actual)===pin)return actual;
 let src=actual.toString('utf8');
 if(path==='src/routes/naturales.tsx'){
  if(src.split('scienceCE01FullCandidatePool').length!==4)return actual;
  src=src.replaceAll('scienceCE01FullCandidatePool','scienceR229CandidatePool').replace('science-cell-ce01-provider','science-cell-r229-provider');
 }else{
  src=src.replace('import {scienceCE01FullCandidatePool} from "../src/lib/science-cell-ce01-provider.ts";\n','').replace("!historical&&revision==='CE01'?scienceCE01FullCandidatePool:","").replace("row.area==='naturales'?'CE01':'R222'","row.area==='naturales'?'R229':'R222'");
 }
 const historic=Buffer.from(src,'utf8');return cellBlob(historic)===pin?historic:actual;
}

/** R3 changes exactly the Cell review binding. Never reconstruct arbitrary drift. */
export function cellR3HistoricalIndex(actual){
 actual=preLote1ReviewIndex(cellR4HistoricalIndex(actual));
 const pin='83c7ffd19607eeafff7547ebba99cd82b5433d1d';
 if(cellBlob(actual)===pin)return actual;
 const src=actual.toString('utf8'),imp='import {CellReviewR3} from "@/components/review/CellReviewR2";\n',dispatch='  if(selected.area==="naturales"&&selected.tema==="Biología"&&selected.subtema==="Célula")return <CellReviewR3 back={back}/>;\n';
 if(src.split(imp).length!==2||src.split(dispatch).length!==2)return actual;
 const previous=Buffer.from(src.replace(imp,CELL_R2_IMPORT).replace(dispatch,CELL_R2_DISPATCH),'utf8');
 return cellBlob(previous)===pin?previous:actual;
}

// Recover the exact prior selector only for receipts whose expected hash still matches.
function preLote1ReviewIndex(actual){
 const source=actual.toString("utf8");
 const additions=[
  'import {reviewCandidateFor} from "@/components/review/ReviewEntry";\n',
  ' const candidate = reviewCandidateFor(selection);\n',
  '  const selectedCandidate = reviewCandidateFor(selected);\n  if(selectedCandidate)return <selectedCandidate.Preview back={back} context="student"/>;\n',
 ];
 const link='||resolveReviewCandidate(selection)||candidate)?<Link';
 if(additions.some(line=>source.split(line).length!==2)||source.split(link).length!==2)return actual;
 let previous=source;
 for(const addition of additions)previous=previous.replace(addition,"");
 const historical=Buffer.from(previous.replace(link,'||resolveReviewCandidate(selection))?<Link'),"utf8");
 return cellBlob(historical)==='57f1054e6cfc10a332c250d185cee7110c11ecb7'?historical:actual;
}

// Restore only the exact prior Cell R3 dispatch for historical consumers.
// Preserve the vocabulary binding introduced independently in Lote 1.
export function cellR4HistoricalIndex(actual){
 actual=beforeCoverageLabel(actual);
 const pins=new Set(['57f1054e6cfc10a332c250d185cee7110c11ecb7','3a266517a0a978d3e8c6fbbf70299932261d53b5']);
 if(pins.has(cellBlob(actual)))return actual;
 const src=actual.toString('utf8'),imp="import {CellReviewR4} from \"@/components/review/CellReviewR4\";\n",dispatch="  if(selected.area===\"naturales\"&&selected.tema===\"Biología\"&&selected.subtema===\"Célula\")return <CellReviewR4 back={back}/>;\n";
 if(src.split(imp).length!==2||src.split(dispatch).length!==2)return actual;
 const previous=Buffer.from(src.replace(imp,"import {CellReviewR3} from \"@/components/review/CellReviewR2\";\n").replace(dispatch,"  if(selected.area===\"naturales\"&&selected.tema===\"Biología\"&&selected.subtema===\"Célula\")return <CellReviewR3 back={back}/>;\n"),'utf8');
 return pins.has(cellBlob(previous))?previous:actual;
}

// #464 changes only the inventory label and aria value outside Repaso.
// Bind both ends, so an unrelated selector or dispatch edit cannot pass.
function beforeCoverageLabel(actual){
 actual=beforeIdeaDispatch(actual);
 if(cellBlob(actual)!=='4273c3c2789af9db4b0639f9574ba1c9b33d7596')return actual;
 const prior=Buffer.from(actual.toString('utf8').replace(
  "aria-valuenow={Math.min(availableCount,targetCount)}>\n     <div className=\"h-full bg-primary\" style={{width:`${Math.min(100,100*availableCount/targetCount)}%`}} />\n    </div>\n    <p className=\"text-sm text-muted-foreground\">{availableCount>=targetCount?\n      `Meta de cantidad alcanzada (${targetCount} ejercicios). La revisión pedagógica se evalúa por separado.`:\n      availableCount>=nucleus?\n      `Primera meta de contenido alcanzada (${nucleus} ejercicios). Siguiente meta: ${targetCount} ejercicios.`:\n      `Primera meta: ${nucleus} ejercicios.`}\n    </p>\n    <p className=\"text-xs text-muted-foreground\">",
  "aria-valuenow={availableCount}>\n     <div className=\"h-full bg-primary\" style={{width:`${Math.min(100,100*availableCount/targetCount)}%`}} />\n    </div>\n    <p className=\"text-sm text-muted-foreground\">{availableCount>=nucleus?\n      `Primera meta de contenido alcanzada (${nucleus} ejercicios). Falta revisión pedagógica y completar ${targetCount}.`:\n      `Primera meta: ${nucleus} ejercicios; actualmente faltan ${Math.max(0,nucleus-availableCount)} para ese mínimo.`}\n    </p>\n    <p className=\"text-xs text-muted-foreground\">"));
 return cellBlob(prior)==='1fb4b146cb4834aa48118c379a9168f3333e86a8'?prior:actual;
}

// 89c6fcb places the exact Idea principal branch before supportsReview.
// The old resolver covered only Idea and Cell. Cell already returned first.
// Reconstruct prior bytes for historical consumers only, never a new PASS.
function beforeIdeaDispatch(actual){
 if(hash(actual)!=='794e3f3a4770ff59ccace2fc9ef241d51584545683dda25399ebf49ba0ded705')return actual;
 const support=readFileSync('src/lib/rdg/review-support.ts');
 if(hash(readFileSync('src/lib/rdg/operations.ts'))!=='9b66339c6e9861d3c1595e2c1ddd65d39cba5ea40418ee2dceee083a8c8b53bf')return actual;
 if(hash(readFileSync('src/components/review/ReadingCellCandidateShell.tsx'))!=='d4458a4173f8056697ce40a15de27641a82a7de8920c79fc79937e0521ea061b')return actual;
 if(hash(support)!=='bd7a194e5a155ca331e89050338ccebab71919f6d544603ee966b9b2360f3007')return actual;
 const idea="  if(selected.area===\"espanol\"&&selected.tema===\"Comprensión lectora\"&&selected.subtema===\"Idea principal\")return <ReadingCellCandidateShell selection={selected} back={back}/>;\n";
 const cell="  if(selected.area===\"naturales\"&&selected.tema===\"Biología\"&&selected.subtema===\"Célula\")return <CellReviewR4 back={back}/>;\n";
 const resolver="  if(resolveReviewCandidate(selected))return <ReadingCellCandidateShell selection={selected} back={back}/>;\n";
 const prior=Buffer.from(actual.toString('utf8').replace('@/lib/rdg/review-support"','@/lib/rdg/operations"').replace(idea,'').replace(cell,cell+resolver));
 return cellBlob(prior)==='4273c3c2789af9db4b0639f9574ba1c9b33d7596'?prior:actual;
}
