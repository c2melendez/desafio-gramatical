import { defineConfig } from "vitest/config";
import base from "./vitest.config";

export default defineConfig({
  ...base,
  test: {
    ...base.test,
    include: ["src/test/rdg-r215-cell-repair-h.test.tsx", "src/test/rdg-cell-r177-feedback.test.tsx"],
    exclude: [],
    projects: undefined,
  },
});