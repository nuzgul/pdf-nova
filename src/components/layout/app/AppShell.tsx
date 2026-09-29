import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Badge } from '@/components/ui/Badge';
import { APP_ACCOUNT_NAV, APP_TOOLS_NAV, APP_WORKSPACE_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { quickStartSuggestions } from '@/features/tools/quick-start';
import { TOOLS } from '@/features/tools/registry';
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
    <div className="bg-surface min-h-screen">
      <aside
        aria-label="Workspace"
        className="bg-surface-container-low fixed top-0 left-0 z-50 hidden h-full w-64 flex-col justify-between overflow-y-auto py-4 lg:flex"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
              <span className="bg-primary-container flex h-9 w-9 items-center justify-center rounded-xl">
                <Icon name="picture_as_pdf" size={20} className="text-on-primary" />
              </span>
              <span className="flex flex-col">
                <span className="text-title-sm text-on-surface leading-tight">{siteConfig.name}</span>
                <span className="text-label-sm text-primary font-bold tracking-wide">STUDIO</span>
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
            <p className="text-section-header text-on-surface-variant px-3 pb-1 tracking-wider uppercase opacity-80">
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
          <div className="bg-surface-container mx-2 flex flex-col gap-1 rounded-xl p-2">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant">Processing</span>
              <span className="text-label-sm text-tertiary font-bold">Local</span>
            </div>
            <div className="bg-surface-container-high h-1.5 w-full overflow-hidden rounded-full">
              <div className="bg-tertiary h-full w-full rounded-full" />
            </div>
            <p className="text-on-surface-variant text-[11px] leading-4">Files stay on this device</p>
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

      <header className="bg-surface/85 fixed top-0 right-0 left-0 z-40 flex h-16 items-center justify-between gap-3 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:px-6 lg:left-64">
        <div className="flex max-w-xl flex-1 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center lg:hidden"
            aria-label={`${siteConfig.name} home`}
          >
            <span className="bg-primary-container flex h-9 w-9 items-center justify-center rounded-xl">
              <Icon name="picture_as_pdf" size={20} className="text-on-primary" />
            </span>
          </Link>
          <ToolFinder placeholder="Search tools… (⌘K)" />
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-surface-container-low hidden items-center gap-2 rounded-lg px-3 py-1.5 lg:flex">
            <span className="bg-tertiary flex h-2 w-2 rounded-full" aria-hidden="true" />
            <span className="text-label-sm text-on-surface-variant">
              Local mode • Files stay on this device
            </span>
          </div>
          <Link
            href="/dashboard"
            aria-label="Account"
            className="bg-primary text-on-primary flex h-8 w-8 items-center justify-center rounded-full"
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
    </div>
  );
}
