import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Pure-logic tests: Capacitor plugins are mocked, no DOM needed.
    environment: 'node',
    include: ['src/**/__tests__/**/*.test.ts'],
  },
});
