import Link from '@/i18n/Link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { buttonClasses } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MARKETING_NAV, POPULAR_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { AccountMenu } from './AccountMenu';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ToolFinder } from './app/ToolFinder';
import { ToolSearchField } from './ToolSearchField';

/** Marketing header — Stitch "Modern Responsive Web Homepage". */
export async function SiteHeader() {
  const { m } = await getT();
  const items = m.nav.items;
  return (
    // Floats over the page: the content scrolls behind its blurred glass (styles/shell.css).
    <header className="app-topbar site-topbar">
      <div className="flex h-full w-full items-center justify-between gap-4">
        <div className="flex shrink-0 items-center gap-6">
          <Link
            href="/"
            prefetch="intent"
            className="hit-44 flex shrink-0 items-center"
            aria-label={fmt(m.common.homeLink, { brand: siteConfig.name })}
          >
            <BrandLogo height={24} className="inline-flex sm:hidden" />
            <BrandLogo height={28} className="hidden sm:inline-flex" />
          </Link>
          <nav aria-label={m.nav.primary} className="hidden items-center gap-4 xl:flex">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="site-nav-link relative py-1 text-body-md whitespace-nowrap text-on-surface-variant transition-colors hover:text-on-surface"
              >
                <span className="site-nav-label">{items[item.id]}</span>
                <span aria-hidden className="site-nav-line" />
              </Link>
            ))}
          </nav>
        </div>
        {/* The search field takes the room the links leave (up to 17rem; beside the links it starts compact and
            grows when focused, styles/shell.css .site-search); phones get the round search button and the finder dialog. The dashboard lives in the account menu and the menu drawer. */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-3">
          <ToolSearchField className="site-search hidden max-w-68 min-w-10 flex-1 md:block" />
          <ToolFinder className="md:hidden" />
          <LanguageSwitcher className="hidden sm:block" />
          <ThemeToggle />
          <Link
            href="/pricing"
            className={buttonClasses({
              size: 'sm',
              // Phones: room goes to the full logo; Pricing stays in the menu drawer.
              className: 'premium-cta px-4 text-label-md font-medium whitespace-nowrap max-sm:hidden',
            })}
          >
            {m.nav.tryPremium}
          </Link>
          <AccountMenu className="hidden sm:block" />
          <MobileNavDrawer
            className="xl:hidden"
            sections={[
              { links: MARKETING_NAV.map(({ id, href }) => ({ label: items[id], href })) },
              {
                title: m.nav.sections.popularTools,
                links: POPULAR_NAV.map(({ id, href }) => ({ label: items[id], href })),
              },
              {
                title: m.nav.sections.account,
                links: [
                  { label: items.signInOrAccount, href: '/account' },
                  { label: items.dashboard, href: '/dashboard' },
                ],
              },
            ]}
            footer={<LanguageSwitcher variant="list" />}
          />
        </div>
      </div>
    </header>
  );
}
