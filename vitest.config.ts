import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
    globals: false,
    testTimeout: 10000,
    teardownTimeout: 2000,
  },
});
