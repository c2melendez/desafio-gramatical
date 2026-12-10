import {createRoot} from "react-dom/client";
import {OperationsReviewR6} from "../src/components/review/OperationsReviewR6";
import {CellReviewR4} from "../src/components/review/CellReviewR4";
const Review=location.pathname==="/cell"?CellReviewR4:OperationsReviewR6;
createRoot(document.getElementById("app")!).render(<Review back={<a href="/">Volver a juegos</a>}/>);
