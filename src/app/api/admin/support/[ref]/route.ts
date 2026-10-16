import { adminRoute, audit, badRequest, readJson, requirePermission } from '@/services/admin/guard';
import { ApiError, NO_STORE } from '@/services/api/errors';
import { sendStaffReplyMail } from '@/services/support/mail';
import {
  addMessage,
  getTicket,
  supportStaff,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  updateTicket,
  validateMessage,
  type TicketChanges,
} from '@/services/support/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const pick = <T extends string>(list: readonly T[], value: unknown, label: string): T | undefined => {
  if (value === undefined || value === '') return undefined;
  if (!(list as readonly unknown[]).includes(value)) badRequest(`Unknown ${label}.`);
  return value as T;
};

/**
 * POST /api/admin/support/:ref  (support.write)
 * { action: 'reply', body, status? }  — emails the customer;  { action: 'note', body } — internal, never shown
 * to the customer;  { action: 'update', status?, priority?, category?, assigneeId? } ('' = unassigned).
 * Audited without message text.
 */
export const POST = adminRoute(
  'support.read',
  async (request, admin, { params }: { params: Promise<{ ref: string }> }) => {
    const { ref } = await params;
    requirePermission(admin, 'support.write', ref);
    const body = await readJson(request, 64 * 1024);
    const ticket = getTicket(admin.db, ref);
    if (!ticket) throw new ApiError('NOT_FOUND', { text: 'No such ticket.' });
    const target = { type: 'support_ticket', id: ref };
    switch (body.action) {
      case 'reply':
      case 'note': {
        const text = validateMessage(body.body);
        const internal = body.action === 'note';
        const status = internal ? undefined : pick(TICKET_STATUSES, body.status, 'status');
        const messageId = addMessage(admin.db, ticket, {
          authorType: 'staff',
          authorId: admin.userId,
          body: text,
          internal,
        });
        const changes = status ? updateTicket(admin.db, ticket, { status }) : [];
        if (!internal) await sendStaffReplyMail(admin.db, ticket, messageId, text);
        audit(
          admin,
          internal ? 'support.note' : 'support.reply',
          target,
          [`${text.length} characters`, ...changes].join('; '),
        );
        break;
      }
      case 'update': {
        const changes: TicketChanges = {
          status: pick(TICKET_STATUSES, body.status, 'status'),
          priority: pick(TICKET_PRIORITIES, body.priority, 'priority'),
          category: pick(TICKET_CATEGORIES, body.category, 'category'),
        };
        if (body.assigneeId !== undefined) {
          if (body.assigneeId === '' || body.assigneeId === null) changes.assigneeId = null;
          else if (supportStaff(admin.db).some((s) => s.id === body.assigneeId))
            changes.assigneeId = body.assigneeId as string;
          else badRequest('Choose an active admin who can answer tickets.');
        }
        const summary = updateTicket(admin.db, ticket, changes);
        if (summary.length) audit(admin, 'support.update', target, summary.join('; '));
        break;
      }
      default:
        badRequest('Unknown action.');
    }
    return Response.json({ ok: true }, { headers: NO_STORE });
  },
);
