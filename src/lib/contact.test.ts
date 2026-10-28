import { describe, expect, it } from 'vitest';
import { WEBSITE_TAG, websiteMailto } from './contact';

describe('websiteMailto', () => {
  it('pre-fills a website subject and body, encoded for a mailto link', () => {
    const link = new URL(websiteMailto('support@pdf-nova.com', 'Support request'));
    expect(link.protocol).toBe('mailto:');
    expect(link.pathname).toBe('support@pdf-nova.com');
    expect(link.searchParams.get('subject')).toBe(`${WEBSITE_TAG} Support request`);
    expect(link.searchParams.get('body')).toMatch(/PDF NOVA website .*not the mobile app/);
  });
});
