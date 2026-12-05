import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { env: { AUTH_SECRET: 'test-secret-test-secret-test-secret-123' } },
});
