import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/marieclaire_test?schema=public",
      JWT_SECRET: "test-secret-with-at-least-sixteen-characters",
      FRONTEND_URL: "http://localhost:3000"
    }
  }
});
