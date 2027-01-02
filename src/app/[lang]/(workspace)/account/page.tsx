import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from '@/i18n/Link';
import { redirect } from 'next/navigation';
import {
  ic_cloud,
  ic_data_usage,
  ic_download,
  ic_help,
  ic_workspace_premium,
} from '@/components/icons/paths';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink, buttonClasses } from '@/components/ui/Button';
import { AccountMessages } from '@/features/account/AccountMessages';
import { AccountNotices } from '@/features/account/AccountNotices';
import {
  DeleteAccountSection,
  ProfileSection,
  SecuritySection,
  SessionsSection,
  SignInMethodsSection,
  SignOutButton,
} from '@/features/account/AccountSections';
import { BillingSection, planSourceText } from '@/features/account/BillingSection';
import { Card } from '@/features/account/Card';
import { billingErrorTexts } from '@/features/pricing/billing-texts';
import { ConnectedDrives } from '@/features/cloud-drives/ConnectedDrives';
import { first } from '@/features/account/page-helpers';
import { withBasePath } from '@/config/base-path';
import { localizePath } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { getT, getWorkspaceText } from '@/i18n/server';
import { EntitlementService } from '@/lib/entitlements/service';
import { providerLabel } from '@/lib/auth/providers';
import { buildMetadata } from '@/lib/seo/metadata';
import { countBackupCodes } from '@/services/auth/account-security';
import { getAppDatabase, getAuth, getPublicAuthInfo } from '@/services/auth/instance';
import { isBillingConfigured } from '@/services/billing';
import { isCheckoutOpen } from '@/services/billing/open';
import { billingSummary } from '@/services/billing/summary';
import { readSession } from '@/services/auth/session';
import { listSessionSummaries } from '@/services/auth/sessions';
import { captchaSiteKey } from '@/services/security/turnstile';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.account.page.meta.title,
    description: m.account.page.meta.description,
    path: '/account',
    locale,
    noindex: true,
  });
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, m } = await getT();
  const t = m.account.page;
  const info = getPublicAuthInfo();
  if (!info.configured) {
    return (
      <div className="flex w-full max-w-xl flex-col gap-4 px-4 pt-8 pb-10 sm:px-6">
        <h1 className="text-headline-xl tracking-tight text-on-surface">{t.notConfigured.title}</h1>
        <p className="text-body-md text-on-surface-variant">{t.notConfigured.body}</p>
        <div>
          <ButtonLink href="/tools">{t.notConfigured.browseTools}</ButtonLink>
        </div>
      </div>
    );
  }

  const requestHeaders = await headers();
  const session = await readSession(requestHeaders);
  if (!session) {
    const next = encodeURIComponent(localizePath(locale, '/account'));
    redirect(localizePath(locale, `/sign-in?next=${next}`));
  }
  const auth = (await getAuth())!;
  const [accounts, sessions, search, db, billingErrors] = await Promise.all([
    auth.api.listUserAccounts({ headers: requestHeaders }),
    listSessionSummaries(session.user.id, session.sessionId),
    searchParams,
    getAppDatabase(),
    billingErrorTexts(locale),
  ]);

  const { user } = session;
  const subject = { planId: user.planId };
  const sessionLimit = EntitlementService.limit(subject, 'maxSessions');
  const methods = accounts.map((account) => ({
    id: account.id,
    providerId: account.providerId,
  }));
  const hasPassword = methods.some((method) => method.providerId === 'credential');
  // Only how many are left; the codes themselves are shown once, when they are made.
  const backupCodesLeft = user.twoFactorEnabled ? await countBackupCodes(auth, user.id) : null;
  // Billing rows are shown whenever they exist; the Stripe buttons only when Stripe is configured.
  const billing = db ? billingSummary(db, user.id) : null;
  const billingOn = isBillingConfigured();
  const planNames = {
    free: m.pricing.plans.free.name,
    pro: m.pricing.plans.pro.name,
    enterprise: m.pricing.plans.enterprise.name,
  };
  const help = (await getWorkspaceText(locale, 'support')).accountCard;

  return (
    <AccountMessages>
      <div className="flex w-full flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
        <section className="flex flex-col gap-1">
          <p className="text-section-header tracking-wider text-primary uppercase">{t.eyebrow}</p>
          <h1 className="text-headline-xl tracking-tight text-on-surface">{t.heading}</h1>
          <p className="max-w-2xl text-body-md text-on-surface-variant">{t.intro}</p>
        </section>

        <AccountNotices errorCode={first(search.error)} />

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-8">
            <ProfileSection
              name={user.name}
              email={user.email}
              emailVerified={user.emailVerified}
              canSendEmail={info.canSendEmail}
              captchaSiteKey={captchaSiteKey()}
            />
            <BillingSection
              summary={billing}
              planId={user.planId}
              billingOn={billingOn}
              checkoutOpen={isCheckoutOpen()}
              locale={locale}
              t={t}
              planNames={planNames}
              planBadges={m.pricing.plans.badges}
              errors={billingErrors}
            />
            <SignInMethodsSection methods={methods} available={info.providers} />
            <SessionsSection sessions={sessions} />
            <SecuritySection
              hasPassword={hasPassword}
              canSendEmail={info.canSendEmail}
              email={user.email}
              emailVerified={user.emailVerified}
              twoFactorEnabled={user.twoFactorEnabled}
              backupCodesLeft={backupCodesLeft}
              providerNames={methods
                .filter((method) => method.providerId !== 'credential')
                .map((method) => providerLabel(method.providerId))}
            />
          </div>

          <aside className="flex flex-col gap-5 lg:col-span-4">
            <Card id="plan" title={t.plan.title} description={t.plan.description} icon={ic_workspace_premium}>
              <dl className="flex flex-col gap-3 text-body-md">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-label-md text-on-surface-variant">{t.plan.current}</dt>
                  <dd className="flex flex-wrap items-center gap-2 text-title-md text-on-surface">
                    {m.pricing.plans[user.planId].name}
                    <Badge tone={user.planId === 'free' ? 'neutral' : 'pro'}>
                      {m.pricing.plans.badges[user.planId]}
                    </Badge>
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-label-md text-on-surface-variant">{t.plan.subscription}</dt>
                  <dd className="text-on-surface">{planSourceText(billing, billingOn, t, locale)}</dd>
                </div>
                {sessionLimit !== null && (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-label-md text-on-surface-variant">{t.plan.devices}</dt>
                    <dd className="text-on-surface">{fmt(t.plan.devicesLimit, { count: sessionLimit })}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-4">
                <Link href="/pricing" className="text-label-md text-primary underline underline-offset-2">
                  {t.plan.compare}
                </Link>
              </p>
            </Card>

            <Card
              id="cloud-drives"
              title={t.cloudDrives.title}
              description={t.cloudDrives.description}
              icon={ic_cloud}
            >
              <p className="mb-3 text-body-md text-on-surface-variant">{t.cloudDrives.body}</p>
              <ConnectedDrives notConfigured={t.cloudDrives.notConfigured} />
            </Card>

            <Card
              id="storage"
              title={t.storage.title}
              description={t.storage.description}
              icon={ic_data_usage}
              badge={t.notAvailable}
            >
              <p className="text-body-md text-on-surface-variant">{t.storage.body}</p>
            </Card>

            <Card id="support" title={help.title} description={help.description} icon={ic_help}>
              <p className="text-body-md text-on-surface-variant">{help.body}</p>
              <p className="mt-3">
                <Link href="/support" className="text-label-md text-primary underline underline-offset-2">
                  {help.link}
                </Link>
              </p>
            </Card>

            <section className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm">
              <h2 className="text-headline-sm text-on-surface">{t.signOut.title}</h2>
              <p className="text-body-sm text-on-surface-variant">{t.signOut.body}</p>
              <SignOutButton />
            </section>

            <Card id="export" title={t.exportData.title} description={t.exportData.body} icon={ic_download}>
              <a href={withBasePath('/api/account/export')} className={buttonClasses({ variant: 'neutral' })}>
                {t.exportData.button}
              </a>
            </Card>

            <DeleteAccountSection
              hasPassword={hasPassword}
              email={user.email}
              twoFactorEnabled={user.twoFactorEnabled}
            />
          </aside>
        </div>
      </div>
    </AccountMessages>
  );
}
