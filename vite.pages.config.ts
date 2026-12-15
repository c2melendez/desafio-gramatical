// Static teacher-review build: no server hydration or server runtime.
import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

// Same native projectors used by M4 and the individual candidate tests.
// Bundle only the 58 review candidates, never a second authored bank.
const candidateBatch = execFileSync("bun", ["-e", `
import {projectProportionsGames} from "./qa/certification/rdg/proportions-game-candidates.mjs";
import {prepareVocabularyQuizRepairs} from "./qa/certification/rdg/vocabulary-quiz-ce.ts";
import {basicMainIdeaChoiceCandidates} from "./src/lib/main-idea-basic-choice-repair.ts";
import {intermediateMainIdeaChoiceCandidates} from "./src/lib/main-idea-intermediate-choice-repair.ts";
import {advancedMainIdeaChoiceCandidates} from "./src/lib/main-idea-advanced-choice-repair.ts";
const proportions=projectProportionsGames().map(r=>r.model);
const idea=[...basicMainIdeaChoiceCandidates(),...intermediateMainIdeaChoiceCandidates(),...advancedMainIdeaChoiceCandidates()];
const vocabulary=prepareVocabularyQuizRepairs().map(r=>r.candidate);
if(proportions.length!==15||idea.length!==36||vocabulary.length!==7||new Set([...proportions,...idea,...vocabulary].map(r=>r.id)).size!==58)throw Error("Candidate batch drift");
process.stdout.write(JSON.stringify({proportions,idea,vocabulary}));
`], {encoding:"utf8"});

export default defineConfig({
  base: "/desafio-gramatical/",
  define: { "import.meta.env.VITE_PAGES_REVIEW": JSON.stringify("true"), ADM_TEACHER_CANDIDATE_BATCH: candidateBatch },
  resolve: { tsconfigPaths: true, alias: {"@":fileURLToPath(new URL("./src",import.meta.url))} },
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), tailwindcss(), viteReact()],
  build: {
    outDir: "pages-dist",
    emptyOutDir: true,
    rollupOptions: { input: fileURLToPath(new URL("./pages.html", import.meta.url)) },
  },
});
