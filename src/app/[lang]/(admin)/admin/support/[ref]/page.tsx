import { notFound } from 'next/navigation';
import { withBasePath } from '@/config/base-path';
import { ActionButton, ActionForm, type FormField } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, NoAccess, PageHeader, TICKET_STATUS } from '@/features/admin/ui';
import Link from '@/i18n/Link';
import en from '@/i18n/messages/en/workspaces/support';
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

const EMAIL_STATUS = {
  none: null,
  sent: 'email sent',
  failed: 'email failed',
  not_configured: 'email not configured',
} as const;

export default async function AdminTicket({ params }: { params: Promise<{ ref: string }> }) {
  const admin = await adminPage('support.read');
  if (!admin) return <NoAccess />;
  const ticket = getTicket(admin.db, (await params).ref);
  if (!ticket) notFound();
  const messages = listMessages(admin.db, ticket.id, true);
  const staff = supportStaff(admin.db);
  const write = can(admin.role, 'support.write');
  const endpoint = `/api/admin/support/${ticket.ref}`;
  const statusOptions = TICKET_STATUSES.map((s) => ({ value: s, label: TICKET_STATUS[s].label }));
  const status = TICKET_STATUS[ticket.status];

  return (
    <>
      <PageHeader
        title={ticket.subject}
        intro={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{ticket.ref}</span>
            <Badge tone={status.tone}>{status.label}</Badge>
            <span>
              {ticket.priority} priority · {en.categories[ticket.category]}
            </span>
          </span>
        }
        actions={
          write &&
          (ticket.status === 'closed' ? (
            <ActionButton endpoint={endpoint} body={{ action: 'update', status: 'open' }} label="Reopen" />
          ) : (
            <ActionButton
              endpoint={endpoint}
              body={{ action: 'update', status: 'closed' }}
              label="Close ticket"
              confirm="Close this ticket? The customer can still reply, which reopens it."
            />
          ))
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title="Conversation">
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
                      {m.authorType === 'customer' ? `${ticket.name} (customer)` : (m.authorName ?? 'Staff')}
                    </span>
                    {m.internal && <Badge tone="warn">Internal note</Badge>}
                    <span>{fmtDate(m.createdAt)}</span>
                    {EMAIL_STATUS[m.emailStatus] && <span>· {EMAIL_STATUS[m.emailStatus]}</span>}
                  </p>
                  <p className="text-body-sm break-words whitespace-pre-wrap text-on-surface">{m.body}</p>
                  {m.attachments.map((a) => (
                    <a
                      key={a.id}
                      href={withBasePath(`/api/support/attachments/${a.id}`)}
                      className="mt-1 block text-label-md text-primary underline"
                    >
                      Attachment: {a.name} ({a.mime.split(';')[0]}, {Math.ceil(a.size / 1024)} KB)
                    </a>
                  ))}
                </li>
              ))}
            </ol>
          </Card>
          {write ? (
            <>
              <Card title="Reply to the customer">
                <ActionForm
                  endpoint={endpoint}
                  base={{ action: 'reply' }}
                  submit="Send reply"
                  resetOnSuccess
                  fields={[
                    { name: 'body', label: 'Reply', type: 'textarea', required: true, maxLength: 10_000 },
                    select('status', 'Status after the reply', statusOptions, 'waiting_customer'),
                  ]}
                />
                <p className="mt-2 text-label-sm text-on-surface-variant">
                  Emailed to {ticket.email}
                  {ticket.guest
                    ? ' (guest: the email contains the reply; they answer through their private link)'
                    : ''}
                  .
                </p>
              </Card>
              <Card title="Internal note">
                <ActionForm
                  endpoint={endpoint}
                  base={{ action: 'note' }}
                  submit="Add note"
                  resetOnSuccess
                  fields={[
                    {
                      name: 'body',
                      label: 'Note (never shown to the customer)',
                      type: 'textarea',
                      required: true,
                      maxLength: 10_000,
                    },
                  ]}
                />
              </Card>
            </>
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              Your role can read tickets but not answer them.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Card title="Customer">
            <dl className="space-y-2 text-body-sm">
              <div>
                <dt className="text-label-sm text-on-surface-variant">Name</dt>
                <dd>{ticket.name}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">Email</dt>
                <dd className="break-all">{ticket.email}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">Account</dt>
                <dd>
                  {ticket.userId ? (
                    <Link href={`/admin/users/${ticket.userId}`} className="text-primary underline">
                      Open user
                    </Link>
                  ) : ticket.guest ? (
                    'Guest (private link)'
                  ) : (
                    'Account deleted'
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">Language</dt>
                <dd>{ticket.locale}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">Created · updated</dt>
                <dd>
                  {fmtDate(ticket.createdAt)} · {fmtDate(ticket.updatedAt)}
                </dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant">Last customer · staff message</dt>
                <dd>
                  {fmtDate(ticket.lastCustomerAt)} · {fmtDate(ticket.lastStaffAt)}
                </dd>
              </div>
              {ticket.closedAt && (
                <div>
                  <dt className="text-label-sm text-on-surface-variant">Closed</dt>
                  <dd>{fmtDate(ticket.closedAt)}</dd>
                </div>
              )}
            </dl>
          </Card>
          {write && (
            <Card title="Ticket">
              <ActionForm
                endpoint={endpoint}
                base={{ action: 'update' }}
                submit="Save"
                fields={[
                  select('status', 'Status', statusOptions, ticket.status),
                  select(
                    'priority',
                    'Priority',
                    TICKET_PRIORITIES.map((p) => ({ value: p, label: p })),
                    ticket.priority,
                  ),
                  select(
                    'category',
                    'Category',
                    TICKET_CATEGORIES.map((c) => ({ value: c, label: en.categories[c] })),
                    ticket.category,
                  ),
                  select(
                    'assigneeId',
                    'Assignee',
                    [
                      { value: '', label: 'Unassigned' },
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
