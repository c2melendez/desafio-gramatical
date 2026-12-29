import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

// The CE01 DOM matrix exercises 9 models × 8 answers. Keep its pinned
// source and the default timeout, but do not compete with other jsdom files.
const ce01 = "src/test/rdg-cell-ce01-classification.test.ts";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    testTimeout: 60000,
    setupFiles: ["./src/test/setup.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "cell-heavy",
          include: ["src/test/rdg-r215-cell-repair-h.test.tsx", "src/test/rdg-cell-r177-feedback.test.tsx"],
          fileParallelism: false,
          sequence: { groupOrder: 2 },
        },
      },
      {
        extends: true,
        test: { name: "cell-ce01", include: [ce01], sequence: { groupOrder: 0 } },
      },
      {
        extends: true,
        test: { name: "remaining", include: ["src/**/*.{test,spec}.{ts,tsx}"], exclude: [...configDefaults.exclude, ce01, "src/test/rdg-r215-cell-repair-h.test.tsx", "src/test/rdg-cell-r177-feedback.test.tsx"], sequence: { groupOrder: 1 } },
      },
    ],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});