import type {MathModel} from "./math-m1";
// R79: isolated successors of the twelve R78 F=2 IDs. Do not attach
// to mathM3ActivePool before individual adjudication and new manifests.
// Each claim asks for an identity for every integer, not a numeric result.
type Row=[module:number,slot:number,left:string,right:string,truth:boolean,reason:string];
const rows:Row[]=[
 [2,0,"(□+4)×7−(□−3)×7","(4−3)×7",false,"Al extraer 7, se resta todo el segundo paréntesis: (□+4)−(□−3)=7; queda 49, no 7."],
 [2,1,"9×(□−2)−6×(□−2)","3×(□−2)",true,"El factor común completo es (□−2); la diferencia de coeficientes es 9−6=3."],
 [2,2,"(□+5)×8−(□+1)×8","4×8",true,"Ambos productos tienen factor 8; al restar los otros factores se cancelan las dos apariciones de □ y queda 5−1=4."],
 [3,0,"−5×(□−7)+5×□","35",true,"Distribuir −5 produce −5×□+35; el término +5×□ cancela únicamente el término opuesto."],
 [3,1,"4×(3−□)−12","−4×□",true,"La distributiva produce 12−4×□; la resta de 12 cancela el término constante, no el término con □."],
 [3,2,"−6×(□+2)+6×□","12",false,"El factor negativo multiplica ambos términos: −6×□−12; al cancelar los términos con □ permanece −12, no +12."],
 [3,3,"(□+2)×(□−3)+(□+4)×(□−3)","(2×□+6)×(□−3)",true,"El factor común es (□−3); sumar los otros factores da 2×□+6, aunque ambos contengan la incógnita."],
 [3,4,"7×(□−4)+2×(□−4)−3×(□−4)","6×(□−4)",true,"Se agrupa el mismo factor en los tres términos; los coeficientes se combinan con sus signos: 7+2−3=6."],
 [3,5,"(□+2)×(□−1)−(□+2)×(□+1)","0",false,"Los factores (□−1) y (□+1) no son iguales; su diferencia es −2, por lo que queda −2×(□+2). Por ejemplo, para □=0 queda −4."],
 [3,6,"5×(□−4)−3×(□+4)","2×□−32",true,"La resta del segundo producto afecta ambos términos: 5×□−20−3×□−12. Los términos constantes se suman como negativos."],
 [3,7,"(□+3)×(□−3)−□×□","−9",true,"Distribuir el primer producto produce □×□−3×□+3×□−9. Se cancelan los términos opuestos y después □×□."],
 [3,8,"8×(□−2)−5×(□+2)","3×(□−2)",false,"Los paréntesis son distintos: al distribuir queda 3×□−26, no 3×□−6. Para □=0 los valores son −26 y −6."]
];
const table=new Map(rows.map(row=>["math-m"+row[0]+"-aritmetica-operaciones-clasificar-avanzado-"+row[1],row]));
export const R79_IDS=[...table.keys()];
export function repairOperationR79Candidate(q:MathModel):MathModel{
 const row=table.get(q.id);if(!row)return q;
 if(q.mode!=="clasificar"||q.level!=="avanzado"||q.subtopic!=="Operaciones")throw Error("R79 scope "+q.id);
 const index=q.assertions.findIndex(a=>a.text.startsWith("En otro cálculo, la expresión "));
 if(index<0||q.assertions.filter(a=>a.text.startsWith("En otro cálculo, la expresión ")).length!==1)throw Error("R79 predecessor "+q.id);
 const [, ,left,right,truth,reason]=row,old=q.assertions[index];
 if(old.truth!==truth)throw Error("R79 truth distribution "+q.id);
 const text="En otro cálculo, la expresión "+left+" es equivalente a "+right+" para todo entero □.";
 const assertionExplanations={...q.assertionExplanations};delete assertionExplanations[old.text];assertionExplanations[text]=reason;
 return {...q,assertions:q.assertions.map((a,i)=>i===index?{text,truth}:a),assertionExplanations};
}
