import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { withBasePath } from '@/config/base-path';
import { TicketReply } from '@/features/support/SupportForms';
import { fmt } from '@/i18n/format';
import { intlLocale } from '@/i18n/intl';
import Link from '@/i18n/Link';
import { getLocale, getWorkspaceMessages, getWorkspaceText } from '@/i18n/server';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { buildMetadata } from '@/lib/seo/metadata';
import { guestKeyCookie } from '@/lib/support-guest-key';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { findTicketForViewer, listMessages } from '@/services/support/tickets';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ key?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const { ref } = await params;
  const { meta } = await getWorkspaceText(locale, 'support');
  return {
    ...buildMetadata({
      title: fmt(meta.ticketTitle, { ref }),
      description: meta.description,
      path: '/support',
      locale,
      noindex: true,
    }),
    // The guest link carries its key in the address: never send it to another site.
    referrer: 'no-referrer',
  };
}

/**
 * A customer's ticket: for the account that opened it, or for whoever holds the guest link's key. Anything
 * else — unknown reference, someone else's ticket, wrong key — is the same 404. Internal notes never load here.
 */
export default async function TicketPage({ params, searchParams }: Props) {
  const locale = await getLocale();
  const [{ ref }, search] = await Promise.all([params, searchParams]);
  // proxy.ts moves the emailed key into this cookie; `?key=` still works if the redirect was skipped.
  const key = typeof search.key === 'string' ? search.key : (await cookies()).get(guestKeyCookie(ref))?.value;
  const db = await getAppDatabase();
  if (!db) notFound();
  const session = await readSession(await headers());
  const ticket = findTicketForViewer(db, ref, { userId: session?.user.id, key });
  if (!ticket) notFound();
  const messages = listMessages(db, ticket.id, false);
  const t = await getWorkspaceText(locale, 'support');
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'medium', timeStyle: 'short' });
  const guestKey = ticket.guest ? key : undefined;
  // Guests' downloads carry the key in the ticket cookie, not in the link.
  const download = (id: number) => withBasePath(`/api/support/attachments/${id}`);

  return (
    <WorkspaceMessagesProvider messages={await getWorkspaceMessages(locale, ['support', 'errors.api'])}>
      <div className="flex w-full max-w-4xl flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
        <Link href="/support" className="flex items-center gap-1 text-label-md text-primary">
          <Icon name="arrow_back" size={18} className="rtl:-scale-x-100" />
          {t.ticket.back}
        </Link>
        <section className="flex flex-col gap-2">
          <p className="font-mono text-label-md text-on-surface-variant">{ticket.ref}</p>
          <h1 className="text-headline-lg tracking-tight break-words text-on-surface">{ticket.subject}</h1>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-body-sm text-on-surface-variant">
            <div className="flex items-center gap-1">
              <dt className="sr-only">{t.ticket.status}</dt>
              <dd>
                <Badge tone={ticket.status === 'waiting_customer' ? 'warning' : 'neutral'}>
                  <span data-testid="ticket-status">{t.statuses[ticket.status]}</span>
                </Badge>
              </dd>
            </div>
            <div className="flex gap-1">
              <dt>{t.ticket.category}:</dt>
              <dd>{t.categories[ticket.category]}</dd>
            </div>
            <dd>{fmt(t.ticket.opened, { date: date.format(ticket.createdAt) })}</dd>
          </dl>
          {guestKey && <p className="text-body-sm text-on-surface-variant">{t.ticket.guestNote}</p>}
        </section>

        <section aria-labelledby="conversation" className="flex flex-col gap-3">
          <h2 id="conversation" className="sr-only">
            {t.ticket.conversation}
          </h2>
          {messages.map((message) => (
            <article
              key={message.id}
              className={
                message.authorType === 'staff'
                  ? 'rounded-2xl border-s-4 border-primary bg-surface-container-lowest p-4 shadow-sm'
                  : 'rounded-2xl bg-surface-container-low p-4'
              }
            >
              <header className="mb-2 flex flex-wrap justify-between gap-2 text-label-md text-on-surface-variant">
                <span className="text-on-surface">
                  {message.authorType === 'staff' ? t.ticket.team : t.ticket.you}
                </span>
                <time dateTime={new Date(message.createdAt).toISOString()}>
                  {date.format(message.createdAt)}
                </time>
              </header>
              <p className="text-body-md break-words whitespace-pre-wrap text-on-surface">{message.body}</p>
              {message.attachments.map((file) => (
                <a
                  key={file.id}
                  href={download(file.id)}
                  className="mt-2 inline-flex items-center gap-1 text-label-md text-primary underline underline-offset-2"
                >
                  <Icon name="attach_file" size={16} />
                  {t.ticket.attachment}: {file.name}
                </a>
              ))}
            </article>
          ))}
        </section>

        <TicketReply ticketRef={ticket.ref} guestKey={guestKey} closed={ticket.status === 'closed'} />
      </div>
    </WorkspaceMessagesProvider>
  );
}
