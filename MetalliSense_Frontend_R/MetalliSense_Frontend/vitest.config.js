import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/*.test.js'],
    testTimeout: 30000,
    env: { VITE_MOCK_STANDALONE: 'true' },
  },
  build: { target: 'esnext' },
});
