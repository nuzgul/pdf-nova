import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AI_TOOLS } from '@/services/ai/types';
import { TOOLS } from './index';

const workspaceSource = readFileSync(new URL('../ToolWorkspace.tsx', import.meta.url), 'utf8');
const implemented = new Set([...workspaceSource.matchAll(/^\s+'?([a-z-]+)'?: dynamic\(/gm)].map((m) => m[1]));

const e2eDir = new URL('../../../../tests/e2e/', import.meta.url);
const e2eSource = readdirSync(e2eDir)
  .filter((f) => f.endsWith('.spec.ts'))
  .map((f) => readFileSync(new URL(f, e2eDir), 'utf8'))
  .join('\n');

describe('tool registry', () => {
  it('has unique slugs', () => {
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
  });

  it('gives every usable tool a real workspace', () => {
    for (const t of TOOLS.filter((t) => t.status !== 'planned')) {
      expect(implemented, `${t.slug} → ${t.workspace}`).toContain(t.workspace);
    }
  });

  it('has an e2e spec that mentions every live tool', () => {
    for (const t of TOOLS.filter((t) => t.status === 'live')) {
      expect(e2eSource, `${t.slug} is live but no tests/e2e spec mentions it`).toMatch(
        new RegExp(`(?<![a-z0-9-])${t.slug}(?![a-z0-9-])`),
      );
    }
  });

  it('keeps cloud tools wired to a backend and an API contract', () => {
    for (const t of TOOLS.filter((t) => t.status === 'needs-backend')) {
      expect(t.backend, t.slug).toBeDefined();
      expect(t.processing, t.slug).not.toBe('local');
      if (t.workspace === 'ai') expect(AI_TOOLS, t.slug).toHaveProperty(t.slug);
    }
  });

  it('links related tools that exist', () => {
    const slugs = new Set(TOOLS.map((t) => t.slug));
    for (const t of TOOLS) for (const r of t.related) expect(slugs, `${t.slug} → ${r}`).toContain(r);
  });
});
