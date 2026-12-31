import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Page tests are slow when other checks run at the same time.
  test: { include: ["tests/{unit,integration,ui}/**/*.test.{ts,tsx}"], testTimeout: 15_000 },
});
