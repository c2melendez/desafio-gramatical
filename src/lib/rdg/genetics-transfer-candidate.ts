// Private GE-02 projection. R1 retains its eight published transfers.
import type {ReviewRoute} from "@/components/review/SharedReview";
import {GENETICS_REVIEW} from "./genetics-candidate";

export const GE_T9 = {
  "id": "GE-T9",
  "objectiveIds": [
    "GE-02"
  ],
  "title": "El registro incompleto",
  "prompt": "En un registro de 18 plantas diploides, 6 tienen genotipo NN y 7 tienen genotipo Nn. Las restantes tienen genotipo nn. ¿Cuántas copias del alelo n hay en las 18 plantas?",
  "options": [
    "12",
    "19",
    "17",
    "10"
  ],
  "answer": "17",
  "explanation": "Quedan 18 − 6 − 7 = 5 plantas nn. Cada una aporta dos copias de n y cada Nn aporta una. Las NN no aportan ninguna. En total hay 5 × 2 + 7 = 17 copias de n.",
  "errors": {
    "10": "Contaste solo las dos copias de cada planta nn. Las siete Nn también aportan una cada una.",
    "12": "Contaste las 12 plantas que tienen n. Cada planta nn aporta una segunda copia.",
    "19": "Contaste las copias de N mayúscula al sumar 6 × 2 + 7. Se pide n minúscula."
  }
};
export const GE_T9_PLAN = {
  prompt: GE_T9.prompt, solution: GE_T9.answer, objective_ids: GE_T9.objectiveIds,
  oracle: "De las 36 copias, 6 × 2 + 7 = 19 son N. Las otras 17 son n. Contar individuos con n produce 12, no la cantidad de copias."
};
export const GENETICS_TRANSFER_CANDIDATE:ReviewRoute = {
  ...GENETICS_REVIEW, transfer:[...GENETICS_REVIEW.transfer,GE_T9]
};
