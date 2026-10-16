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
 * tool studios): full-width blurred top bar carrying the logo, and a 256px sidebar
 * under it that collapses on tool pages (SidebarControls). Below `lg` the sidebar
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
  const nav = (list: typeof APP_WORKSPACE_NAV) =>
    list.map((item) => (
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
    ));
  return (
    <SidebarLayout toolPaths={TOOLS.map((t) => `/${t.slug}`)}>
      {/* Faint drafted compass behind the workspace, as on the homepage. */}
      <Geometry className="pointer-events-none fixed -end-64 -top-48 -z-10 hidden h-[820px] w-[820px] text-primary-container opacity-[0.14] md:block" />
      {/* Below the top bar, so the logo there stays put when the sidebar collapses. Only the middle scrolls:
          the account links stay at the bottom however long the Core tools list is. */}
      <aside
        id="workspace-sidebar"
        aria-label={m.nav.sections.workspace}
        className="fixed start-0 top-16 bottom-0 z-30 hidden w-64 flex-col border-e border-hairline bg-surface-container-low/95 lg:flex"
      >
        <div className="px-3 pt-4 pb-2">
          <QuickOpenButton toolCount={TOOLS.length} suggestions={suggestions} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pb-3">
          <nav aria-label={m.nav.app.workspaceNav} className="flex flex-col gap-1">
            {nav(APP_WORKSPACE_NAV)}
          </nav>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-1.5 text-section-header tracking-wider text-on-surface-variant uppercase hover:bg-surface-container [&::-webkit-details-marker]:hidden">
              {m.nav.app.coreTools}
              <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
            </summary>
            <nav aria-label={m.nav.app.coreTools} className="flex flex-col gap-1 pt-1">
              {nav(APP_TOOLS_NAV)}
            </nav>
          </details>
        </div>
        <nav
          aria-label={m.nav.sections.account}
          className="flex shrink-0 flex-col gap-1 border-t border-hairline px-2 py-3"
        >
          {nav(APP_ACCOUNT_NAV)}
        </nav>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-hairline bg-surface/90 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* Brand: always visible, whether the sidebar is open, collapsed or a drawer. */}
          <div className="flex shrink-0 items-center gap-1 lg:w-55">
            <SidebarToggle />
            <Link href="/" prefetch="intent" className="flex items-center" aria-label={homeLabel}>
              <span className="sm:hidden">
                <BrandSymbol size={32} />
              </span>
              <BrandLogo height={26} className="hidden sm:inline-flex" />
            </Link>
          </div>
          <div className="min-w-0 flex-1 lg:max-w-xl">
            <ToolFinder placeholder={m.nav.app.searchPlaceholder} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg bg-surface-container-low px-3 py-1.5 xl:flex">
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
                title: m.nav.app.coreTools,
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
