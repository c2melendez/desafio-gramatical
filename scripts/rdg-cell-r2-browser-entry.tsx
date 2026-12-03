// Candidate harness; never mounted in public navigation before RDG gates.
import {createRoot} from "react-dom/client";
import {CellReviewR2} from "../src/components/review/CellReviewR2";
createRoot(document.getElementById("app")!).render(<CellReviewR2 back={<a href="/">Volver a juegos</a>}/>);