import Link from '@/i18n/Link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/icons/Icon';
import { FOOTER_COLUMNS, LEGAL_LINKS } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT } from '@/i18n/server';
import { websiteMailto } from '@/lib/contact';
import { LanguageSwitcher } from './LanguageSwitcher';

/**
 * Site footer — the one footer of every page, the homepage included. Compliance badges and status claims in the
 * Stitch mock (SOC-2, ISO 27001, "All Systems Operational") are replaced with statements that are true for
 * this product today.
 */
export async function SiteFooter() {
  const { locale, m } = await getT();
  const f = m.nav.footer;
  const tools = await getLocalizedTools(locale);
  return (
    <footer className="w-full bg-surface-container-low py-8 shadow-[0_-1px_6px_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2 flex flex-col gap-2 md:col-span-4 lg:col-span-2">
            <div className="flex items-center">
              <BrandLogo height={28} />
              <span className="sr-only">{siteConfig.name}</span>
            </div>
            <p className="max-w-sm text-body-sm text-on-surface-variant">{f.about}</p>
            <p className="flex flex-col text-body-sm text-on-surface-variant">
              <Link
                href="/support"
                prefetch="intent"
                className="flex min-h-6 items-center font-medium text-on-surface hover:text-primary"
              >
                {m.nav.items.helpSupport}
              </Link>
              <Link
                href="/blog"
                prefetch="intent"
                className="flex min-h-6 items-center font-medium text-on-surface hover:text-primary"
              >
                {m.nav.items.blog}
              </Link>
              <Link
                href="/about"
                prefetch="intent"
                className="flex min-h-6 items-center font-medium text-on-surface hover:text-primary"
              >
                {m.nav.items.about}
              </Link>
              <Link
                href="/contact"
                prefetch="intent"
                className="flex min-h-6 items-center font-medium text-on-surface hover:text-primary"
              >
                {m.nav.items.contact}
              </Link>
              <a
                className="flex min-h-6 items-center hover:text-on-surface"
                href={websiteMailto(siteConfig.contactEmail, 'Question')}
              >
                {f.contact}: {siteConfig.contactEmail}
              </a>
              <a
                className="flex min-h-6 items-center hover:text-on-surface"
                href={websiteMailto(siteConfig.supportEmail, 'Support request')}
              >
                {f.support}: {siteConfig.supportEmail}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2 py-1 text-label-sm text-on-surface">
                <Icon name="devices" size={14} className="text-tertiary" />
                {f.browserProcessing}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-high px-2 py-1 text-label-sm text-on-surface">
                <Icon name="lock" size={14} className="text-primary" />
                {f.noSignUp}
              </span>
            </div>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.id} aria-label={f.columns[column.id]} className="flex flex-col gap-0.5">
              <h2 className="text-section-header tracking-wider text-on-surface-variant uppercase">
                {f.columns[column.id]}
              </h2>
              {column.links.map((link) => (
                <Link
                  key={'tool' in link ? link.tool : link.href}
                  href={'tool' in link ? `/${link.tool}` : link.href}
                  prefetch="intent"
                  className="flex min-h-6 items-center text-body-sm text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {'tool' in link ? tools.require(link.tool).name : m.nav.items[link.id]}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-3 pt-4 text-on-surface-variant sm:flex-row">
          <span className="text-body-sm">
            {fmt(f.rights, { year: new Date().getFullYear(), brand: siteConfig.legalName })}
          </span>
          <nav aria-label={f.legalNav} className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-body-sm">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch="intent"
                className="inline-flex min-h-6 items-center transition-colors hover:text-on-surface"
              >
                {m.nav.items[link.id]}
              </Link>
            ))}
          </nav>
          <LanguageSwitcher up />
          <span className="flex items-center gap-1 text-label-sm text-tertiary">
            <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
            {f.localNote}
          </span>
        </div>
        <FooterCredit text={f.credit} className="text-center text-label-sm text-on-surface-variant" />
      </div>
    </footer>
  );
}

/** "Created by Hanoon LABS" — `text` is the translated string with a {brand} placeholder. */
function FooterCredit({ text, className }: { text: string; className?: string }) {
  const [before, after = ''] = text.split('{brand}');
  return (
    <p className={className}>
      {before}
      <a href="https://hanoon-labs.com" className="font-medium underline-offset-2 hover:underline">
        Hanoon LABS
      </a>
      {after}
    </p>
  );
}
