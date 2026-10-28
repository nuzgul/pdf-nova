import 'server-only';
import { TOOLS } from '@/features/tools/registry';
import type { Locale } from '@/i18n/config';
import { getLocalizedTools, getMessages } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import { isCheckoutOpen } from '@/services/billing/open';

/** A public page whose SEO entry Content & SEO edits, with its default (code/translation) title and description. */
export interface SeoPage {
  path: string;
  label: string;
  title: string;
  description: string;
  /** The title is used verbatim (homepage); other titles get " | PDF NOVA". */
  absoluteTitle?: boolean;
}

/** Legal pages: shown read-only (their text needs the owner's approval and ships with a deploy). */
export const LEGAL_PATHS = ['/about', '/contact', '/privacy', '/terms', '/delete-account'];

/** Same defaults as each page's generateMetadata (home, tools, pricing, blog, tool pages). */
export async function seoPages(locale: Locale): Promise<SeoPage[]> {
  const [m, tools] = await Promise.all([getMessages(locale), getLocalizedTools(locale)]);
  return [
    { path: '/', label: 'Homepage', ...m.home.meta, absoluteTitle: true },
    {
      path: '/tools',
      label: 'All tools',
      title: m.directory.meta.title,
      description: fmt(m.directory.meta.description, { count: TOOLS.length }),
    },
    {
      path: '/pricing',
      label: 'Pricing',
      title: m.pricing.meta.title,
      description: isCheckoutOpen() ? m.pricing.live.metaDescription : m.pricing.meta.description,
    },
    { path: '/blog', label: 'Blog', ...m.blog.meta },
    ...tools.list.map((t) => ({
      path: `/${t.slug}`,
      label: t.name,
      title: t.seo.title,
      description: t.seo.description,
    })),
  ];
}
