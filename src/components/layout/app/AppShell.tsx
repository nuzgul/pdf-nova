import Link from '@/i18n/Link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BrandLogo, BrandSymbol } from '@/components/brand/BrandLogo';
import { Geometry } from '@/components/brand/Geometry';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { APP_ACCOUNT_NAV, APP_TOOLS_NAV, APP_WORKSPACE_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT } from '@/i18n/server';
import { SidebarLayout, SidebarToggle } from './SidebarControls';
import { AppNavLink } from './AppNavLink';
import { QuickOpenButton } from './QuickOpenButton';
import { ToolFinder } from './ToolFinder';

/**
 * Workspace shell shared by Stitch app screens (All Tools, Pricing, Dashboard,
 * tool studios): fixed 256px sidebar + blurred top bar. Below `lg` the sidebar
 * becomes a drawer. Logical (start/end) positioning, so it mirrors in right-to-left locales.
 *
 * Stitch status widgets that would show fake state (cloud sync, storage quota,
 * notifications) are replaced by the real local-processing status until
 * accounts/cloud storage exist.
 */
export async function AppShell({ children }: { children: ReactNode }) {
  const { locale, m } = await getT();
  const items = m.nav.items;
  const suggestions = quickStartSuggestions(await getLocalizedTools(locale));
  const homeLabel = fmt(m.common.homeLink, { brand: siteConfig.name });
  return (
    <SidebarLayout>
      {/* Faint drafted compass behind the workspace, as on the homepage. */}
      <Geometry className="pointer-events-none fixed -end-64 -top-48 -z-10 hidden h-[820px] w-[820px] text-primary-container opacity-[0.14] md:block" />
      <aside
        id="workspace-sidebar"
        aria-label={m.nav.sections.workspace}
        className="fixed start-0 top-0 z-50 hidden h-full w-64 flex-col justify-between overflow-y-auto border-e border-hairline bg-surface-container-low/95 py-4 lg:flex"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-4">
            <Link href="/" prefetch="intent" className="flex items-center gap-2" aria-label={homeLabel}>
              <span className="flex flex-col gap-0.5">
                <BrandLogo height={26} />
                <span className="text-label-sm font-bold tracking-wide text-primary">{m.nav.app.studio}</span>
              </span>
            </Link>
          </div>
          <div className="px-3">
            <QuickOpenButton toolCount={TOOLS.length} suggestions={suggestions} />
          </div>
          <nav aria-label={m.nav.app.workspaceNav} className="flex flex-col gap-1 px-2">
            {APP_WORKSPACE_NAV.map((item) => (
              <AppNavLink
                key={item.href}
                href={item.href}
                icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
                trailing={
                  item.pro ? (
                    <Badge tone="pro" className="px-1.5 text-[10px]">
                      {m.common.badgePro}
                    </Badge>
                  ) : undefined
                }
              >
                {items[item.id]}
              </AppNavLink>
            ))}
          </nav>
          <nav aria-label={m.nav.sections.popularTools} className="flex flex-col gap-1 px-2">
            <p className="px-3 pb-1 text-section-header tracking-wider text-on-surface-variant uppercase opacity-80">
              {m.nav.sections.toolsStudio}
            </p>
            {APP_TOOLS_NAV.map((item) => (
              <AppNavLink
                key={item.href}
                href={item.href}
                icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
              >
                {items[item.id]}
              </AppNavLink>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-1 px-2 pt-4">
          <div className="mx-2 flex flex-col gap-1 rounded-xl bg-surface-container p-2">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant">{m.nav.app.coreTools}</span>
              <span className="text-label-sm font-bold text-tertiary">{m.nav.app.local}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div className="h-full w-full rounded-full bg-tertiary" />
            </div>
            <p className="text-[11px] leading-4 text-on-surface-variant">{m.nav.app.localNote}</p>
          </div>
          {APP_ACCOUNT_NAV.map((item) => (
            <AppNavLink
              key={item.href}
              href={item.href}
              icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
            >
              {items[item.id]}
            </AppNavLink>
          ))}
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-hairline bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:start-64">
        <div className="flex max-w-xl flex-1 items-center gap-3">
          <Link
            href="/"
            prefetch="intent"
            className="flex shrink-0 items-center lg:hidden"
            aria-label={homeLabel}
          >
            <BrandSymbol size={32} />
          </Link>
          <SidebarToggle />
          <Link href="/dashboard" className="hidden text-label-md whitespace-nowrap lg:block">
            {items.dashboard}
          </Link>
          <ToolFinder placeholder={m.nav.app.searchPlaceholder} />
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg bg-surface-container-low px-3 py-1.5 lg:flex">
            <span className="flex h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
            <span className="text-label-sm text-on-surface-variant">{m.nav.app.localStatus}</span>
          </div>
          {/* No room next to the search field on phones: they follow the system theme there and
              pick a language in the menu drawer. */}
          <LanguageSwitcher className="hidden sm:block" />
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <AccountMenu />
          <MobileNavDrawer
            className="lg:hidden"
            sections={[
              {
                title: m.nav.sections.workspace,
                links: APP_WORKSPACE_NAV.map(({ id, href }) => ({ label: items[id], href })),
              },
              {
                title: m.nav.sections.toolsStudio,
                links: APP_TOOLS_NAV.map(({ id, href }) => ({ label: items[id], href })),
              },
              {
                title: m.nav.sections.account,
                links: APP_ACCOUNT_NAV.map(({ id, href }) => ({ label: items[id], href })),
              },
            ]}
            footer={<LanguageSwitcher variant="list" />}
          />
        </div>
      </header>

      <div className="flex min-h-screen flex-col pt-16 lg:ps-64">
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </SidebarLayout>
  );
}
