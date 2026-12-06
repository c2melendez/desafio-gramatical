import {cellHistoricalBlob} from "./route-scope-compatibility.mjs";
// Successor-specific review, using the historical R185 criterion policy,
 // independently reconstructed decisions and current exact-content H evidence.
 // G may consume the observed symmetric screen and an individual pair/distribution review. No promotion.
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {SCIENCE_LEVELS} from "../../../src/lib/science-m1";
import {cellR177Construction} from "../../../src/lib/science-cell-r177-feedback";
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
// Direct transcription of the successful CI job JSON, restricted to the 75
// construction identities. Nine classification holds are NOT admitted here.
const observedG = {
  "authority": "OBSERVED_CURRENT_SCOPE_G_SCREEN_NO_PASS",
  "run": 47102496294,
  "job": 144239579380,
  "artifact": 15717030904,
  "conclusion": "success",
  "sim_checkout": "8f0814c5e12caabad12acc47149734cc6de452a3",
  "play_checkout": "ba1efbd4f187cfd67e64873f75095a7e6e8fc8dc",
  "reference_rows": 1588,
  "play": 450,
  "repaso": 31,
  "records": [
    [
      "science-m1-biologia-celula-construir-principiante-3",
      "8007fe6c0023d89ff77dbc4f29c2b3d3e02b2614924e0e675102b146992ac0f1",
      2
    ],
    [
      "science-m1-biologia-celula-construir-principiante-4",
      "09649dc4136074beaf0bb44b4d96c5b7afd857524ee88c29d1395fe34712053a",
      1
    ],
    [
      "science-m1-biologia-celula-construir-principiante-7",
      "a9cb85df436cad0a45cd418cd8bee489cd128477bc2e51628095f65762430d08",
      3
    ],
    [
      "science-m2-biologia-celula-construir-principiante-3",
      "73c8e5e91900c5f8d89ceae9ab225f266dd10ac2a9d0559180dfbf3234dfb461",
      4
    ],
    [
      "science-m2-biologia-celula-construir-principiante-6",
      "9a79feedb48995f127f913f05e53a1e52c5ee480a7a04d249937431595ee9a1d",
      2
    ],
    [
      "science-m2-biologia-celula-construir-principiante-7",
      "cf6e15796922484370e09b5e6bd185d08d90f7b279277f648883663ca970e024",
      1
    ],
    [
      "science-m3-biologia-celula-construir-principiante-2",
      "1af4d0772f41a18b8e84210306f34d793cc9f564f6d978afa0a26d8d31e0b7ed",
      1
    ],
    [
      "science-m3-biologia-celula-construir-principiante-5",
      "6ada17225faba961ad688363ac27073d282d7c5e46deca63dff2db1ffa2f1a80",
      3
    ],
    [
      "science-m3-biologia-celula-construir-principiante-6",
      "e47d6d3c23b51ff38aff999df6abe335af55560fefd945b6856fd366928cd70a",
      1
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-2",
      "29a067cfd2509cec132e892874be2549cbc17d00cb49a8104275b207f8dd3ec5",
      2
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-5",
      "27ad7b0e4066300b7ca316de85c17e662db92913490d86af0147029510d519c4",
      3
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-7",
      "0273da11238d801c9e7cad25d53f61ff9d5274c3785d3e3a3ad87356a14f3580",
      2
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-8",
      "c8a620a8a614293bed0d7ce719a6bc0d00b07630cc08774c6e55fa18b690e153",
      0
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-9",
      "6fd9e96a15f354b128cb17b7edd4a478e96ce1643a4cbb50438217037f91ffe2",
      3
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-10",
      "0c8811abdf2982fd1597254e6769dd3f86c0c15e5797efdbe2cf01557e1da8ee",
      1
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-11",
      "c3f29d687d68b94006aa3e69c6438e87ea822db9854cc5242007a2cb94082790",
      0
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-13",
      "61f76b87bcd6ba74c16fea4d04ae32c3b9b5f7f7d3f17c66352626dd836767ea",
      2
    ],
    [
      "science-m1-biologia-celula-construir-intermedio-14",
      "41f38d4a76ea35b6f1d975511c6ff7d1250da4c599477392f2a7cc689d850a19",
      0
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-1",
      "095b151e7e57cbc5557cdba40e683975658c060a7a6b7cf5665a421f853c206f",
      2
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-6",
      "d7586811715031cbd10d5291611d8682fa2d1d0353f786602969f5691907f7e1",
      1
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-8",
      "4850fed646de36e1af8ed6684f690c1f07a23bb998a6f49c1316193526b9377b",
      3
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-10",
      "38850df830fb121350de3ac89ff57bc9c62be3d27d322c3a4ab6c04b7b47f0aa",
      1
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-11",
      "8c38c074333a07d8c979c32bef2917686daa278c8d9dcca565431cbcc824226c",
      1
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-15",
      "744cf6b69fae2b7293643e7973cbe58ba7ffbe6807dfeb6a092af0dbfc76454b",
      3
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-16",
      "51df8814d4f169d436a7008e43f257b720fe9828c004d555cb8c5eb0750c3ae6",
      1
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-17",
      "4c34814f12c08a9523e219ec3ab97697daa1015ec389c5e7f4d135c3b21290e1",
      0
    ],
    [
      "science-m2-biologia-celula-construir-intermedio-18",
      "ccef0389a46636aee1880f87657e1d1f973e99c8ac144b79807aa3bba1556aa5",
      0
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-1",
      "c03b232a45a1d4b6dc9c0341df3033b8f51bd7b92f96dfe96d15d10805f22ea6",
      2
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-4",
      "2b5add9b92a1538a43d490e69152fc8a2fec55d4b9c0a07d6b24497c0722b3a0",
      0
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-8",
      "726786ae6624f6ee7c145a57d4c0484518195fa1064c7e3d53a0bb6f802ee6d1",
      0
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-9",
      "363a0c8a460eff33a84dca4290b949adcc08da34672658b0323be7199c26bb10",
      1
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-10",
      "1aa552b268e7f14994dc3241b0a767d5c832d48b2042bae0fdb1b7949b8218f1",
      3
    ],
    [
      "science-m3-biologia-celula-construir-intermedio-13",
      "e2d51f7b88220917c3e4f8593e4ce3026e11b24344e2acdea239805b51236f4a",
      0
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-2",
      "1fe514aa92b1343a1958252636cf26f4ba0e47e3250539456f9daa068a0022ae",
      1
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-3",
      "94f35aeb260be2646dade67a445cb160a3958a15d1e93158fae17f22901b93f5",
      5
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-4",
      "af8186f87d231df32fc9a8e70090dfcd610ed769309ee6102a6be1797b58847b",
      2
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-7",
      "fbe9601a67c2f8b47e557ee45ab17e48a8e1a449c815b99a3975128f9d372e01",
      1
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-10",
      "1f2cd48264f1587f279aefd9813403567c55ebd18952174339a1ccaaebd70922",
      1
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-11",
      "ef28b3f7713fe6e6cf992fe404fcbfeddecf50c53f0d51aec99ad1724c065b76",
      1
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-13",
      "36f6a78e85aeba1538c0cc8d5daef9ff72297f9192a18a2b8ba554dd64144fa0",
      0
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-15",
      "d46078ea031e800d413777d829533c716751bf4a0bac32dc24564ccb375b75e3",
      1
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-16",
      "d7aae517b4ab3b64a5ac2093c8c1bdcfcb1b8ccbb7df92f10531fe19371b61a2",
      0
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-17",
      "4413d79edb0a1a69618cd30c76df5562b26f88fb5da96010fa193fcf69bb60cf",
      2
    ],
    [
      "science-m1-biologia-celula-construir-avanzado-18",
      "f584e8c785143df0cebc5781b12c820d028ca7761a9e87ba786326e19e3dbcfd",
      4
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-2",
      "7f00327f4a594af28fe8603df6be76ee52006ba048db7f852337e7d87a53dfd6",
      0
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-3",
      "cb97386e67f966b9997c758fd12a352c668dc949c5d2020705f28f40d3b945b6",
      2
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-4",
      "b55305986ea7e0c7e229338cc01a5fe7f7e2a556edda12823b081abacead45e8",
      5
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-5",
      "6e67ece9531d39ec795123b8ed055a1c84cc9e5c74722254b460d3626ff99402",
      5
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-6",
      "5d230058949ae21a9edf4d6c97cd29d4c73c43a89c83ba175f8b99c4f1947e95",
      0
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-9",
      "5c9f16ef33d142ce2309c7e78e1247386ff0afa915b99bd3086dc78b93cedc4e",
      5
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-12",
      "b1887d1a05cdf8053a225dea80fbfbac6a9e1ce53d174516681209e95e373d98",
      6
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-13",
      "f177f2490bf538bb2c6ac0a88c0927a7659904dc08698e0a41342697e7a91df7",
      2
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-15",
      "0f59405ccd49fec3e341ab88fb4eb798b0c3148b66c975f8886c1d029d755e67",
      0
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-19",
      "a71631ab8b753e3e2958572adb9c1c244bcd4b31e5b8017f5c337db395da9bd6",
      2
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-21",
      "3cb47f7415f2e5c51613e4001e5e45e552ef6baaac31506ac1d42639d25e7da0",
      0
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-22",
      "ff1bf7f166e960a27f8ee40126d0f095102769b97d12306f279802f197784e80",
      2
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-23",
      "8f112d60a8067280b347255cdf108b943f1c5e5ab147ac8a623451256fe36b90",
      5
    ],
    [
      "science-m2-biologia-celula-construir-avanzado-24",
      "924c753b417542ba020dc4f53644eda38e977830fb49083ba67184b7d843fe6f",
      1
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-0",
      "e17aa2c855bc83aa98d5d7c697b995800e6379554182557a0de5ddfc32f78fc0",
      1
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-1",
      "9860dcb2116e3819cd878722e0169c98528526e9825b44a54f07becb5c3a28af",
      5
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-2",
      "f3d9daae94d771ade5912c3b8a5d4a819babc15c175fc08cdf1369ab2d331b05",
      0
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-3",
      "1a40e2644434844ba9dac9c5c4acb9db895478db52a2498d47d4ca0d8dfe8c8d",
      0
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-4",
      "967d0a3e5ef89a766369dad5af964c67bb0d42165a6382f52f433ee80e4ebe4c",
      1
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-7",
      "63754691afe197dadef9330c240741f6f06605b7c5484891d185ad2da35e7d0c",
      6
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-8",
      "986fc08202164ff534b83314e635d94a81b213a70bb026df5949fe43b61f1002",
      1
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-9",
      "0de3aec6a1ff670e3ab696c39464a2cbb5b346c0b97580928255e1a7971f02b6",
      3
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-11",
      "d19371e5afe1dcabda56f5c4cad4bbd6d648b6d405f15526537e8a035b4671a6",
      1
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-12",
      "fb5b13e9778cc3c3c3ef04fd8a9369ac6562d5423d13a5e32e7c4436c06f10a4",
      4
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-13",
      "d7a22190f88f8399c92335e2b5a9c2f5d8eb481f9fdeb216ed88559fbcca41c6",
      0
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-14",
      "44e306d4009c33cd1b16d25bca67ef57d71231068f320584b6002188c6750d34",
      2
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-15",
      "32f51332d8f9fce573f3964b02a1ecc54cbc560079af9a72981dcd4961a4768e",
      5
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-17",
      "60611941de02032ea990e1d930b8c8292baa8b68f790b7b5b0dcdb18052879fc",
      0
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-20",
      "c546f22ad68e6d8756d2d80d691067f9304d3db8942dcdbb4ddfee8b23f83093",
      3
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-22",
      "f3cb3ebb473433a29c23b8161fe4a25a9079dc6788872828b8061b171b0fb7ab",
      0
    ],
    [
      "science-m3-biologia-celula-construir-avanzado-23",
      "479ebd59af15c43f0c88afdafbc32430d17be0472ac08e31d4ef5bb00852a1b6",
      4
    ]
  ]
} as const;
const gPins:Record<string,string> = {
  "src/lib/science-cell-r212-c-repair.ts": "c1d1202da7f31ec311b7960059eae05622dc62e8",
  "src/lib/science-cell-r147-candidate.ts": "925fa8b2db4deb8540986a24cec1e70f3b2eac47",
  "src/lib/science-cell-r149-construction-candidate.ts": "7cd11cd3cea5e0464b4b60d2474b640719a293a9",
  "src/lib/science-cell-r148-quiz-candidate.ts": "80a8702b00d7a257a8000c930b67cf7a69a8bd14",
  "src/lib/science-cell-r177-feedback.ts": "26db44bba5ff1f77f4b3cbbcc00ada28a0ff4398",
  "src/lib/rdg/reading-cell-candidates.ts": "fb137115bbf6be689c882ccfc9cbebc14059446f",
  "src/lib/rdg/reading-cell-discovery.ts": "09fb881233c715deb433faae88006389c6698c80",
  "src/components/review/CellApplicationLab.tsx": "aedeb6b64662e4a0a6f06c9c2f30993b938837ea",
  "src/components/review/CellFoundationMap.tsx": "08065b66b250a8d44959bc3a057a62cccdc2fcb0"
};
const gSource=rootPath+"cell-r212-reviewed.ts";
export function assembleCellR212Reviewed(read=readFileSync,includeG=false){
 const b=assembleCellR212B(read),hBytes=read(hPath);
 need(blob(hBytes)==="4579c140c0e9700c8d3a6ea755d6629e127b7019","changed current H proof");
 const h=JSON.parse(hBytes.toString("utf8"));
 need(h.authority==="H_INDIVIDUAL_CANDIDATE_REVIEW_NO_PASS"&&h.source.run===47089729468&&h.source.dom_subtest==="PASS"&&h.source.browser_conclusion==="success"&&h.source.profiles===4&&h.source.gameplay_rounds===120,"H provenance");
 const dependencies:Record<string,string>={};
 const fixed:Record<string,string>={[policyPath]:"646a87d77f5bb86394607cf58ba8baed51cb2bfe",[feedbackPath]:"26db44bba5ff1f77f4b3cbbcc00ada28a0ff4398"};
 for(const [path,pin] of Object.entries({...fixed,...h.source_blob_pins,...JSON.parse(read(bPath).toString("utf8")).source_blob_pins})){
  const bytes=cellHistoricalBlob(path,pin,read(path));need(blob(bytes)===pin,"stale review dependency "+path);dependencies[path]=sha(bytes);
 }
 for(const path of [bPath,hPath,planPath])dependencies[path]=sha(read(path));
 const plan=JSON.parse(read(planPath).toString("utf8")),objectives=new Set<string>(plan.route_specs[0].objectives.map((o:{id:string})=>o.id));
 const gRows=new Map(observedG.records.map(([id,hash,localPairs])=>[id,{hash,localPairs}]));
 const distribution=new Map<string,{count:number;objectives:string[];profiles:Record<string,number>}>();
 if(includeG){
  need(observedG.conclusion==="success"&&observedG.reference_rows===1588&&observedG.play===450&&observedG.repaso===31&&gRows.size===75,"G source scope");
  for(const [p,pin] of Object.entries(gPins)){const bytes=read(p);need(blob(bytes)===pin,"stale G dependency "+p);dependencies[p]=sha(bytes);}
  dependencies[gSource]=sha(read(gSource));
  const canonicalPairs=new Set<string>(),visiblePairs=new Set<string>();
  for(const level of SCIENCE_LEVELS){
   const repaired=new Map(cellR212Repairs(level).map(r=>[r.id,r.successor]));
   const covered=new Set<string>(),profiles:Record<string,number>={};
   const originals=cellR177Construction(level);
   for(const old of originals){
    const original=assessCellConstruction(old),q=repaired.get(old.id);
    const actual=q?assessCellR212Successor(q):original;
    const canonical=JSON.stringify(original.stimuli.map(norm).sort()),visible=JSON.stringify(actual.stimuli.map(norm).sort());
    need(!canonicalPairs.has(canonical)&&!visiblePairs.has(visible),"duplicate canonical/visible pair "+old.id);
    canonicalPairs.add(canonical);visiblePairs.add(visible);
    for(const objective of actual.objectives)covered.add(objective);
    for(const key of actual.keys)profiles[key]=(profiles[key]??0)+1;
   }
   need(objectives.size===covered.size&&[...objectives].every(o=>covered.has(o)),"G level objective coverage "+level);
   distribution.set(level,{count:originals.length,objectives:[...covered].sort(),profiles});
  }
  need(canonicalPairs.size===150&&visiblePairs.size===150,"G full construction distribution");
 }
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
  if(includeG){
   const g=gRows.get(id),d=distribution.get(q.level);
   need(g?.hash===hash&&d&&Number.isInteger(g.localPairs)&&g.localPairs>=0,"G individual identity "+id);
   add("G","Consolidación controlada de dos decisiones independientes: "+o.stimuli.join(" | ")+". Combinación canónica y visible única entre 150 ejercicios de Construcción; en "+q.level+" hay "+d!.count+" parejas y cobertura "+d!.objectives.join("/")+". Distribución de decisiones: "+JSON.stringify(d!.profiles)+". CI bilateral 47102496294/job 144239579380/artifact 15717030904: "+g!.localPairs+" similitudes locales con una sola observación compartida; ninguna señal pendiente en reservas ni bancos de referencia. Se conserva la misma regla para practicar relaciones distintas, sin exigir conceptos nuevos; la segunda observación y la combinación completa no se resuelven por recordar la primera.",gSource);
  }
  add("H","16 trayectorias por hash, foco, resultado único, feedback posterior y continuación. CI 47089729468: 117 controles de navegador en cuatro perfiles y 120 rondas en 12 escenarios; no prueba de selección publicada.",hPath);
 }
 need(entries.length===75&&unique.size===75,"incomplete review");
 return assembleDossiers({entries},receipts,context);
}
