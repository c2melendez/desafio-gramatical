import type {ScienceItem} from "./science-m1";
import {scienceM3Pool} from "./science-m3";
import type {Level} from "./grammar";
// R147: three independent observations per exercise, not a permutation of one prompt.
// Ten disciplinary designs per level, meaningful combinations after finite design exploration.
// Existing 150 classification IDs remain unchanged until individual review/publication.
const profiles=[
  [
    "membrana plasmática",
    "transporte selectivo de sustancias",
    "canales permiten el paso de agua pero restringen ciertos iones",
    "se bloquea un transportador de glucosa, pero el agua continúa entrando",
    "dos células reciben el mismo soluto; solo una posee el transportador y lo incorpora",
    "el intercambio depende de la permeabilidad y los transportadores, no solo de la superficie",
    5
  ],
  [
    "núcleo eucariota",
    "alojamiento del ADN nuclear dentro de una envoltura",
    "se observan cromosomas dentro de una doble envoltura",
    "una tinción localiza cromatina en un compartimento delimitado, no en el citosol",
    "dos fracciones contienen material celular; solo una posee envoltura doble y cromatina",
    "la envoltura delimita el compartimento del genoma nuclear, no todos los lugares con ADN",
    7
  ],
  [
    "ribosoma",
    "traducción del ARN mensajero para formar polipéptidos",
    "un complejo une aminoácidos según el ARN mensajero",
    "se interrumpe la traducción pese a conservarse ADN y ATP",
    "el tratamiento X bloquea el ensamblaje de aminoácidos; Y impide modificar proteínas ya sintetizadas",
    "la traducción es formación de polipéptidos, distinta del procesamiento de proteínas",
    9
  ],
  [
    "mitocondria",
    "producción de ATP mediante respiración aerobia mitocondrial",
    "un organelo de una célula aerobia contribuye a obtener ATP a partir de nutrientes",
    "se inhibe la cadena respiratoria y disminuye el ATP aunque continúa la glucólisis",
    "con oxígeno y sustratos disponibles disminuye el gradiente de protones de la membrana interna",
    "la contribución mitocondrial a ATP disminuye; otras vías pueden continuar",
    2
  ],
  [
    "cloroplasto",
    "captación de luz y fotosíntesis en células vegetales fotosintéticas",
    "un organelo de una hoja posee pigmentos que absorben luz",
    "la alteración del organelo fotosintético reduce la fijación de carbono con luz disponible",
    "dos tejidos de una planta respiran, pero solo las hojas observadas fijan CO₂ bajo iluminación",
    "los cloroplastos permiten fotosíntesis, sin atribuirla a toda célula vegetal",
    3
  ],
  [
    "pared celular vegetal",
    "soporte mecánico y protección externa",
    "se observa una capa rígida de celulosa por fuera de la membrana",
    "al retirar la capa externa se pierde rigidez aunque permanece la membrana",
    "dos células vegetales reciben agua; la que carece de pared se deforma más con membranas funcionales",
    "la pared aporta soporte mecánico, no es la barrera selectiva principal",
    0
  ],
  [
    "citoplasma",
    "región celular que incluye citosol y estructuras externas al núcleo",
    "se observa el medio interno con organelos fuera del núcleo",
    "al retirar el núcleo queda una fracción con líquido y organelos",
    "una fracción contiene enzimas solubles y organelos membranosos, pero ningún núcleo intacto",
    "el citoplasma incluye estructuras y citosol, no solo la fracción líquida",
    1
  ],
  [
    "organización procariota",
    "ADN en nucleoide sin envoltura nuclear",
    "se observa una bacteria con ribosomas y ADN sin núcleo delimitado",
    "dos microorganismos contienen ADN; solo uno carece de envoltura nuclear",
    "la microscopía muestra membrana plasmática, ribosomas y ADN sin compartimento nuclear, sin usar el tamaño como criterio",
    "la falta de envoltura nuclear distingue la organización procariota típica",
    1
  ],
  [
    "vacuola central vegetal",
    "almacenamiento de agua y mantenimiento de turgencia",
    "un gran compartimento líquido contribuye a la firmeza de una célula vegetal",
    "una célula pierde agua y se vuelve flácida con pared intacta",
    "en solución hipertónica disminuyen el volumen vacuolar y la presión interna de una célula con pared intacta",
    "la pérdida de agua vacuolar disminuye la presión de turgencia, sin implicar ruptura de pared",
    5
  ],
  [
    "retículo endoplasmático rugoso",
    "síntesis y procesamiento inicial de proteínas de secreción",
    "se observan membranas con ribosomas en una célula secretora",
    "un polipéptido destinado a exportarse comienza a entrar al lumen del retículo durante su síntesis",
    "se conserva la traducción citosólica, pero falla la entrada de proteínas de secreción al lumen del retículo",
    "el retículo rugoso participa en la vía secretora, no en toda traducción citosólica",
    2
  ]
] as const;
const levels:Level[]=["principiante","intermedio","avanzado"],quota={principiante:30,intermedio:50,avanzado:70};
const triples:number[][]=[];for(let a=0;a<10;a++)for(let b=a+1;b<10;b++)for(let c=b+1;c<10;c++)triples.push([a,b,c]);
function choose(level:Level){
 const used=Array(10).fill(0),remaining=triples.map(t=>[...t]),out:number[][]=[];
 while(out.length<quota[level]){
  remaining.sort((a,b)=>a.reduce((s,n)=>s+used[n],0)-b.reduce((s,n)=>s+used[n],0)||a.join("").localeCompare(b.join("")));
  const t=remaining.shift()!;for(const n of t)used[n]++;out.push(t);
 }
 return out;
}
export function cellR147Classification(level:Level):ScienceItem[]{
 const original=scienceM3Pool("Biología","Célula",level,"clasificar"),stage=levels.indexOf(level),designs=choose(level);
 if(original.length!==designs.length||stage<0)throw Error("R147 quota");
 return original.map((q,i)=>{
  const chosen=designs[i],evidence=chosen.map(n=>profiles[n]),truths=chosen.map((n,j)=>(n+i+j+stage)%3!==0);
  if(truths.every(Boolean))truths[i%3]=false;if(truths.every(x=>!x))truths[i%3]=true;
  const assertions=evidence.map((p,j)=>({text:"Registro "+String.fromCharCode(65+j)+": la función o rasgo indicado corresponde a "+(truths[j]?p[1]:profiles[p[6]][1])+".",truth:truths[j]}));
  const observations=evidence.map((p,j)=>String.fromCharCode(65+j)+") "+p[2+stage]).join("; ");
  const feedback=evidence.map((p,j)=>"Registro "+String.fromCharCode(65+j)+": "+(truths[j]?"Verdadero. ":"Falso. ")+p[0]+" — "+p[5]+". "+(truths[j]?"La atribución coincide.":"La atribución propuesta corresponde a "+profiles[p[6]][0]+", no a esta evidencia.")).join(" ");
  return {...q,concept:evidence.map(p=>p[0]).join(" / "),family:"cell-r147-"+stage+"-"+chosen[0],operation:stage===0?"identificar-tres-evidencias":stage===1?"relacionar-tres-intervenciones":"discriminar-tres-hipotesis",prompt:"Tres registros independientes de "+(stage===0?"observación celular":stage===1?"cambios experimentales":"comparación experimental")+": "+observations+". Clasifica cada atribución como verdadera o falsa.",expected:assertions.map(a=>a.truth?"Verdadero":"Falso").join(" · "),explanation:feedback,formula:observations+" → "+evidence.map(p=>p[0]+" → "+p[1]).join(" | "),requiredEvidence:["identificar los tres registros","distinguir función o estructura","contrastar cada atribución"],assertions};
 });
}
