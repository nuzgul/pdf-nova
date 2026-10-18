import { withBasePath } from '@/config/base-path';
import Link from '@/i18n/Link';
import { getAdminText } from '@/features/admin/i18n';
import { ActionButton } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { can } from '@/services/admin/rbac';
import {
  Badge,
  Card,
  NoAccess,
  PageHeader,
  Pager,
  pageParam,
  ROW_LINK,
  Table,
  Td,
  TICKET_TONE,
} from '@/features/admin/ui';
import { localizePath } from '@/i18n/config';
import { getWorkspaceText } from '@/i18n/server';
import {
  searchTickets,
  supportStaff,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from '@/services/support/tickets';

const PAGE_SIZE = 25;
const oneOf = <T extends string>(list: readonly T[], value: string | undefined) =>
  (list as readonly string[]).includes(value ?? '') ? (value as T) : undefined;

export default async function AdminSupport({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    category?: string;
    assignee?: string;
    page?: string;
  }>;
}) {
  const admin = await adminPage('support.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-support');
  const topics = await getWorkspaceText(locale, 'support');
  const l = t.list;
  const write = can(admin.role, 'support.write');
  const sp = await searchParams;
  const staff = supportStaff(admin.db);
  const filters = {
    q: sp.q,
    status: oneOf<TicketStatus>(TICKET_STATUSES, sp.status),
    priority: oneOf<TicketPriority>(TICKET_PRIORITIES, sp.priority),
    category: oneOf<TicketCategory>(TICKET_CATEGORIES, sp.category),
    assignee: sp.assignee === 'none' || staff.some((s) => s.id === sp.assignee) ? sp.assignee : undefined,
  };
  const page = pageParam(sp.page);
  const { rows, total } = searchTickets(admin.db, { ...filters, page, pageSize: PAGE_SIZE });
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  const select = (name: string, label: string, value: string | undefined, options: [string, string][]) => (
    <label className="text-label-md">
      {label}
      <select name={name} defaultValue={value ?? ''} className={`${input} mt-1 block`}>
        <option value="">{l.all}</option>
        {options.map(([v, o]) => (
          <option key={v} value={v}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <PageHeader title={l.title} intro={l.intro} />
      <Card>
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, '/admin/support'))}
        >
          <label className="min-w-48 flex-1 text-label-md">
            {l.search}
            <input
              name="q"
              defaultValue={sp.q}
              placeholder={l.searchPlaceholder}
              dir="auto"
              className={`${input} mt-1 block w-full`}
            />
          </label>
          {select(
            'status',
            l.status,
            filters.status,
            TICKET_STATUSES.map((s) => [s, a.ticketStatus[s]]),
          )}
          {select(
            'priority',
            l.priority,
            filters.priority,
            TICKET_PRIORITIES.map((p) => [p, t.priorities[p]]),
          )}
          {select(
            'category',
            l.category,
            filters.category,
            TICKET_CATEGORIES.map((c) => [c, topics.categories[c]]),
          )}
          {select('assignee', l.assignee, filters.assignee, [
            ['none', l.unassigned],
            ...staff.map((s): [string, string] => [s.id, s.name || s.email]),
          ])}
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {l.apply}
          </button>
        </form>
        <Table head={[...l.head, a.ui.actions]} empty={l.empty}>
          {rows.map((tk) => (
            <tr key={tk.id}>
              <Td>
                <Link
                  href={`/admin/support/${tk.ref}`}
                  className="font-mono font-medium text-primary hover:underline"
                >
                  {tk.ref}
                </Link>
                <span dir="auto" className="block max-w-xs truncate text-label-sm text-on-surface">
                  {tk.subject}
                </span>
              </Td>
              <Td>
                {tk.userId ? (
                  <Link href={`/admin/users/${tk.userId}`} className="text-primary hover:underline">
                    <bdi>{tk.email}</bdi>
                  </Link>
                ) : (
                  <bdi>{tk.email}</bdi>
                )}
                <span className="block text-label-sm text-on-surface-variant">
                  <bdi>{tk.name}</bdi>
                  {tk.userId ? '' : l.guestSuffix}
                </span>
              </Td>
              <Td>
                <Badge tone={TICKET_TONE[tk.status]}>{a.ticketStatus[tk.status]}</Badge>
              </Td>
              <Td>
                {tk.priority === 'urgent' || tk.priority === 'high' ? (
                  <Badge tone="bad">{t.priorities[tk.priority]}</Badge>
                ) : (
                  t.priorities[tk.priority]
                )}
              </Td>
              <Td>{topics.categories[tk.category]}</Td>
              <Td>{tk.assigneeName ?? a.ui.none}</Td>
              <Td className="whitespace-nowrap">{f.date(tk.createdAt)}</Td>
              <Td className="whitespace-nowrap">{f.date(tk.updatedAt)}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <Link href={`/admin/support/${tk.ref}`} className={ROW_LINK}>
                    {a.ui.open}
                  </Link>
                  {write &&
                    (tk.status === 'closed' ? (
                      <ActionButton
                        endpoint={`/api/admin/support/${tk.ref}`}
                        body={{ action: 'update', status: 'open' }}
                        label={t.ticket.reopen}
                      />
                    ) : (
                      <ActionButton
                        endpoint={`/api/admin/support/${tk.ref}`}
                        body={{ action: 'update', status: 'closed' }}
                        label={t.ticket.closeTicket}
                        confirm={t.ticket.closeConfirm}
                      />
                    ))}
                </div>
              </Td>
            </tr>
          ))}
        </Table>
        <Pager path="/admin/support" page={page} pageSize={PAGE_SIZE} total={total} params={{ ...filters }} />
      </Card>
    </>
  );
}
