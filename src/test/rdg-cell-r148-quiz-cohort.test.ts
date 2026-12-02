import {expect,it} from "vitest";
import {createHash} from "node:crypto";
import {cellR148Quiz} from "@/lib/science-cell-r148-quiz-candidate";
import {scienceM3Pool} from "@/lib/science-m3";
import {SCIENCE_LEVELS,type ScienceItem} from "@/lib/science-m1";

// Independent visible-evidence rules; no generator data, expected answer or option index is used to infer a key.
// A rule is restricted to an explicitly authored case. Unknown or ambiguous cases fail closed.
const rules:[RegExp,string,string][]=[
 [/^(Una partícula tiene cubierta proteica|Una partícula no sintetiza proteínas|Un agente se multiplica solo dentro de células)/,"entidad acelular","CE-01"],
 [/^(Se observa una célula que se divide|En una muestra cerrada se registra por vídeo|El seguimiento de linajes permite vincular)/,"células a partir de células preexistentes","CE-01"],
 [/^(Una levadura unicelular realiza|Un organismo de una sola célula mantiene|Se separa una célula unicelular viable)/,"unidad estructural y funcional","CE-01"],
 [/^(Se comparan una bacteria y una célula animal típica|Dos modelos tienen ADN y ribosomas|Un criterio de clasificación debe conservar)/,"componentes celulares compartidos","CE-02"],
 [/^(Una bacteria tiene ADN en una región|Una célula bacteriana contiene ADN en nucleoide|Se observa división de una bacteria)/,"organización procariota","CE-02"],
 [/^(Una envoltura rodea el compartimento|Una sonda de ADN nuclear se concentra|La fracción aislada contiene cromosomas)/,"núcleo eucariota","CE-02"],
 [/^(Una estructura lee ARN mensajero|Un inhibidor impide formar nuevas cadenas|Una prueba distingue la traducción)/,"ribosoma","CE-03"],
 [/^(Un conjunto de sacos membranosos modifica|Las proteínas se sintetizan, pero no se clasifican|Un marcador muestra proteínas que llegan desde el retículo)/,"aparato de Golgi","CE-03"],
 [/^(Un organelo de una célula muscular|Una alteración de la cadena respiratoria|En una célula muscular oxigenada)/,"mitocondria","CE-03"],
 [/^(Un organelo de hoja transforma|En una célula de hoja, disminuye|Un tejido de hoja iluminado incorpora)/,"cloroplasto","CE-04"],
 [/^(Una capa de celulosa exterior|Una célula vegetal pierde soporte|La degradación selectiva de celulosa)/,"pared celular vegetal","CE-04"],
 [/^(Una bicapa delimita la célula|Un canal de membrana cambia|Se modifica la permeabilidad a un soluto)/,"membrana plasmática","CE-03"],
 [/^(Un compartimento grande con agua|Disminuye el agua de un compartimento vegetal|Un cambio osmótico reduce el volumen)/,"vacuola central vegetal","CE-04"],
 [/^(En una célula secretora, membranas|Una proteína de secreción no entra|Una proteína destinada a secreción falla)/,"retículo endoplasmático rugoso","CE-03"]
];
function assess(q:ScienceItem){
 const m=/^Caso A: (.+)\. Caso B: (.+)\. ¿Qué interpretación explica cada caso, en ese orden\?$/.exec(q.prompt);
 if(!m||q.mode!=="quiz"||q.subtopic!=="Célula")throw Error("scope/stimulus");
 const decisions=m.slice(1).map(s=>{const matches=rules.filter(([r])=>r.test(s));if(matches.length!==1)throw Error("unsupported observation");return {visible:s,answer:matches[0][1],objective:matches[0][2]};});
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
 expect(()=>assess({...q,explanation:"Incorrecto."})).toThrow();
});
