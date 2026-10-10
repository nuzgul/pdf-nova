import Link from 'next/link';
import { BrandLogo, BrandSymbol } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/icons/Icon';
import { buttonClasses } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MARKETING_NAV } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ToolFinder } from './app/ToolFinder';

/** Marketing header — Stitch "Modern Responsive Web Homepage". */
export function SiteHeader({
  showSearch = false,
  // No accounts exist yet: the link goes to the local dashboard, so it says so.
  accountLabel = 'Dashboard',
}: {
  showSearch?: boolean;
  accountLabel?: string;
}) {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-hairline bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center" aria-label={`${siteConfig.name} home`}>
            <span className="sm:hidden">
              <BrandSymbol size={32} />
            </span>
            <BrandLogo height={30} className="hidden sm:inline-flex" />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-4 xl:flex">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-body-md text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {showSearch && <ToolFinder compact />}
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="hidden items-center px-3 py-1.5 text-label-md text-on-surface-variant transition-colors hover:text-on-surface sm:inline-flex"
          >
            {accountLabel}
          </Link>
          <Link
            href="/tools"
            className={buttonClasses({ size: 'sm', className: 'px-4 text-label-md font-medium shadow-sm' })}
          >
            Try {siteConfig.name}
          </Link>
          <Link
            href="/dashboard"
            aria-label="Account"
            className="hidden h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary sm:flex"
          >
            <Icon name="person" size={18} />
          </Link>
          <MobileNavDrawer
            className="xl:hidden"
            sections={[
              { links: MARKETING_NAV.map(({ label, href }) => ({ label, href })) },
              {
                title: 'Popular tools',
                links: [
                  { label: 'Merge PDF', href: '/merge-pdf' },
                  { label: 'Split PDF', href: '/split-pdf' },
                  { label: 'Compress PDF', href: '/compress-pdf' },
                  { label: 'PDF to JPG', href: '/pdf-to-jpg' },
                  { label: 'Image to PDF', href: '/image-to-pdf' },
                ],
              },
              { title: 'Account', links: [{ label: accountLabel, href: '/dashboard' }] },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
