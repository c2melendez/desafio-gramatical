// Candidate harness; never mounted in public navigation before RDG gates.
import {createRoot} from "react-dom/client";
import {CellReviewR2,CellReviewR3} from "../src/components/review/CellReviewR2";
declare const RDG_CELL_R3:boolean;
const Review=RDG_CELL_R3?CellReviewR3:CellReviewR2;
createRoot(document.getElementById("app")!).render(<Review back={<a href="/">Volver a juegos</a>}/>);