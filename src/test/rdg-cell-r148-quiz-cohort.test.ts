import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {cellR148Quiz} from "@/lib/science-cell-r148-quiz-candidate";
import {scienceM3Pool} from "@/lib/science-m3";
import {SCIENCE_LEVELS,type ScienceItem} from "@/lib/science-m1";

// Independent visible-evidence rules; no generator data, expected answer or option index is used to infer a key.
// A rule matches the complete frozen, independently keyed visible case. Unknown or ambiguous cases fail closed.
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
function assess(q:ScienceItem){
 const m=/^Caso A: (.+)\. Caso B: (.+)\. ¿Qué interpretación explica cada caso, en ese orden\?$/.exec(q.prompt);
 if(!m||q.mode!=="quiz"||q.subtopic!=="Célula")throw Error("scope/stimulus");
 const decisions=m.slice(1).map(s=>{const matches=rules.filter(([visible])=>visible===s);if(matches.length!==1)throw Error("unsupported observation");return {visible:s,answer:matches[0][1],objective:matches[0][2]};});
 const answer="A: "+decisions[0].answer+" | B: "+decisions[1].answer;
 if(q.options.length!==4||new Set(q.options).size!==4||q.options.filter(o=>o===answer).length!==1||q.options[q.answerIndex]!==answer||q.expected!==answer)throw Error("invalid key");
 const parsed=q.options.map(o=>/^A: (.+) \| B: (.+)$/.exec(o));if(parsed.some(x=>!x))throw Error("option format");
 const combinations=parsed.map(x=>[x![1]===decisions[0].answer,x![2]===decisions[1].answer].join(":"));
 if(new Set(combinations).size!==4)throw Error("distractor decision coverage");
 if(!q.explanation.includes("Caso A: "+decisions[0].answer+".")||!q.explanation.includes("Caso B: "+decisions[1].answer+"."))throw Error("feedback missing");
 return decisions;
}
const hash=(q:unknown)=>createHash("sha256").update(JSON.stringify(q)).digest("hex");
it("R148 preserves native IDs and checks both decisions, all four CE objectives and unique visible combinations",()=>{
 let total=0;const stimuli=new Set<string>();for(const level of SCIENCE_LEVELS){
 const old=scienceM3Pool("Biología","Célula",level,"quiz"),rows=cellR148Quiz(level),objectives=new Set<string>(),counts=new Map<string,number>();
 expect(rows.map(q=>q.id)).toEqual(old.map(q=>q.id));expect(rows.length).toBe({principiante:30,intermedio:50,avanzado:70}[level]);
 for(const q of rows){const d=assess(q);expect(stimuli.has(q.prompt)).toBe(false);stimuli.add(q.prompt);d.forEach(x=>{objectives.add(x.objective);counts.set(x.answer,(counts.get(x.answer)??0)+1);});expect(hash(q)).not.toBe(hash(old.find(x=>x.id===q.id)));total++;}
 expect([...objectives].sort()).toEqual(["CE-01","CE-02","CE-03","CE-04"]);expect(counts.size).toBe(14);
 }expect(total).toBe(150);
 console.log("ADM_R148_CELL "+JSON.stringify({ids:total,visible_decisions:total*2,semantic_status:"REVIEW",new_pass:0}));
});
it("R148 rejects altered key, repeated options, unknown stimulus and missing feedback",()=>{
 const q=cellR148Quiz("avanzado")[0];
 expect(()=>assess({...q,answerIndex:(q.answerIndex+1)%4})).toThrow();
 expect(()=>assess({...q,options:[q.options[0],q.options[0],q.options[2],q.options[3]]})).toThrow();
 expect(()=>assess({...q,prompt:q.prompt.replace(/^Caso A: .*?\. Caso B:/,"Caso A: Se desconoce la evidencia. Caso B:")})).toThrow();
 expect(()=>assess({...q,prompt:q.prompt.replace(". Caso B:", " sin ninguna de las condiciones indicadas. Caso B:")})).toThrow();
 expect(()=>assess({...q,explanation:"Incorrecto."})).toThrow();
});
