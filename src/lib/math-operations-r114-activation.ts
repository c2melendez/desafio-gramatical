import type {MathModel} from "./math-m1";
import {repairOperationR101Candidate} from "./math-operations-r101-candidate";
export const R114_SELECTION=[
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-17",
    "previous_sha256": "669398a2becaaefacbf6b0c9aedcc5255d42bed4cf19d4e470f2c4d6bdadb7ac",
    "candidate_sha256": "b13470bf8ae4b0fd4fd418f4002631ed1d4604e1d0d73744ebb45d1e2c695a8a",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-9",
    "previous_sha256": "dc315cabdcc417fab352b1d75c301c34aa359f5460745647ec312afb35868a2e",
    "candidate_sha256": "432da0c2638d4e7c3d90d5c2a50958e5a40cc83e8932242f34b4d0d1991acf9d",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-16",
    "previous_sha256": "7152c5e29a41902f4b488278185720dc93c6ecc178a6c1bf94345466349165d4",
    "candidate_sha256": "ff865c73239f642e2a80cb0bd5ecfb2f1ade7551edbed0acac02ab0230905df4",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-16",
    "previous_sha256": "eaaa02a5a58c76cf3ab18c5a2465c2278ba66a7cc5ecc6df6f57f1095780a908",
    "candidate_sha256": "2b53d6b387d5e64e2a13ab61aa1f3a5a3e9996851860d2960320ac4a90e2baeb",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-15",
    "previous_sha256": "0e863b5df98cae9a10b99e5d3c271a71e8c9f3e1ec1f11fdca5de37b01d8ddfd",
    "candidate_sha256": "287908a6d9c700e228d06ff0a9da59456a00a5a396dc0b9bef9b582acfa76cd7",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  }
] as const;
const ids=new Set<string>(R114_SELECTION.map(x=>x.id));
export function projectR114Activation(q:MathModel):MathModel{if(!ids.has(q.id))return q;const next=repairOperationR101Candidate(q);if(next===q)throw Error("R114 predecessor mismatch "+q.id);return next;}
