import { describe, expect, it } from 'vitest';
import { articleTopic, readingMinutes, smallImage } from './blog-topics';

describe('blog topics', () => {
  const isTool = (slug: string) => ['merge-pdf', 'split-pdf'].includes(slug);

  it('uses the map for repo guides and the first linked tool otherwise', () => {
    expect(articleTopic('merge-pdf-files-in-order', '', isTool)).toEqual({
      topic: 'organize',
      tool: 'merge-pdf',
    });
    expect(articleTopic('admin-post', 'See [Pricing](/pricing) and [Split](/split-pdf).', isTool)).toEqual({
      topic: 'guides',
      tool: 'split-pdf',
    });
    expect(articleTopic('admin-post', 'No links.', isTool)).toEqual({ topic: 'guides', tool: undefined });
  });

  it('counts words without image or link targets', () => {
    expect(readingMinutes('word '.repeat(440))).toBe(2);
    expect(readingMinutes('![a long alt text](/blog/x/y.webp "caption")')).toBe(1);
  });

  it('names the card copy of repo screenshots only', () => {
    expect(smallImage('/blog/a-b/workspace-fr.webp')).toBe('/blog/a-b/workspace-fr-sm.webp');
    expect(smallImage('/og/default.png')).toBeNull();
    expect(smallImage(undefined)).toBeNull();
  });
});
