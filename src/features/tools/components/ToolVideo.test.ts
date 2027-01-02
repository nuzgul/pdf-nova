import { existsSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getTool } from '@/features/tools/registry';
import { videoJsonLd } from '@/lib/seo/jsonld';
import { embedSrc, ToolVideo } from './ToolVideo';

const video = getTool('edit-pdf')!.video!;

describe('tool tutorial video', () => {
  it('renders only a local poster before the click: no player, nothing from YouTube', () => {
    const html = renderToStaticMarkup(
      createElement(ToolVideo, {
        youtubeId: 'abc123',
        title: video.title,
        poster: video.poster,
        heading: 'Video tutorial',
        play: 'Play the video',
        note: 'note',
      }),
    );
    expect(html).toContain('aria-label="Play the video"');
    expect(html).toContain(`src="${video.poster}"`);
    expect(html).not.toMatch(/<iframe|<script|youtube/i);
  });

  it('plays from the privacy-enhanced host the CSP allows', () => {
    expect(embedSrc('abc123')).toBe('https://www.youtube-nocookie.com/embed/abc123?autoplay=1&rel=0');
  });

  it('has a poster file and a valid duration; VideoObject only once the video is public', () => {
    expect(existsSync(`public${video.poster}`)).toBe(true);
    expect(video.duration).toMatch(/^PT(\d+M)?\d+S$/);
    expect(videoJsonLd({ ...video, youtubeId: '' })).toBeNull();
    expect(videoJsonLd({ ...video, youtubeId: 'abc123', uploadDate: '' })).toBeNull();
    expect(
      videoJsonLd({ ...video, youtubeId: 'abc123', uploadDate: '2026-11-13T18:00:00+01:00' }),
    ).toMatchObject({
      '@type': 'VideoObject',
      name: video.title,
      description: video.description,
      uploadDate: '2026-11-13T18:00:00+01:00',
      duration: video.duration,
      embedUrl: 'https://www.youtube.com/embed/abc123',
      thumbnailUrl: [expect.stringMatching(/\/videos\/edit-pdf-tutorial\.webp$/)],
    });
  });
});
