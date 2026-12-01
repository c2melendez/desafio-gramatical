import type {MathModel} from "./math-m1";
// Explicit successors for nine F=2 cases and three causal-feedback defects.
// Not wired into production: preserve predecessor and historical receipts until re-adjudication.
type Rule={left:string;right:string;wrong:string;proof:string;error:string};
const rules:Record<string,Rule>={
 "math-m2-aritmetica-operaciones-clasificar-avanzado-0":{left:"(□+12)×7−(□−4)×7",right:"16×7",wrong:"8×7",proof:"Al extraer 7, queda (□+12)−(□−4)=16; los términos con □ se cancelan.",error:"La resta exterior convierte −4 en +4; 12−4 no es la diferencia correcta."},
 "math-m2-aritmetica-operaciones-clasificar-avanzado-1":{left:"(□−9)×6−(□+3)×6",right:"−12×6",wrong:"−6×6",proof:"Extrae 6 y distribuye el menos: □−9−□−3=−12.",error:"Se cambió la resta de +3 por una suma."},
 "math-m2-aritmetica-operaciones-clasificar-avanzado-2":{left:"(□+15)×8−(□+2)×8",right:"13×8",wrong:"17×8",proof:"El factor 8 multiplica a la diferencia completa; □+15−□−2=13.",error:"Se sumaron 15 y 2 en vez de restar el segundo término."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-0":{left:"11×(□−5)−11×□",right:"−55",wrong:"55",proof:"Distribuye 11×□−55−11×□; solo se cancelan los productos idénticos y opuestos.",error:"El término no cancelado conserva el signo negativo."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-1":{left:"13×(□−6)−13×□",right:"−78",wrong:"78",proof:"La expansión es 13×□−78−13×□; queda −78.",error:"No se puede cambiar el signo de −78 al cancelar los términos con □."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-2":{left:"17×(□−8)−17×□",right:"−136",wrong:"136",proof:"La distributividad deja 17×□−136−17×□=−136.",error:"Cancelar los productos con □ no vuelve positivo el término restante."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-3":{left:"19×□−19×4+7×□−7×4",right:"26×(□−4)",wrong:"12×(□−4)",proof:"Agrupa 19×(□−4)+7×(□−4); el factor común se multiplica por 19+7=26.",error:"Los grupos se suman; restar 19−7 altera el coeficiente y el término constante."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-4":{left:"23×□−23×5+9×□−9×5",right:"32×(□−5)",wrong:"14×(□−5)",proof:"Los dos grupos comparten □−5; sus factores exteriores se suman: 23+9=32.",error:"Restar 23−9 confunde el signo entre los grupos."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-5":{left:"29×□−29×6+11×□−11×6",right:"40×(□−6)",wrong:"18×(□−6)",proof:"Extrae □−6 de ambos grupos; (29+11)×(□−6)=40×(□−6).",error:"Los factores exteriores se suman, no se restan."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-6":{left:"31×(□−3)−5×(□+3)",right:"26×□−108",wrong:"26×(□−3)",proof:"Distribuye 31×□−93−5×□−15=26×□−108; los dos grupos originales no son iguales.",error:"Extraer □−3 como factor común ignora que el segundo grupo contiene □+3."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-7":{left:"37×(□−4)−7×(□+4)",right:"30×□−176",wrong:"30×(□−4)",proof:"Distribuye ambos grupos: 37×□−148−7×□−28=30×□−176.",error:"No se puede cancelar ni extraer un grupo que no está presente en el segundo producto."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-8":{left:"41×(□−5)−9×(□+5)",right:"32×□−250",wrong:"32×(□−5)",proof:"La resta exterior afecta ambos términos del segundo grupo: 41×□−205−9×□−45=32×□−250.",error:"Los grupos □−5 y □+5 son distintos; el supuesto factor común cambia el término constante."}
};
const feedback:Record<string,Record<string,string>>={
 "math-m3-aritmetica-operaciones-clasificar-intermedio-2":{"El resultado correcto es 312.":"312=24×13: se mantuvieron las 24 cajas iniciales y se omitió retirar cinco. Quedan 24−5=19 cajas de 11+2=13 piezas; 19×13=247."},
 "math-m2-aritmetica-operaciones-clasificar-avanzado-3":{"El valor correcto del paso «Resuelve el paréntesis interior» es 16.":"16=13+3: se sustituyó la resta por suma. El paréntesis 13−3 vale 10; el producto posterior es 4×10=40."},
 "math-m3-aritmetica-operaciones-clasificar-avanzado-9":{"El resultado solicitado es 34.":"34=10+21+3: se sumó √49×3 en lugar de restarlo. √49=7, 7×3=21, (12−3)÷3=3; 10−21+3=−8.","El valor correcto del paso «Calcula el producto de la raíz principal por el factor» es -21.":"El producto pedido es √49×3=7×3=21. −21 es el término con la resta exterior incorporada; el paso solicita solo el producto, no su signo en la expresión completa."}
};
export const R91_IDS=[...Object.keys(rules),...Object.keys(feedback)];
export function repairOperationR91Candidate(q:MathModel):MathModel{
 const rule=rules[q.id],fix=feedback[q.id];if(!rule&&!fix)return q;
 if(q.mode!=="clasificar"||q.subtopic!=="Operaciones"||q.assertions.length!==3)throw Error("R91 scope "+q.id);
 const explanations={...q.assertionExplanations};
 if(fix){for(const [claim,reason] of Object.entries(fix)){if(!q.assertions.some(a=>a.text===claim&&!a.truth)||!explanations[claim])throw Error("R91 feedback predecessor "+q.id);explanations[claim]=reason;}return {...q,assertionExplanations:explanations};}
 const at=q.assertions.findIndex(a=>a.text.startsWith("En otro cálculo, la expresión ")&&a.text.includes(" vale "));
 if(at<0)throw Error("R91 transfer predecessor "+q.id);
 const old=q.assertions[at],right=old.truth?rule.right:rule.wrong,claim="En otro cálculo, la expresión "+rule.left+" equivale para todo entero □ a "+right+".";
 delete explanations[old.text];explanations[claim]=rule.proof+(old.truth?" La equivalencia es válida para cualquier entero.":" "+rule.error+" La equivalencia propuesta es falsa.");
 return {...q,assertions:q.assertions.map((a,i)=>i===at?{text:claim,truth:old.truth}:a),assertionExplanations:explanations,requiredEvidence:[...new Set([...q.requiredEvidence??[],"justificar-equivalencia-universal","distribuir-y-conservar-signos"])]};
}
