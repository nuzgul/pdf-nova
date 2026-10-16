import { isLocale } from '@/i18n/config';
import { apiRoute, NO_STORE } from '@/services/api/errors';
import { discardAttachment, storeAttachment } from '@/services/support/files';
import { sendNewTicketMails } from '@/services/support/mail';
import {
  assertHuman,
  assertSubmissionLimit,
  field,
  formFile,
  openSupportRequest,
  readSupportForm,
} from '@/services/support/request';
import { createTicket, validateTicketInput } from '@/services/support/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/support/tickets (multipart): name, email, subject, category, message, optional `file`, `locale`,
 * plus the spam checks (`website` honeypot, `elapsed`). No account needed; a signed-in customer's ticket is
 * linked to the account and uses its email address. Answers { ref, emailSent, signedIn } — guests get their
 * private link by email only, never in the response.
 */
export const POST = apiRoute('support', async (request) => {
  const { db, session, filesDir } = await openSupportRequest(request);
  const form = await readSupportForm(request);
  assertHuman(form);
  const input = validateTicketInput({
    name: field(form, 'name'),
    email: session ? session.user.email : field(form, 'email'),
    subject: field(form, 'subject'),
    category: field(form, 'category'),
    message: field(form, 'message'),
  });
  const file = await formFile(form);
  assertSubmissionLimit(request, input.email);
  const attachment = file ? storeAttachment(filesDir, file) : null;
  let created;
  try {
    const locale = field(form, 'locale');
    created = createTicket(db, {
      ...input,
      userId: session?.user.id ?? null,
      locale: isLocale(locale) ? locale : 'en',
      attachment,
    });
  } catch (error) {
    discardAttachment(filesDir, attachment);
    throw error;
  }
  const emailSent = await sendNewTicketMails(db, created.ticket, created.messageId, created.key);
  return Response.json(
    { ref: created.ticket.ref, emailSent, signedIn: Boolean(session) },
    { status: 201, headers: NO_STORE },
  );
});
