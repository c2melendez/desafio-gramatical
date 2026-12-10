import type {Level} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {scienceM3Pool} from "./science-m3";

// Isolated candidate: 14 disciplinary designs, two distinct case decisions per item.
// Pairing is controlled consolidation after exploring the four CE objectives.
// Source: UNAH PRE-U 2026 physical p.8, NATURALES-01-Celula plan CE-01..04.
const cases = [
 ["entidad acelular","célula procariota","Una partícula tiene cubierta proteica y genoma, pero no citoplasma ni ribosomas propios","Una partícula no sintetiza proteínas fuera de una célula hospedera; una bacteria sí tiene ribosomas","Un agente se multiplica solo dentro de células, carece de ribosomas y no muestra organización celular propia","Carece de organización celular; depender de un hospedero no equivale a carecer de núcleo como una bacteria."],
 ["células a partir de células preexistentes","aparición espontánea de células","Se observa una célula que se divide en dos","En una muestra cerrada se registra por vídeo que cada célula nueva surge por división de otra","El seguimiento de linajes permite vincular cada célula nueva observada con una división previa, sin postular generación espontánea","La observación de divisiones sustenta el postulado de procedencia celular; no demuestra aparición sin células previas."],
 ["unidad estructural y funcional","organismo multicelular obligatorio","Una levadura unicelular realiza intercambio y metabolismo","Un organismo de una sola célula mantiene sus funciones vitales sin tejidos","Se separa una célula unicelular viable y conserva metabolismo e intercambio con el medio sin formar órganos","La célula constituye una unidad funcional; no necesita integrar tejidos para satisfacer esta propiedad."],
 ["componentes celulares compartidos","núcleo como componente universal","Se comparan una bacteria y una célula animal típica: ambas poseen membrana, ADN y ribosomas","Dos modelos tienen ADN y ribosomas, aunque solo uno posee núcleo delimitado","Un criterio de clasificación debe conservar los rasgos comunes a ambos modelos aun cuando difiera la localización del ADN","Membrana, ADN y ribosomas son compartidos en los modelos; un núcleo delimitado no es universal."],
 ["organización procariota","organización eucariota","Una bacteria tiene ADN en una región no rodeada por envoltura nuclear","Una célula bacteriana contiene ADN en nucleoide pese a no presentar núcleo delimitado","Se observa división de una bacteria cuyo ADN nunca está dentro de un núcleo delimitado, aunque posee ribosomas","El ADN en nucleoide sin envoltura nuclear caracteriza a la organización procariota típica."],
 ["núcleo eucariota","citoplasma","Una envoltura rodea el compartimento con cromosomas de una célula animal","Una sonda de ADN nuclear se concentra dentro de un compartimento membranoso","La fracción aislada contiene cromosomas y envoltura nuclear intacta; otra contiene organelos sin cromosomas nucleares","El núcleo aloja el genoma nuclear en un compartimento delimitado; el citoplasma queda fuera."],
 ["ribosoma","aparato de Golgi","Una estructura lee ARN mensajero y enlaza aminoácidos","Un inhibidor impide formar nuevas cadenas polipeptídicas aunque continúa la modificación de proteínas ya formadas","Una prueba distingue la traducción del ARN mensajero de la clasificación de proteínas en vesículas; falla solo la traducción","Los ribosomas ensamblan polipéptidos; Golgi modifica y clasifica productos ya sintetizados."],
 ["aparato de Golgi","ribosoma","Un conjunto de sacos membranosos modifica y clasifica proteínas para su destino","Las proteínas se sintetizan, pero no se clasifican adecuadamente hacia sus destinos después del retículo","Un marcador muestra proteínas que llegan desde el retículo y no son distribuidas a vesículas de destino, aunque la traducción continúa","Golgi modifica y distribuye proteínas procedentes de la vía secretora; no realiza la traducción."],
 ["mitocondria","cloroplasto","Un organelo de una célula muscular participa en la respiración aerobia","Una alteración de la cadena respiratoria reduce ATP en una célula muscular con nutrientes disponibles","En una célula muscular oxigenada, se reduce la producción de ATP asociada a la membrana interna de un organelo sin afectar directamente a la glucólisis","La mitocondria aporta ATP mediante respiración aerobia; el cloroplasto realiza fotosíntesis y la glucólisis puede continuar en el citosol aunque disminuya la producción mitocondrial de ATP."],
 ["cloroplasto","mitocondria","Un organelo de hoja transforma energía luminosa mediante fotosíntesis","En una célula de hoja, disminuye la fijación fotosintética de carbono mientras se conserva respiración","Un tejido de hoja iluminado incorpora carbono inorgánico y un tejido de raíz no lo hace; ambos mantienen respiración","El cloroplasto interviene en fotosíntesis; la respiración no demuestra presencia de cloroplastos."],
 ["pared celular vegetal","membrana plasmática","Una capa de celulosa exterior proporciona soporte a la célula vegetal","Una célula vegetal pierde soporte al degradarse su cubierta de celulosa, aunque conserva intercambio selectivo","La degradación selectiva de celulosa aumenta la deformación de una célula vegetal sin pérdida inicial de selectividad de membrana","La pared aporta soporte mecánico; la membrana regula selectivamente el intercambio."],
 ["membrana plasmática","pared celular vegetal","Una bicapa delimita la célula y regula el intercambio","Un canal de membrana cambia el paso de un ion sin alterar la cubierta rígida vegetal","Se modifica la permeabilidad a un soluto en una célula vegetal con pared de celulosa intacta; el efecto se atribuye a un canal de la bicapa","La membrana posee sistemas de transporte selectivo; la pared no es la principal barrera selectiva."],
 ["vacuola central vegetal","núcleo eucariota","Un compartimento grande con agua sostiene la presión de turgencia de una célula vegetal","Disminuye el agua de un compartimento vegetal y cae la turgencia sin pérdida de ADN","Un cambio osmótico reduce el volumen del compartimento acuoso central y la presión sobre la pared, sin alterar inicialmente el núcleo","La vacuola central almacena agua y contribuye a la turgencia; no aloja el genoma nuclear."],
 ["retículo endoplasmático rugoso","aparato de Golgi","En una célula secretora, membranas con ribosomas reciben polipéptidos durante su síntesis","Una proteína de secreción no entra al compartimento membranoso donde comienza su procesamiento, aunque otras proteínas se traducen","Una proteína destinada a secreción falla al entrar al lumen durante la traducción; el transporte posterior al Golgi no explica ese fallo inicial","El retículo rugoso interviene en entrada y procesamiento inicial de proteínas secretoras; Golgi actúa posteriormente."]
] as const;
const levels:Level[]=["principiante","intermedio","avanzado"];
const quotas={principiante:30,intermedio:50,avanzado:70};
function pairs(n:number){
 const used=Array(cases.length).fill(0),pool:number[][]=[];
 for(let a=0;a<cases.length;a++)for(let b=a+1;b<cases.length;b++)pool.push([a,b]);
 const result:number[][]=[];
 while(result.length<n){pool.sort((a,b)=>used[a[0]]+used[a[1]]-used[b[0]]-used[b[1]]||a[0]-b[0]||a[1]-b[1]);const p=pool.shift()!;p.forEach(i=>used[i]++);result.push(p);}
 return result;
}
export function cellR148Quiz(level:Level):ScienceItem[]{
 const stage=levels.indexOf(level);if(stage<0)throw Error("R148 level");
 const original=scienceM3Pool("Biología","Célula",level,"quiz"),designs=pairs(quotas[level]);
 if(original.length!==designs.length)throw Error("R148 quota");
 return original.map((q,i)=>{
  const [a,b]=designs[i].map(n=>cases[n]),left=a[2+stage],right=b[2+stage];
  const pair=(x:string,y:string)=>"A: "+x+" | B: "+y;
  const expected=pair(a[0],b[0]),raw=[expected,pair(a[1],b[0]),pair(a[0],b[1]),pair(a[1],b[1])];
  const options=raw.map((_,j)=>raw[(j+i+stage)%4]);
  return {...q,concept:a[0]+" / "+b[0],family:"cell-r148-"+stage+"-"+designs[i][0],
   operation:stage===0?"identificar-dos-casos":stage===1?"atribuir-dos-mecanismos":"discriminar-dos-inferencias",
   prompt:"Caso A: "+left+". Caso B: "+right+". ¿Qué interpretación explica cada caso, en ese orden?",
   expected,options,answerIndex:options.indexOf(expected),
   explanation:"Caso A: "+a[0]+". "+a[5]+" Caso B: "+b[0]+". "+b[5],
   formula:"Contrasta por separado la evidencia de A y B.",
   requiredEvidence:["interpretación A","interpretación B","descarte de las hipótesis rivales"]};
 });
}
