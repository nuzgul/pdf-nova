import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Local scratch scripts and design references
    'scripts/.tmp-*',
    'public/vendor/**',
    'design/**',
    // Promo video recording scripts (CommonJS, run by hand with node)
    'marketing/**',
    // Claude helper worktrees (full repo copies)
    '.claude/**',
    'test-results/**',
    'playwright-report/**',
  ]),
]);

export default eslintConfig;
