import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { discardAttachment, storeAttachment } from '@/services/support/files';
import { sendCustomerReplyMail } from '@/services/support/mail';
import {
  assertReplyAllowed,
  field,
  formFile,
  openSupportRequest,
  readSupportForm,
} from '@/services/support/request';
import { addMessage, findTicketForViewer, updateTicket, validateMessage } from '@/services/support/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/support/tickets/:ref (multipart) — the customer's own ticket: the account that opened it, or the
 * guest `key` from the private link. `action=reply` (message, optional file; reopens the ticket) or
 * `action=close`. Any other ticket answers 404 exactly like an unknown one.
 */
export const POST = apiRoute('support', async (request, { params }: { params: Promise<{ ref: string }> }) => {
  const { ref } = await params;
  const { db, session, filesDir } = await openSupportRequest(request);
  const form = await readSupportForm(request);
  const ticket = findTicketForViewer(db, ref, { userId: session?.user.id, key: field(form, 'key') });
  if (!ticket) throw new ApiError('NOT_FOUND', 'api.supportNotFound');

  if (field(form, 'action') === 'close') {
    updateTicket(db, ticket, { status: 'closed' });
    return Response.json({ ok: true }, { headers: NO_STORE });
  }
  const body = validateMessage(field(form, 'message'));
  const file = await formFile(form);
  assertReplyAllowed(db, request, ticket, Boolean(file));
  const attachment = file ? storeAttachment(filesDir, file) : null;
  let messageId: number;
  try {
    messageId = addMessage(
      db,
      ticket,
      { authorType: 'customer', authorId: session?.user.id ?? null, body },
      attachment,
    );
  } catch (error) {
    discardAttachment(filesDir, attachment);
    throw error;
  }
  await sendCustomerReplyMail(db, ticket, messageId);
  return Response.json({ ok: true }, { status: 201, headers: NO_STORE });
});
