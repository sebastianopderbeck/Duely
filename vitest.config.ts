import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { conditions: ["source"] },
  test: {
    include: ["**/src/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", ".claude/**"],
    environment: "node",
    environmentMatchGlobs: [["client/**", "jsdom"]],
    setupFiles: ["./client/vitest.setup.ts"],
    server: { deps: { inline: ["@mui/x-date-pickers"] } },
  },
});
