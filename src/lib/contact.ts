import { siteConfig } from '@/config/site';

/** Subject prefix that files a message as a website request (PDF NOVA also has a mobile app). */
export const WEBSITE_TAG = '[PDF NOVA website]';

/**
 * mailto: link to one of the site's own addresses, pre-filled so the team knows the message is
 * about the website and not the mobile app. The visitor writes above the separator.
 */
export function websiteMailto(to: string, topic: string): string {
  const subject = `${WEBSITE_TAG} ${topic}`;
  const body = `\n\n---\nSent from the PDF NOVA website (${siteConfig.url}), not the mobile app.`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
