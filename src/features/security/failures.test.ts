import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '@/i18n/messages/en/workspaces/security';

// The workspace translates the encryption engine's messages by matching their English text.
const engine = ['security.ts', 'client.ts', 'qpdf.worker.ts']
  .map((file) => readFileSync(`src/lib/qpdf/${file}`, 'utf8'))
  .join('\n');

describe('security failures', () => {
  it.each(Object.entries(en.failures))('%s is worded exactly as in the engine', (_key, text) => {
    expect(engine).toContain(text);
  });
});
