import { defineConfig } from "vitest/config";

// Unit tests for pure domain/service logic run in node.
// Integration tests that exercise the real Worker (via @mbti/client against workerd)
// will use @cloudflare/vitest-pool-workers — see contributing/testing.md.
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: { provider: "v8", all: true, include: ["src/**"] },
  },
});
