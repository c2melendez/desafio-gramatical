// Independent static review target. The Render/Lovable build is unchanged.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/desafio-gramatical/",
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      spa: { enabled: true },
      prerender: { failOnError: true },
    }),
    viteReact(),
  ],
});
