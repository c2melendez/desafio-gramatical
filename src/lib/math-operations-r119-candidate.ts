import type {MathModel} from "./math-m1";
type Pair=[number,string];type Design={id:string;expression:string;family:string;value:number;step:number;label:string;solution:string;wrong:Pair[];mid:Pair[]};
const designs:Design[]=[
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-0",
    "expression": "(□+7)×6−(□−2)×4 = 80",
    "family": "r119-diferencia-productos-misma-incognita",
    "value": 15,
    "step": 50,
    "label": "Después de distribuir, ¿cuánto vale el término constante del lado izquierdo?",
    "solution": "Distribuye ambos productos: 6×□+42−4×□+8=80. Agrupa: 2×□+50=80. Resta 50 y divide por 2: □=15. Comprueba 22×6−13×4=80.",
    "wrong": [
      [
        23,
        "Se trató −(□−2)×4 como −4×□−8, obteniendo constante 34."
      ],
      [
        5,
        "Se dividió 80−50 entre 6, sin reunir los términos con □."
      ],
      [
        30,
        "Se omitió dividir la diferencia 80−50 entre 2."
      ]
    ],
    "mid": [
      [
        34,
        "Se aplicó mal el signo exterior al −2 del segundo grupo."
      ],
      [
        42,
        "Se omitió el término constante del segundo producto."
      ],
      [
        8,
        "Se omitió el término constante del primer producto."
      ]
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-8",
    "expression": "84−4×(□+3) = 2×(□−6)+18",
    "family": "r119-sustraendo-frente-producto-dos-miembros",
    "value": 11,
    "step": 6,
    "label": "Después de distribuir, ¿cuánto vale el término constante del lado derecho?",
    "solution": "El izquierdo es 72−4×□ y el derecho es 2×□+6. Reúne los términos con □: 66=6×□. Divide entre 6: □=11. Comprueba 84−4×14=28 y 2×5+18=28.",
    "wrong": [
      [
        7,
        "Se convirtió −6 en +6 al distribuir el lado derecho: queda constante 30 y □=7."
      ],
      [
        33,
        "Se usó 4−2 en vez de 4+2 al reunir los términos con □."
      ],
      [
        66,
        "Se omitió dividir la diferencia de constantes entre 6."
      ]
    ],
    "mid": [
      [
        30,
        "Se sumó 2×6 a 18 en vez de restarlo."
      ],
      [
        -12,
        "Se omitió el sumando 18."
      ],
      [
        18,
        "Se omitió el término constante −12 del producto."
      ]
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-1",
    "expression": "(□−9)×(14−8) = 4×(□+2)+22",
    "family": "r119-factor-agrupado-y-comparar-coeficientes",
    "value": 42,
    "step": 2,
    "label": "Al llevar los términos con □ al lado izquierdo, ¿qué coeficiente los multiplica?",
    "solution": "14−8=6. Distribuye: 6×□−54=4×□+8+22. Resta 4×□ a ambos miembros y suma 54: 2×□=84. Divide entre 2: □=42. Comprueba 33×6=198 y 4×44+22=198.",
    "wrong": [
      [
        -12,
        "Se restó 54 al lado derecho en vez de recuperarlo: (30−54)÷2."
      ],
      [
        84,
        "Se omitió dividir por el coeficiente 2."
      ],
      [
        14,
        "Se dividió 84 entre 6 sin descontar el coeficiente 4 del otro miembro."
      ]
    ],
    "mid": [
      [
        10,
        "Se sumaron los coeficientes 6 y 4 en vez de restarlos."
      ],
      [
        -2,
        "Se invirtió el orden 6−4."
      ],
      [
        6,
        "Se omitió trasladar el término 4×□."
      ]
    ]
  }
];
export const R119_IDS=designs.map(d=>d.id);
const byId=new Map(designs.map(d=>[d.id,d]));
function choices(key:number,wrong:Pair[],seed:number){const list=[String(key),...wrong.map(([v])=>String(v))];if(new Set(list).size!==4)throw Error("R119 repeated distractors");const shift=seed%4,ordered=[...list.slice(shift),...list.slice(0,shift)];return {choices:ordered,answerIndex:ordered.indexOf(String(key)),reasons:Object.fromEntries(wrong.map(([v,s])=>[String(v),s]))};}
export function repairOperationR119Candidate(q:MathModel):MathModel{
 const d=byId.get(q.id);if(!d)return q;
 if(q.level!=="avanzado"||q.subtopic!=="Operaciones"||q.mode==="clasificar")throw Error("R119 predecessor "+q.id);
 const final=choices(d.value,d.wrong,q.seed),mid=choices(d.step,d.mid,q.seed+1);
 const assertions=[{text:"El valor solicitado es "+d.value+".",truth:true},{text:"El valor solicitado es "+d.wrong[0][0]+".",truth:false},{text:"El valor del primer paso es "+d.mid[0][0]+".",truth:false}];
 return {...q,prompt:"Completa "+d.expression+". El mismo entero sustituye ambos cuadros. ¿Cuál es?",expected:String(d.value),explanation:d.solution,formula:d.expression+"; □="+d.value,oracle:{kind:"Operaciones-R119-candidate",inputs:[R119_IDS.indexOf(q.id)],answer:{n:d.value,d:1},intermediate:{n:d.step,d:1}},options:final.choices,answerIndex:final.answerIndex,optionExplanations:final.reasons,stepOptionExplanations:mid.reasons,steps:[{label:d.label,choices:mid.choices,answerIndex:mid.answerIndex},{label:"Resultado final",choices:final.choices,answerIndex:final.answerIndex}],assertions,assertionExplanations:{[assertions[0].text]:d.solution,[assertions[1].text]:final.reasons[String(d.wrong[0][0])]+" "+d.solution,[assertions[2].text]:mid.reasons[String(d.mid[0][0])]+" "+d.solution},operation:d.family,family:d.family,modeOperation:"resolver-transferencia-avanzada-r119",requiredEvidence:["interpretar-igualdad-dos-miembros","distribuir-y-conservar-signos","reunir-terminos","comprobar-igualdad-original"]};
}
