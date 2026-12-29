import {amsSurface} from "./scripts/adm92-build.mjs";
import {admPresentation} from "./scripts/adm92-pages.mjs";
// Static teacher-review build: no server hydration or server runtime.
import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

// Enforce the §9.2 scientific/math rendering sweep in the real Pages build.
execFileSync("bun", ["scripts/adm92-arithmetic.mjs"], { encoding: "utf8", stdio: "inherit" });

// Same native projectors used by M4 and the individual candidate tests.
// Keep review candidates separate from the selected native reading bank.
const candidateBatch = execFileSync("bun", ["-e", `
import {freezeReadingPreview} from "./qa/certification/rdg/reading-composition-review.mjs";
import {projectPriceRepairs} from "./qa/certification/rdg/proportions-price-repairs.mjs";
import {project as vocabularyProjection} from "./qa/certification/rdg/vocabulary-r236.mjs";
import {readFileSync} from "node:fs";
import {basicMainIdeaChoiceCandidates} from "./src/lib/main-idea-basic-choice-repair.ts";
import {intermediateMainIdeaChoiceCandidates} from "./src/lib/main-idea-intermediate-choice-repair.ts";
import {advancedMainIdeaChoiceCandidates} from "./src/lib/main-idea-advanced-choice-repair.ts";
import {projectFractionFeedback} from "./qa/certification/rdg/fractions-game-candidates.mjs";
import {verifyFractionLinks} from "./qa/certification/rdg/fractions-game-review.mjs";
const reviewed=projectFractionFeedback();
verifyFractionLinks(reviewed);
const inventory=reviewed.map(({id,previous_hash,candidate_hash,objective,lesson,transfer})=>[id,previous_hash,candidate_hash,objective,lesson,transfer]);
if(reviewed.length!==450||new Set(reviewed.map(r=>r.id)).size!==450||
 reviewed.some(r=>r.status!=="REVIEW"||r.model.subtopic!=="Fracciones")||
 createHash("sha256").update(JSON.stringify(inventory)).digest("hex")!=="c91162e3e70f08e19be1fd45b303791f4a763731a219a263f375063d16e459dc")throw Error("Fraction preview drift");
import {reviewedFractions} from "./qa/certification/rdg/fractions-selection.mjs";
const fractions=reviewedFractions(reviewed,indexEvidence);
import {reviewedPercentages} from "./qa/certification/rdg/percentages-selection.mjs";
const percentages=reviewedPercentages(indexEvidence);
// The native projector pins all 450 predecessors, including the 15 R244 witnesses.
const prices=projectPriceRepairs();
if(prices.length!==450||prices.some(r=>r.status!=="REVIEW"||r.model.subtopic!=="Proporciones"||r.id!==r.model.id))
 throw Error("Proportions preview drift");
import {reviewedProportions} from "./qa/certification/rdg/proportions-selection.mjs";
import {indexEvidence} from "./qa/certification/rdg/incremental-index.mjs";
const proportions=reviewedProportions(prices,indexEvidence);
const ideaModels=[...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
// Siete Quiz de base en REVIEW, separados de las composiciones.
const snapshot=JSON.parse(readFileSync("qa/certification/rdg/evidence/ESPANOL-01-Vocabulario-R236.json","utf8"));
const expected=snapshot.records.filter(r=>r.id.endsWith("--quiz"));
const quiz=vocabularyProjection().filter(r=>r.id.endsWith("--quiz"));
if(snapshot.active!==false||snapshot.authority!=="REVIEW_NO_PASS"||expected.length!==7||
   !quiz.every((r,i)=>r.id===expected[i].id&&r.candidate_sha256===expected[i].candidate_sha256&&
     expected[i].semantic_status==="REVIEW"&&expected[i].active===false))throw Error("Vocabulary preview drift");
const {idea,vocabulary}=freezeReadingPreview(ideaModels,quiz.map(r=>r.candidate));
if(idea.length!==36||vocabulary.length!==7||new Set([...percentages,...fractions,...proportions,...idea,...vocabulary].map(r=>r.id)).size!==1393)throw Error("Candidate batch drift");
import {readingPool} from "./src/lib/reading.ts";
import {createHash} from "node:crypto";
const selected=[240,241].flatMap(r=>JSON.parse(readFileSync("qa/certification/rdg/selections/ESPANOL-01-Vocabulario-R"+r+".json","utf8")).items);
const contrasts=["principiante","intermedio","avanzado"].flatMap((level,i)=>{
 const items=readingPool(level,"Vocabulario en contexto","quiz").filter(q=>q.sourceContrast&&selected.some(r=>r.id===q.id));
 if(items.length!==[5,12,19][i])throw Error("Vocabulary level drift "+level);
 return items;
});
if(selected.length!==36||new Set(contrasts.map(q=>q.id)).size!==36||
 !contrasts.every(q=>selected.find(r=>r.id===q.id)?.content_sha256===createHash("sha256").update(JSON.stringify(q)).digest("hex")))
 throw Error("Vocabulary source contrast drift");
process.stdout.write(JSON.stringify({percentages,fractions,proportions,idea,vocabulary,contrasts}));
`], {encoding:"utf8",maxBuffer:8*1024*1024});

export default defineConfig({
  base: "/desafio-gramatical/",
  define: { "import.meta.env.VITE_PAGES_REVIEW": JSON.stringify("true"), ADM_TEACHER_CANDIDATE_BATCH: candidateBatch },
  resolve: { tsconfigPaths: true, alias: {"@":fileURLToPath(new URL("./src",import.meta.url))} },
  plugins: [admPresentation(amsSurface), tanstackRouter({ target: "react", autoCodeSplitting: true }), tailwindcss(), viteReact()],
  build: {
    outDir: "pages-dist",
    emptyOutDir: true,
    rollupOptions: { input: fileURLToPath(new URL("./pages.html", import.meta.url)) },
  },
});
