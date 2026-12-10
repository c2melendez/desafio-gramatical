// R173 candidate-only overlay. Historical and live pools are untouched.
import type {MathModel} from './math-m1';
const classifications=[
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-principiante-6",
    "hash": "c8250f3e80f4f9a3953bbb6c50afc2daebd405638ff019398a55387b8070a029",
    "primary": {
      "text": "El resultado solicitado es 24.",
      "truth": false
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión −11 × 4 + 9 vale -35.",
        "truth": true,
        "reason": "El producto negativo es −44; al sumar 9 se obtiene −35."
      },
      {
        "text": "En otro cálculo, la expresión −9 × 6 + 7 vale 61.",
        "truth": false,
        "reason": "El producto es −54; al sumar 7 da −47, no 61. Se perdió el signo negativo."
      }
    ],
    "primaryReason": "Se perdió el signo negativo del producto. El resultado correcto es -18."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-principiante-7",
    "hash": "c3312ffef2873f48d4fc3f7108327cbac94ebe21135463add77e3bb1e7c72e74",
    "primary": {
      "text": "El resultado solicitado es -56.",
      "truth": false
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión −13 × 5 + 8 vale 73.",
        "truth": false,
        "reason": "El producto es −65; al sumar 8 da −57. 73 pierde el signo del producto."
      },
      {
        "text": "En otro cálculo, la expresión −12 × 7 + 10 vale -74.",
        "truth": true,
        "reason": "Multiplica −12 por 7: −84; suma 10 y resulta −74."
      }
    ],
    "primaryReason": "Se agrupó una suma sin paréntesis. El resultado correcto es -29."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-principiante-8",
    "hash": "c236127d5c702a0afd13813858ce08295fae4d6d14db1d475cd7393f92aa40c0",
    "primary": {
      "text": "El resultado solicitado es 15.",
      "truth": false
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión (37 − 37) ÷ 5 + 6 vale 6.",
        "truth": true,
        "reason": "La diferencia es cero; el divisor 5 es no nulo; 0+6=6."
      },
      {
        "text": "En otro cálculo, la expresión (42 − 42) ÷ 7 + 3 vale 9.",
        "truth": false,
        "reason": "El numerador vale cero; 0÷7+3=3. El 9 omite la resta del numerador."
      }
    ],
    "primaryReason": "Se omitió la resta del numerador. El resultado correcto es 8."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-principiante-9",
    "hash": "f9bc7537242ea8a0cb69cca712233c051b7127d12d72c4aeb95aa06d63f7ab34",
    "primary": {
      "text": "El resultado solicitado es 17.",
      "truth": false
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión (45 − 45) ÷ 9 + 11 vale 16.",
        "truth": false,
        "reason": "La diferencia es cero; 0÷9+11=11. El 16 omite la resta agrupada."
      },
      {
        "text": "En otro cálculo, la expresión (56 − 56) ÷ 8 + 13 vale 13.",
        "truth": true,
        "reason": "Cero dividido entre 8 es cero; al sumar 13 resulta 13."
      }
    ],
    "primaryReason": "Se omitió la resta del numerador. El resultado correcto es 9."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-avanzado-10",
    "hash": "0367c3653870e0e130c27e055e2f2dea76b71734275008e5ecb6045c5d55a83a",
    "primary": {
      "text": "El resultado solicitado es -4.",
      "truth": false
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión (√169 − 4) × (7 + √64) − 6 vale 129.",
        "truth": true,
        "reason": "Las raíces principales son 13 y 8; los grupos valen 9 y 15; 135−6=129."
      },
      {
        "text": "En otro cálculo, la expresión (√196 − 5) × (9 + √49) − 2 vale 16.",
        "truth": false,
        "reason": "Las raíces principales son 14 y 7; 9×16−2=142. El 16 correspondería a elegir erróneamente −7 como segunda raíz: 9×2−2."
      }
    ],
    "primaryReason": "Se eligió la raíz negativa del segundo radical. El resultado correcto es 92."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-avanzado-14",
    "hash": "5abaa6bcf28766bfd0ede20eb68f4eee39dedda93a467fbcc290a0af5d51f535",
    "primary": {
      "text": "El resultado solicitado es 117.",
      "truth": true
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión 17 × (14 + 5) − 17 × (14 − 3) vale 136.",
        "truth": true,
        "reason": "Por distributiva, se cancelan los dos productos 17×14; queda 17×(5+3)=136."
      },
      {
        "text": "En otro cálculo, la expresión 19 × (12 + 4) − 19 × (12 − 7) vale -57.",
        "truth": false,
        "reason": "La resta exterior cambia el signo de −7; queda 19×(4+7)=209, no 19×(4−7)."
      }
    ],
    "primaryReason": "El producto izquierdo vale 117 y el derecho 234. Para conservar la igualdad, el número faltante es su diferencia: 13×(15+3)−13×(15−6)=117. Comprueba sumándolo al producto izquierdo."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-avanzado-15",
    "hash": "f79bef2af9bcd7b25d1170da227b1f41532d4b0f5ac60a5fa3b59d77a5345f22",
    "primary": {
      "text": "El resultado solicitado es 52.",
      "truth": true
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión 23 × (11 + 8) − 23 × 11 vale 184.",
        "truth": true,
        "reason": "Se cancela 23×11 y queda 23×8=184."
      },
      {
        "text": "En otro cálculo, la expresión (21 × (17 + 12) − 21 × 17) ÷ 7 vale 609.",
        "truth": false,
        "reason": "Se cancela 21×17, queda 252 y se divide entre 7: 36. El 609 es el primer producto antes de cancelar y dividir."
      }
    ],
    "primaryReason": "Al distribuir se cancelan los productos 13×16. Queda 13×16=208. Como 4×□ debe valer 208, divide por 4: 52."
  },
  {
    "id": "math-m2-aritmetica-operaciones-clasificar-avanzado-17",
    "hash": "66d01b85387c7a2aacbbb4caaffcf2eddb8743a7e9656a73967efb8f685019c6",
    "primary": {
      "text": "El resultado solicitado es 90.",
      "truth": true
    },
    "alternatives": [
      {
        "text": "En otro cálculo, la expresión (25 × (19 + 18) − 25 × 19) ÷ 5 vale 90.",
        "truth": true,
        "reason": "La diferencia de los productos es 25×18=450; el cociente por 5 vale 90."
      },
      {
        "text": "En otro cálculo, la expresión (27 × (13 + 16) − 27 × 13) ÷ 9 vale 87.",
        "truth": false,
        "reason": "La diferencia queda en 27×16=432; 432÷9=48. El 87 omite restar el segundo producto."
      }
    ],
    "primaryReason": "Al distribuir se cancelan los productos 15×18. Queda 15×24=360. Como 4×□ debe valer 360, divide por 4: 90."
  }
] as const;
const constructions=[
  {
    "id": "math-m1-aritmetica-operaciones-construir-principiante-1",
    "hash": "5828a99b7d49c91cf5d669f5a4ae46d59c4e474229dddfd32798537c56a94eb0",
    "old": "4",
    "replacement": "16",
    "reasons": {
      "8": "Se omitió el segundo sumando: 8. La suma correcta es 8+4=12.",
      "16": "Se incorporó el factor exterior a la suma del paréntesis: 8+4+4=16. Primero debe calcularse 8+4=12.",
      "32": "Se multiplicaron los sumandos dentro del paréntesis: 8×4=32; la suma pedida es 12."
    }
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-principiante-3",
    "hash": "35ea214952abd01bba37d00959fb4c6c266e6c6fc9bfde63a71660b5dae2c71b",
    "old": "10",
    "replacement": "27",
    "reasons": {
      "0": "Se restaron los sumandos: 10−10=0; la suma vale 20.",
      "27": "Se incorporó el factor exterior a la suma: 10+10+7=27. El paréntesis vale 20.",
      "100": "Se multiplicaron los sumandos: 10×10=100; la suma vale 20."
    }
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-intermedio-2",
    "hash": "b9274137ebbb5d9765fe645928b8ec1dcdf3c1442149b955a91040467454fcfb",
    "old": "10",
    "replacement": "36",
    "reasons": {
      "20": "Se omitió el segundo sumando modificado: 20; la suma vale 30.",
      "36": "Se incorporó el factor exterior modificado a la suma: 20+10+6=36. La suma modificada correcta es 30.",
      "200": "Se multiplicaron los sumandos modificados: 20×10=200; su suma vale 30."
    }
  }
] as const;
export const R173_PREDECESSORS=Object.fromEntries([...classifications,...constructions].map(x=>[x.id,x.hash]));
export function repairOperationR173Candidate(q:MathModel):MathModel{
 const c=classifications.find(x=>x.id===q.id);
 if(c){
  if(q.mode!=='clasificar'||!q.assertions.some(a=>a.text===c.primary.text&&a.truth===c.primary.truth))throw Error('R173 unexpected predecessor '+q.id);
  const raw=[c.primary,...c.alternatives.map(({text,truth})=>({text,truth}))];
  const shift=q.seed%3,assertions=[...raw.slice(shift),...raw.slice(0,shift)];
  return {...q,assertions,assertionExplanations:Object.fromEntries([[c.primary.text,c.primaryReason],...c.alternatives.map(a=>[a.text,a.reason])]),modeOperation:'contrastar-tres-decisiones-distintas'};
 }
 const b=constructions.find(x=>x.id===q.id);
 if(!b)return q;
 if(q.mode!=='construir'||!q.steps[0].choices.includes(b.old)||q.steps[0].choices[q.steps[0].answerIndex]===b.old)throw Error('R173 unexpected predecessor '+q.id);
 const steps=[{...q.steps[0],choices:q.steps[0].choices.map(v=>v===b.old?b.replacement:v)},...q.steps.slice(1)];
 return {...q,steps,stepOptionExplanations:{...b.reasons}};
}
