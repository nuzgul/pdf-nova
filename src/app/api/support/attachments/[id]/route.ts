import { getAdminGate } from '@/services/admin/guard';
import { can } from '@/services/admin/rbac';
import { guestKeyCookie } from '@/lib/support-guest-key';
import { ApiError, apiRoute } from '@/services/api/errors';
import { readCookie } from '@/services/auth/limit-ticket';
import { readAttachment } from '@/services/support/files';
import { openSupportRequest } from '@/services/support/request';
import { findTicketForViewer, getAttachment, getTicketById } from '@/services/support/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/support/attachments/:id[?key=…] — a ticket attachment, for the customer of that ticket (account or
 * guest key) or an admin allowed to read tickets. Always a download (`attachment`, `nosniff`, sandboxed), never
 * rendered by the site. Anything not allowed is a 404.
 */
export const GET = apiRoute('support', async (request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const { db, session, filesDir } = await openSupportRequest(request);
  const notFound = new ApiError('NOT_FOUND', 'api.supportNotFound');
  const attachment = /^\d{1,12}$/.test(id) ? getAttachment(db, Number(id)) : null;
  const ticket = attachment && getTicketById(db, attachment.ticketId);
  if (!attachment || !ticket) throw notFound;
  // A guest's key: the ticket cookie set by proxy.ts, or `?key=` from links made before it existed.
  const key =
    new URL(request.url).searchParams.get('key') ??
    readCookie(request.headers.get('cookie'), guestKeyCookie(ticket.ref));
  const customer =
    !attachment.internal && findTicketForViewer(db, ticket.ref, { userId: session?.user.id, key }) !== null;
  if (!customer) {
    const gate = await getAdminGate(request.headers);
    if (gate.state !== 'ok' || !can(gate.admin.role, 'support.read')) throw notFound;
  }
  const bytes = readAttachment(filesDir, attachment.storedName);
  const ascii = attachment.originalName.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': attachment.mime,
      'Content-Length': String(bytes.length),
      'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(attachment.originalName)}`,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
});
