// Navigation availability belongs to the shared selector, not the frozen Operations lesson.
import {supportsReview as supportsOperations} from "./operations";

export function supportsReview(area:string,topic:string,subtopic:string){
 return supportsOperations(area,topic,subtopic)||
  (area==="espanol"&&topic==="Comprensión lectora"&&subtopic==="Idea principal");
}
