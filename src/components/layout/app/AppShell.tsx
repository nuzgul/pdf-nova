import Link from '@/i18n/Link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Geometry } from '@/components/brand/Geometry';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { APP_ACCOUNT_NAV, APP_TOOLS_NAV, APP_WORKSPACE_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT } from '@/i18n/server';
import { ToolSearchField } from '../ToolSearchField';
import { QuickOpenButton } from './QuickOpenButton';
import { Rail, RailLink } from './Rail';
import { SidebarLayout, SidebarToggle } from './SidebarControls';
import { ToolFinder } from './ToolFinder';

/**
 * Workspace shell shared by the app screens (All Tools, Pricing, Dashboard, tool studios), in the admin
 * dashboard's structure: a floating blurred top bar carrying the logo and the search field, and a dark rail
 * beside it that is always shown: icons, or icons with titles once opened with the arrow on its edge
 * (SidebarControls). Below `lg`
 * the rail becomes a drawer with named links. Logical (start/end) positioning, so it mirrors in right-to-left locales.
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
  const links = (list: typeof APP_WORKSPACE_NAV) =>
    list.map((item) => (
      <RailLink
        key={item.href}
        href={item.href}
        label={items[item.id]}
        icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
        badge={item.pro ? m.common.badgePro : undefined}
      />
    ));
  // A group's name when the rail is open, a short rule when it is narrow (the navs carry the names for
  // assistive technology).
  const heading = (text: string) => (
    <span className="rail-heading" aria-hidden="true">
      <span className="rail-heading-text">{text}</span>
    </span>
  );
  return (
    <SidebarLayout toolPaths={TOOLS.map((t) => `/${t.slug}`)}>
      {/* Faint drafted compass behind the workspace, as on the homepage. */}
      <Geometry className="pointer-events-none fixed -end-64 -top-48 -z-10 hidden h-[820px] w-[820px] text-primary-container opacity-[0.16] md:block" />
      {/* Rail beside the top bar. Only its middle scrolls: the "open a file" button stays at the top and the
          account links at the bottom. Phones and tablets get the same links, with their names, in the drawer. */}
      <Rail
        id="workspace-sidebar"
        label={m.nav.sections.workspace}
        toggle={<SidebarToggle />}
        top={<QuickOpenButton rail toolCount={TOOLS.length} suggestions={suggestions} />}
        bottom={
          <>
            {heading(m.nav.sections.account)}
            <nav aria-label={m.nav.sections.account} className="rail-group">
              {links(APP_ACCOUNT_NAV)}
            </nav>
          </>
        }
      >
        {heading(m.nav.sections.workspace)}
        <nav aria-label={m.nav.app.workspaceNav} className="rail-group">
          {links(APP_WORKSPACE_NAV)}
        </nav>
        {heading(m.nav.app.coreTools)}
        <nav aria-label={m.nav.app.coreTools} className="rail-group">
          {links(APP_TOOLS_NAV)}
        </nav>
      </Rail>

      {/* Floats over the page: the content scrolls behind its blurred glass (styles/shell.css). */}
      <header className="app-topbar">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          {/* Brand: always visible, whether the rail is shown, hidden or replaced by the drawer. */}
          <div className="flex shrink-0 items-center gap-1">
            <Link href="/" prefetch="intent" className="flex items-center" aria-label={homeLabel}>
              <BrandLogo height={24} className="inline-flex sm:hidden" />
              <BrandLogo height={28} className="hidden sm:inline-flex" />
            </Link>
          </div>
          {/* One search bar for the workspace; on the tools directory it filters the cards as you type. */}
          <ToolSearchField toolCount={TOOLS.length} className="hidden max-w-xl min-w-10 flex-1 md:block" />
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <ToolFinder className="md:hidden" />
          <div className="hidden items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 xl:flex">
            <span className="flex h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
            <span className="text-label-sm text-on-surface-variant">{m.nav.app.localStatus}</span>
          </div>
          {/* No room next to the search button on phones: they follow the system theme there and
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

      <div className="app-content flex min-h-screen flex-col pt-16">
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </SidebarLayout>
  );
}
