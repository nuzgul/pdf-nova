import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Geometry } from '@/components/brand/Geometry';
import { Badge } from '@/components/ui/Badge';
import { APP_ACCOUNT_NAV, APP_TOOLS_NAV, APP_WORKSPACE_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { TOOLS } from '@/features/tools/registry';
import { SidebarLayout, SidebarToggle } from './SidebarControls';
import { AppNavLink } from './AppNavLink';
import { QuickOpenButton } from './QuickOpenButton';
import { ToolFinder } from './ToolFinder';

/**
 * Workspace shell shared by Stitch app screens (All Tools, Pricing, Dashboard,
 * tool studios): fixed 256px sidebar + blurred top bar. Below `lg` the sidebar
 * becomes a drawer.
 *
 * Stitch status widgets that would show fake state (cloud sync, storage quota,
 * notifications) are replaced by the real local-processing status until
 * accounts/cloud storage exist.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const suggestions = quickStartSuggestions();
  return (
    <SidebarLayout>
      {/* Faint drafted compass behind the workspace, as on the homepage. */}
      <Geometry className="pointer-events-none fixed -top-48 -right-64 -z-10 hidden h-[820px] w-[820px] text-primary-container opacity-[0.14] md:block" />
      <aside
        id="workspace-sidebar"
        aria-label="Workspace"
        className="fixed top-0 left-0 z-50 hidden h-full w-64 flex-col justify-between overflow-y-auto border-r border-hairline bg-surface-container-low/95 py-4 lg:flex"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container">
                <Icon name="picture_as_pdf" size={20} className="text-on-primary" />
              </span>
              <span className="flex flex-col">
                <span className="text-title-sm leading-tight text-on-surface">{siteConfig.name}</span>
                <span className="text-label-sm font-bold tracking-wide text-primary">STUDIO</span>
              </span>
            </Link>
          </div>
          <div className="px-3">
            <QuickOpenButton toolCount={TOOLS.length} suggestions={suggestions} />
          </div>
          <nav aria-label="Workspace navigation" className="flex flex-col gap-1 px-2">
            {APP_WORKSPACE_NAV.map((item) => (
              <AppNavLink
                key={item.href}
                href={item.href}
                icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
                trailing={
                  item.pro ? (
                    <Badge tone="pro" className="px-1.5 text-[10px]">
                      PRO
                    </Badge>
                  ) : undefined
                }
              >
                {item.label}
              </AppNavLink>
            ))}
          </nav>
          <nav aria-label="Popular tools" className="flex flex-col gap-1 px-2">
            <p className="px-3 pb-1 text-section-header tracking-wider text-on-surface-variant uppercase opacity-80">
              Tools Studio
            </p>
            {APP_TOOLS_NAV.map((item) => (
              <AppNavLink
                key={item.href}
                href={item.href}
                icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
              >
                {item.label}
              </AppNavLink>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-1 px-2 pt-4">
          <div className="mx-2 flex flex-col gap-1 rounded-xl bg-surface-container p-2">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant">Core tools</span>
              <span className="text-label-sm font-bold text-tertiary">Local</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div className="h-full w-full rounded-full bg-tertiary" />
            </div>
            <p className="text-[11px] leading-4 text-on-surface-variant">
              Local tools keep files on this device
            </p>
          </div>
          {APP_ACCOUNT_NAV.map((item) => (
            <AppNavLink
              key={item.href}
              href={item.href}
              icon={item.icon ? <Icon name={item.icon} size={20} /> : null}
            >
              {item.label}
            </AppNavLink>
          ))}
        </div>
      </aside>

      <header className="fixed top-0 right-0 left-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-hairline bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:left-64">
        <div className="flex max-w-xl flex-1 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center lg:hidden"
            aria-label={`${siteConfig.name} home`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container">
              <Icon name="picture_as_pdf" size={20} className="text-on-primary" />
            </span>
          </Link>
          <SidebarToggle />
          <Link href="/dashboard" className="hidden text-label-md lg:block">
            Dashboard
          </Link>
          <ToolFinder placeholder="Search tools… (⌘K)" />
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg bg-surface-container-low px-3 py-1.5 lg:flex">
            <span className="flex h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
            <span className="text-label-sm text-on-surface-variant">
              Local tools • Files stay on this device
            </span>
          </div>
          <Link
            href="/dashboard"
            aria-label="Account"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary"
          >
            <Icon name="person" size={18} />
          </Link>
          <MobileNavDrawer
            className="lg:hidden"
            sections={[
              { title: 'Workspace', links: APP_WORKSPACE_NAV.map(({ label, href }) => ({ label, href })) },
              { title: 'Tools Studio', links: APP_TOOLS_NAV.map(({ label, href }) => ({ label, href })) },
              { title: 'Account', links: APP_ACCOUNT_NAV.map(({ label, href }) => ({ label, href })) },
            ]}
          />
        </div>
      </header>

      <div className="flex min-h-screen flex-col pt-16 lg:pl-64">
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </SidebarLayout>
  );
}
