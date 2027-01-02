import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { siteConfig } from '@/config/site';
import { SupportForm } from '@/features/support/SupportForms';
import { intlLocale } from '@/i18n/intl';
import Link from '@/i18n/Link';
import { fmtNodes } from '@/i18n/nodes';
import { getLocale, getWorkspaceMessages, getWorkspaceText } from '@/i18n/server';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { websiteMailto } from '@/lib/contact';
import { buildMetadata } from '@/lib/seo/metadata';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { captchaSiteKey } from '@/services/security/turnstile';
import { listUserTickets } from '@/services/support/tickets';

// Who is signed in (prefilled form, "My support tickets") is known per request only.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getWorkspaceText(locale, 'support');
  return buildMetadata({
    title: meta.title,
    description: meta.description,
    path: '/support',
    locale,
    noindex: true,
  });
}

export default async function SupportPage() {
  const locale = await getLocale();
  const t = await getWorkspaceText(locale, 'support');
  const db = await getAppDatabase();
  const session = db ? await readSession(await headers()) : null;
  const tickets = session && db ? listUserTickets(db, session.user.id) : [];
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'medium' });
  const mail = (
    <a
      className="text-primary underline underline-offset-2"
      href={websiteMailto(siteConfig.supportEmail, 'Support request')}
    >
      {siteConfig.supportEmail}
    </a>
  );

  return (
    <WorkspaceMessagesProvider messages={await getWorkspaceMessages(locale, ['support', 'errors.api'])}>
      <div className="flex w-full flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
        <section className="flex flex-col gap-1">
          <p className="text-section-header tracking-wider text-primary uppercase">{t.page.eyebrow}</p>
          <h1 className="text-headline-xl tracking-tight text-on-surface">{t.page.heading}</h1>
          <p className="max-w-2xl text-body-md text-on-surface-variant">{t.page.intro}</p>
        </section>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {db ? (
              <SupportForm
                signedIn={Boolean(session)}
                name={session?.user.name ?? ''}
                email={session?.user.email ?? ''}
                supportEmail={siteConfig.supportEmail}
                captchaSiteKey={captchaSiteKey()}
              />
            ) : (
              <p role="status" className="rounded-2xl bg-surface-container-lowest p-5 text-body-md shadow-sm">
                {fmtNodes(t.page.notConfigured, { email: mail })}
              </p>
            )}
          </div>

          <aside className="flex flex-col gap-5 lg:col-span-5">
            <section
              aria-labelledby="my-tickets"
              className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
            >
              <h2 id="my-tickets" className="text-headline-sm text-on-surface">
                {t.list.title}
              </h2>
              {!session ? (
                <p className="text-body-md text-on-surface-variant">
                  {fmtNodes(t.list.signIn, {
                    signIn: (
                      <Link
                        href="/sign-in?next=%2Fsupport"
                        className="text-primary underline underline-offset-2"
                      >
                        {t.list.signInLink}
                      </Link>
                    ),
                  })}
                </p>
              ) : tickets.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">{t.list.empty}</p>
              ) : (
                <ul className="flex flex-col divide-y divide-hairline">
                  {tickets.map((ticket) => (
                    <li key={ticket.ref} className="py-2">
                      <Link
                        href={`/support/ticket/${ticket.ref}`}
                        className="flex flex-col gap-0.5 rounded-lg px-2 py-1 hover:bg-surface-container"
                      >
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-label-md text-on-surface-variant">
                            {ticket.ref}
                          </span>
                          <span className="text-label-sm text-on-surface-variant">
                            {t.statuses[ticket.status]} · {date.format(ticket.updatedAt)}
                          </span>
                        </span>
                        <span className="text-body-md text-on-surface">{ticket.subject}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="flex flex-col gap-2 rounded-2xl bg-surface-container-low p-5 text-body-sm text-on-surface-variant">
              <p>{fmtNodes(t.page.emailUs, { email: mail })}</p>
              <p>{t.page.privacy}</p>
            </section>
          </aside>
        </div>
      </div>
    </WorkspaceMessagesProvider>
  );
}
