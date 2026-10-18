import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import Link from '@/i18n/Link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/icons/Icon';
import { AppNavLink } from '@/components/layout/app/AppNavLink';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AdminLanguageSwitcher } from '@/features/admin/AdminLanguageSwitcher';
import { adminSignInPath, getAdminText } from '@/features/admin/i18n';
import { isAdminLocale } from '@/features/admin/locales';
import { ADMIN_NAV, currentGate } from '@/features/admin/server';
import { NotAvailable } from '@/features/admin/ui';
import { ExcludeThisBrowser } from '@/features/analytics/ExcludeThisBrowser';
import { getWorkspaceMessages } from '@/i18n/server';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { can } from '@/services/admin/rbac';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { a } = await getAdminText('admin');
  return {
    title: `${a.meta.title} | PDF NOVA`,
    robots: { index: false, follow: false, nocache: true },
  };
}

/**
 * Private admin application (/admin). Never linked from the customer navigation. The gate runs on the server
 * for every request (layout here, and again in each page and API route): signed-out → sign-in, not an admin →
 * access denied, admin without two-factor sign-in → asked to turn it on.
 * Languages: the site language when the admin has it — /admin (en), /fr/admin, /ar/admin (right-to-left);
 * src/proxy.ts sends the other site languages to /admin (src/features/admin/locales.ts).
 */
export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isAdminLocale(lang)) notFound();
  const [gate, { a }] = await Promise.all([currentGate(), getAdminText('admin')]);
  const frame = (body: ReactNode) => (
    <main id="main" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <BrandLogo height={28} />
      {body}
    </main>
  );
  if (gate.state === 'accounts-off')
    return frame(
      <NotAvailable title={a.gate.accountsOffTitle}>
        <p>{a.gate.accountsOffBody}</p>
      </NotAvailable>,
    );
  // Redirect here too (pages also do): a page's loading.tsx would otherwise stream a 200 before its redirect runs.
  if (gate.state === 'signed-out') redirect(await adminSignInPath());
  if (gate.state === 'denied')
    return frame(
      <NotAvailable title={a.gate.deniedTitle}>
        <p>{a.gate.deniedBody}</p>
        <p>
          <Link href="/" className="text-primary underline">
            {a.gate.backHome}
          </Link>
        </p>
      </NotAvailable>,
    );
  if (gate.state === 'needs-2fa')
    return frame(
      <NotAvailable title={a.gate.needs2faTitle}>
        <p>{a.gate.needs2faBody}</p>
        <p>
          <Link href="/account" className="text-primary underline">
            {a.gate.openSecurity}
          </Link>
        </p>
      </NotAvailable>,
    );

  const { admin } = gate;
  const nav = ADMIN_NAV.filter((item) => can(admin.role, item.permission));
  // Admin client components (AdminActions) get the shared strings and the admin API error texts.
  const messages = await getWorkspaceMessages(lang, [
    'admin',
    'admin-errors',
    'errors.api',
    'admin-billing', // TestCheckout
    'admin-analytics', // analytics/error.tsx
  ]);
  return (
    <WorkspaceMessagesProvider messages={messages}>
      <div className="min-h-screen bg-surface lg:flex">
        {/* Owner rule 2026-10-17: an admin's own devices are never counted (docs/ANALYTICS.md). */}
        <ExcludeThisBrowser />
        <aside
          aria-label={a.shell.sidebar}
          className="border-b border-hairline bg-surface-container-low lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-e lg:border-b-0"
        >
          <div className="flex items-center gap-2 px-4 py-4">
            <Link href="/admin" aria-label={a.shell.home}>
              <BrandLogo height={24} />
            </Link>
            <span className="rounded bg-primary-fixed px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-primary">
              {a.shell.badge}
            </span>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-1 lg:flex-col lg:overflow-y-auto">
            {nav.map((item) => (
              <AppNavLink key={item.href} href={item.href} icon={<Icon name={item.icon} size={20} />}>
                {a.nav[item.key]}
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
                {process.env.NODE_ENV === 'production' ? a.shell.production : a.shell.development}
              </span>
              <span className="hidden md:inline">{a.shell.warning}</span>
            </span>
            <span className="flex min-w-0 items-center gap-2 sm:gap-3">
              <AdminLanguageSwitcher label={a.shell.language} />
              <ThemeToggle />
              <span className="min-w-0 text-end text-label-md">
                <span className="block truncate text-on-surface">{admin.email}</span>
                <span className="block text-label-sm text-on-surface-variant">{a.roles[admin.role]}</span>
              </span>
              <Link
                href="/account"
                className="rounded-lg border border-hairline px-3 py-1.5 text-label-md hover:bg-surface-container"
              >
                {a.shell.account}
              </Link>
            </span>
          </header>
          <main id="main" className="mx-auto max-w-[1400px] p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </WorkspaceMessagesProvider>
  );
}
