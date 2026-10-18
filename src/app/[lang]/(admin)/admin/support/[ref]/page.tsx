import { notFound } from 'next/navigation';
import { withBasePath } from '@/config/base-path';
import { ActionButton, ActionForm, type FormField } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, TICKET_TONE } from '@/features/admin/ui';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import { getWorkspaceText } from '@/i18n/server';
import { can } from '@/services/admin/rbac';
import {
  getTicket,
  listMessages,
  supportStaff,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '@/services/support/tickets';

/** A select field (the field name is a variable: the icon scanner reads `name: '…'` literals as icon names). */
const select = (
  field: string,
  label: string,
  options: { value: string; label: string }[],
  defaultValue: string,
): FormField => ({ name: field, label, type: 'select', options, defaultValue });

export default async function AdminTicket({ params }: { params: Promise<{ ref: string }> }) {
  const admin = await adminPage('support.read');
  if (!admin) return <NoAccess />;
  const { t: tx, a, f, locale } = await getAdminText('admin-support');
  const topics = await getWorkspaceText(locale, 'support');
  const t = tx.ticket;
  const ticket = getTicket(admin.db, (await params).ref);
  if (!ticket) notFound();
  const messages = listMessages(admin.db, ticket.id, true);
  const staff = supportStaff(admin.db);
  const write = can(admin.role, 'support.write');
  const endpoint = `/api/admin/support/${ticket.ref}`;
  const statusOptions = TICKET_STATUSES.map((s) => ({ value: s, label: a.ticketStatus[s] }));
  const emailStatus = {
    none: null,
    sent: t.emailSent,
    failed: t.emailFailed,
    not_configured: t.emailNotConfigured,
  } as const;

  return (
    <>
      <PageHeader
        title={ticket.subject}
        intro={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{ticket.ref}</span>
            <Badge tone={TICKET_TONE[ticket.status]}>{a.ticketStatus[ticket.status]}</Badge>
            <span>
              {fmt(t.priorityLine, {
                priority: tx.priorities[ticket.priority],
                category: topics.categories[ticket.category],
              })}
            </span>
          </span>
        }
        actions={
          write &&
          (ticket.status === 'closed' ? (
            <ActionButton endpoint={endpoint} body={{ action: 'update', status: 'open' }} label={t.reopen} />
          ) : (
            <ActionButton
              endpoint={endpoint}
              body={{ action: 'update', status: 'closed' }}
              label={t.closeTicket}
              confirm={t.closeConfirm}
            />
          ))
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title={t.conversation}>
            <ol className="flex flex-col gap-3">
              {messages.map((m) => (
                <li
                  key={m.id}
                  data-testid={m.internal ? 'internal-note' : 'message'}
                  className={
                    m.internal
                      ? 'rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 dark:bg-amber-950'
                      : m.authorType === 'staff'
                        ? 'rounded-lg border-s-4 border-primary bg-surface-container-low p-3'
                        : 'rounded-lg bg-surface-container p-3'
                  }
                >
                  <p className="mb-1 flex flex-wrap items-center gap-2 text-label-sm text-on-surface-variant">
                    <span className="font-medium text-on-surface">
                      {m.authorType === 'customer'
                        ? fmt(t.customerAuthor, { name: ticket.name })
                        : (m.authorName ?? t.staff)}
                    </span>
                    {m.internal && <Badge tone="warn">{t.internalNote}</Badge>}
                    <span>{f.date(m.createdAt)}</span>
                    {emailStatus[m.emailStatus] && <span>· {emailStatus[m.emailStatus]}</span>}
                  </p>
                  <p dir="auto" className="text-body-sm break-words whitespace-pre-wrap text-on-surface">
                    {m.body}
                  </p>
                  {m.attachments.map((at) => (
                    <a
                      key={at.id}
                      href={withBasePath(`/api/support/attachments/${at.id}`)}
                      dir="auto"
                      className="mt-1 block text-label-md text-primary underline"
                    >
                      {fmt(t.attachment, {
                        name: at.name,
                        mime: at.mime.split(';')[0],
                        kb: f.num(Math.ceil(at.size / 1024)),
                      })}
                    </a>
                  ))}
                </li>
              ))}
            </ol>
          </Card>
          {write ? (
            <>
              <Card title={t.replyTitle}>
                <ActionForm
                  endpoint={endpoint}
                  base={{ action: 'reply' }}
                  submit={t.sendReply}
                  resetOnSuccess
                  fields={[
                    { name: 'body', label: t.reply, type: 'textarea', required: true, maxLength: 10_000 },
                    select('status', t.statusAfterReply, statusOptions, 'waiting_customer'),
                  ]}
                />
                <p className="mt-2 text-label-sm text-on-surface-variant">
                  {ticket.guest
                    ? fmt(t.emailedToGuest, { email: `⁨${ticket.email}⁩` })
                    : fmt(t.emailedTo, { email: `⁨${ticket.email}⁩` })}
                </p>
              </Card>
              <Card title={t.noteTitle}>
                <ActionForm
                  endpoint={endpoint}
                  base={{ action: 'note' }}
                  submit={t.addNote}
                  resetOnSuccess
                  fields={[
                    {
                      name: 'body',
                      label: t.noteLabel,
                      type: 'textarea',
                      required: true,
                      maxLength: 10_000,
                    },
                  ]}
                />
              </Card>
            </>
          ) : (
            <p className="text-body-sm text-on-surface-variant">{t.readOnly}</p>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Card title={t.customer}>
            <dl className="space-y-2 text-body-sm">
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.name}</dt>
                <dd dir="auto">{ticket.name}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.email}</dt>
                <dd className="break-all" dir="auto">
                  {ticket.email}
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.account}</dt>
                <dd>
                  {ticket.userId ? (
                    <Link href={`/admin/users/${ticket.userId}`} className="text-primary underline">
                      {t.openUser}
                    </Link>
                  ) : ticket.guest ? (
                    t.guestAccount
                  ) : (
                    t.accountDeleted
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.language}</dt>
                <dd>
                  <bdi>{ticket.locale}</bdi>
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.createdUpdated}</dt>
                <dd>
                  {f.date(ticket.createdAt)} · {f.date(ticket.updatedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">{t.lastMessages}</dt>
                <dd>
                  {f.date(ticket.lastCustomerAt)} · {f.date(ticket.lastStaffAt)}
                </dd>
              </div>
              {ticket.closedAt && (
                <div>
                  <dt className="text-label-sm text-on-surface-variant">{t.closed}</dt>
                  <dd>{f.date(ticket.closedAt)}</dd>
                </div>
              )}
            </dl>
          </Card>
          {write && (
            <Card title={t.ticketCard}>
              <ActionForm
                endpoint={endpoint}
                base={{ action: 'update' }}
                submit={t.save}
                fields={[
                  select('status', tx.list.status, statusOptions, ticket.status),
                  select(
                    'priority',
                    tx.list.priority,
                    TICKET_PRIORITIES.map((p) => ({ value: p, label: tx.priorities[p] })),
                    ticket.priority,
                  ),
                  select(
                    'category',
                    tx.list.category,
                    TICKET_CATEGORIES.map((c) => ({ value: c, label: topics.categories[c] })),
                    ticket.category,
                  ),
                  select(
                    'assigneeId',
                    tx.list.assignee,
                    [
                      { value: '', label: tx.list.unassigned },
                      ...staff.map((s) => ({ value: s.id, label: s.name || s.email })),
                    ],
                    ticket.assigneeId ?? '',
                  ),
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
