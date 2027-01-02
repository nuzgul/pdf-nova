import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
      // Server-only guard is a build-time check; allow importing in unit tests.
      'server-only': path.resolve(root, 'tests/stubs/server-only.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    // The 5 s / 10 s defaults failed tests that load pdf.js, fonts or the Anthropic SDK whenever the machine was busy.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
