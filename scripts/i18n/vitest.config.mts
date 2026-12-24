import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * Runs the i18n tasks (`npm run i18n:check`, `npm run i18n:extract`) through Vitest, which already
 * resolves the TypeScript sources and `@/` aliases the registry and dictionaries use (same aliases as
 * the root vitest.config.mts).
 */
export default defineConfig({
  root,
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
      'server-only': path.resolve(root, 'tests/stubs/server-only.ts'),
    },
  },
  // Loading every dictionary and the registry takes ~5 s on a busy machine: the 5 s default made the check flaky.
  test: { environment: 'node', include: ['scripts/i18n/*.task.ts'], testTimeout: 60_000 },
});
