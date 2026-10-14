import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ic_cloud, ic_data_usage, ic_workspace_premium } from '@/components/icons/paths';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { AccountNotices } from '@/features/account/AccountNotices';
import {
  DeleteAccountSection,
  ProfileSection,
  SecuritySection,
  SessionsSection,
  SignInMethodsSection,
  SignOutButton,
} from '@/features/account/AccountSections';
import { Card } from '@/features/account/Card';
import { first } from '@/features/account/page-helpers';
import { socialErrorMessage } from '@/features/account/error-messages';
import { PLANS } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { providerLabel } from '@/lib/auth/providers';
import { buildMetadata } from '@/lib/seo/metadata';
import { countBackupCodes } from '@/services/auth/account-security';
import { getAuth, getPublicAuthInfo } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { listSessionSummaries } from '@/services/auth/sessions';

// Read per request: which sign-in methods exist and who is signed in are not known at build time.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Account',
  description: 'Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.',
  path: '/account',
  noindex: true,
});

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const info = getPublicAuthInfo();
  if (!info.configured) {
    return (
      <div className="flex w-full max-w-xl flex-col gap-4 px-4 pt-8 pb-10 sm:px-6">
        <h1 className="text-headline-xl tracking-tight text-on-surface">Account</h1>
        <p className="text-body-md text-on-surface-variant">
          Accounts are not set up on this site yet. Every free tool works without one, and your files stay in
          your browser.
        </p>
        <div>
          <ButtonLink href="/tools">Browse tools</ButtonLink>
        </div>
      </div>
    );
  }

  const requestHeaders = await headers();
  const session = await readSession(requestHeaders);
  if (!session) redirect('/sign-in?next=%2Faccount');
  const auth = (await getAuth())!;
  const [accounts, sessions, search] = await Promise.all([
    auth.api.listUserAccounts({ headers: requestHeaders }),
    listSessionSummaries(session.user.id, session.sessionId),
    searchParams,
  ]);

  const { user } = session;
  const subject = { planId: user.planId };
  const plan = PLANS[user.planId];
  const sessionLimit = EntitlementService.limit(subject, 'maxSessions');
  const methods = accounts.map((account) => ({
    id: account.id,
    providerId: account.providerId,
  }));
  const hasPassword = methods.some((method) => method.providerId === 'credential');
  // Only how many are left; the codes themselves are shown once, when they are made.
  const backupCodesLeft = user.twoFactorEnabled ? await countBackupCodes(auth, user.id) : null;
  const linkError = socialErrorMessage(first(search.error));

  return (
    <div className="flex w-full flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
      <section className="flex flex-col gap-1">
        <p className="text-section-header tracking-wider text-primary uppercase">Account</p>
        <h1 className="text-headline-xl tracking-tight text-on-surface">Your account</h1>
        <p className="max-w-2xl text-body-md text-on-surface-variant">
          Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
        </p>
      </section>

      <AccountNotices linkError={linkError ?? undefined} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <ProfileSection
            name={user.name}
            email={user.email}
            emailVerified={user.emailVerified}
            canSendEmail={info.canSendEmail}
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
          <Card id="plan" title="Plan" description="What your account includes." icon={ic_workspace_premium}>
            <dl className="flex flex-col gap-3 text-body-md">
              <div className="flex flex-col gap-0.5">
                <dt className="text-label-md text-on-surface-variant">Current plan</dt>
                <dd className="flex flex-wrap items-center gap-2 text-title-md text-on-surface">
                  {plan.name}
                  <Badge tone={user.planId === 'free' ? 'neutral' : 'pro'}>
                    {user.planId === 'free' ? 'FREE' : user.planId.toUpperCase()}
                  </Badge>
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-label-md text-on-surface-variant">Subscription</dt>
                <dd className="text-on-surface">No subscription — payments are not enabled yet.</dd>
              </div>
              {sessionLimit !== null && (
                <div className="flex flex-col gap-0.5">
                  <dt className="text-label-md text-on-surface-variant">Devices</dt>
                  <dd className="text-on-surface">Up to {sessionLimit} devices can be signed in at once.</dd>
                </div>
              )}
            </dl>
            <p className="mt-4">
              <Link href="/pricing" className="text-label-md text-primary underline underline-offset-2">
                Compare plans
              </Link>
            </p>
          </Card>

          <Card
            id="cloud-drives"
            title="Cloud drives"
            description="Google Drive, Dropbox, OneDrive and SharePoint."
            icon={ic_cloud}
            badge="Not available yet"
          >
            <p className="text-body-md text-on-surface-variant">
              Connecting a cloud drive to open and save files is not built yet. Nothing is connected to your
              account.
            </p>
          </Card>

          <Card
            id="storage"
            title="Storage usage"
            description="Cloud storage for your documents."
            icon={ic_data_usage}
            badge="Not available yet"
          >
            <p className="text-body-md text-on-surface-variant">
              PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files
              stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
            </p>
          </Card>

          <Card
            id="billing"
            title="Billing"
            description="Invoices and payment method."
            icon={ic_workspace_premium}
            badge="Not available yet"
          >
            <p className="text-body-md text-on-surface-variant">
              Payments are not enabled yet. You are not being charged and no payment details are stored.
            </p>
          </Card>

          <section className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm">
            <h2 className="text-headline-sm text-on-surface">Sign out</h2>
            <p className="text-body-sm text-on-surface-variant">Ends the session in this browser only.</p>
            <SignOutButton />
          </section>

          <DeleteAccountSection
            hasPassword={hasPassword}
            email={user.email}
            twoFactorEnabled={user.twoFactorEnabled}
          />
        </aside>
      </div>
    </div>
  );
}
