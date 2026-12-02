import type {ScienceItem} from "./science-m1";
// Independently reviewed visible-observation dictionary, not imported from the generator.
// Evidence anchors: OpenStax Biology 2e 4.2/4.3, UNAM CCH estructuras y organelos,
// and current RDG plan NATURALES-01-Celula. No inference from q.concept/oracle/key.
const facts=[
  {
    "concept": "membrana plasmática",
    "function": "transporte selectivo de sustancias",
    "observations": [
      "canales permiten el paso de agua pero restringen ciertos iones",
      "se bloquea un transportador de glucosa, pero el agua continúa entrando",
      "dos células reciben el mismo soluto; solo una posee el transportador y lo incorpora"
    ],
    "objective": "CE-03",
    "rationale": "el intercambio depende de la permeabilidad y los transportadores, no solo de la superficie",
    "foil": "pared celular vegetal"
  },
  {
    "concept": "núcleo eucariota",
    "function": "alojamiento del ADN nuclear dentro de una envoltura",
    "observations": [
      "se observan cromosomas dentro de una doble envoltura",
      "una tinción localiza cromatina en un compartimento delimitado, no en el citosol",
      "dos fracciones contienen material celular; solo una posee envoltura doble y cromatina"
    ],
    "objective": "CE-02",
    "rationale": "la envoltura delimita el compartimento del genoma nuclear, no todos los lugares con ADN",
    "foil": "organización procariota"
  },
  {
    "concept": "ribosoma",
    "function": "traducción del ARN mensajero para formar polipéptidos",
    "observations": [
      "un complejo une aminoácidos según el ARN mensajero",
      "se interrumpe la traducción pese a conservarse ADN y ATP",
      "el tratamiento X bloquea el ensamblaje de aminoácidos; Y impide modificar proteínas ya sintetizadas"
    ],
    "objective": "CE-03",
    "rationale": "la traducción es formación de polipéptidos, distinta del procesamiento de proteínas",
    "foil": "retículo endoplasmático rugoso"
  },
  {
    "concept": "mitocondria",
    "function": "producción de ATP mediante respiración aerobia mitocondrial",
    "observations": [
      "un organelo de una célula aerobia contribuye a obtener ATP a partir de nutrientes",
      "se inhibe la cadena respiratoria y disminuye el ATP aunque continúa la glucólisis",
      "con oxígeno y sustratos disponibles disminuye el gradiente de protones de la membrana interna"
    ],
    "objective": "CE-03",
    "rationale": "la contribución mitocondrial a ATP disminuye; otras vías pueden continuar",
    "foil": "ribosoma"
  },
  {
    "concept": "cloroplasto",
    "function": "captación de luz y fotosíntesis en células vegetales fotosintéticas",
    "observations": [
      "un organelo de una hoja posee pigmentos que absorben luz",
      "la alteración del organelo fotosintético reduce la fijación de carbono con luz disponible",
      "dos tejidos de una planta respiran, pero solo las hojas observadas fijan CO₂ bajo iluminación"
    ],
    "objective": "CE-04",
    "rationale": "los cloroplastos permiten fotosíntesis, sin atribuirla a toda célula vegetal",
    "foil": "mitocondria"
  },
  {
    "concept": "pared celular vegetal",
    "function": "soporte mecánico y protección externa",
    "observations": [
      "se observa una capa rígida de celulosa por fuera de la membrana",
      "al retirar la capa externa se pierde rigidez aunque permanece la membrana",
      "dos células vegetales reciben agua; la que carece de pared se deforma más con membranas funcionales"
    ],
    "objective": "CE-04",
    "rationale": "la pared aporta soporte mecánico, no es la barrera selectiva principal",
    "foil": "membrana plasmática"
  },
  {
    "concept": "citoplasma",
    "function": "región celular que incluye citosol y estructuras externas al núcleo",
    "observations": [
      "se observa el medio interno con organelos fuera del núcleo",
      "al retirar el núcleo queda una fracción con líquido y organelos",
      "una fracción contiene enzimas solubles y organelos membranosos, pero ningún núcleo intacto"
    ],
    "objective": "CE-03",
    "rationale": "el citoplasma incluye estructuras y citosol, no solo la fracción líquida",
    "foil": "núcleo eucariota"
  },
  {
    "concept": "organización procariota",
    "function": "ADN en nucleoide sin envoltura nuclear",
    "observations": [
      "se observa una bacteria con ribosomas y ADN sin núcleo delimitado",
      "dos microorganismos contienen ADN; solo uno carece de envoltura nuclear",
      "la microscopía muestra membrana plasmática, ribosomas y ADN sin compartimento nuclear, sin usar el tamaño como criterio"
    ],
    "objective": "CE-02",
    "rationale": "la falta de envoltura nuclear distingue la organización procariota típica",
    "foil": "núcleo eucariota"
  },
  {
    "concept": "vacuola central vegetal",
    "function": "almacenamiento de agua y mantenimiento de turgencia",
    "observations": [
      "un gran compartimento líquido contribuye a la firmeza de una célula vegetal",
      "una célula pierde agua y se vuelve flácida con pared intacta",
      "en solución hipertónica disminuyen el volumen vacuolar y la presión interna de una célula con pared intacta"
    ],
    "objective": "CE-04",
    "rationale": "la pérdida de agua vacuolar disminuye la presión de turgencia, sin implicar ruptura de pared",
    "foil": "pared celular vegetal"
  },
  {
    "concept": "retículo endoplasmático rugoso",
    "function": "síntesis y procesamiento inicial de proteínas de secreción",
    "observations": [
      "se observan membranas con ribosomas en una célula secretora",
      "un polipéptido destinado a exportarse comienza a entrar al lumen del retículo durante su síntesis",
      "se conserva la traducción citosólica, pero falla la entrada de proteínas de secreción al lumen del retículo"
    ],
    "objective": "CE-03",
    "rationale": "el retículo rugoso participa en la vía secretora, no en toda traducción citosólica",
    "foil": "ribosoma"
  }
] as const;
export function assessCellR147(q:ScienceItem){
 if(q.topic!=="Biología"||q.subtopic!=="Célula"||q.mode!=="clasificar")throw Error("scope");
 const parts=/^Tres registros independientes de (observación celular|cambios experimentales|comparación experimental): A\) (.+); B\) (.+); C\) (.+)\. Clasifica cada atribución como verdadera o falsa\.$/.exec(q.prompt);
 if(!parts||q.assertions.length!==3)throw Error("unsupported visible stimulus");
 const stage=["observación celular","cambios experimentales","comparación experimental"].indexOf(parts[1]);
 const decisions=parts.slice(2).map((visible,j)=>{
  const match=facts.filter(f=>f.observations[stage]===visible);if(match.length!==1)throw Error("ambiguous observation");
  const f=match[0],letter=String.fromCharCode(65+j),m=new RegExp("^Registro "+letter+": la función o rasgo indicado corresponde a (.+)\\.$").exec(q.assertions[j].text);
  if(!m)throw Error("unsupported attribution");const given=facts.filter(x=>x.function===m[1]);if(given.length!==1)throw Error("unknown function");
  const truth=m[1]===f.function,feedback="Registro "+letter+": "+(truth?"Verdadero. ":"Falso. ")+f.concept+" — "+f.rationale+". "+(truth?"La atribución coincide.":"La atribución propuesta corresponde a "+given[0].concept+", no a esta evidencia.");
  if(!truth&&given[0].concept!==f.foil)throw Error("unreviewed contrast");
  return {visible,concept:f.concept,objective:f.objective,attribution:m[1],truth,feedback};
 });
 if(new Set(decisions.map(d=>d.concept)).size!==3||!decisions.some(d=>d.truth)||!decisions.some(d=>!d.truth)||!q.assertions.every((a,i)=>a.truth===decisions[i].truth))throw Error("wrong key or repeated decision");
 if(q.expected!==decisions.map(d=>d.truth?"Verdadero":"Falso").join(" · ")||q.explanation!==decisions.map(d=>d.feedback).join(" "))throw Error("wrong causal feedback");
 return {decisions,level:q.level,stage,oracle_status:"VERIFIED",objectives:[...new Set(decisions.map(d=>d.objective))],semantic_status:"REVIEW"};
}
