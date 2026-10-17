import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import Link from '@/i18n/Link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/icons/Icon';
import { AppNavLink } from '@/components/layout/app/AppNavLink';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ADMIN_NAV, currentGate } from '@/features/admin/server';
import { NotAvailable } from '@/features/admin/ui';
import { ExcludeThisBrowser } from '@/features/analytics/ExcludeThisBrowser';
import { can, ROLE_LABELS } from '@/services/admin/rbac';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin | PDF NOVA',
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Private admin application (/admin). Never linked from the customer navigation. The gate runs on the server
 * for every request (layout here, and again in each page and API route): signed-out → sign-in, not an admin →
 * access denied, admin without two-factor sign-in → asked to turn it on. English only (internal tool).
 */
export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  if ((await params).lang !== 'en') notFound();
  const gate = await currentGate();
  const frame = (body: ReactNode) => (
    <main id="main" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <BrandLogo height={28} />
      {body}
    </main>
  );
  if (gate.state === 'accounts-off')
    return frame(
      <NotAvailable title="Accounts are not set up">
        <p>The admin dashboard needs accounts (AUTH_SECRET in the server .env).</p>
      </NotAvailable>,
    );
  // Redirect here too (pages also do): a page's loading.tsx would otherwise stream a 200 before its redirect runs.
  if (gate.state === 'signed-out') redirect('/sign-in?next=%2Fadmin');
  if (gate.state === 'denied')
    return frame(
      <NotAvailable title="Access denied">
        <p>This account does not have access to the PDF NOVA admin dashboard.</p>
        <p>
          <Link href="/" className="text-primary underline">
            Back to PDF NOVA
          </Link>
        </p>
      </NotAvailable>,
    );
  if (gate.state === 'needs-2fa')
    return frame(
      <NotAvailable title="Two-factor sign-in required">
        <p>
          Every admin account must use two-factor sign-in (an authenticator app). Turn it on in your account,
          then sign in again.
        </p>
        <p>
          <Link href="/account" className="text-primary underline">
            Open account security
          </Link>
        </p>
      </NotAvailable>,
    );

  const { admin } = gate;
  const nav = ADMIN_NAV.filter((item) => can(admin.role, item.permission));
  return (
    <div className="min-h-screen bg-surface lg:flex">
      {/* Owner rule 2026-10-17: an admin's own devices are never counted (docs/ANALYTICS.md). */}
      <ExcludeThisBrowser />
      <aside
        aria-label="Admin"
        className="border-b border-hairline bg-surface-container-low lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-e lg:border-b-0"
      >
        <div className="flex items-center gap-2 px-4 py-4">
          <Link href="/admin" aria-label="Admin dashboard">
            <BrandLogo height={24} />
          </Link>
          <span className="rounded bg-primary-fixed px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-primary">
            ADMIN
          </span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {nav.map((item) => (
            <AppNavLink key={item.href} href={item.href} icon={<Icon name={item.icon} size={20} />}>
              {item.label}
            </AppNavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-surface/90 px-4 backdrop-blur-xl lg:px-6">
          <span className="flex items-center gap-2 text-label-md text-on-surface-variant">
            <span
              className={
                process.env.NODE_ENV === 'production'
                  ? 'rounded bg-error/15 px-2 py-0.5 text-error'
                  : 'rounded bg-tertiary/15 px-2 py-0.5 text-tertiary'
              }
            >
              {process.env.NODE_ENV === 'production' ? 'Production' : 'Development'}
            </span>
            <span className="hidden sm:inline">Changes here affect the live site and are audited.</span>
          </span>
          <span className="flex min-w-0 items-center gap-3">
            <ThemeToggle />
            <span className="min-w-0 text-end text-label-md">
              <span className="block truncate text-on-surface">{admin.email}</span>
              <span className="block text-label-sm text-on-surface-variant">{ROLE_LABELS[admin.role]}</span>
            </span>
            <Link
              href="/account"
              className="rounded-lg border border-hairline px-3 py-1.5 text-label-md hover:bg-surface-container"
            >
              Account
            </Link>
          </span>
        </header>
        <main id="main" className="mx-auto max-w-[1400px] p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
