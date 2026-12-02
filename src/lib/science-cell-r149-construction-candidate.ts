import type {Level} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {scienceM3Pool} from "./science-m3";
// R149: two complementary case decisions. Isolated successors, no live-bank activation.
// UNAH PRE-U 2026 p. física 8; CE-01..04. Controlled combinations after finite designs.
const profiles=[
  [
    "membrana plasmática",
    "cambia el intercambio selectivo",
    "se pierde soporte por degradación de celulosa",
    "La bicapa delimita el medio interno y regula el paso de solutos; se bloquea uno de sus canales de transporte",
    "Un canal deja de conducir un ion sin afectar la rigidez externa",
    "En dos células con pared intacta se mide el paso del mismo ion: solo cambia al inhibir su canal de la bicapa",
    "La selectividad depende de la membrana y sus proteínas, no de la rigidez de la pared."
  ],
  [
    "pared celular vegetal",
    "disminuye el soporte mecánico",
    "desaparece la traducción de ARN mensajero",
    "Una cubierta externa rígida contiene celulosa; una enzima degrada esa cubierta sin romper la membrana",
    "Una enzima degrada celulosa externa sin romper la bicapa",
    "En medio isotónico, tras eliminar celulosa externa, una célula vegetal se deforma bajo una fuerza que antes resistía",
    "La pared de celulosa proporciona resistencia mecánica; su pérdida no inhibe directamente la traducción."
  ],
  [
    "ribosoma",
    "disminuye el ensamblaje de polipéptidos",
    "se detiene directamente la fijación fotosintética de carbono",
    "Un complejo une aminoácidos según una secuencia de ARN; un inhibidor detiene su actividad",
    "Un tratamiento impide añadir aminoácidos a una cadena en crecimiento",
    "En un extracto con aminoácidos, ARN mensajero y energía disponibles, se bloquea la estructura que lee el mensaje",
    "La traducción requiere ribosomas; no es el proceso de fijación de carbono."
  ],
  [
    "aparato de Golgi",
    "se altera la clasificación de proteínas hacia sus destinos",
    "se impide directamente la lectura del ARN mensajero",
    "Sacos membranosos reciben productos del retículo; se inhibe su capacidad de clasificarlos",
    "Proteínas ya formadas llegan a sacos membranosos pero fallan sus señales de destino",
    "Se detecta una proteína de secreción ya sintetizada y presente en los sacos de procesamiento, pero ausente de las vesículas de destino",
    "La clasificación y distribución dependen del Golgi, una etapa posterior a la traducción."
  ],
  [
    "retículo endoplasmático rugoso",
    "se altera la entrada inicial de proteínas secretoras al lumen",
    "se elimina directamente el ADN nuclear",
    "Membranas con ribosomas reciben proteínas secretoras durante su fabricación; se bloquea su entrada al lumen",
    "Se bloquea el canal que permite el ingreso de cadenas secretoras al retículo",
    "La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del retículo",
    "El retículo rugoso participa en la entrada y procesamiento inicial de proteínas de secreción."
  ],
  [
    "mitocondria",
    "disminuye el aporte de ATP de la respiración aerobia",
    "se pierde directamente el soporte de celulosa",
    "Un organelo con membrana interna plegada participa en respiración aerobia; se inhibe su producción oxidativa de ATP",
    "Una sustancia disipa el gradiente de protones de la membrana interna mitocondrial",
    "En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente mitocondrial mientras continúa la glucólisis",
    "El gradiente mitocondrial sostiene la síntesis oxidativa de ATP; otras fuentes de ATP pueden persistir."
  ],
  [
    "cloroplasto",
    "disminuye la fotosíntesis del tejido iluminado",
    "se pierde necesariamente toda producción de ATP celular",
    "Un organelo de una hoja iluminada contiene tilacoides con pigmentos; se inhibe su maquinaria fotosintética",
    "Una lesión en los tilacoides reduce la captación útil de energía luminosa",
    "En un tejido de hoja iluminado con carbono disponible, se altera la maquinaria tilacoidal mientras las mitocondrias siguen funcionales",
    "El cloroplasto permite fotosíntesis; las mitocondrias pueden seguir contribuyendo ATP."
  ],
  [
    "vacuola central vegetal",
    "disminuye la presión de turgencia",
    "desaparecen los cromosomas nucleares",
    "Un compartimento central acuoso ocupa gran parte de una célula vegetal; pierde agua mientras la pared permanece intacta",
    "El compartimento acuoso central pierde agua sin lesión del núcleo",
    "Tras aumentar la concentración de solutos externos, se reduce el volumen vacuolar y la presión sobre la pared que sigue intacta",
    "La vacuola central contribuye al almacenamiento de agua y a la turgencia."
  ],
  [
    "núcleo eucariota",
    "se pierde la delimitación del genoma nuclear",
    "se vuelve imposible todo metabolismo de forma inmediata",
    "Una doble envoltura delimita cromosomas nucleares; se rompe esa envoltura mientras la membrana plasmática permanece intacta",
    "Se rompe selectivamente la envoltura del compartimento cromosómico nuclear",
    "En un modelo se altera la envoltura nuclear mientras membrana plasmática y enzimas citosólicas permanecen funcionales",
    "La envoltura delimita el genoma nuclear; su alteración no demuestra cese instantáneo de todo metabolismo."
  ],
  [
    "organización procariota",
    "el ADN no está en un núcleo delimitado",
    "la célula carece necesariamente de ribosomas",
    "Un microorganismo bacteriano tiene ADN y ribosomas sin núcleo",
    "La localización del ADN de una bacteria muestra una región sin envoltura",
    "En una bacteria con membrana y ribosomas funcionales, ninguna envoltura separa el ADN cromosómico del resto del interior",
    "La organización procariota típica carece de núcleo delimitado, pero incluye ADN y ribosomas."
  ],
  [
    "citoplasma",
    "la fracción contiene citosol y estructuras fuera del núcleo",
    "la fracción contiene obligatoriamente cromosomas nucleares",
    "Se recoge el interior celular que queda fuera del núcleo",
    "Una separación retira el núcleo intacto y conserva líquido y organelos",
    "Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas citoplasmáticas",
    "El citoplasma comprende citosol y estructuras externas al núcleo."
  ],
  [
    "entidad acelular",
    "depende de una célula hospedera para replicarse",
    "se reproduce por división celular autónoma",
    "Una partícula viral posee genoma y cápside pero carece de organización celular; solo genera nuevas partículas dentro de células susceptibles",
    "Se observa que una partícula viral produce nuevas partículas solo al entrar en células susceptibles",
    "En un sistema sin células, un virus con genoma intacto no genera descendencia; al introducirlo en células susceptibles sí se detectan nuevas partículas",
    "Los virus carecen de organización celular y dependen de la maquinaria del hospedero."
  ],
  [
    "división de células preexistentes",
    "la nueva célula procede de otra célula observada",
    "la nueva célula aparece sin una célula previa",
    "Una célula de levadura origina otra por gemación",
    "Un registro temporal sigue la formación de una yema en una levadura inicial",
    "En una serie de imágenes se reconstruye el linaje de una colonia de levaduras a partir de células iniciales identificadas",
    "La observación de un linaje respalda que las células proceden de otras preexistentes."
  ],
  [
    "componentes celulares compartidos",
    "ambos modelos poseen ADN y ribosomas",
    "ambos modelos poseen núcleo delimitado",
    "Una bacteria y una levadura típica poseen ADN y ribosomas",
    "Dos modelos de célula presentan traducción pero solo uno tiene envoltura nuclear",
    "Un análisis compara una bacteria y una levadura típica: ambas contienen material genético y complejos de traducción, pero solo la levadura posee núcleo",
    "ADN y ribosomas son comunes a estos modelos; el núcleo delimitado distingue al eucariota."
  ]
] as const;
const levels:Level[]=["principiante","intermedio","avanzado"];
const quotas={principiante:30,intermedio:50,avanzado:70};
function choose(n:number){
 const used=Array(profiles.length).fill(0),remaining:number[][]=[],out:number[][]=[];
 for(let a=0;a<profiles.length;a++)for(let b=a+1;b<profiles.length;b++)remaining.push([a,b]);
 while(out.length<n){remaining.sort((a,b)=>used[a[0]]+used[a[1]]-used[b[0]]-used[b[1]]||a[0]-b[0]||a[1]-b[1]);const p=remaining.shift()!;p.forEach(x=>used[x]++);out.push(p);}
 return out;
}
const rotate=(items:string[],offset:number)=>items.map((_,i)=>items[(i+offset)%items.length]);
export function cellR149Construction(level:Level):ScienceItem[]{
 const stage=levels.indexOf(level);if(stage<0)throw Error("R149 level");
 const old=scienceM3Pool("Biología","Célula",level,"construir"),pairs=choose(quotas[level]);
 if(old.length!==pairs.length)throw Error("R149 quota");
 return old.map((q,i)=>{
  const [x,y]=pairs[i],a=profiles[(i+stage)%2?y:x],b=profiles[(i+stage)%2?x:y];
  const other=profiles.filter(p=>p!==a&&p!==b);
  const concepts=rotate([a[0],b[0],other[(i+1)%other.length][0],other[(i+4)%other.length][0]],(i+stage)%4);
  const effects=rotate([b[1],b[2],a[1],other[(i+7)%other.length][1]],(i+stage+2)%4);
  return {...q,concept:a[0]+" / "+b[0],family:"cell-r149-"+stage+"-"+x,
   operation:stage===0?"construir-relacion-concepto-efecto":stage===1?"construir-mecanismo-consecuencia":"construir-inferencia-delimitada",
   prompt:"Registro A: "+a[3+stage]+". Registro B: "+b[3+stage]+". Construye dos conclusiones independientes.",
   expected:a[0]+" | "+b[1],explanation:"A: "+a[0]+". "+a[6]+" B: "+b[1]+". "+b[6],
   formula:"A: evidencia → estructura o principio; B: evidencia → conclusión.",
   requiredEvidence:["estructura o principio A","conclusión B","distinción de mecanismos"],
   steps:[{label:"Registro A: selecciona la estructura, organización o principio",choices:concepts,answerIndex:concepts.indexOf(a[0])},{label:"Registro B: selecciona la conclusión respaldada",choices:effects,answerIndex:effects.indexOf(b[1])}]};
 });
}
