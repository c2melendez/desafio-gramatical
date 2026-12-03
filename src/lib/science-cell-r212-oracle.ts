// Independent successor oracle: translate only exact reviewed observations into
// the historical disciplinary dictionary. No import from the repair generator.
import type {ScienceItem} from "./science-m1";
import {assessCellConstruction} from "./science-cell-r175-oracles";
const equivalences=new Map<string,readonly [string,string]>([
 ["Una doble envoltura separa los cromosomas del resto del interior; se rompe esa envoltura mientras la membrana plasmática permanece intacta",["Una doble envoltura delimita cromosomas nucleares; se rompe esa envoltura mientras la membrana plasmática permanece intacta","La ruptura afecta la envoltura del compartimento cromosómico, no la frontera de la célula."]],
 ["Una sustancia disipa el gradiente de protones a través de la membrana interna plegada del organelo respiratorio",["Una sustancia disipa el gradiente de protones de la membrana interna mitocondrial","El gradiente de la membrana interna respiratoria corresponde a la contribución mitocondrial de ATP."]],
 ["Se bloquea el canal que permite el ingreso de cadenas secretoras al lumen del compartimento membranoso asociado a ribosomas",["Se bloquea el canal que permite el ingreso de cadenas secretoras al retículo","La entrada al lumen asociado a ribosomas corresponde al retículo rugoso, no a clasificación posterior."]],
 ["Se rompe selectivamente la doble envoltura que separa los cromosomas del citosol",["Se rompe selectivamente la envoltura del compartimento cromosómico nuclear","La doble envoltura separa cromosomas del citosol."]],
 ["La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del compartimento membranoso donde comienza su procesamiento",["La traducción citosólica permanece intacta pero las cadenas con señal de secreción no entran al lumen del retículo","Se conserva traducción y falla la entrada inicial al compartimento secretor."]],
 ["Tras aumentar la concentración de solutos externos, se reduce el volumen del gran compartimento acuoso central y la presión sobre la pared que sigue intacta",["Tras aumentar la concentración de solutos externos, se reduce el volumen vacuolar y la presión sobre la pared que sigue intacta","El compartimento acuoso central contribuye a turgencia; la pared permanece intacta."]],
 ["En un modelo se altera la doble envoltura que separa los cromosomas del citosol mientras membrana plasmática y enzimas citosólicas permanecen funcionales",["En un modelo se altera la envoltura nuclear mientras membrana plasmática y enzimas citosólicas permanecen funcionales","La alteración de la frontera nuclear es distinta de la frontera plasmática."]],
 ["En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente de protones de la membrana interna del organelo respiratorio mientras continúa la glucólisis",["En células de músculo con oxígeno y nutrientes, se disipa selectivamente el gradiente mitocondrial mientras continúa la glucólisis","El gradiente respiratorio se altera pero persiste otra vía de obtención de ATP."]],
 ["Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas situadas fuera del compartimento cromosómico",["Una fracción eucariota sin núcleos intactos conserva enzimas solubles y estructuras membranosas citoplasmáticas","La región extranuclear comprende citosol y estructuras membranosas."]]
]);
export function assessCellR212Successor(q:ScienceItem){
 const m=/^Registro A: (.+)\. Registro B: (.+)\. Construye dos conclusiones independientes\.$/.exec(q.prompt);
 if(!m)throw Error("unsupported successor stimulus");
 const equivalence=equivalences.get(m[1]);
 const canonical=equivalence?{...q,prompt:"Registro A: "+equivalence[0]+". Registro B: "+m[2]+". Construye dos conclusiones independientes."}:q;
 const result=assessCellConstruction(canonical);
 return {...result,stimuli:[m[1],m[2]],equivalence:equivalence?{canonical:equivalence[0],reason:equivalence[1]}:null};
}
