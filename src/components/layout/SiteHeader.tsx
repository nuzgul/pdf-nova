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

/** Marketing header — Stitch "Modern Responsive Web Homepage". */
export async function SiteHeader({ showSearch = false }: { showSearch?: boolean }) {
  const { m } = await getT();
  const items = m.nav.items;
  return (
    <header className="fixed top-0 z-50 w-full border-b border-hairline bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            prefetch="intent"
            className="flex shrink-0 items-center"
            aria-label={fmt(m.common.homeLink, { brand: siteConfig.name })}
          >
            <BrandLogo height={24} className="inline-flex sm:hidden" />
            <BrandLogo height={30} className="hidden sm:inline-flex" />
          </Link>
          <nav aria-label={m.nav.primary} className="hidden items-center gap-4 xl:flex">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-body-md whitespace-nowrap text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {items[item.id]}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {showSearch && <ToolFinder compact placeholder={m.nav.app.searchPlaceholder} />}
          <LanguageSwitcher className="hidden sm:block" />
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="hidden items-center px-3 py-1.5 text-label-md whitespace-nowrap text-on-surface-variant transition-colors hover:text-on-surface lg:inline-flex"
          >
            {items.dashboard}
          </Link>
          <Link
            href="/tools"
            className={buttonClasses({
              size: 'sm',
              // Phones: room goes to the full logo; the menu drawer and the hero link to the tools.
              className: 'px-4 text-label-md font-medium whitespace-nowrap shadow-sm max-sm:hidden',
            })}
          >
            {fmt(m.nav.tryBrand, { brand: siteConfig.name })}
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
