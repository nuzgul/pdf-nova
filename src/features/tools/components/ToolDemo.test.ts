import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TOOLS } from '@/features/tools/registry';
import { TOOL_DEMO_SLUGS, ToolDemo } from './ToolDemo';

describe('tool tile demos', () => {
  it('has a scene for every tool in the registry and none for a tool that is gone', () => {
    const slugs = TOOLS.map((t) => t.slug).sort();
    expect([...TOOL_DEMO_SLUGS].sort()).toEqual(slugs);
  });

  it('renders a decorative stage with the tool name as its caption', () => {
    const html = renderToStaticMarkup(createElement(ToolDemo, { slug: 'merge-pdf', name: 'Merge PDF' }));
    expect(html).toMatch(/^<span class="td" data-s="merge-pdf" aria-hidden="true">/);
    expect(html).toContain('<span class="cp">Merge PDF</span>');
    expect(renderToStaticMarkup(createElement(ToolDemo, { slug: 'no-such-tool', name: 'x' }))).toBe('');
  });
});
