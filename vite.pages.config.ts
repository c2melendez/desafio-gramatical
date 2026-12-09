// Static teacher-review build: no server hydration or server runtime.
import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "/desafio-gramatical/",
  define: { "import.meta.env.VITE_PAGES_REVIEW": JSON.stringify("true") },
  resolve: { tsconfigPaths: true },
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), tailwindcss(), viteReact()],
  build: {
    outDir: "pages-dist",
    emptyOutDir: true,
    rollupOptions: { input: fileURLToPath(new URL("./pages.html", import.meta.url)) },
  },
});
