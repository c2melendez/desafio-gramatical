// Candidate-only; not a public route.
import {createRoot} from "react-dom/client";
import {OperationsReviewR5} from "../src/components/review/OperationsReviewR5";
createRoot(document.getElementById("app")!).render(<OperationsReviewR5 back={<a href="/">Volver a juegos</a>}/>);
