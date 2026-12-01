import type {MathModel} from "./math-m1";
import {repairOperationR91Candidate,R91_IDS} from "./math-operations-r91-candidate";
// Supersede R91's repeated structures without changing historical R91 or the live pool.
const rules=[
  [
    "math-m2-aritmetica-operaciones-clasificar-avanzado-0",
    "(□+12)×7−(□−4)×5",
    "2×□+104",
    "2×□+64",
    "Distribuye ambos productos: 7×□+84−5×□+20=2×□+104.",
    "El signo exterior convierte −20 en +20; conservar −20 da una constante incorrecta."
  ],
  [
    "math-m2-aritmetica-operaciones-clasificar-avanzado-1",
    "6×(□−9)+3×(□+4)",
    "9×□−42",
    "9×□−66",
    "Distribuye: 6×□−54+3×□+12=9×□−42.",
    "Se restó el término positivo 12 en vez de sumarlo."
  ],
  [
    "math-m2-aritmetica-operaciones-clasificar-avanzado-2",
    "8×(□+15)−2×(4×□+9)",
    "102",
    "138",
    "Distribuye: 8×□+120−8×□−18=102; los términos variables se cancelan.",
    "Se sumó 18 en vez de restarlo al distribuir el signo exterior."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-0",
    "11×(5−□)+7×□",
    "55−4×□",
    "55+18×□",
    "El primer producto es 55−11×□; al añadir 7×□ queda 55−4×□.",
    "Se cambió −11×□ por +11×□ al distribuir."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-1",
    "13×(□−6)−[5×□−18]",
    "8×□−60",
    "8×□−96",
    "Quitar el corchete exige restar 5×□ y sumar 18; −78+18=−60.",
    "Se conservó el signo negativo de 18 dentro de una resta exterior."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-2",
    "(18×□−54)÷6+7",
    "3×□−2",
    "3×□−9",
    "Divide ambos términos del numerador entre 6: 3×□−9. Añade 7 y queda 3×□−2.",
    "Se omitió sumar 7 después de dividir."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-3",
    "19×□−76+7×□+28",
    "26×□−48",
    "26×(□−4)",
    "Reúne coeficientes 19+7 y constantes −76+28; queda 26×□−48.",
    "Los dos grupos no comparten □−4: el segundo contiene +28."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-4",
    "23×(□−5)+9×(5−□)",
    "14×(□−5)",
    "32×(□−5)",
    "Como 5−□=−(□−5), los factores exteriores se restan: 23−9=14.",
    "Se sumaron los factores sin invertir el signo del segundo grupo."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-5",
    "(12×□+36)÷3−(2×□+5)",
    "2×□+7",
    "2×□+17",
    "Divide el primer grupo: 4×□+12. Resta ambos términos del segundo: −2×□−5. Queda 2×□+7.",
    "Se sumó 5 en vez de restarlo al retirar el paréntesis."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-6",
    "−3×[2×(□−4)+5]",
    "−6×□+9",
    "−6×□−9",
    "El corchete es 2×□−8+5=2×□−3. Multiplicar por −3 deja −6×□+9.",
    "El producto de dos negativos es positivo, no negativo."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-7",
    "(□+4)×9−(□+4)×3+2×□",
    "8×□+24",
    "6×□+24",
    "Extrae 6×(□+4) de los dos productos y agrega 2×□; queda 8×□+24.",
    "Se omitió añadir el término 2×□ al resultado parcial."
  ],
  [
    "math-m3-aritmetica-operaciones-clasificar-avanzado-8",
    "5×(3×□−2)−[4×(□+7)−6]",
    "11×□−32",
    "11×□−44",
    "Expande 15×□−10−4×□−28+6; quedan 11×□−32.",
    "La resta del corchete cambia −6 a +6, no a −6."
  ]
] as const;
export const R123_IDS=[...R91_IDS];
const byId=new Map<string,typeof rules[number]>(rules.map(row=>[row[0],row]));
export function repairOperationR123Candidate(q:MathModel):MathModel{
 if(!R123_IDS.includes(q.id))return q;
 const prior=repairOperationR91Candidate(q),rule=byId.get(q.id);
 if(!rule)return prior;
 const [,left,right,wrong,proof,error]=rule;
 const at=prior.assertions.findIndex(a=>a.text.startsWith("En otro cálculo, la expresión ")&&a.text.includes(" equivale para todo entero □ a "));
 if(at<0)throw Error("R123 predecessor "+q.id);
 const old=prior.assertions[at],text="En otro cálculo, la expresión "+left+" equivale para todo entero □ a "+(old.truth?right:wrong)+".";
 const assertionExplanations={...prior.assertionExplanations};delete assertionExplanations[old.text];
 assertionExplanations[text]=proof+(old.truth?" La equivalencia se mantiene para cualquier entero.":" "+error+" Por tanto, la equivalencia propuesta es falsa.");
 return {...prior,assertions:prior.assertions.map((a,i)=>i===at?{text,truth:old.truth}:a),assertionExplanations};
}
