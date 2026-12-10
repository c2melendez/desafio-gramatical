// Independent complete visible-case dictionaries previously exercised by R148/R149.
// Extraction only: no import from either candidate generator. Preserve historical tests.
import {SCIENCE_LEVELS,type ScienceItem} from "./science-m1";
const rules:[string,string,string][]=[
  [
    "Una partícula tiene cubierta proteica y genoma, pero no citoplasma ni ribosomas propios",
    "entidad acelular",
    "CE-01"
  ],
  [
    "Una partícula no sintetiza proteínas fuera de una célula hospedera; una bacteria sí tiene ribosomas",
    "entidad acelular",
    "CE-01"
  ],
  [
    "Un agente se multiplica solo dentro de células, carece de ribosomas y no muestra organización celular propia",
    "entidad acelular",
    "CE-01"
  ],
  [
    "Se observa una célula que se divide en dos",
    "células a partir de células preexistentes",
    "CE-01"
  ],
  [
    "En una muestra cerrada se registra por vídeo que cada célula nueva surge por división de otra",
    "células a partir de células preexistentes",
    "CE-01"
  ],
  [
    "El seguimiento de linajes permite vincular cada célula nueva observada con una división previa, sin postular generación espontánea",
    "células a partir de células preexistentes",
    "CE-01"
  ],
  [
    "Una levadura unicelular realiza intercambio y metabolismo",
    "unidad estructural y funcional",
    "CE-01"
  ],
  [
    "Un organismo de una sola célula mantiene sus funciones vitales sin tejidos",
    "unidad estructural y funcional",
    "CE-01"
  ],
  [
    "Se separa una célula unicelular viable y conserva metabolismo e intercambio con el medio sin formar órganos",
    "unidad estructural y funcional",
    "CE-01"
  ],
  [
    "Se comparan una bacteria y una célula animal típica: ambas poseen membrana, ADN y ribosomas",
    "componentes celulares compartidos",
    "CE-02"
  ],
  [
    "Dos modelos tienen ADN y ribosomas, aunque solo uno posee núcleo delimitado",
    "componentes celulares compartidos",
    "CE-02"
  ],
  [
    "Un criterio de clasificación debe conservar los rasgos comunes a ambos modelos aun cuando difiera la localización del ADN",
    "componentes celulares compartidos",
    "CE-02"
  ],
  [
    "Una bacteria tiene ADN en una región no rodeada por envoltura nuclear",
    "organización procariota",
    "CE-02"
  ],
  [
    "Una célula bacteriana contiene ADN en nucleoide pese a no presentar núcleo delimitado",
    "organización procariota",
    "CE-02"
  ],
  [
    "Se observa división de una bacteria cuyo ADN nunca está dentro de un núcleo delimitado, aunque posee ribosomas",
    "organización procariota",
    "CE-02"
  ],
  [
    "Una envoltura rodea el compartimento con cromosomas de una célula animal",
    "núcleo eucariota",
    "CE-02"
  ],
  [
    "Una sonda de ADN nuclear se concentra dentro de un compartimento membranoso",
    "núcleo eucariota",
    "CE-02"
  ],
  [
    "La fracción aislada contiene cromosomas y envoltura nuclear intacta; otra contiene organelos sin cromosomas nucleares",
    "núcleo eucariota",
    "CE-02"
  ],
  [
    "Una estructura lee ARN mensajero y enlaza aminoácidos",
    "ribosoma",
    "CE-03"
  ],
  [
    "Un inhibidor impide formar nuevas cadenas polipeptídicas aunque continúa la modificación de proteínas ya formadas",
    "ribosoma",
    "CE-03"
  ],
  [
    "Una prueba distingue la traducción del ARN mensajero de la clasificación de proteínas en vesículas; falla solo la traducción",
    "ribosoma",
    "CE-03"
  ],
  [
    "Un conjunto de sacos membranosos modifica y clasifica proteínas para su destino",
    "aparato de Golgi",
    "CE-03"
  ],
  [
    "Las proteínas se sintetizan, pero no se clasifican adecuadamente hacia sus destinos después del retículo",
    "aparato de Golgi",
    "CE-03"
  ],
  [
    "Un marcador muestra proteínas que llegan desde el retículo y no son distribuidas a vesículas de destino, aunque la traducción continúa",
    "aparato de Golgi",
    "CE-03"
  ],
  [
    "Un organelo de una célula muscular participa en la respiración aerobia",
    "mitocondria",
    "CE-03"
  ],
  [
    "Una alteración de la cadena respiratoria reduce ATP en una célula muscular con nutrientes disponibles",
    "mitocondria",
    "CE-03"
  ],
  [
    "En una célula muscular oxigenada, se reduce la producción de ATP asociada a la membrana interna de un organelo sin afectar directamente a la glucólisis",
    "mitocondria",
    "CE-03"
  ],
  [
    "Un organelo de hoja transforma energía luminosa mediante fotosíntesis",
    "cloroplasto",
    "CE-04"
  ],
  [
    "En una célula de hoja, disminuye la fijación fotosintética de carbono mientras se conserva respiración",
    "cloroplasto",
    "CE-04"
  ],
  [
    "Un tejido de hoja iluminado incorpora carbono inorgánico y un tejido de raíz no lo hace; ambos mantienen respiración",
    "cloroplasto",
    "CE-04"
  ],
  [
    "Una capa de celulosa exterior proporciona soporte a la célula vegetal",
    "pared celular vegetal",
    "CE-04"
  ],
  [
    "Una célula vegetal pierde soporte al degradarse su cubierta de celulosa, aunque conserva intercambio selectivo",
    "pared celular vegetal",
    "CE-04"
  ],
  [
    "La degradación selectiva de celulosa aumenta la deformación de una célula vegetal sin pérdida inicial de selectividad de membrana",
    "pared celular vegetal",
    "CE-04"
  ],
  [
    "Una bicapa delimita la célula y regula el intercambio",
    "membrana plasmática",
    "CE-03"
  ],
  [
    "Un canal de membrana cambia el paso de un ion sin alterar la cubierta rígida vegetal",
    "membrana plasmática",
    "CE-03"
  ],
  [
    "Se modifica la permeabilidad a un soluto en una célula vegetal con pared de celulosa intacta; el efecto se atribuye a un canal de la bicapa",
    "membrana plasmática",
    "CE-03"
  ],
  [
    "Un compartimento grande con agua sostiene la presión de turgencia de una célula vegetal",
    "vacuola central vegetal",
    "CE-04"
  ],
  [
    "Disminuye el agua de un compartimento vegetal y cae la turgencia sin pérdida de ADN",
    "vacuola central vegetal",
    "CE-04"
  ],
  [
    "Un cambio osmótico reduce el volumen del compartimento acuoso central y la presión sobre la pared, sin alterar inicialmente el núcleo",
    "vacuola central vegetal",
    "CE-04"
  ],
  [
    "En una célula secretora, membranas con ribosomas reciben polipéptidos durante su síntesis",
    "retículo endoplasmático rugoso",
    "CE-03"
  ],
  [
    "Una proteína de secreción no entra al compartimento membranoso donde comienza su procesamiento, aunque otras proteínas se traducen",
    "retículo endoplasmático rugoso",
    "CE-03"
  ],
  [
    "Una proteína destinada a secreción falla al entrar al lumen durante la traducción; el transporte posterior al Golgi no explica ese fallo inicial",
    "retículo endoplasmático rugoso",
    "CE-03"
  ]
];
export function assessCellQuiz(q:ScienceItem){
 const m=/^Caso A: (.+)\. Caso B: (.+)\. ¿Qué interpretación explica cada caso, en ese orden\?$/.exec(q.prompt);
 if(!m||q.mode!=="quiz"||q.subtopic!=="Célula")throw Error("scope/stimulus");
 const decisions=m.slice(1).map(s=>{const matches=rules.filter(([visible])=>visible===s);if(matches.length!==1)throw Error("unsupported observation");return {visible:s,answer:matches[0][1],objective:matches[0][2],stage:rules.indexOf(matches[0])%3};});
 const answer="A: "+decisions[0].answer+" | B: "+decisions[1].answer;
 if(q.options.length!==4||new Set(q.options).size!==4||q.options.filter(o=>o===answer).length!==1||q.options[q.answerIndex]!==answer||q.expected!==answer)throw Error("invalid key");
 const parsed=q.options.map(o=>/^A: (.+) \| B: (.+)$/.exec(o));if(parsed.some(x=>!x))throw Error("option format");
 const combinations=parsed.map(x=>[x![1]===decisions[0].answer,x![2]===decisions[1].answer].join(":"));
 if(new Set(combinations).size!==4)throw Error("distractor decision coverage");
 if(!q.explanation.includes("Caso A: "+decisions[0].answer+".")||!q.explanation.includes("Caso B: "+decisions[1].answer+"."))throw Error("feedback missing");
 return decisions;
}

const cases:[string,string,string,string,number][]=[
  [
    "La bicapa delimita el medio interno y regula el paso de solutos; se bloquea uno de sus canales de transporte",
    "membrana plasmática",
    "cambia el intercambio selectivo",
    "CE-03",
    0
  ],
  [
    "Un canal deja de conducir un ion sin afectar la rigidez externa",
    "membrana plasmática",
    "cambia el intercambio selectivo",
    "CE-03",
    1
  ],
  [
    "En dos células con pared intacta se mide el paso del mismo ion: solo cambia al inhibir su canal de la bicapa",
    "membrana plasmática",
    "cambia el intercambio selectivo",
    "CE-03",
    2
  ],
  [
    "Una cubierta externa rígida contiene celulosa; una enzima degrada esa cubierta sin romper la membrana",
    "pared celular vegetal",
    "disminuye el soporte mecánico",
    "CE-04",
    0
  ],
  [
    "Una enzima degrada celulosa externa sin romper la bicapa",
    "pared celular vegetal",
    "disminuye el soporte mecánico",
    "CE-04",
    1
  ],
  [
    "En medio isotónico, tras eliminar celulosa externa, una célula vegetal se deforma bajo una fuerza que antes resistía",
    "pared celular vegetal",
    "disminuye el soporte mecánico",
    "CE-04",
    2
  ],
  [
    "Un complejo une aminoácidos según una secuencia de ARN; un inhibidor detiene su actividad",
    "ribosoma",
    "disminuye el ensamblaje de polipéptidos",
    "CE-03",
    0
  ],
  [
    "Un tratamiento impide añadir aminoácidos a una cadena en crecimiento",
    "ribosoma",
    "disminuye el ensamblaje de polipéptidos",
    "CE-03",
    1
  ],
  [
    "En un extracto con aminoácidos, ARN mensajero y energía disponibles, se bloquea la estructura que lee el mensaje",
    "ribosoma",
    "disminuye el ensamblaje de polipéptidos",
    "CE-03",
    2
  ],
  [
    "Sacos membranosos reciben productos del retículo; se inhibe su capacidad de clasificarlos",
    "aparato de Golgi",
    "se altera la clasificación de proteínas hacia sus destinos",
    "CE-03",
    0
  ],
  [
    "Proteínas ya formadas llegan a sacos membranosos pero fallan sus señales de destino",
    "aparato de Golgi",
    "se altera la clasificación de proteínas hacia sus destinos",
    "CE-03",
    1
  ],
  [
    "Se detecta una proteína de secreción ya sintetizada y presente en los sacos de procesamiento, pero ausente de las vesículas de destino",
    "aparato de Golgi",
    "se altera la clasificación de proteínas hacia sus destinos",
    "CE-03",
    2
  ],
  [
    "Membranas con ribosomas reciben proteínas secretoras durante su fabricación; se bloquea su entrada al lumen",
    "retículo endoplasmático rugoso",
    "se altera la entrada inicial de proteínas secretoras al lumen",
    "CE-03",
    0
  ],
  [
    "Se bloquea el canal que permite el ingreso de cadenas secretoras al retículo",
    "retículo endoplasmático rugoso",
    "se altera la entrada inicial de proteínas secretoras al lumen",
    "CE-03",
    1
  ],
  [
    "La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del retículo",
    "retículo endoplasmático rugoso",
    "se altera la entrada inicial de proteínas secretoras al lumen",
    "CE-03",
    2
  ],
  [
    "Un organelo con membrana interna plegada participa en respiración aerobia; se inhibe su producción oxidativa de ATP",
    "mitocondria",
    "disminuye el aporte de ATP de la respiración aerobia",
    "CE-03",
    0
  ],
  [
    "Una sustancia disipa el gradiente de protones de la membrana interna mitocondrial",
    "mitocondria",
    "disminuye el aporte de ATP de la respiración aerobia",
    "CE-03",
    1
  ],
  [
    "En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente mitocondrial mientras continúa la glucólisis",
    "mitocondria",
    "disminuye el aporte de ATP de la respiración aerobia",
    "CE-03",
    2
  ],
  [
    "Un organelo de una hoja iluminada contiene tilacoides con pigmentos; se inhibe su maquinaria fotosintética",
    "cloroplasto",
    "disminuye la fotosíntesis del tejido iluminado",
    "CE-04",
    0
  ],
  [
    "Una lesión en los tilacoides reduce la captación útil de energía luminosa",
    "cloroplasto",
    "disminuye la fotosíntesis del tejido iluminado",
    "CE-04",
    1
  ],
  [
    "En un tejido de hoja iluminado con carbono disponible, se altera la maquinaria tilacoidal mientras las mitocondrias siguen funcionales",
    "cloroplasto",
    "disminuye la fotosíntesis del tejido iluminado",
    "CE-04",
    2
  ],
  [
    "Un compartimento central acuoso ocupa gran parte de una célula vegetal; pierde agua mientras la pared permanece intacta",
    "vacuola central vegetal",
    "disminuye la presión de turgencia",
    "CE-04",
    0
  ],
  [
    "El compartimento acuoso central pierde agua sin lesión del núcleo",
    "vacuola central vegetal",
    "disminuye la presión de turgencia",
    "CE-04",
    1
  ],
  [
    "Tras aumentar la concentración de solutos externos, se reduce el volumen vacuolar y la presión sobre la pared que sigue intacta",
    "vacuola central vegetal",
    "disminuye la presión de turgencia",
    "CE-04",
    2
  ],
  [
    "Una doble envoltura delimita cromosomas nucleares; se rompe esa envoltura mientras la membrana plasmática permanece intacta",
    "núcleo eucariota",
    "se pierde la delimitación del genoma nuclear",
    "CE-02",
    0
  ],
  [
    "Se rompe selectivamente la envoltura del compartimento cromosómico nuclear",
    "núcleo eucariota",
    "se pierde la delimitación del genoma nuclear",
    "CE-02",
    1
  ],
  [
    "En un modelo se altera la envoltura nuclear mientras membrana plasmática y enzimas citosólicas permanecen funcionales",
    "núcleo eucariota",
    "se pierde la delimitación del genoma nuclear",
    "CE-02",
    2
  ],
  [
    "Un microorganismo bacteriano tiene ADN y ribosomas sin núcleo",
    "organización procariota",
    "el ADN no está en un núcleo delimitado",
    "CE-02",
    0
  ],
  [
    "La localización del ADN de una bacteria muestra una región sin envoltura",
    "organización procariota",
    "el ADN no está en un núcleo delimitado",
    "CE-02",
    1
  ],
  [
    "En una bacteria con membrana y ribosomas funcionales, ninguna envoltura separa el ADN cromosómico del resto del interior",
    "organización procariota",
    "el ADN no está en un núcleo delimitado",
    "CE-02",
    2
  ],
  [
    "Se recoge el interior celular que queda fuera del núcleo",
    "citoplasma",
    "la fracción contiene citosol y estructuras fuera del núcleo",
    "CE-03",
    0
  ],
  [
    "Una separación retira el núcleo intacto y conserva líquido y organelos",
    "citoplasma",
    "la fracción contiene citosol y estructuras fuera del núcleo",
    "CE-03",
    1
  ],
  [
    "Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas citoplasmáticas",
    "citoplasma",
    "la fracción contiene citosol y estructuras fuera del núcleo",
    "CE-03",
    2
  ],
  [
    "Una partícula viral posee genoma y cápside pero carece de organización celular; solo genera nuevas partículas dentro de células susceptibles",
    "entidad acelular",
    "depende de una célula hospedera para replicarse",
    "CE-01",
    0
  ],
  [
    "Se observa que una partícula viral produce nuevas partículas solo al entrar en células susceptibles",
    "entidad acelular",
    "depende de una célula hospedera para replicarse",
    "CE-01",
    1
  ],
  [
    "En un sistema sin células, un virus con genoma intacto no genera descendencia; al introducirlo en células susceptibles sí se detectan nuevas partículas",
    "entidad acelular",
    "depende de una célula hospedera para replicarse",
    "CE-01",
    2
  ],
  [
    "Una célula de levadura origina otra por gemación",
    "división de células preexistentes",
    "la nueva célula procede de otra célula observada",
    "CE-01",
    0
  ],
  [
    "Un registro temporal sigue la formación de una yema en una levadura inicial",
    "división de células preexistentes",
    "la nueva célula procede de otra célula observada",
    "CE-01",
    1
  ],
  [
    "En una serie de imágenes se reconstruye el linaje de una colonia de levaduras a partir de células iniciales identificadas",
    "división de células preexistentes",
    "la nueva célula procede de otra célula observada",
    "CE-01",
    2
  ],
  [
    "Una bacteria y una levadura típica poseen ADN y ribosomas",
    "componentes celulares compartidos",
    "ambos modelos poseen ADN y ribosomas",
    "CE-02",
    0
  ],
  [
    "Dos modelos de célula presentan traducción pero solo uno tiene envoltura nuclear",
    "componentes celulares compartidos",
    "ambos modelos poseen ADN y ribosomas",
    "CE-02",
    1
  ],
  [
    "Un análisis compara una bacteria y una levadura típica: ambas contienen material genético y complejos de traducción, pero solo la levadura posee núcleo",
    "componentes celulares compartidos",
    "ambos modelos poseen ADN y ribosomas",
    "CE-02",
    2
  ]
];

export function assessCellConstruction(q:ScienceItem){
 const p=/^Registro A: (.+)\. Registro B: (.+)\. Construye dos conclusiones independientes\.$/.exec(q.prompt);
 if(!p||q.mode!=="construir"||q.topic!=="Biología"||q.subtopic!=="Célula"||q.steps.length!==2)throw Error("scope");
 const a=cases.filter(r=>r[0]===p[1]),b=cases.filter(r=>r[0]===p[2]);
 if(a.length!==1||b.length!==1||a[0][1]===b[0][1]||a[0][4]!==b[0][4]||a[0][4]!==SCIENCE_LEVELS.indexOf(q.level))throw Error("unsupported evidence");
 const keys=[a[0][1],b[0][2]];
 for(let i=0;i<2;i++){const s=q.steps[i];if(s.choices.length!==4||new Set(s.choices).size!==4||s.choices.filter(c=>c===keys[i]).length!==1||s.choices[s.answerIndex]!==keys[i])throw Error("invalid decision");}
 if(q.expected!==keys.join(" | ")||!q.explanation.includes("A: "+keys[0]+".")||!q.explanation.includes("B: "+keys[1]+"."))throw Error("missing expected/feedback");
 return {keys,objectives:[a[0][3],b[0][3]],stimuli:[p[1],p[2]],stages:[a[0][4],b[0][4]]};
}
