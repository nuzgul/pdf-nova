import { withBasePath } from '@/config/base-path';
import Link from '@/i18n/Link';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  Card,
  fmtDate,
  NoAccess,
  PageHeader,
  Pager,
  pageParam,
  Table,
  Td,
  TICKET_STATUS,
} from '@/features/admin/ui';
import en from '@/i18n/messages/en/workspaces/support';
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
        <option value="">All</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <PageHeader
        title="Support"
        intro="Tickets from the Help & Support form. Customers never see internal notes; message text is not written to the audit log."
      />
      <Card>
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath('/admin/support')}>
          <label className="min-w-48 flex-1 text-label-md">
            Search
            <input
              name="q"
              defaultValue={sp.q}
              placeholder="Reference, email or subject"
              className={`${input} mt-1 block w-full`}
            />
          </label>
          {select(
            'status',
            'Status',
            filters.status,
            TICKET_STATUSES.map((s) => [s, TICKET_STATUS[s].label]),
          )}
          {select(
            'priority',
            'Priority',
            filters.priority,
            TICKET_PRIORITIES.map((p) => [p, p]),
          )}
          {select(
            'category',
            'Category',
            filters.category,
            TICKET_CATEGORIES.map((c) => [c, en.categories[c]]),
          )}
          {select('assignee', 'Assignee', filters.assignee, [
            ['none', 'Unassigned'],
            ...staff.map((s): [string, string] => [s.id, s.name || s.email]),
          ])}
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
        </form>
        <Table
          head={['Ticket', 'Customer', 'Status', 'Priority', 'Category', 'Assignee', 'Created', 'Updated']}
          empty="No tickets match."
        >
          {rows.map((t) => (
            <tr key={t.id}>
              <Td>
                <Link
                  href={`/admin/support/${t.ref}`}
                  className="font-mono font-medium text-primary hover:underline"
                >
                  {t.ref}
                </Link>
                <span className="block max-w-xs truncate text-label-sm text-on-surface">{t.subject}</span>
              </Td>
              <Td>
                {t.userId ? (
                  <Link href={`/admin/users/${t.userId}`} className="text-primary hover:underline">
                    {t.email}
                  </Link>
                ) : (
                  t.email
                )}
                <span className="block text-label-sm text-on-surface-variant">
                  {t.name}
                  {t.userId ? '' : ' · guest'}
                </span>
              </Td>
              <Td>
                <Badge tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</Badge>
              </Td>
              <Td>
                {t.priority === 'urgent' || t.priority === 'high' ? (
                  <Badge tone="bad">{t.priority}</Badge>
                ) : (
                  t.priority
                )}
              </Td>
              <Td>{en.categories[t.category]}</Td>
              <Td>{t.assigneeName ?? '—'}</Td>
              <Td className="whitespace-nowrap">{fmtDate(t.createdAt)}</Td>
              <Td className="whitespace-nowrap">{fmtDate(t.updatedAt)}</Td>
            </tr>
          ))}
        </Table>
        <Pager path="/admin/support" page={page} pageSize={PAGE_SIZE} total={total} params={{ ...filters }} />
      </Card>
    </>
  );
}
