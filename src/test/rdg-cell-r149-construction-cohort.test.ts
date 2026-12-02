import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {cellR149Construction} from "@/lib/science-cell-r149-construction-candidate";
import {scienceM3Pool} from "@/lib/science-m3";
import {SCIENCE_LEVELS,type ScienceItem} from "@/lib/science-m1";
// Frozen full visible observations and separately keyed interpretations.
// A lookup checks exact supported stimuli only; it does not prove all A-H criteria.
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
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
function assess(q:ScienceItem){
 const p=/^Registro A: (.+)\. Registro B: (.+)\. Construye dos conclusiones independientes\.$/.exec(q.prompt);
 if(!p||q.mode!=="construir"||q.topic!=="Biología"||q.subtopic!=="Célula"||q.steps.length!==2)throw Error("scope");
 const a=cases.filter(r=>r[0]===p[1]),b=cases.filter(r=>r[0]===p[2]);
 if(a.length!==1||b.length!==1||a[0][1]===b[0][1]||a[0][4]!==b[0][4]||a[0][4]!==SCIENCE_LEVELS.indexOf(q.level))throw Error("unsupported evidence");
 const keys=[a[0][1],b[0][2]];
 for(let i=0;i<2;i++){const s=q.steps[i];if(s.choices.length!==4||new Set(s.choices).size!==4||s.choices.filter(c=>c===keys[i]).length!==1||s.choices[s.answerIndex]!==keys[i])throw Error("invalid decision");}
 if(q.expected!==keys.join(" | ")||!q.explanation.includes("A: "+keys[0]+".")||!q.explanation.includes("B: "+keys[1]+"."))throw Error("missing expected/feedback");
 return {keys,objectives:[a[0][3],b[0][3]],stimuli:[p[1],p[2]]};
}
it("R149 checks all 150 native construction IDs, 300 decisions, level quotas and all four objectives",()=>{
 const all=new Set<string>();let count=0;
 for(const level of SCIENCE_LEVELS){const old=scienceM3Pool("Biología","Célula",level,"construir"),items=cellR149Construction(level),objectives=new Set<string>(),stimuli=new Set<string>();expect(items.map(q=>q.id)).toEqual(old.map(q=>q.id));expect(items.length).toBe({principiante:30,intermedio:50,avanzado:70}[level]);
 for(const q of items){const d=assess(q),identity=JSON.stringify(d.stimuli.slice().sort());expect(all.has(identity)).toBe(false);all.add(identity);d.objectives.forEach(x=>objectives.add(x));d.stimuli.forEach(x=>stimuli.add(x));expect(hash(q)).not.toBe(hash(old.find(o=>o.id===q.id)));count++;}
 expect([...objectives].sort()).toEqual(["CE-01","CE-02","CE-03","CE-04"]);expect(stimuli.size).toBe(14);
 }expect(count).toBe(150);console.log("ADM_R149_CELL "+JSON.stringify({ids:count,decisions:count*2,semantic_status:"REVIEW",new_pass:0}));
});
it("R149 rejects invalid keys, duplicated distractors, changed conditions and missing feedback",()=>{
 const q=cellR149Construction("avanzado")[0];
 expect(()=>assess({...q,steps:q.steps.map((s,i)=>i===0?{...s,answerIndex:(s.answerIndex+1)%4}:s)})).toThrow();
 expect(()=>assess({...q,steps:q.steps.map((s,i)=>i===1?{...s,choices:[s.choices[0],s.choices[0],s.choices[2],s.choices[3]]}:s)})).toThrow();
 expect(()=>assess({...q,prompt:q.prompt.replace(". Registro B:",", sin conservar la condición indicada. Registro B:")})).toThrow();
 expect(()=>assess({...q,explanation:"Sin justificación."})).toThrow();
});
